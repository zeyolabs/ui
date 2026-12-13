<script generics="V extends RemoteFormFieldValue" lang="ts">
	import type { RemoteFormField, RemoteFormFieldValue } from '$app/server';
	import type { Snippet } from 'svelte';

	import Issues from './Issues.svelte';
	import Label from './Label.svelte';

	/**
	 * One remote-form field: its label, the control you render, and its issues. Spread the field
	 * onto any control, e.g. `<Input {...f.as('email')} />`.
	 */
	interface Props {
		children: Snippet<[RemoteFormField<V>]>;
		class?: string;
		description?: string;
		field: RemoteFormField<V>;
		/** Several inputs in one field (checkbox group, radios): a fieldset instead of a label. */
		group?: boolean;
		inline?: boolean;
		label?: Snippet | string;
		labelEnd?: Snippet;
		labelFirst?: boolean;
		optional?: boolean;
	}

	let {
		children,
		class: className,
		description,
		field,
		group = false,
		inline = false,
		label,
		labelEnd,
		labelFirst = false,
		optional = false,
	}: Props = $props();
</script>

<div class={className}>
	<Label {description} {group} {inline} {label} {labelEnd} {labelFirst} {optional}>
		{@render children(field)}
	</Label>
	<Issues indented={inline && !labelFirst} issues={field.issues()} />
</div>
