<script lang="ts">
	import type { Component, Snippet } from 'svelte';

	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { getContext, setContext } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';

	import { GROUP_KEY, type GroupContext, RAIL_KEY, type RailContext } from './rail-context';

	/** A top-level `SidebarRail` row that expands to its nested `SidebarRailItem`s. The label links
	 * to `href`; the chevron toggles. It opens itself when a child is the current page, until toggled
	 * by hand. Children stay mounted while closed so they can report whether they are current. */
	let {
		children,
		href,
		icon: Icon,
		label,
	}: {
		children: Snippet;
		href: string;
		icon: Component<{ size?: number }>;
		label: string;
	} = $props();

	const rail = getContext<RailContext | undefined>(RAIL_KEY);
	const flags = new SvelteMap<symbol, boolean>();
	setContext<GroupContext>(GROUP_KEY, { report: (id, active) => flags.set(id, active) });

	const hasActive = $derived([...flags.values()].some(Boolean));
	let userOpen = $state<boolean | undefined>(undefined);
	const collapsed = $derived(!!rail?.collapsed);
	const open = $derived(userOpen ?? hasActive);
</script>

{#if collapsed}
	<a
		class="row icon-only"
		class:active={hasActive}
		aria-current={hasActive ? 'page' : undefined}
		aria-label={label}
		{href}
		title={label}
	>
		<Icon size={16} />
	</a>
{:else}
	<div class="row" class:active={hasActive}>
		<a
			class="link"
			aria-current={hasActive ? 'page' : undefined}
			{href}
			onclick={() => (userOpen = true)}
		>
			<Icon size={14} />
			<span>{label}</span>
		</a>
		<button
			class="chev"
			aria-expanded={open}
			aria-label="{open ? 'Collapse' : 'Expand'} {label}"
			onclick={() => (userOpen = !open)}
			type="button"
		>
			<ChevronRight class={open ? 'open' : ''} size={13} />
		</button>
	</div>
{/if}

<div class="children" hidden={collapsed || !open}>{@render children()}</div>

<style>
	.row {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		gap: 8px;
		height: 32px;
		padding-inline: 8px;
		border-radius: var(--radius-sm);
		font-size: 13px;
		color: var(--tx);
	}
	.row :global(svg) {
		color: var(--txs);
	}
	.row:hover {
		background: var(--bg);
	}
	.row.active {
		background: var(--bg);
		font-weight: 500;
		box-shadow:
			0 0 0 1px var(--bd),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.row.active :global(svg) {
		color: var(--primary-strong);
	}
	.row.icon-only {
		width: 32px;
		justify-content: center;
		padding-inline: 0;
		text-decoration: none;
	}
	.link {
		display: flex;
		flex: 1;
		align-items: center;
		gap: 8px;
		min-width: 0;
		color: inherit;
		text-decoration: none;
	}
	.chev {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 24px;
		height: 24px;
		border: none;
		border-radius: var(--radius-xs);
		background: transparent;
		color: var(--txs);
		cursor: pointer;
	}
	.chev :global(svg) {
		transition: transform 0.15s;
	}
	.chev :global(svg.open) {
		transform: rotate(90deg);
	}
	.children {
		display: flex;
		flex-shrink: 0;
		flex-direction: column;
		gap: 2px;
		margin: 2px 0 0 16px;
		padding-left: 8px;
		border-left: 1px solid var(--bd);
	}
	.children[hidden] {
		display: none;
	}
</style>
