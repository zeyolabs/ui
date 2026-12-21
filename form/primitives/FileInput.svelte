<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	/**
	 * A file picker: one native `<input type="file">` styled with CSS, so the browser keeps its own
	 * "No file chosen" / "3 files" text correct, form resets included. In a remote form spread the
	 * field onto it: `<FileInput {...f.as('file')} />`; on its own use `onchange` and read
	 * `event.currentTarget.files`.
	 */
	type Props = Omit<HTMLInputAttributes, 'children' | 'type'> & {
		/** The `dropzone` variant's text. */
		label?: string;
		/** Set by `f.as('file')`; always `file`. */
		type?: string;
		variant?: 'button' | 'dropzone';
	};

	let {
		class: className,
		label = 'Drag & drop or click to upload',
		type: _type,
		variant = 'button',
		...rest
	}: Props = $props();
</script>

<div
	class={['form-file', variant === 'dropzone' && 'form-file--dropzone', className]}
	data-label={label}
>
	<input class="form-file-input" {...rest} type="file" />
</div>
