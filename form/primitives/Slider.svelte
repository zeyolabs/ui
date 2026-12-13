<script lang="ts">
	import { Slider } from 'bits-ui';
	import { untrack } from 'svelte';

	import { emitInput, onFormReset } from './emit';

	type Spread = { name: string; value?: number | string };

	/**
	 * A slider. In a remote form spread the field: `<Slider {...f.as('number')} />`, or for a range
	 * pass both ends: `<Slider range low={f.min.as('number')} high={f.max.as('number')} />`. On its
	 * own use `bind:value` (a number, or `[low, high]` with `range`).
	 */
	interface Props {
		'aria-invalid'?: 'false' | 'true' | boolean;
		class?: string;
		disabled?: boolean;
		/** Range in a remote form: the upper end, `f.max.as('number')`. */
		high?: Spread;
		id?: string;
		/** Range in a remote form: the lower end, `f.min.as('number')`. */
		low?: Spread;
		max?: number;
		min?: number;
		/** Set by `f.as('number')`: submits the value through a hidden input. */
		name?: string;
		onchange?: (value: number | number[]) => void;
		/** Two thumbs; `value` becomes `[low, high]`. */
		range?: boolean;
		/** Show the current value beside the track. */
		showValue?: boolean;
		step?: number;
		/** Set by `f.as('number')`; ignored. */
		type?: string;
		value?: number | number[] | string;
	}

	let {
		'aria-invalid': ariaInvalid,
		class: className,
		disabled = false,
		high,
		id,
		low,
		max = 100,
		min = 0,
		name,
		onchange,
		range = false,
		showValue = false,
		step = 1,
		type: _type,
		value = $bindable(),
	}: Props = $props();

	const num = (v: unknown, fallback: number) =>
		v === undefined || v === '' || Number.isNaN(Number(v)) ? fallback : Number(v);

	const single = $derived(num(value, min));
	const pair = $derived<number[]>(
		low && high
			? [num(low.value, min), num(high.value, max)]
			: Array.isArray(value)
				? value
				: [min, max]
	);

	let lowInput = $state<HTMLInputElement>();
	let highInput = $state<HTMLInputElement>();
	let singleInput = $state<HTMLInputElement>();
	let localPair = $state<number[] | undefined>();
	const shownPair = $derived(localPair ?? pair);
	const initial = untrack(() => ({ pair: [...pair], value }));
	const restore = () => {
		localPair = initial.pair;
		value = initial.value;
	};

	function setSingle(v: number) {
		value = v;
		onchange?.(v);
		if (name) emitInput(() => singleInput);
	}

	function setRange(v: number[]) {
		if (low && high) {
			localPair = v;
			emitInput(() => lowInput);
			emitInput(() => highInput);
		} else {
			value = v;
		}
		onchange?.(v);
	}
</script>

<div class={['form-slider-row', className]}>
	{#if range}
		<Slider.Root
			{id}
			class="form-slider"
			aria-invalid={ariaInvalid}
			{disabled}
			{max}
			{min}
			onValueChange={setRange}
			{step}
			type="multiple"
			value={shownPair}
		>
			{#snippet children({ thumbs })}
				<span class="form-slider-track"><Slider.Range class="form-slider-range" /></span>
				{#each thumbs as index (index)}
					<Slider.Thumb class="form-slider-thumb" {index} />
				{/each}
			{/snippet}
		</Slider.Root>
	{:else}
		<Slider.Root
			{id}
			class="form-slider"
			aria-invalid={ariaInvalid}
			{disabled}
			{max}
			{min}
			onValueChange={setSingle}
			{step}
			type="single"
			value={single}
		>
			{#snippet children({ thumbs })}
				<span class="form-slider-track"><Slider.Range class="form-slider-range" /></span>
				{#each thumbs as index (index)}
					<Slider.Thumb class="form-slider-thumb" {index} />
				{/each}
			{/snippet}
		</Slider.Root>
	{/if}
	{#if showValue}
		<span class="form-slider-value">
			{range ? `${shownPair[0]} – ${shownPair[1]}` : single}
		</span>
	{/if}
</div>
{#if range && low && high}
	<input
		bind:this={lowInput}
		name={low.name}
		{@attach onFormReset(restore)}
		type="hidden"
		value={shownPair[0]}
	/>
	<input bind:this={highInput} name={high.name} type="hidden" value={shownPair[1]} />
{:else if name}
	<input
		bind:this={singleInput}
		{name}
		{@attach onFormReset(restore)}
		type="hidden"
		value={single}
	/>
{/if}
