<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Props = Omit<HTMLInputAttributes, 'maxlength' | 'oninput' | 'pattern' | 'type' | 'value'> & {
		class?: string;
		length?: number;
		/** Called once, when the last character is typed or pasted. */
		oncomplete?: (code: string) => void;
		value?: string;
	};

	let {
		class: className,
		length = 6,
		oncomplete,
		value = $bindable(''),
		...rest
	}: Props = $props();

	let focused = $state(false);

	// One real input sits over the boxes, so paste, autofill from the email and mobile keyboards work
	// natively; the boxes only draw its value.
	function oninput(event: Event & { currentTarget: HTMLInputElement }) {
		const next = event.currentTarget.value
			.replace(/[^a-z0-9]/gi, '')
			.toUpperCase()
			.slice(0, length);
		event.currentTarget.value = next;
		value = next;
		if (next.length === length) oncomplete?.(next);
	}

	const active = $derived(Math.min(value.length, length - 1));
</script>

<div class={['code-input', className]}>
	<input
		{...rest}
		class="code-input__field"
		autocapitalize="characters"
		autocomplete="one-time-code"
		autocorrect="off"
		maxlength={length}
		onblur={() => (focused = false)}
		onfocus={() => (focused = true)}
		{oninput}
		spellcheck="false"
		type="text"
		{value}
	/>
	<div class="code-input__boxes" aria-hidden="true">
		{#each { length }, i (i)}
			<span class="code-input__box" class:code-input__box--active={focused && i === active}>
				{value[i] ?? ''}
			</span>
		{/each}
	</div>
</div>

<style>
	.code-input {
		position: relative;
	}
	.code-input__field {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		padding: 0;
		border: 0;
		opacity: 0;
		font-size: 16px;
		cursor: text;
	}
	.code-input__boxes {
		display: flex;
		gap: 8px;
	}
	.code-input__box {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		height: calc(var(--control-h) + 12px);
		font-family: ui-monospace, monospace;
		font-size: 20px;
		font-weight: 600;
		color: var(--tx);
		background: var(--bg);
		border: 1px solid var(--bd);
		border-radius: var(--radius-md);
		box-sizing: border-box;
		transition: border-color 0.12s ease;
	}
	.code-input__box--active {
		border-color: var(--tx);
	}
</style>
