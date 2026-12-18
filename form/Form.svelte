<script
	generics="
  Input extends RemoteFormInput,
  Data
  "
	lang="ts"
>
	import type { RemoteForm, RemoteFormInput, RemoteQueryUpdate } from '$app/server';
	import type { StandardSchemaV1 } from '@standard-schema/spec';
	import type { FormResult } from '@zeyolabs/kit/utils/form';
	import type { Snippet } from 'svelte';

	import { Reauth } from '@zeyolabs/kit/auth/reauth';
	import { tick } from 'svelte';
	import { toast } from 'svelte-sonner';
	import { SvelteSet } from 'svelte/reactivity';
	import { online } from 'svelte/reactivity/window';

	import { setFormContext } from './form-context';
	import { getFormDefaults } from './form-defaults';

	/** How long a submit may be in flight before warning the user their connection is slow. */
	const SLOW_SUBMIT_MS = 4000;

	// Accepts both a plain remote form and a `.for(id)` instance (which omits `for`).
	type AnyRemoteForm =
		Omit<RemoteForm<Input, FormResult<Data>>, 'for'> | RemoteForm<Input, FormResult<Data>>;

	interface Props {
		children?: Snippet<[HTMLFormElement?]>;
		class?: string;
		defaults?: Partial<Input>;
		/** Bound `true` on any field change, reset to `false` on a successful submit. */
		dirty?: boolean;
		enctype?: 'application/x-www-form-urlencoded' | 'multipart/form-data';
		form: AnyRemoteForm;
		hidden?: Partial<Input>;
		/**
		 * While this returns `false` a submit is held, then sent as soon as it returns `true`: for
		 * input that isn't ready yet (a bot-check token, an upload). Read reactive state in it so the
		 * held submit notices the change. Children can add holds too (`getFormContext().holdSubmit`).
		 */
		holdUntil?: () => boolean;
		onError?: (info: { data?: Data; message?: string }) => void;
		onInput?: (event: Event) => void;
		/**
		 * Called when the server asks the user to re-verify (kit's `Reauth.isRequired`). Open a
		 * confirm prompt and resolve `true` once it passes: the same form is then sent again.
		 * Defaults to `setFormDefaults({ onReauth })` from a root layout. With neither, that
		 * rejection is an ordinary error (and logs a hint in dev).
		 */
		onReauth?: () => Promise<boolean>;
		/**
		 * Called each time a sent submit finishes; `failed` = rejected with issues, an error result,
		 * or a throw. Not called for a submit kit's preflight blocks (nothing was sent). Use it to
		 * renew a single-use value such as a bot-check token.
		 */
		onSettled?: (failed: boolean) => void;
		onSuccess?: (data: Data) => void;
		onThrow?: (error: unknown) => void;
		onWarning?: (info: { data?: Data; message?: string }) => void;
		/** Bound `true` while a submit is in flight, for controls outside the form. */
		pending?: boolean;
		reset?: boolean;
		schema: StandardSchemaV1<Input, unknown>;
		/** Queries the client asks the server to refresh in the same request (single-flight). */
		updates?: RemoteQueryUpdate[];
		/**
		 * When issues show: `'submit'` (default) waits for the first submit attempt, then re-checks
		 * on every change so issues clear as they are fixed; `'input'` re-checks from the first
		 * change (e.g. "invalid email" after one letter); `'never'` checks only on submit and never
		 * on change, so a server message stays while the user retypes (inputs that submit
		 * themselves, such as a PIN).
		 */
		validateOn?: 'input' | 'never' | 'submit';
	}

	let {
		children,
		class: className,
		defaults,
		dirty = $bindable(false),
		enctype,
		form: remote,
		hidden,
		holdUntil,
		onError,
		onInput,
		onReauth,
		onSettled,
		onSuccess,
		onThrow,
		onWarning,
		pending = $bindable(false),
		reset = true,
		schema,
		updates = [],
		validateOn = 'submit',
	}: Props = $props();
	// svelte-ignore state_referenced_locally
	if (defaults !== undefined) {
		remote.fields.set(defaults);
	}

	let formElement: HTMLFormElement | undefined = $state();

	// With `validateOn="submit"`, issues first show on a submit attempt (kit's preflight), then each
	// change re-checks so they clear as they're fixed. Reset by a successful submit or a form reset.
	let attempted = false;

	const formDefaults = getFormDefaults();

	// Guards repeat submits (double-clicks, Enter twice on a slow connection), each of which would
	// send its own request. kit's `remote.pending` can't be used: it is incremented before the
	// enhance callback runs, so the callback can't tell itself apart.

	// Submits held for inputs that aren't ready yet (`holdSubmit`); one queued submit is sent as
	// soon as they all are.
	const holds = new SvelteSet<() => boolean>();
	let queued = $state(false);
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- callbacks, never read reactively
	const settledListeners = new Set<(failed: boolean) => void>();
	const allReady = () => (holdUntil?.() ?? true) && [...holds].every((ready) => ready());

	setFormContext({
		holdSubmit(ready) {
			holds.add(ready);
			return () => holds.delete(ready);
		},
		onSettled(listener) {
			settledListeners.add(listener);
			return () => settledListeners.delete(listener);
		},
		get queued() {
			return queued;
		},
	});

	$effect(() => {
		if (!queued || !allReady()) return;
		queued = false;
		void tick().then(() => formElement?.requestSubmit()); // let new hidden inputs render
	});

	function changed() {
		dirty = true;
		if (validateOn === 'input' || (validateOn === 'submit' && attempted)) remote.validate();
	}

	// Only submits that reach the server get here: one kit's preflight blocks never runs the
	// enhance callback. A throwing listener mustn't stop the others.
	function notifySettled(failed: boolean) {
		const run = (listener: ((failed: boolean) => void) | undefined) => {
			try {
				listener?.(failed);
			} catch (e) {
				console.error(e);
			}
		};
		for (const listener of settledListeners) run(listener);
		run(onSettled);
	}

	// Only render hidden inputs whose value is set — `as('hidden', value)` throws on
	// null/undefined/empty string. Derived so value changes on `hidden` propagate.
	const hiddenEntries = $derived(
		hidden ? Object.entries(hidden).filter(([, value]) => value != null && value !== '') : []
	);

	// A browser extension (autofill, translation) may add its own named inputs to the form, and
	// SvelteKit throws `form_field_unbound` on any field not bound to the remote form. Every
	// `FormData` built from the form fires `formdata` first, so drop those entries there. Bound
	// names end with `/<form id>`; the action carries the id, plus `/<key>` for a `.for(key)` form.
	function dropUnboundFields(event: FormDataEvent) {
		const action = new URLSearchParams(remote.action.split('?')[1] ?? '').get('/remote');
		if (!action) return;
		const suffix = '/' + action.split('/').slice(0, 2).join('/');
		for (const name of new Set(event.formData.keys())) {
			if (!name.replace(/\.[xy]$/, '').endsWith(suffix)) event.formData.delete(name);
		}
	}

	// Force enctype after the remote-form spread applies (which sets its own enctype).
	// Defaults to multipart when the form contains file inputs, so consumers can't forget it.
	function applyEnctype(node: HTMLFormElement) {
		const wanted =
			enctype ?? (node.querySelector('input[type="file"]') ? 'multipart/form-data' : undefined);
		if (wanted) node.setAttribute('enctype', wanted);
	}
