<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * One radio option; options sharing a `name` form a group. In a remote form spread the field
	 * per option: `<Radio {...f.as('radio', 'growth')}>Growth</Radio>`, inside `<Field group>`; on
	 * its own use `name` + `value` + `bind:group`.
	 */
	interface Props {
		'aria-invalid'?: 'false' | 'true' | boolean;
		checked?: boolean;
		children?: Snippet;
		description?: string;
		disabled?: boolean;
		/** Standalone: the selected option's `value` in this group. */
		group?: string;
		name: string;
		onchange?: (value: string) => void;
		/** Set by `f.as('radio', value)`; ignored. */
		type?: string;
		/** This option's value. */
		value: string;
	}

	let {
		'aria-invalid': _ariaInvalid,
		checked,
		children,
		description,
		disabled,
		group = $bindable(),
		name,
		onchange,
		type: _type,
		value,
	}: Props = $props();
</script>

<div class="form-checkbox-wrapper">
	<label class="form-checkbox-row">
		<input
			{name}
			class="form-radio"
			checked={checked ?? group === value}
			{disabled}
			onchange={() => {
				group = value;
				onchange?.(value);
			}}
			type="radio"
			{value}
		/>
		{#if children}<span class="form-checkbox-label">{@render children()}</span>{/if}
	</label>
	{#if description}
		<p class="form-description form-description--indented">{description}</p>
	{/if}
</div>
