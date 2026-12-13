<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import {
		type CountryCode,
		getCountries,
		getCountryCallingCode,
		parsePhoneNumberFromString,
		type PhoneNumber,
	} from 'libphonenumber-js';
	import { untrack } from 'svelte';

	import { emitInput, onFormReset } from './emit';
	import UiInput from './Input.svelte';

	/**
	 * A mobile number: a country-code select beside a normal input, giving E.164
	 * (`+447412345678`). In a remote form spread the field: `<MobileInput {...f.as('text')} />`;
	 * on its own use `bind:value`. A stored E.164 value is split back into country and number.
	 */
	interface Props {
		'aria-invalid'?: 'false' | 'true' | boolean;
		class?: string;
		/** Country selected when there's no stored number, e.g. 'GB' for +44. */
		defaultCountry?: CountryCode;
		disabled?: boolean;
		id?: string;
		/** BCP 47 locale for the country names in the picker. */
		locale?: string;
		/** Set by `f.as('text')`: submits the E.164 number through a hidden input. */
		name?: string;
		placeholder?: string;
		value?: number | string;
	}

	let {
		'aria-invalid': ariaInvalid,
		class: className,
		defaultCountry = 'GB',
		disabled = false,
		id,
		locale = 'en',
		name,
		placeholder = '7123 456789',
		value = $bindable(''),
	}: Props = $props();

	const names = untrack(() =>
		typeof Intl !== 'undefined' && 'DisplayNames' in Intl
			? new Intl.DisplayNames([locale], { type: 'region' })
			: undefined
	);
	const options = getCountries()
		.map((code) => ({
			code,
			dial: getCountryCallingCode(code),
			flag: String.fromCodePoint(...[...code].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65)),
			name: names?.of(code) ?? code,
		}))
		.sort((a, b) => a.name.localeCompare(b.name));

	/** The number as shown beside the country box: no country code and no leading trunk 0. */
	function withoutCountryCode(parsed: PhoneNumber) {
		return parsed.formatInternational().replace(`+${parsed.countryCallingCode} `, '');
	}

	// A stored value is E.164, so the country and national number come from parsing it.
	const stored = untrack(() => String(value ?? ''));
	const initial = parsePhoneNumberFromString(stored);

	let country = $state<CountryCode>(untrack(() => initial?.country ?? defaultCountry));
	let national = $state(initial ? withoutCountryCode(initial) : stored);

	const selected = $derived(options.find((o) => o.code === country) ?? options[0]);

	/** What gets submitted: E.164 when it parses, otherwise the digits so validation can explain. */
	const e164 = $derived.by(() => {
		const text = national.trim();
		if (text === '') return '';
		return (
			parsePhoneNumberFromString(text, country)?.number ??
			`+${getCountryCallingCode(country)}${text.replace(/\D/g, '')}`
		);
	});

	let hidden = $state<HTMLInputElement>();

	function restore() {
		country = initial?.country ?? defaultCountry;
		national = initial ? withoutCountryCode(initial) : stored;
		value = stored;
	}

	function changed() {
		value = e164;
		if (name) emitInput(() => hidden);
	}

	/** Tidy the number on blur; a typed +country code switches the selector to match. */
	function tidy() {
		const parsed = parsePhoneNumberFromString(national.trim(), country);
		if (parsed === undefined) return;
		if (parsed.country !== undefined) country = parsed.country;
		national = withoutCountryCode(parsed);
	}
</script>

<div class={['flex gap-2', className]}>
	<div
		class={[
			'form-input relative flex w-28 shrink-0 items-center justify-between gap-1',
			disabled && 'cursor-not-allowed opacity-50',
		]}
	>
		<span aria-hidden="true">{selected.flag} +{selected.dial}</span>
		<ChevronDown class="size-4 opacity-60" aria-hidden="true" />
		<!-- The closed box shows flag and code; the open list shows the full names. -->
		<select
			class="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
			aria-label="Country code"
			{disabled}
			onchange={changed}
			bind:value={country}
		>
			{#each options as option (option.code)}
				<option value={option.code}>{option.flag} {option.name} (+{option.dial})</option>
			{/each}
		</select>
	</div>
	<UiInput
		{id}
		class="min-w-0 flex-1"
		aria-invalid={ariaInvalid}
		autocomplete="tel-national"
		{disabled}
		inputmode="tel"
		onblur={tidy}
		oninput={changed}
		{placeholder}
		type="tel"
		bind:value={national}
	/>
</div>
{#if name}
	<input bind:this={hidden} {name} {@attach onFormReset(restore)} type="hidden" value={e164} />
{/if}