</script>

<form
	bind:this={formElement}
	class={className}
	aria-busy={pending}
	novalidate
	onformdata={dropUnboundFields}
	oninput={(event) => {
		changed();
		onInput?.(event);
	}}
	onreset={() => {
		attempted = false;
		queued = false;
		dirty = false;
	}}
	onsubmitcapture={(event) => {
		attempted = true;
		if (allReady()) return;
		// Stop it before kit's handler (and its preflight) sees it; the effect above resends.
		event.preventDefault();
		event.stopImmediatePropagation();
		queued = true;
	}}
	use:applyEnctype
	{...remote.preflight(schema).enhance(async (instance) => {
		if (pending) return;
		if (!online.current) {
			toast.error("You're offline. Check your connection and try again.");
			return;
		}

		let failed = true; // until the response says otherwise (a throw leaves it set)
		pending = true;
		let resubmit = false;
		let slowToastId: number | string | undefined;
		const slowTimer = setTimeout(() => {
			slowToastId = toast.loading('Still sending… your connection may be slow.');
		}, SLOW_SUBMIT_MS);

		try {
			const submission = instance.submit();
			const submitted = await (updates.length > 0 ? submission.updates(...updates) : submission);
			const result = remote.result;
			// Not sent (preflight), rejected with issues, or an error result.
			failed = !submitted || result?.type === 'error';

			if (submitted && reset && result?.type === 'ok') {
				instance.element.reset();
			}

			// `submitted` is false when kit's preflight blocks the request, and `remote.result` is then
			// left over from the previous attempt: it must not be handled again.
			if (submitted && result !== undefined) {
				const { data, message, type } = result;
				switch (type) {
					case 'error':
						if (message) toast.error(message);
						onError?.({ data, message });
						break;
					case 'ok':
						if (message) toast.success(message);
						attempted = false;
						dirty = false;
						onSuccess?.(data);
						break;
					case 'warning':
						if (message) toast.warning(message);
						onWarning?.({ data, message });
						break;
				}
			}
		} catch (e) {
			// Needs a recent re-verify: confirm it's you, then send the same form again.
			if (Reauth.isRequired(e)) {
				const reauth = onReauth ?? formDefaults?.onReauth;
				if (reauth) {
					clearTimeout(slowTimer);
					if (slowToastId !== undefined) toast.dismiss(slowToastId);
					resubmit = await reauth();
					return;
				}
				if (import.meta.env.DEV) {
					console.error(
						'Form received a reauth request but no onReauth handler is set. Call setFormDefaults({ onReauth }) in your root layout or pass onReauth.'
					);
				}
			}
			toast.error('An error occurred while submitting the form.');
			onThrow?.(e);
			throw e;
		} finally {
			clearTimeout(slowTimer);
			if (slowToastId !== undefined) toast.dismiss(slowToastId);
			pending = false;
			// A re-auth retry sends again with the same values, so listeners renew single-use ones
			// (a bot-check token) first; a hold then releases the retry once they are ready.
			notifySettled(failed);
			if (resubmit) instance.element.requestSubmit();
		}
	})}
>
	{#each hiddenEntries as [name, value] (name)}
		<input {...remote.fields[name].as('hidden', value)} />
	{/each}
	{@render children?.(formElement)}
</form>
