<script lang="ts">
	import type { Component } from 'svelte';

	import { getContext, onDestroy } from 'svelte';

	import { GROUP_KEY, type GroupContext, RAIL_KEY, type RailContext } from './rail-context';

	/** One `SidebarRail` link; the caller decides what is `current`. Inside a `SidebarRailGroup` it
	 * renders as a smaller, label-only row. */
	let {
		current = false,
		href,
		icon: Icon,
		label,
	}: {
		current?: boolean;
		href: string;
		icon?: Component<{ size?: number }>;
		label: string;
	} = $props();

	const rail = getContext<RailContext | undefined>(RAIL_KEY);
	const group = getContext<GroupContext | undefined>(GROUP_KEY);
	const nested = !!group;
	const iconOnly = $derived(!!rail?.collapsed && !nested);

	const id = Symbol('sidebar-rail-item');
	$effect(() => group?.report(id, current));
	onDestroy(() => group?.report(id, false));
</script>

<a
	class="option"
	class:active={current}
	class:icon-only={iconOnly}
	class:nested
	aria-current={current ? 'page' : undefined}
	aria-label={iconOnly ? label : undefined}
	{href}
	title={iconOnly ? label : undefined}
>
	{#if Icon}<Icon size={iconOnly ? 16 : 14} />{/if}
	{#if !iconOnly}<span class="truncate">{label}</span>{/if}
</a>

<style>
	.option {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		gap: 8px;
		height: 32px;
		padding-inline: 8px;
		border-radius: var(--radius-sm);
		font-size: 13px;
		color: var(--tx);
		text-decoration: none;
	}
	.truncate {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.option :global(svg) {
		color: var(--txs);
	}
	.option:hover {
		background: var(--bg);
	}
	.option.active {
		background: var(--bg);
		font-weight: 500;
		box-shadow:
			0 0 0 1px var(--bd),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.option.active :global(svg) {
		color: var(--primary-strong);
	}
	.option.icon-only {
		width: 32px;
		justify-content: center;
		padding-inline: 0;
	}
	.option.nested {
		height: 28px;
		font-size: 12.5px;
		color: var(--txs);
	}
	.option.nested:hover,
	.option.nested.active {
		color: var(--tx);
	}
</style>
