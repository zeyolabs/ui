<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLOptgroupAttributes } from 'svelte/elements';

	type Props = Omit<HTMLOptgroupAttributes, 'label'> & {
		children: Snippet;
		label: string;
	};

	let { children, label, ...rest }: Props = $props();
</script>

<optgroup {label} {...rest}>
	{@render children()}
</optgroup>
