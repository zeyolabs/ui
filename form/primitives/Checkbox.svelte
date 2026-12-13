<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import Check from '@lucide/svelte/icons/check';
	import Minus from '@lucide/svelte/icons/minus';
	import { Checkbox } from 'bits-ui';

	import { emitInput } from './emit';

	/**
	 * A checkbox. In a remote form spread the field: `<Checkbox {...f.as('checkbox')} />`; on its
	 * own use `bind:checked`. For a label and issues wrap it in `<Field inline>`.
	 */
	interface Props extends Omit<HTMLAttributes<HTMLButtonElement>, 'children'> {
		'aria-invalid'?: 'false' | 'true' | boolean;
		checked?: boolean;
		/** Text beside the box, when it isn't in a `<Field>`/`<Label>`. */
		children?: Snippet;
		class?: string;
		description?: string;
		disabled?: boolean;
		id?: string;
		indeterminate?: boolean;
		/** Set by `f.as('checkbox')`: submits through a hidden checkbox under this name. */
		name?: string;
		onChecked?: () => void;
		onCheckedChange?: (checked: boolean) => void;
		onUnchecked?: () => void;
		required?: boolean;
		/** Set by `f.as('checkbox')`; ignored. */
		type?: string;
		/** Submitted value when checked (`f.as('checkbox', value)`); defaults to `on`. */
		value?: string;
	}

	let {
		checked = $bindable(false),
		children,
		class: className,
		description,
		disabled,
		id,
		indeterminate = $bindable(false),
		name,
		onChecked,
		onCheckedChange,
		onUnchecked,
		required,
		type: _type,
		value,
		...rest
	}: Props = $props();

	let hidden = $state<HTMLInputElement>();

	function change(next: boolean) {
		checked = next;
		onCheckedChange?.(next);
		if (next) onChecked?.();
		else onUnchecked?.();
		if (name) emitInput(() => hidden);
	}
</script>

{#snippet box()}
	<Checkbox.Root
		{id}
		class={['form-checkbox', className].filter(Boolean).join(' ')}
		{checked}
		{disabled}
		{indeterminate}
		onCheckedChange={(v) => change(v === true)}
		onIndeterminateChange={(v) => (indeterminate = v === true)}
		{required}
		{...rest}
	>
		{#snippet children({ checked, indeterminate })}
			{#if checked}
				<Check class="form-checkbox-icon" />
			{:else if indeterminate}
				<Minus class="form-checkbox-icon" />
			{/if}
		{/snippet}
	</Checkbox.Root>
	{#if name}
		<input bind:this={hidden} {name} {checked} hidden type="checkbox" {value} />
	{/if}
{/snippet}

{#if children || description}
	<div class="form-checkbox-wrapper">
		{#if children}
			<label class="form-checkbox-row">
				{@render box()}
				<span class="form-checkbox-label">{@render children()}</span>
			</label>
		{:else}
			<div class="form-checkbox-row">{@render box()}</div>
		{/if}
		{#if description}
			<p class="form-description form-description--indented">{description}</p>
		{/if}
	</div>
{:else}
	{@render box()}
{/if}
