<script lang="ts">
	import type { Snippet } from 'svelte';

	import PanelLeftClose from '@lucide/svelte/icons/panel-left-close';
	import PanelLeftOpen from '@lucide/svelte/icons/panel-left-open';
	import { setContext } from 'svelte';

	import { RAIL_KEY, type RailContext } from './rail-context';

	/** App sidebar that collapses to an icon rail. Holds `SidebarRailItem`s and `SidebarRailGroup`s;
	 * the caller owns `collapsed` (persist it however suits the app) and sizes the column. Fills its
	 * parent's height. Pass `collapsible={false}` for a mobile drawer, which always shows labels. */
	let {
		brand,
		children,
		collapsed = $bindable(false),
		collapsible = true,
		footer,
		label = 'Primary',
	}: {
		brand: Snippet;
		children: Snippet;
		collapsed?: boolean;
		collapsible?: boolean;
		footer?: Snippet;
		label?: string;
	} = $props();

	const iconOnly = $derived(collapsible && collapsed);
	setContext<RailContext>(RAIL_KEY, {
		get collapsed() {
			return iconOnly;
		},
	});
</script>

<nav class="rail" aria-label={label}>
	<div class="brand" class:collapsed={iconOnly}>{@render brand()}</div>

	{#if collapsible}
		<div class="toggle" class:collapsed={iconOnly}>
			<button
				class="toggle-btn"
				aria-label={iconOnly ? 'Expand sidebar' : 'Collapse sidebar'}
				onclick={() => (collapsed = !collapsed)}
				title={iconOnly ? 'Expand sidebar' : 'Collapse sidebar'}
				type="button"
			>
				{#if iconOnly}<PanelLeftOpen size={16} />{:else}<PanelLeftClose size={16} />{/if}
			</button>
		</div>
	{/if}

	<div class="items" class:collapsed={iconOnly}>{@render children()}</div>

	{@render footer?.()}
</nav>

<style>
	/* The rail sits a hair off the page; the active row lifts to the page colour with a hairline. */
	.rail {
		display: flex;
		flex-direction: column;
		height: 100%;
		background: color-mix(in srgb, var(--tx) 3%, var(--bg));
	}
	.rail :global(:is(a, button):focus-visible) {
		outline: 2px solid var(--tx);
		outline-offset: 1px;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 12px 10px 8px;
	}
	.brand.collapsed {
		justify-content: center;
		padding-inline: 0;
	}
	.toggle {
		padding: 0 12px 4px;
	}
	.toggle.collapsed {
		display: flex;
		justify-content: center;
		padding-inline: 0;
	}
	.toggle-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		border: none;
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--txs);
		cursor: pointer;
	}
	.toggle-btn:hover {
		background: var(--bg);
		color: var(--tx);
	}
	.items {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 2px;
		overflow-y: auto;
		padding: 8px 12px;
	}
	.items.collapsed {
		align-items: center;
		padding-inline: 0;
	}
</style>
