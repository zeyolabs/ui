<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	import Upload from '@lucide/svelte/icons/upload';

	import { emitInput } from './emit';

	/**
	 * A file picker. In a remote form spread the field onto it: `<FileInput {...f.as('file')} />`
	 * (it submits natively); on its own read the files with `onSelect`.
	 */
	type Props = Omit<HTMLInputAttributes, 'children' | 'type'> & {
		/** Button text in the `button` variant. */
		children?: Snippet;
		/** Fired with the current selection. */
		onSelect?: (files: File[]) => void;
		/** Set by `f.as('file')`; always `file`. */
		type?: string;
		variant?: 'button' | 'dropzone';
	};

	let {
		children,
		disabled = false,
		multiple = false,
		onSelect,
		type: _type,
		variant = 'button',
		...rest
	}: Props = $props();

	let input = $state<HTMLInputElement>();
	let files = $state<File[]>([]);
	let dragging = $state(false);

	const label = $derived(
		files.length === 0
			? 'No file chosen'
			: files.length === 1
				? files[0].name
				: `${files.length} files selected`
	);

	function sync() {
		files = input?.files ? Array.from(input.files) : [];
		onSelect?.(files);
	}

	// A form reset clears the input itself; clear the label to match.
	$effect(() => {
		const form = input?.form;
		if (!form) return;
		const onReset = () => {
			files = [];
			onSelect?.([]);
		};
		form.addEventListener('reset', onReset);
		return () => form.removeEventListener('reset', onReset);
	});

	function open() {
		if (!disabled) input?.click();
	}

	function onKey(e: KeyboardEvent) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			open();
		}
	}

	function onDragOver(e: DragEvent) {
		e.preventDefault();
		if (!disabled) dragging = true;
	}

	function onDrop(e: DragEvent) {
		e.preventDefault();
		dragging = false;
		if (disabled || !input || !e.dataTransfer) return;
		input.files = e.dataTransfer.files;
		sync();
		emitInput(() => input);
	}
</script>

<!-- Spread onto the real submitted input, so the multipart entry is what a bare input gave. -->
<input
	bind:this={input}
	class="form-file-input"
	{disabled}
	{multiple}
	{...rest}
	onchange={sync}
	type="file"
/>

{#if variant === 'dropzone'}
	<div
		class={[
			'form-file-dropzone',
			dragging && 'form-file-dropzone--over',
			disabled && 'form-file-dropzone--disabled',
		]
			.filter(Boolean)
			.join(' ')}
		onclick={open}
		ondragleave={() => (dragging = false)}
		ondragover={onDragOver}
		ondrop={onDrop}
		onkeydown={onKey}
		role="button"
		tabindex={disabled ? -1 : 0}
	>
		<Upload class="form-file-dropzone-icon" />
		<span class="form-file-dropzone-text">Drag &amp; drop or click to upload</span>
		<span class="form-file-name">{label}</span>
	</div>
{:else}
	<div class="form-file-button-row">
		<button class="btn ghost" {disabled} onclick={open} type="button">
			<Upload class="form-file-button-icon" />
			{#if children}{@render children()}{:else}Choose file{multiple ? 's' : ''}{/if}
		</button>
		<span class="form-file-name">{label}</span>
	</div>
{/if}
