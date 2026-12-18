<script generics="V" lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLOptionAttributes } from 'svelte/elements';

	import { getNativeSelectContext, toSelectValue } from './context';

	type Props = Omit<HTMLOptionAttributes, 'value'> & {
		children: Snippet;
		value?: V;
	};

	let { children, value, ...rest }: Props = $props();

	const select = getNativeSelectContext();
</script>

<option value={toSelectValue(value, select?.stringify ?? false)} {...rest}>
	{@render children()}
</option>
