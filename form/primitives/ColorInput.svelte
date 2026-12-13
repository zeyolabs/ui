<script lang="ts">
	import { untrack } from 'svelte';
	import ColorPicker from 'svelte-awesome-color-picker';

	import { emitInput, onFormReset } from './emit';

	/**
	 * A colour picker storing hex without the `#` (`ff8800`). In a remote form spread the field:
	 * `<ColorInput {...f.as('text')} />` inside `<Field group>`; on its own use `bind:value`.
	 */
	interface Props {
		'aria-invalid'?: 'false' | 'true' | boolean;
		/** Set by `f.as('text')`: submits the hex through a hidden input. */
		name?: string;
		onChange?: (value: string) => void;
		value?: number | string;
	}

	let { 'aria-invalid': _ariaInvalid, name, onChange, value = $bindable('') }: Props = $props();

	const DEFAULT_HEX = '#000000';
	const current = $derived(String(value ?? ''));
	// ColorPicker wants '#rrggbb' and must never get undefined; it can override this via bind:hex.
	let hex: string = $derived(current ? `#${current}` : DEFAULT_HEX);
	let hidden = $state<HTMLInputElement>();
	const initial = untrack(() => value);

	$effect(() => {
		const raw = hex.slice(1);
		if (current === raw || (!current && hex === DEFAULT_HEX)) return;
		value = raw;
		onChange?.(raw);
		if (name) emitInput(() => hidden);
	});
</script>

<ColorPicker isAlpha={false} position="responsive" bind:hex />
{#if name}
	<input
		bind:this={hidden}
		{name}
		{@attach onFormReset(() => (value = initial))}
		type="hidden"
		value={current}
	/>
{/if}
