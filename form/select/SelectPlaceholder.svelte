<script lang="ts">
	import type { Snippet } from 'svelte';

	import { getContext } from 'svelte';

	import {
		NATIVE_SELECT_CONTEXT,
		type NativeSelectContext,
	} from '../primitives/select-field-context.js';

	interface Props {
		children: Snippet;
		/** Show it as the chosen option when nothing is bound (a select with no form field). */
		selected?: boolean;
	}

	let { children, selected = false }: Props = $props();

	const native = getContext<NativeSelectContext | undefined>(NATIVE_SELECT_CONTEXT);
</script>

<!-- The empty choice: shown while no value is picked, and not pickable again. -->
<option disabled {selected} value={native?.stringify ? '' : undefined}>
	{@render children()}
</option>
