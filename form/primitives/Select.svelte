<script generics="T, V extends number | string" lang="ts">
	import type { Component, Snippet } from 'svelte';

	import Check from '@lucide/svelte/icons/check';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import { Select } from 'bits-ui';
	import { untrack } from 'svelte';

	import { emitInput, onFormReset } from './emit';

	/**
	 * A dropdown. In a remote form spread the field: `<Select {...f.as('select')} items={…} />`
	 * (the selected key is submitted); on its own use `bind:value` or `onchange` (a typed value).
	 */
	interface Props {
		'aria-invalid'?: 'false' | 'true' | boolean;
		class?: string;
		disabled?: boolean;
		/** Unique key per item, and what a remote form submits. Defaults to `String(item)`. */
		getKey?: (item: T) => number | string;
		/** Display text, defaults to `String(item)`. Only the typeahead fallback with `renderOption`. */
		getLabel?: (item: T) => string;
		/** The typed value for `bind:value` and `onchange`. Defaults to the item itself. */
		getValue?: (item: T) => V;
		icon?: Component;
		id?: string;
		items: readonly T[];
		/** Set by `f.as('select')`: submits the selected key through a hidden input. */
		name?: string;
		nullable?: boolean;
		onchange?: (value: undefined | V) => void;
		placeholder: string;
		/** Rich per-item content, used for the menu row and the closed trigger. */
		renderOption?: Snippet<[T]>;
		/** Keep the panel open after a pick (an internal multi-select; `value` stays single). */
		stayOpen?: boolean;
		/** A typed value, or the submitted key when spread from `f.as('select')`. */
		value?: number | string;
	}

	let {
		'aria-invalid': ariaInvalid,
		class: className,
		disabled,
		getKey = (item: T) => String(item),
		getLabel = (item: T) => String(item),
		getValue = (item: T) => item as unknown as V,
		icon: Icon,
		id,
		items,
		name,
		nullable = false,
		onchange,
		placeholder,
		renderOption,
		stayOpen = false,
		value = $bindable(),
	}: Props = $props();

	const key = (item: T) => String(getKey(item));

	// A typed value matches by `getValue`; a submitted key (from `f.as`) by `getKey`.
	const selectedItem = $derived(
		value === undefined || value === ''
			? undefined
			: (items.find((item) => getValue(item) === value) ??
					items.find((item) => key(item) === String(value)))
	);
	const selectedKey = $derived(selectedItem === undefined ? '' : key(selectedItem));

	let hidden = $state<HTMLInputElement>();
	const initial = untrack(() => value);

	function handleChange(next: string) {
		const item = items.find((i) => key(i) === next);
		const typed = item === undefined ? undefined : getValue(item);
		value = name ? (item === undefined ? '' : key(item)) : typed;
		onchange?.(typed);
		if (name) emitInput(() => hidden);
	}

	let transientKeys = $state<string[]>([]);
	function handleMultiChange(keys: string[]) {
		transientKeys = [];
		const next = keys[0];
		if (next !== undefined) handleChange(next);
	}

	const triggerClass = $derived(
		[
			'form-input',
			'form-select',
			Icon && 'form-input--with-icon',
			!selectedKey && 'form-select--placeholder',
			className,
		]
			.filter(Boolean)
			.join(' ')
	);
</script>

{#snippet triggerContent()}
	{#if Icon}
		<div class="form-input-icon"><Icon /></div>
	{/if}
	<span class="form-select-value">
		{#if selectedItem}
			<!-- Keyed so a `renderOption` that picks a component per item remounts after a pick. -->
			{#key selectedKey}
				{#if renderOption}
					{@render renderOption(selectedItem)}
				{:else}
					{getLabel(selectedItem)}
				{/if}
			{/key}
		{:else}
			{placeholder}
		{/if}
	</span>
	<ChevronDown class="form-select-chevron" size={14} />
{/snippet}

{#snippet menu()}
	<Select.Portal>
		<Select.Content class="form-select-menu" sideOffset={4}>
			<Select.Viewport>
				{#each items as item (key(item))}
					<Select.Item class="form-select-item" label={getLabel(item)} value={key(item)}>
						{#snippet children({ selected }: { selected: boolean })}
							<span class="form-select-item-label">
								{#if renderOption}
									{@render renderOption(item)}
								{:else}
									{getLabel(item)}
								{/if}
							</span>
							{#if selected}<Check class="form-select-item-check" size={14} />{/if}
						{/snippet}
					</Select.Item>
				{/each}
			</Select.Viewport>
		</Select.Content>
	</Select.Portal>
{/snippet}

{#if stayOpen}
	<Select.Root
		allowDeselect={nullable}
		{disabled}
		onValueChange={handleMultiChange}
		type="multiple"
		value={transientKeys}
	>
		<Select.Trigger {id} class={triggerClass} aria-invalid={ariaInvalid}>
			{@render triggerContent()}
		</Select.Trigger>
		{@render menu()}
	</Select.Root>
{:else}
	<Select.Root
		allowDeselect={nullable}
		{disabled}
		onValueChange={handleChange}
		type="single"
		value={selectedKey}
	>
		<Select.Trigger {id} class={triggerClass} aria-invalid={ariaInvalid}>
			{@render triggerContent()}
		</Select.Trigger>
		{@render menu()}
	</Select.Root>
{/if}
{#if name}
	<input
		bind:this={hidden}
		{name}
		{@attach onFormReset(() => (value = initial))}
		type="hidden"
		value={selectedKey}
	/>
{/if}
