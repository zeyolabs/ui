<script generics="V extends number | string" lang="ts">
	import type { Component, Snippet } from 'svelte';

	import ChevronsUpDown from '@lucide/svelte/icons/chevrons-up-down';
	import Search from '@lucide/svelte/icons/search';
	import X from '@lucide/svelte/icons/x';
	import { fuzzySearch } from '@zeyolabs/kit/utils/strings/normalize';
	import { Combobox as ComboboxPrimitive } from 'bits-ui';
	import { setContext, tick, untrack } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';

	import { emitInput, onFormReset } from './emit';
	import OptionRegistrar from './OptionRegistrar.svelte';
	import {
		SELECT_FIELD_CONTEXT,
		type SelectFieldContext,
		type SelectFieldEntry,
	} from './select-field-context.js';

	type BaseProps = {
		'aria-invalid'?: 'false' | 'true' | boolean;
		/** The `<Option>` list — declarative, native `<select><option>`-style. */
		children: Snippet;
		class?: string;
		disabled?: boolean;
		/** Overrides the "no results" row. Receives the current search query. */
		empty?: Snippet<[query: string]>;
		/** Rendered below the option list, inside the panel (e.g. an "add new…" action). */
		footer?: Snippet;
		/** Rendered above the option list, inside the panel (e.g. a hint line). */
		header?: Snippet;
		icon?: Component;
		id?: string;
		/** Set by `f.as('select')` / `f.as('select multiple')`: submits the selected key(s). */
		name?: string;
		/** Only meaningful for single-select — ignored when `multiple`. */
		nullable?: boolean;
		onOpenChange?: (open: boolean) => void;
		/** Server-side search: called (debounced) as the user types, and with `''` when the panel
		 *  reopens. Turns off the built-in client filtering and the built-in "no results" row, so
		 *  the panel shows exactly the `<Option>`s you render — put your own empty state in the
		 *  children. */
		onSearch?: (query: string) => void;
		open?: boolean;
		placeholder: string;
	};

	type Props<V> =
		| (BaseProps & {
				multiple: true;
				onchange?: (value: V[]) => void;
				/** Typed values, or the submitted keys when spread from `f.as('select multiple')`. */
				value?: (number | string)[];
		  })
		| (BaseProps & {
				multiple?: false;
				onchange?: (value: undefined | V) => void;
				/** A typed value, or the submitted key when spread from `f.as('select')`. */
				value?: number | string;
		  });

	let {
		'aria-invalid': ariaInvalid,
		children,
		class: className,
		disabled,
		empty,
		footer,
		header,
		icon: Icon,
		id,
		multiple = false,
		name,
		nullable = false,
		onchange,
		onOpenChange,
		onSearch,
		open = $bindable(false),
		placeholder,
		value = $bindable(),
	}: Props<V> = $props();

	const registry = new SvelteMap<string, SelectFieldEntry>();
	let query = $state('');
	const context: SelectFieldContext = {
		getQuery: () => (onSearch ? '' : query),
		register: (key, entry) => registry.set(key, entry),
		unregister: (key) => registry.delete(key),
	};
	setContext(SELECT_FIELD_CONTEXT, context);

	let inputEl = $state<HTMLInputElement | null>(null);
	let triggerEl = $state<HTMLElement | null>(null);

	// The search box only exists while the panel is open. Start every open with an empty query and
	// focus it — bits-ui writes the picked label into the input on select, so a stale value would
	// filter the list down to that one item.
	$effect(() => {
		if (!open) return;
		query = '';
		sendSearch('');
		tick().then(() => inputEl?.focus());
	});

	const SEARCH_DEBOUNCE_MS = 250;
	let searchTimer: ReturnType<typeof setTimeout> | undefined;
	let lastSearch = '';
	function scheduleSearch(value: string) {
		clearTimeout(searchTimer);
		searchTimer = setTimeout(() => sendSearch(value), SEARCH_DEBOUNCE_MS);
	}
	function sendSearch(value: string) {
		clearTimeout(searchTimer);
		if (!onSearch || value === lastSearch) return;
		lastSearch = value;
		onSearch(value);
	}

	let hidden = $state<HTMLInputElement | HTMLSelectElement>();
	const initial = untrack(() => (Array.isArray(value) ? [...value] : value));
	const restore = () => (value = initial);

	// bits-ui `Combobox` uses this {value,label} list for typeahead matching, same as `Select`.
	const bitsItems = $derived(
		[...registry.entries()].map(([key, entry]) => ({ label: entry.label, value: key }))
	);

	const hasVisibleOptions = $derived(
		!!onSearch ||
			[...registry.values()].some((entry) => query.trim() === '' || fuzzySearch(query, entry.label))
	);

	// `<Option>` keys are `String(value)`, so a typed value and a submitted key match alike.
	const selectedKey = $derived(!multiple ? String(value ?? '') : '');
	const selectedKeys = $derived(
		multiple ? ((value as (number | string)[] | undefined) ?? []).map((v) => String(v)) : []
	);
	const selectedLabel = $derived(registry.get(selectedKey)?.label);
	const selectedChips = $derived(
		selectedKeys
			.map((key) => ({ key, label: registry.get(key)?.label ?? key }))
			.filter((chip) => chip.label)
	);

	function handleSingleChange(key: string) {
		const typedValue = registry.get(key)?.value as undefined | V;
		value = name ? (typedValue === undefined ? '' : key) : typedValue;
		if (name) emitInput(() => hidden);
		(onchange as ((value: undefined | V) => void) | undefined)?.(typedValue);
		tick().then(() => (query = ''));
	}

	function handleMultiChange(keys: string[]) {
		const typedValues = keys
			.map((key) => registry.get(key)?.value)
			.filter((v): v is V => v !== undefined);
		value = name ? keys.filter((key) => registry.has(key)) : typedValues;
		if (name) emitInput(() => hidden);
		(onchange as ((value: V[]) => void) | undefined)?.(typedValues);
		tick().then(() => (query = ''));
	}

	function removeChip(key: string) {
		handleMultiChange(selectedKeys.filter((k) => k !== key));
	}
