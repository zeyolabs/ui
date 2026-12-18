<script generics="V" lang="ts">
	import type { Component, Snippet } from 'svelte';
	import type { HTMLSelectAttributes } from 'svelte/elements';

	import { setNativeSelectContext, toSelectValue } from './context';

	/**
	 * A styled native `<select>`: mobile gets the OS picker, and the options are written like
	 * `<option>` / `<optgroup>` (`NativeSelectOpt`, `NativeSelectOptGroup`,
	 * `NativeSelectPlaceholder`). In a remote form spread the field,
	 * `<NativeSelect {...f.as('select')}>`; on its own use `bind:value`.
	 *
	 * A named select is a form control: kit stores its field value as the DOM string, which
	 * Svelte's `===` option matching never equates with a numeric option value (the select blanks
	 * out). So named selects compare as strings, this value and every option value are
	 * stringified, letting callers pass numeric ids directly. A selection is then read back as a
	 * string: use `name` for form fields and `bind:value` without `name` for typed local state.
	 * For a searchable or rich dropdown use `Select` / `Combobox` instead.
	 */
	type Props = Omit<HTMLSelectAttributes, 'class' | 'multiple' | 'size' | 'value'> & {
		children: Snippet;
		class?: string;
		icon?: Component;
		multiple?: boolean;
		size?: 'sm';
		value?: V;
	};

	let {
		children: options,
		class: className,
		icon,
		multiple = false,
		size,
		value = $bindable(),
		...rest
	}: Props = $props();

	const stringify = $derived(rest.name !== undefined);
	setNativeSelectContext({
		get stringify() {
			return stringify;
		},
	});

	const classes = $derived(
		['form-input', 'form-native-select', icon && 'form-input--with-icon', size, className]
			.filter(Boolean)
			.join(' ')
	);
</script>

{#snippet control()}
	<!-- `multiple` must be a static attribute for Svelte's select two-way binding to know whether
	     to bind an array or a scalar, so the two cases can't share one <select>. -->
	{#if multiple}
		<select
			class={classes}
			multiple
			{...rest}
			bind:value={() => toSelectValue(value, stringify), (v) => (value = v as V)}
		>
			{@render options()}
		</select>
	{:else}
		<select
			class={classes}
			{...rest}
			bind:value={() => toSelectValue(value, stringify), (v) => (value = v as V)}
		>
			{@render options()}
		</select>
	{/if}
{/snippet}

{#if icon}
	{const Icon = $derived(icon)}
	<div class="form-input-wrapper" class:sm={size === 'sm'}>
		<div class="form-input-icon"><Icon /></div>
		{@render control()}
	</div>
{:else}
	{@render control()}
{/if}
