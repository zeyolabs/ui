<script lang="ts">
	import { untrack } from 'svelte';

	import { emitInput, onFormReset } from './emit';
	import Input from './Input.svelte';
	import Option from './Option.svelte';
	import Select from './Select.svelte';
	import SelectPlaceholder from './SelectPlaceholder.svelte';

	export type IntervalUnit = 'days' | 'hours' | 'minutes';

	const UNIT_SECONDS: Record<IntervalUnit, number> = { days: 86_400, hours: 3600, minutes: 60 };
	const UNIT_LABELS: Record<IntervalUnit, string> = {
		days: 'Days',
		hours: 'Hours',
		minutes: 'Minutes',
	};
	const UNIT_ORDER: IntervalUnit[] = ['days', 'hours', 'minutes']; // coarsest first

	/** Coarsest unit (among `units`) that divides `totalSeconds` exactly, so e.g. a stored 86400
	 *  shows as "1 Days" rather than "1440 Minutes". Falls back to minutes (rounded) — not just
	 *  "whatever's last in `units`" — for zero/blank or a value that doesn't divide evenly into
	 *  any of the allowed units; falls back further to the first allowed unit if minutes itself
	 *  isn't offered. */
	function secondsToParts(
		totalSeconds: number,
		units: IntervalUnit[]
	): { amount: number; unit: IntervalUnit } {
		for (const unit of UNIT_ORDER) {
			if (!units.includes(unit)) continue;
			if (totalSeconds > 0 && totalSeconds % UNIT_SECONDS[unit] === 0) {
				return { amount: totalSeconds / UNIT_SECONDS[unit], unit };
			}
		}
		const fallback = units.includes('minutes') ? 'minutes' : units[0];
		return { amount: Math.round(totalSeconds / UNIT_SECONDS[fallback]), unit: fallback };
	}

	/**
	 * An amount plus a unit, as seconds. In a remote form spread the field:
	 * `<IntervalInput {...f.as('number')} />`; on its own use `bind:value`.
	 */
	let {
		'aria-invalid': ariaInvalid,
		disabled = false,
		id,
		name,
		type: _type,
		units = ['days', 'hours', 'minutes'],
		value = $bindable(0),
	}: {
		'aria-invalid'?: 'false' | 'true' | boolean;
		disabled?: boolean;
		id?: string;
		/** Set by `f.as('number')`: submits the seconds through a hidden input. */
		name?: string;
		/** Set by `f.as('number')`; ignored. */
		type?: string;
		/** Which units are offered, coarsest first (last one is the fallback when a value
		 *  doesn't divide evenly). Default: days/hours/minutes. */
		units?: IntervalUnit[];
		/** The composed interval, in seconds. */
		value?: number | string;
	} = $props();

	// `untrack` — only the initial `value` seeds the split; after that, local edits are the
	// source of truth and push back out via the `$effect` below (same seed-in/push-out shape as
	// `WarmupFields.svelte`'s local warmup state).
	const seeded = untrack(() => secondsToParts(Number(value) || 0, units));
	let amount = $state(seeded.amount);
	let unit = $state<IntervalUnit>(seeded.unit);

	$effect(() => {
		if (amount < 0) amount = 0;
	});

	const seconds = $derived(Math.max(0, Math.trunc(amount || 0)) * UNIT_SECONDS[unit]);
	let hidden = $state<HTMLInputElement>();
	$effect(() => {
		if (Number(value) === seconds) return;
		value = seconds;
		if (name) emitInput(() => hidden);
	});
</script>

<div class="flex gap-2">
	<div class="w-24">
		<Input
			{id}
			aria-invalid={ariaInvalid}
			{disabled}
			inputmode="numeric"
			min="0"
			type="number"
			bind:value={() => String(amount), (v) => (amount = Number(v) || 0)}
		/>
	</div>
	<div class="min-w-0 flex-1">
		<Select {disabled} bind:value={unit}>
			<SelectPlaceholder>Unit…</SelectPlaceholder>
			{#each units as u (u)}
				<Option value={u}>{UNIT_LABELS[u]}</Option>
			{/each}
		</Select>
	</div>
</div>
{#if name}
	<input
		bind:this={hidden}
		{name}
		{@attach onFormReset(() => {
			amount = seeded.amount;
			unit = seeded.unit;
			value = seeded.amount * UNIT_SECONDS[seeded.unit];
		})}
		type="hidden"
		value={seconds}
	/>
{/if}
