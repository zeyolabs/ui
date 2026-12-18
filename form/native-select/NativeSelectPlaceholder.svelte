<script lang="ts">
	import type { Snippet } from 'svelte';

	import NativeSelectOpt from './NativeSelectOpt.svelte';

	interface Props {
		children: Snippet;
		/** Show it as the chosen option when nothing is bound (a select with no form field). */
		selected?: boolean;
	}

	let { children, selected = false }: Props = $props();
</script>

<NativeSelectOpt disabled {selected} value={undefined}>
	{@render children()}
</NativeSelectOpt>
