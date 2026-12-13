<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** The control. It sits inside the `<label>`, so clicking the text focuses it without an id. */
		children: Snippet;
		class?: string;
		description?: string;
		/** For a control that holds several inputs (checkbox group, radios): a `<fieldset>` with a
		 *  `<legend>`, since labels can't nest. */
		group?: boolean;
		/** Control and text side by side (checkbox, switch) instead of stacked. */
		inline?: boolean;
		label?: Snippet | string;
		/** Content at the end of the label line, such as a value badge. */
		labelEnd?: Snippet;
		/** `inline` only: text before the control instead of after it. */
		labelFirst?: boolean;
		optional?: boolean;
	}

	let {
		children,
		class: className,
		description,
		group = false,
		inline = false,
		label,
		labelEnd,
		labelFirst = false,
		optional = false,
	}: Props = $props();
</script>

{#snippet text()}
	{#if label || labelEnd}
		<span class={inline ? 'form-checkbox-label' : 'form-label form-label-row'}>
			{#if label}
				<span>
					{#if typeof label === 'string'}{label}{:else}{@render label()}{/if}
					{#if !optional}<span class="form-required-star" aria-hidden="true">*</span>{/if}
				</span>
			{/if}
			{@render labelEnd?.()}
		</span>
	{/if}
{/snippet}

{#snippet body()}
	{#if !inline}
		{@render text()}
		{@render children()}
	{:else}
		<span class="form-checkbox-row">
			{#if labelFirst}
				{@render text()}
				{@render children()}
			{:else}
				{@render children()}
				{@render text()}
			{/if}
		</span>
	{/if}
	{#if description}
		<span class={['form-description', inline && !labelFirst && 'form-description--indented']}>
			{description}
		</span>
	{/if}
{/snippet}

{#if group}
	<fieldset class={['form-field', 'form-fieldset', className]}>
		{#if label}
			<legend class="form-label">
				{#if typeof label === 'string'}{label}{:else}{@render label()}{/if}
				{#if !optional}<span class="form-required-star" aria-hidden="true">*</span>{/if}
			</legend>
		{/if}
		{@render children()}
		{#if description}<span class="form-description">{description}</span>{/if}
	</fieldset>
{:else}
	<label class={['form-field', className]}>{@render body()}</label>
{/if}

<style>
	.form-fieldset {
		border: 0;
		margin: 0;
		padding: 0;
		min-width: 0;
	}

	.form-label-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}
</style>
