<script lang="ts">
	import LoaderCircle from '@lucide/svelte/icons/loader-circle';

	import type { FieldIssue } from '../form/field-view.svelte.js';

	import { getFormContext } from '../form/form-context';
	import { loadTurnstile, type TurnstileApi } from './load';

	/**
	 * Cloudflare Turnstile to place inside a `<Form>`, with the hidden token `field` of that form.
	 * Invisible unless Cloudflare wants an interaction, with a status line meanwhile. It registers
	 * with the form's hold and settled hooks: a submit pressed before the token arrives is held and
	 * sent once it does, and every submit gets a fresh token.
	 */
	let {
		action,
		field,
		siteKey,
	}: {
		/** Must match the action the server checks. */
		action: string;
		field: {
			as(type: 'hidden', value: string): Record<string, unknown>;
			issues(): FieldIssue[] | undefined;
		};
		siteKey: string;
	} = $props();

	let token = $state('');
	// While there's no token: `checking` until Cloudflare answers, `interactive` while it wants a
	// click, `error` / `load-failed` when it can't produce one.
	let status = $state<'checking' | 'error' | 'interactive' | 'load-failed'>('checking');

	let api: null | TurnstileApi = null;
	let widgetId: string | undefined;

	const form = getFormContext();

	// Hold submits until the token is in. On failure stop holding: kit's preflight then blocks the
	// tokenless submit, and the message below says what went wrong.
	$effect(() =>
		form?.holdSubmit(() => token !== '' || status === 'error' || status === 'load-failed')
	);

	// Tokens are single-use: after each submit, get a fresh one for the next attempt.
	$effect(() =>
		form?.onSettled(() => {
			if (api === null || widgetId === undefined) return;
			clearToken();
			api.reset(widgetId);
		})
	);

	function clearToken(next: typeof status = 'checking') {
		token = '';
		status = next;
	}

	function widget(node: HTMLDivElement) {
		let destroyed = false;
		loadTurnstile().then((loaded) => {
			if (destroyed) return;
			if (!loaded) {
				status = 'load-failed';
				return;
			}
			api = loaded;
			widgetId = loaded.render(node, {
				action,
				'after-interactive-callback': () => {
					if (status === 'interactive') status = 'checking';
				},
				appearance: 'interaction-only',
				'before-interactive-callback': () => {
					status = 'interactive';
				},
				callback: (value) => {
					token = value;
				},
				'error-callback': () => {
					clearToken('error');
					return true;
				},
				'expired-callback': () => clearToken(),
				'response-field': false,
				sitekey: siteKey,
				size: 'flexible',
				theme: 'auto',
				'unsupported-callback': () => clearToken('error'),
			});
		});

		return () => {
			destroyed = true;
			if (api && widgetId !== undefined) api.remove(widgetId);
			widgetId = undefined;
		};
	}
</script>

<div>
	{#if token}
		<input {...field.as('hidden', token)} />
	{/if}
	<div {@attach widget}></div>
	<div aria-live="polite">
		{#each field.issues() ?? [] as issue, i (i)}
			<p class="form-error">{issue.message}</p>
		{/each}
		{#if !token}
			{#if status === 'load-failed'}
				<p class="form-error">
					Couldn't load the security check. Check your connection, turn off any content blocker for
					this site, then reload the page.
				</p>
			{:else if status === 'error'}
				<p class="form-error">
					The security check couldn't verify this browser. Reload the page to try again. If it keeps
					failing, try another browser or turn off any content blocker for this site.
				</p>
			{:else if status === 'interactive'}
				<p class="form-description">Please complete the security check above to continue.</p>
			{:else}
				<p class="form-description status">
					<LoaderCircle class="animate-spin" size={14} />
					{form?.queued
						? 'Finishing a quick security check, then continuing…'
						: 'Running a quick security check…'}
				</p>
			{/if}
		{/if}
	</div>
</div>

<style>
	.status {
		display: flex;
		align-items: center;
		gap: 8px;
	}
</style>
