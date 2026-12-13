<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	import LoaderCircle from '@lucide/svelte/icons/loader-circle';
	import { Button as ButtonPrimitive } from 'bits-ui';

	type Size = 'sm' | 'xs' | (string & {});
	type Variant = 'default' | 'destructive' | 'ghost' | 'ghost-destructive' | (string & {});

	interface Props extends HTMLButtonAttributes {
		children?: Snippet;
		class?: string;
		href?: string;
		/** Square, zero-padding footprint for a single icon child. Combines with `size`. */
		icon?: boolean;
		/** Spinner and disabled, e.g. `loading={isLoading(form)}`. */
		loading?: boolean;
		loadingMessage?: string;
		/** Anchor-only — forwarded only when `href` is set. */
		rel?: HTMLAnchorAttributes['rel'];
		/** Omit for the default button (`--control-h`, 35px). */
		size?: Size;
		/** Anchor-only — forwarded only when `href` is set. */
		target?: HTMLAnchorAttributes['target'];
		variant?: Variant;
	}

	let {
		'aria-label': ariaLabel,
		children,
		class: className = '',
		disabled,
		href,
		icon = false,
		loading = false,
		loadingMessage,
		rel,
		size,
		target,
		type = 'button',
		variant = 'default',
		...restProps
	}: Props = $props();

	const classes = $derived(`btn ${variant} ${size ?? ''} ${icon ? 'icon' : ''} ${className}`);
</script>

{#if href}
	<ButtonPrimitive.Root
		class={classes}
		aria-label={ariaLabel}
		{href}
		{rel}
		{target}
		{...restProps as Record<string, unknown>}
	>
		{@render children?.()}
	</ButtonPrimitive.Root>
{:else}
	<ButtonPrimitive.Root
		class={classes}
		aria-label={ariaLabel}
		disabled={disabled || loading}
		{type}
		{...restProps}
	>
		{#if loading}
			<LoaderCircle class="animate-spin" size={14} />
			{#if loadingMessage}{loadingMessage}{/if}
		{:else}
			{@render children?.()}
		{/if}
	</ButtonPrimitive.Root>
{/if}
