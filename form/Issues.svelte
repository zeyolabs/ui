<script lang="ts">
	import type { RemoteFormIssue } from '$app/server';

	interface Props {
		class?: string;
		indented?: boolean;
		issues?: RemoteFormIssue[];
	}

	let { class: className, indented = false, issues = [] }: Props = $props();
</script>

{#each issues as issue, i (i)}
	<p class={['form-error', indented && 'form-error--indented', className]}>{issue.message}</p>
{/each}
