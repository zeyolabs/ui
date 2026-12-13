<script generics="T" lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import { Checkbox } from 'bits-ui';
	import { untrack } from 'svelte';

	import { emitInput, onFormReset } from './emit';

	/**
	 * A list of checkboxes for one `string[]`. In a remote form spread the field:
	 * `<CheckboxGroup {...f.as('select multiple')} items={…} />` (none ticked submits an empty
	 * list, so give the schema a `.default([])`); on its own use `bind:value`.
	 */
	interface Props {
		'aria-invalid'?: 'false' | 'true' | boolean;
		disabled?: boolean;
		getKey?: (item: T) => string;
		getLabel?: (item: T) => string;
		/** The submitted value per item. Defaults to `getKey`. */
		getValue?: (item: T) => string;
		items: readonly T[];
		/** Set by `f.as('select multiple')`: submits the ticked values. */
		multiple?: boolean;
		name?: string;
		onchange?: (value: string[]) => void;
		value?: string[];
	}

	let {
		'aria-invalid': _ariaInvalid,
		disabled,
		getKey = (item: T) => String(item),
		getLabel = (item: T) => String(item),
		getValue = getKey,
		items,
		multiple: _multiple,
		name,
		onchange,
		value = $bindable([]),
	}: Props = $props();

	const ticked = $derived(value ?? []);
	let hidden = $state<HTMLSelectElement>();
	const initial = untrack(() => [...(value ?? [])]);

	function toggle(itemValue: string, on: boolean) {
		value = on ? [...new Set([...ticked, itemValue])] : ticked.filter((v) => v !== itemValue);
		onchange?.(value);
		if (name) emitInput(() => hidden);
	}
</script>

<div class="form-checkbox-group" role="group">
	{#each items as item (getKey(item))}
		{const itemValue = $derived(getValue(item))}
		<label class="form-checkbox-row">
			<Checkbox.Root
				class="form-checkbox"
				checked={ticked.includes(itemValue)}
				{disabled}
				onCheckedChange={(v) => toggle(itemValue, v === true)}
			>
				{#snippet children({ checked })}
					{#if checked}<Check class="form-checkbox-icon" />{/if}
				{/snippet}
			</Checkbox.Root>
			<span class="form-checkbox-label">{getLabel(item)}</span>
		</label>
	{/each}
</div>
{#if name}
	<select bind:this={hidden} {name} {@attach onFormReset(() => (value = initial))} hidden multiple>
		{#each ticked as v (v)}
			<option selected value={v}></option>
		{/each}
	</select>
{/if}

<style>
	.form-checkbox-group {
		display: grid;
		gap: 6px;
	}
</style>
