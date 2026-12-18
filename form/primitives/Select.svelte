<script generics="V extends number | string" lang="ts">
	import type { Component, Snippet } from 'svelte';
	import type { HTMLSelectAttributes } from 'svelte/elements';

	import { setContext } from 'svelte';

	import { NATIVE_SELECT_CONTEXT } from './select-field-context.js';

	/**
	 * A dropdown rendered as a native `<select>`: the OS picker on mobile, browser autofill, and a
	 * styled list with rich options where the browser supports customizable select. Write the
	 * options as children, like `<option>`: `<Option value={id}>Label</Option>`. In a remote form
	 * spread the field (`<Select {...f.as('select')}>`); on its own use `bind:value` (typed) or
	 * `onchange`. For search or multiple choice use `Combobox`; it takes the same `<Option>`s.
	 *
	 * A named select is a form control: kit stores its field value as the DOM string, which Svelte's
	 * `===` option matching never equates with a numeric option value (the select blanks out). So
	 * named selects compare as strings and every `<Option>` value is stringified, letting callers
	 * pass numeric ids directly. A selection is then read back as a string: use `name` for form
	 * fields and `bind:value` without `name` for typed local state.
	 */
	type Props = Omit<HTMLSelectAttributes, 'class' | 'multiple' | 'onchange' | 'size' | 'value'> & {
		children: Snippet;
		class?: string;
		icon?: Component;
		/** Lets the user pick the placeholder again to clear the value. */
		nullable?: boolean;
		onchange?: (value: undefined | V) => void;
		placeholder?: string;
		/** A typed value, or the submitted string when spread from `f.as('select')`. */
		value?: undefined | V;
	};

	let {
		children: options,
		class: className,
		icon: Icon,
		nullable = false,
		onchange,
		placeholder,
		value = $bindable(),
		...rest
	}: Props = $props();

	const stringify = $derived(rest.name !== undefined);
	setContext(NATIVE_SELECT_CONTEXT, {
		get stringify() {
			return stringify;
		},
	});

	// A named select holds the string; an unnamed one the typed value Svelte reads off the option.
	const shown = $derived(value == null || !stringify ? value : String(value));

	function set(next: unknown) {
		value = next as V;
		onchange?.(next as V);
	}

	const classes = $derived(
		['form-input', 'form-native-select', Icon && 'form-input--with-icon', className]
			.filter(Boolean)
			.join(' ')
	);
</script>

{#snippet control()}
	<select {...rest} class={classes} bind:value={() => shown, set}>
		{#if placeholder}
			<option disabled={!nullable} hidden={!nullable} value={stringify ? '' : undefined}>
				{placeholder}
			</option>
		{/if}
		{@render options()}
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
