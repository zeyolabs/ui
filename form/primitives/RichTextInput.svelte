<script lang="ts">
	import type Quill from 'quill';

	import 'quill/dist/quill.snow.css';
	import { onDestroy, onMount } from 'svelte';

	import { emitInput } from './emit';

	const DEFAULT_TOOLBAR = [
		['bold', 'italic', 'underline'],
		['link'],
		[{ list: 'ordered' }, { list: 'bullet' }],
	];

	/**
	 * A rich-text (HTML) editor. In a remote form spread the field: `<RichTextInput
	 * {...f.as('text')} />` inside `<Field group>` (its toolbar buttons can't sit in a `<label>`);
	 * on its own use `bind:value`.
	 */
	interface Props {
		'aria-invalid'?: 'false' | 'true' | boolean;
		class?: string;
		/** Editor content area height in px, not counting the toolbar and Quill's padding. */
		minHeight?: number;
		/** Set by `f.as('text')`: submits the HTML through a hidden input. */
		name?: string;
		onChange?: (value: string) => void;
		/** Fired once Quill's toolbar DOM exists — mount an extra control group into it (e.g. a
		 *  variable-insert menu). The caller owns that mount's lifecycle. `api.insertText` inserts
		 *  at the current cursor (falling back to end-of-document), for a menu action to call. */
		onToolbarReady?: (toolbarEl: HTMLElement, api: { insertText: (text: string) => void }) => void;
		placeholder?: string;
		toolbar?: unknown[];
		value?: number | string;
	}

	let {
		'aria-invalid': ariaInvalid,
		class: className,
		minHeight = 280,
		name,
		onChange,
		onToolbarReady,
		placeholder = 'Start writing…',
		toolbar = DEFAULT_TOOLBAR,
		value = $bindable(''),
	}: Props = $props();

	const showInvalid = $derived(ariaInvalid === true || ariaInvalid === 'true');
	let hidden = $state<HTMLInputElement>();

	function set(html: string) {
		value = html;
		onChange?.(html);
		if (name) emitInput(() => hidden);
	}

	let editorEl: HTMLDivElement | undefined = $state();
	let quill: Quill | undefined;
	let destroyed = false;
	let formEl: HTMLFormElement | null = null;

	// Quill's contenteditable div isn't a native form control, so the enclosing <Form>'s
	// post-submit `element.reset()` — which clears every real input fine — never reaches it. Listen
	// for the native `reset` event ourselves (it bubbles from the <form>) and clear Quill directly.
	function handleReset() {
		if (!quill) return;
		quill.setText('');
		set('');
	}

	onMount(() => {
		// Capture synchronously, as a textarea would: `editorEl` is reactive `$state`, and
		// re-reading it after the `await` below (once this component may already have been torn
		// down by a parent `{#key}`) could hand Quill a stale/undefined value, which throws
		// "Invalid Quill container".
		const target = editorEl;
		if (!target) return;
		const initialValue = String(value ?? '');
		if (name) {
			formEl = target.closest('form');
			formEl?.addEventListener('reset', handleReset);
		}
		void (async () => {
			// Dynamic import — Quill touches `document` at module scope, which would throw during
			// SvelteKit's SSR pass with a static top-level import.
			const { default: QuillCtor } = await import('quill');
			if (destroyed) return;
			quill = new QuillCtor(target, {
				modules: { toolbar },
				placeholder,
				theme: 'snow',
			});
			if (initialValue) quill.clipboard.dangerouslyPasteHTML(initialValue);
			quill.on('text-change', (_delta, _old, source) => {
				if (!quill || source !== 'user') return;
				set(quill.root.innerHTML);
			});
			const toolbarEl = (quill.getModule('toolbar') as { container: HTMLElement }).container;
			onToolbarReady?.(toolbarEl, {
				insertText: (text) => {
					if (!quill) return;
					quill.focus();
					const range = quill.getSelection(true);
					const index = range ? range.index : quill.getLength();
					quill.insertText(index, text, 'user');
					quill.setSelection(index + text.length, 0, 'user');
				},
			});
		})();
	});

	onDestroy(() => {
		destroyed = true;
		formEl?.removeEventListener('reset', handleReset);
	});
</script>

<div
	style={`--rtf-min-height: ${minHeight}px`}
	class={['rich-text-field', showInvalid && 'rich-text-field-invalid', className]}
>
	<div bind:this={editorEl}></div>
</div>
{#if name}
	<!-- Quill's editor isn't a form control, so the HTML is mirrored into a hidden input. -->
	<input bind:this={hidden} {name} type="hidden" value={value ?? ''} />
{/if}

<style>
	/* Stacks whatever Quill puts in here (toolbar + editor container land as flush siblings
	   inside this wrapper — Quill inserts its toolbar as a PRECEDING SIBLING of the element it's
	   given, not a child, so that element must itself be nested inside this wrapper for the
	   toolbar to land inside the styled/rounded box too). Square corners on purpose. */
	.rich-text-field {
		display: flex;
		flex-direction: column;
	}
	/* Move Quill's toolbar to the bottom of the editor. Quill mounts toolbar as first sibling. */
	.rich-text-field :global(.ql-toolbar.ql-snow) {
		order: 2;
		background: var(--sf);
		border: 1px solid var(--bd);
		border-top: none;
	}
	.rich-text-field :global(.ql-container.ql-snow) {
		order: 1;
		border: 1px solid var(--bd);
		font-family: inherit;
		font-size: 13px;
	}
	.rich-text-field-invalid :global(.ql-toolbar.ql-snow),
	.rich-text-field-invalid :global(.ql-container.ql-snow) {
		border-color: var(--err);
	}
	/* Restyle Quill's link tooltip to match app design (was default snow theme). */
	.rich-text-field :global(.ql-tooltip) {
		background: var(--bg);
		border: 1px solid var(--bd);
		border-radius: var(--radius);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
		color: var(--tx);
		font-family: inherit;
		font-size: 13px;
		padding: 8px 10px;
	}
	.rich-text-field :global(.ql-tooltip input[type='text']) {
		border: 1px solid var(--bd);
		border-radius: var(--radius);
		padding: 4px 8px;
		font-family: inherit;
		font-size: 13px;
		color: var(--tx);
		background: var(--bg);
	}
	.rich-text-field :global(.ql-tooltip a) {
		color: var(--txa, var(--tx));
	}
	.rich-text-field :global(.ql-editor) {
		min-height: var(--rtf-min-height);
		color: var(--tx);
	}
	.rich-text-field :global(.ql-editor.ql-blank::before) {
		color: var(--txt);
		font-style: normal;
	}
</style>
