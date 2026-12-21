<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	/**
	 * A file picker: one native `<input type="file">` styled with CSS, so the browser keeps its own
	 * "No file chosen" / "3 files" text correct, form resets included. In a remote form spread the
	 * field onto it: `<FileInput {...f.as('file')} />`; on its own read the files with `onSelect`.
	 */
	type Props = Omit<HTMLInputAttributes, 'children' | 'type'> & {
		/** The `dropzone` variant's text. */
		label?: string;
		/** Fired with the current selection when it changes, and with `[]` when the form resets. */
		onSelect?: (files: File[]) => void;
		/** Set by `f.as('file')`; always `file`. */
		type?: string;
		variant?: 'button' | 'dropzone';
	};

	let {
		class: className,
		label = 'Drag & drop or click to upload',
		onchange,
		onSelect,
		type: _type,
		variant = 'button',
		...rest
	}: Props = $props();

	let input = $state<HTMLInputElement>();
</script>

<svelte:document
	onreset={(e) => {
		if (e.target === input?.form) onSelect?.([]);
	}}
/>

<div
	class={['form-file', variant === 'dropzone' && 'form-file--dropzone', className]}
	data-label={label}
>
	<input
		bind:this={input}
		class="form-file-input"
		{...rest}
		onchange={(e) => {
			onchange?.(e);
			onSelect?.(Array.from(e.currentTarget.files ?? []));
		}}
		type="file"
	/>
</div>
