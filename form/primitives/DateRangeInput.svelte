<script lang="ts">
	import type { CalendarDate } from '@internationalized/date';

	import { type DateValue, parseDate } from '@internationalized/date';
	import Calendar from '@lucide/svelte/icons/calendar';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { DateFormat } from '@zeyolabs/kit/utils/date-format';
	import { type DateRange, Popover, RangeCalendar } from 'bits-ui';
	import { untrack } from 'svelte';

	import { emitInput, onFormReset } from './emit';

	type Spread = { name: string; value?: number | string };

	/**
	 * A start/end date picker. In a remote form pass both fields:
	 * `<DateRangeInput start={f.from.as('date')} end={f.to.as('date')} />`; on its own use
	 * `bind:startValue` / `bind:endValue` (ISO dates).
	 */
	interface Props {
		'aria-invalid'?: 'false' | 'true' | boolean;
		disabled?: boolean;
		/** The end date's field, `f.to.as('date')`. */
		end?: Spread;
		endValue?: string;
		id?: string;
		onChange?: (range: { end: string; start: string }) => void;
		placeholder?: string;
		/** The start date's field, `f.from.as('date')`. */
		start?: Spread;
		startValue?: string;
	}

	let {
		'aria-invalid': ariaInvalid,
		disabled,
		end,
		endValue = $bindable(''),
		id,
		onChange,
		placeholder = 'Select date range',
		start,
		startValue = $bindable(''),
	}: Props = $props();

	let startIso = $derived(start ? String(start.value ?? '') : startValue);
	let endIso = $derived(end ? String(end.value ?? '') : endValue);
	const initial = untrack(() => ({ end: endIso, start: startIso }));
	const restore = () => {
		startIso = initial.start;
		endIso = initial.end;
	};
	let startInput = $state<HTMLInputElement>();
	let endInput = $state<HTMLInputElement>();

	let open = $state(false);

	function toDateValue(iso: unknown): DateValue | undefined {
		if (typeof iso !== 'string' || !iso) return undefined;
		try {
			return parseDate(iso);
		} catch {
			return undefined;
		}
	}

	function toIso(date: DateValue | undefined): string {
		return date ? date.toString() : '';
	}

	const calendarValue: DateRange = $derived({
		end: toDateValue(endIso),
		start: toDateValue(startIso),
	});

	const displayLabel = $derived(
		calendarValue.start && calendarValue.end
			? `${DateFormat.dateFull(calendarValue.start as CalendarDate)} – ${DateFormat.dateFull(calendarValue.end as CalendarDate)}`
			: placeholder
	);

	// Scratch copy the calendar edits freely while the range is incomplete, so
	// picking a start day doesn't blank/validate the committed end field. Only
	// a complete range gets written back via `.set()`.
	let localRange: DateRange = $state({ end: undefined, start: undefined });

	$effect(() => {
		if (!open) localRange = calendarValue;
	});

	function handleRangeChange(range: DateRange) {
		localRange = range;
		if (!range.start || !range.end) return;

		startIso = startValue = toIso(range.start);
		endIso = endValue = toIso(range.end);
		if (start && end) {
			emitInput(() => startInput);
			emitInput(() => endInput);
		}
		onChange?.({ end: endIso, start: startIso });
		open = false;
	}
</script>

<Popover.Root bind:open>
	<Popover.Trigger
		{id}
		class={[
			'form-input',
			'form-select',
			'form-input--with-icon',
			!(calendarValue.start && calendarValue.end) && 'form-select--placeholder',
		]
			.filter(Boolean)
			.join(' ')}
		aria-invalid={ariaInvalid}
		{disabled}
	>
		<div class="form-input-icon"><Calendar size={14} /></div>
		<span class="form-select-value">{displayLabel}</span>
	</Popover.Trigger>
	<Popover.Portal>
		<Popover.Content class="form-daterange-menu" sideOffset={4}>
			<RangeCalendar.Root
				onValueChange={handleRangeChange}
				value={localRange}
				weekdayFormat="short"
			>
				{#snippet children({ months, weekdays })}
					{#each months as month (month.value.toString())}
						<div class="form-daterange-header">
							<RangeCalendar.PrevButton class="form-daterange-nav">
								<ChevronLeft size={14} />
							</RangeCalendar.PrevButton>
							<RangeCalendar.Heading class="form-daterange-heading" />
							<RangeCalendar.NextButton class="form-daterange-nav">
								<ChevronRight size={14} />
							</RangeCalendar.NextButton>
						</div>
						<RangeCalendar.Grid class="form-daterange-grid">
							<RangeCalendar.GridHead>
								<RangeCalendar.GridRow class="form-daterange-row">
									{#each weekdays as weekday (weekday)}
										<RangeCalendar.HeadCell class="form-daterange-headcell">
											{weekday.slice(0, 2)}
										</RangeCalendar.HeadCell>
									{/each}
								</RangeCalendar.GridRow>
							</RangeCalendar.GridHead>
							<RangeCalendar.GridBody>
								{#each month.weeks as weekDates (weekDates[0].toString())}
									<RangeCalendar.GridRow class="form-daterange-row">
										{#each weekDates as date (date.toString())}
											<RangeCalendar.Cell class="form-daterange-cell" {date} month={month.value}>
												<RangeCalendar.Day class="form-daterange-day" />
											</RangeCalendar.Cell>
										{/each}
									</RangeCalendar.GridRow>
								{/each}
							</RangeCalendar.GridBody>
						</RangeCalendar.Grid>
					{/each}
				{/snippet}
			</RangeCalendar.Root>
		</Popover.Content>
	</Popover.Portal>
</Popover.Root>
{#if start && end}
	<input
		bind:this={startInput}
		name={start.name}
		{@attach onFormReset(restore)}
		type="hidden"
		value={startIso}
	/>
	<input bind:this={endInput} name={end.name} type="hidden" value={endIso} />
{/if}
