<script lang="ts">
	import type { Component } from 'svelte';

	import { page } from '$app/state';
	import SidebarRailItem from '@zeyolabs/ui/sidebar/SidebarRailItem.svelte';

	let { href, icon, label }: { href: string; icon?: Component<{ size?: number }>; label: string } =
		$props();
</script>

<SidebarRailItem current={page.url.pathname === href} {href} {icon} {label} />
