<script generics="T, V extends number | string" lang="ts">
	import type { Component, Snippet } from 'svelte';

	import { untrack } from 'svelte';

	import { onFormReset } from './emit';

	/**
	 * A dropdown, rendered as a native `<select>` (the OS picker on mobile; a styled list with rich
	 * options in browsers with customizable select). In a remote form spread the field:
	 * `<Select {...f.as('select')} items={…} />` (the selected key is submitted); on its own use
	 * `bind:value` or `onchange` (a typed value). For search use `Combobox`.
	 */
	interface Props {
		'aria-invalid'?: 'false' | 'true' | boolean;
		class?: string;
		disabled?: boolean;
		/** Unique key per item, and what a remote form submits. Defaults to `String(item)`. */
		getKey?: (item: T) => number | string;
		/** Display text, defaults to `String(item)`. Also the fallback where rich options aren't shown. */
		getLabel?: (item: T) => string;
		/** The typed value for `bind:value` and `onchange`. Defaults to the item itself. */
		getValue?: (item: T) => V;
		icon?: Component;
		id?: string;
		items: readonly T[];
		/** Set by `f.as('select')`: the selected key is submitted under this name. */
		name?: string;
		/** Lets the user pick the placeholder again to clear the value. */
		nullable?: boolean;
		onchange?: (value: undefined | V) => void;
		placeholder: string;
		/** Rich per-item content for the option and the closed select. Shown where the browser supports a customizable select (`appearance: base-select`); elsewhere only the text. */
		renderOption?: Snippet<[T]>;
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

	const initial = untrack(() => value);

	function handleChange(event: Event & { currentTarget: HTMLSelectElement }) {
		const item = items.find((i) => key(i) === event.currentTarget.value);
		const typed = item === undefined ? undefined : getValue(item);
		value = name ? (item === undefined ? '' : key(item)) : typed;
		onchange?.(typed);
	}

	const classes = $derived(
		['form-input', 'form-native-select', Icon && 'form-input--with-icon', className]
			.filter(Boolean)
			.join(' ')
	);
</script>

{#snippet control()}
	<select
		{id}
		{name}
		class={classes}
		{@attach onFormReset(() => (value = initial))}
		aria-invalid={ariaInvalid}
		{disabled}
		onchange={handleChange}
		value={selectedKey}
	>
		<option disabled={!nullable} hidden={!nullable} value="">{placeholder}</option>
		{#each items as item (key(item))}
			<option value={key(item)}>
				{#if renderOption}{@render renderOption(item)}{:else}{getLabel(item)}{/if}
			</option>
		{/each}
	</select>
{/snippet}

{#if Icon}
	<div class="form-input-wrapper">
		<div class="form-input-icon"><Icon /></div>
		{@render control()}
	</div>
{:else}
	{@render control()}
{/if}
