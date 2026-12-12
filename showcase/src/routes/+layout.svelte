<script lang="ts">
	import type { Snippet } from 'svelte';

	import { resolve } from '$app/paths';
	import BookOpen from '@lucide/svelte/icons/book-open';
	import Combine from '@lucide/svelte/icons/combine';
	import Gauge from '@lucide/svelte/icons/gauge';
	import Grid2x2 from '@lucide/svelte/icons/grid-2x2';
	import KeyRound from '@lucide/svelte/icons/key-round';
	import Layers from '@lucide/svelte/icons/layers';
	import LayoutGrid from '@lucide/svelte/icons/layout-grid';
	import Mail from '@lucide/svelte/icons/mail';
	import MessageSquare from '@lucide/svelte/icons/message-square';
	import Moon from '@lucide/svelte/icons/moon';
	import MousePointerClick from '@lucide/svelte/icons/mouse-pointer-click';
	import Palette from '@lucide/svelte/icons/palette';
	import PanelsTopLeft from '@lucide/svelte/icons/panels-top-left';
	import Sun from '@lucide/svelte/icons/sun';
	import Table from '@lucide/svelte/icons/table';
	import Tag from '@lucide/svelte/icons/tag';
	import TextCursorInput from '@lucide/svelte/icons/text-cursor-input';
	import Type from '@lucide/svelte/icons/type';
	import SplitShell from '@zeyolabs/ui/layout/SplitShell.svelte';
	import SidebarButton from '@zeyolabs/ui/sidebar/SidebarButton.svelte';
	import SidebarRail from '@zeyolabs/ui/sidebar/SidebarRail.svelte';
	import SidebarRailLabel from '@zeyolabs/ui/sidebar/SidebarRailLabel.svelte';
	import Span from '@zeyolabs/ui/text/Span.svelte';
	import { theme } from '@zeyolabs/ui/theme/theme.svelte';
	import UpdateOverlay from '@zeyolabs/ui/update/UpdateOverlay.svelte';
	import { Toaster } from 'svelte-sonner';

	import NavLink from '#lib/showcase/NavLink.svelte';

	import '../app.css';

	let { children }: { children: Snippet } = $props();
	let collapsed = $state(false);
</script>

<div class="h-dvh [&>*]:h-full">
	<SplitShell sidebarWidth={collapsed ? 56 : 232}>
		{#snippet sidebar()}
			<SidebarRail bind:collapsed>
				{#snippet brand()}
					<a class="brand" href={resolve('/')}>
						<div class="mark" aria-hidden="true">z</div>
						{#if !collapsed}<Span bold>Zeyo UI</Span>{/if}
					</a>
				{/snippet}

				<SidebarRailLabel>Foundations</SidebarRailLabel>
				<NavLink href={resolve('/foundations/colors')} icon={Palette} label="Colors" />
				<NavLink href={resolve('/foundations/typography')} icon={Type} label="Typography" />
				<NavLink href={resolve('/foundations/layout')} icon={Grid2x2} label="Layout" />

				<SidebarRailLabel>Components</SidebarRailLabel>
				<NavLink href={resolve('/components')} icon={LayoutGrid} label="Overview" />
				<NavLink href={resolve('/components/buttons')} icon={MousePointerClick} label="Buttons" />
				<NavLink href={resolve('/components/badges-status')} icon={Tag} label="Badges & status" />
				<NavLink href={resolve('/components/cards-stats')} icon={Gauge} label="Cards & data" />
				<NavLink href={resolve('/components/tables')} icon={Table} label="Tables" />
				<NavLink
					href={resolve('/components/overlays')}
					icon={PanelsTopLeft}
					label="Overlays & tabs"
				/>
				<NavLink href={resolve('/components/feedback')} icon={MessageSquare} label="Feedback" />
				<NavLink href={resolve('/components/forms')} icon={TextCursorInput} label="Forms" />
				<NavLink href={resolve('/components/combobox')} icon={Combine} label="Combobox" />
				<NavLink href={resolve('/components/emails')} icon={Mail} label="Emails" />
				<NavLink href={resolve('/components/account')} icon={KeyRound} label="Account" />

				<SidebarRailLabel>More</SidebarRailLabel>
				<NavLink href={resolve('/reference')} icon={BookOpen} label="Full reference" />

				{#snippet footer()}
					<div class="foot">
						{#if !collapsed}
							<Span class="tagline" color="secondary">
								<Layers size={13} /> Components &amp; tokens
							</Span>
						{/if}
						<SidebarButton aria-label="Toggle theme" onclick={() => theme.toggle()}>
							{#if theme.dark}<Sun size={14} />{:else}<Moon size={14} />{/if}
						</SidebarButton>
					</div>
				{/snippet}
			</SidebarRail>
		{/snippet}
		{#snippet content()}
			<main>{@render children()}</main>
		{/snippet}
	</SplitShell>
</div>

<Toaster position="bottom-right" theme={theme.dark ? 'dark' : 'light'} />
<UpdateOverlay />

<style>
	:global(.tagline) {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 0 6px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--tx);
		text-decoration: none;
	}
	.mark {
		display: grid;
		place-items: center;
		width: 22px;
		height: 22px;
		border-radius: var(--radius-sm);
		background: var(--primary-strong);
		color: var(--primary-soft);
		font-size: 13px;
		font-weight: 700;
	}
	.foot {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 4px;
		padding: 8px 12px;
		border-top: 1px solid var(--bd);
	}

	main {
		padding: 40px 28px 80px;
		max-width: 1040px;
	}
</style>
