<script lang="ts">
	import type { Snippet } from 'svelte';

	import { getContext } from 'svelte';

	import { RAIL_KEY, type RailContext } from './rail-context';

	/** A section heading between `SidebarRail` rows; a thin rule while the rail is collapsed. */
	let { children }: { children: Snippet } = $props();

	const rail = getContext<RailContext | undefined>(RAIL_KEY);
</script>

{#if rail?.collapsed}
	<hr />
{:else}
	<div class="label" aria-hidden="true">{@render children()}</div>
{/if}

<style>
	.label {
		margin: 10px 8px 2px;
		font-size: 11px;
		font-weight: 500;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--txt);
	}
	hr {
		width: 20px;
		margin: 8px 0 4px;
		border: none;
		border-top: 1px solid var(--bd);
	}
</style>