</script>

{#snippet panel()}
	<ComboboxPrimitive.Portal>
		<ComboboxPrimitive.Content
			class="form-select-menu form-combobox-menu"
			customAnchor={triggerEl}
			sideOffset={4}
		>
			<div class="form-combobox-search">
				<Search class="form-combobox-search-icon" size={14} />
				<ComboboxPrimitive.Input bind:ref={inputEl}>
					{#snippet child({ props })}
						<input
							{...props}
							class="form-combobox-search-input"
							oninput={(e) => {
								query = e.currentTarget.value;
								scheduleSearch(query);
								(props.oninput as ((e: Event) => void) | undefined)?.(e);
							}}
							placeholder="Search…"
							value={query}
						/>
					{/snippet}
				</ComboboxPrimitive.Input>
			</div>
			{#if header}<div class="form-combobox-header">{@render header()}</div>{/if}
			<ComboboxPrimitive.Viewport class="form-combobox-list">
				{@render children()}
				{#if !hasVisibleOptions}
					{#if empty}
						{@render empty(query)}
					{:else}
						<div class="form-select-empty">No results for "{query}"</div>
					{/if}
				{/if}
			</ComboboxPrimitive.Viewport>
			{#if footer}<div class="form-combobox-footer">{@render footer()}</div>{/if}
		</ComboboxPrimitive.Content>
	</ComboboxPrimitive.Portal>
{/snippet}

{#if multiple}
	<ComboboxPrimitive.Root
		{disabled}
		items={bitsItems}
		{onOpenChange}
		onValueChange={(keys) => handleMultiChange(keys)}
		type="multiple"
		value={selectedKeys}
		bind:open
	>
		<OptionRegistrar {context}>{@render children()}</OptionRegistrar>
		<ComboboxPrimitive.Trigger bind:ref={triggerEl}>
			{#snippet child({ props })}
				<div
					{...props}
					{id}
					class={['form-input', 'form-select', 'form-combobox', 'form-combobox-multi', className]
						.filter(Boolean)
						.join(' ')}
					aria-invalid={ariaInvalid}
					role="combobox"
					tabindex="0"
				>
					{#if Icon}<Icon class="form-input-icon" />{/if}
					<div class="form-combobox-chips">
						{#each selectedChips as chip (chip.key)}
							<span class="form-combobox-chip">
								{chip.label}
								<button
									class="form-combobox-chip-remove"
									aria-label="Remove {chip.label}"
									onclick={(e) => {
										e.stopPropagation();
										removeChip(chip.key);
									}}
									onpointerdown={(e) => e.stopPropagation()}
									type="button"
								>
									<X size={11} />
								</button>
							</span>
						{/each}
						{#if selectedChips.length === 0}
							<span class="form-select-value form-select--placeholder">{placeholder}</span>
						{/if}
					</div>
					<ChevronsUpDown class="form-select-chevron" size={14} />
				</div>
			{/snippet}
		</ComboboxPrimitive.Trigger>
		{@render panel()}
	</ComboboxPrimitive.Root>
	{#if name}
		<!-- A hidden <select multiple>: kit reads its picked options, an empty list included. -->
		<select bind:this={hidden} {name} {@attach onFormReset(restore)} hidden multiple>
			{#each selectedKeys as key (key)}
				<option selected value={key}></option>
			{/each}
		</select>
	{/if}
{:else}
	<ComboboxPrimitive.Root
		allowDeselect={nullable}
		{disabled}
		items={bitsItems}
		{onOpenChange}
		onValueChange={(key) => handleSingleChange(key)}
		type="single"
		value={selectedKey}
		bind:open
	>
		<OptionRegistrar {context}>{@render children()}</OptionRegistrar>
		<ComboboxPrimitive.Trigger
			{id}
			class={[
				'form-input',
				'form-select',
				'form-combobox',
				!selectedLabel && 'form-select--placeholder',
				className,
			]
				.filter(Boolean)
				.join(' ')}
			aria-invalid={ariaInvalid}
			bind:ref={triggerEl}
		>
			{#if Icon}<Icon class="form-input-icon" />{/if}
			<span class="form-select-value">{selectedLabel ?? placeholder}</span>
			<ChevronsUpDown class="form-select-chevron" size={14} />
		</ComboboxPrimitive.Trigger>
		{@render panel()}
	</ComboboxPrimitive.Root>
	{#if name}
		<input
			bind:this={hidden}
			{name}
			{@attach onFormReset(restore)}
			type="hidden"
			value={selectedKey}
		/>
	{/if}
{/if}
