<script lang="ts">
	import type { Snippet } from 'svelte';

	import { Switch } from 'bits-ui';

	import { emitInput } from './emit';

	/**
	 * An on/off switch. In a remote form spread the field: `<Switch {...f.as('checkbox')} />`; on
	 * its own use `bind:checked`. For a label and issues wrap it in `<Field inline labelFirst>`.
	 */
	interface Props {
		'aria-invalid'?: 'false' | 'true' | boolean;
		checked?: boolean;
		/** The button text in the `button` variant. */
		children?: Snippet;
		class?: string;
		disabled?: boolean;
		id?: string;
		/** Set by `f.as('checkbox')`: submits through a hidden checkbox under this name. */
		name?: string;
		/** Text in the `onoff` variant when unchecked. */
		offLabel?: string;
		onCheckedChange?: (checked: boolean) => void;
		/** Text in the `onoff` variant when checked. */
		onLabel?: string;
		/** Set by `f.as('checkbox')`; ignored. */
		type?: string;
		value?: string;
		/**
		 * `switch` is the sliding pill; `onoff` the ON/OFF labelled style; `button` a `.btn`, filled
		 * when checked and outlined when not, with `children` as its text.
		 */
		variant?: 'button' | 'onoff' | 'switch';
	}

	let {
		'aria-invalid': ariaInvalid,
		checked = $bindable(false),
		children,
		class: className,
		disabled,
		id,
		name,
		offLabel = 'OFF',
		onCheckedChange,
		onLabel = 'ON',
		type: _type,
		value,
		variant = 'switch',
	}: Props = $props();

	let hidden = $state<HTMLInputElement>();

	function change(next: boolean) {
		checked = next;
		onCheckedChange?.(next);
		if (name) emitInput(() => hidden);
	}
</script>

<Switch.Root
	{id}
	class={[
		variant === 'onoff'
			? 'form-onoff'
			: variant === 'button'
				? `btn form-switch-btn ${checked ? 'default' : 'ghost'}`
				: 'form-switch',
		className,
	]
		.filter(Boolean)
		.join(' ')}
	aria-invalid={ariaInvalid}
	{checked}
	{disabled}
	onCheckedChange={(v) => change(v === true)}
>
	{#if variant === 'onoff'}
		<span class="form-onoff-text form-onoff-text--on">{onLabel}</span>
		<span class="form-onoff-text form-onoff-text--off">{offLabel}</span>
		<Switch.Thumb class="form-onoff-thumb" />
	{:else if variant === 'button'}
		{@render children?.()}
	{:else}
		<Switch.Thumb class="form-switch-thumb" />
	{/if}
</Switch.Root>
{#if name}
	<input bind:this={hidden} {name} {checked} hidden type="checkbox" {value} />
{/if}
