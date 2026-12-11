<script generics="Input extends RemoteFormInput" lang="ts">
	import type { RemoteForm, RemoteFormInput } from '$app/server';
	import type { Snippet } from 'svelte';

	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import {
		type CountryCode,
		getCountries,
		getCountryCallingCode,
		parsePhoneNumberFromString,
		type PhoneNumber,
	} from 'libphonenumber-js';
	import { untrack } from 'svelte';

	import { createFormView } from '../field-view.svelte.js';
	import FieldLabel from '../FieldLabel.svelte';
	import UiInput from '../primitives/Input.svelte';

	interface Props {
		children?: Snippet;
		class?: string;
		/** Country selected when the field has no stored number, e.g. 'GB' for +44. */
		defaultCountry?: CountryCode;
		disabled?: boolean;
		/** A remote form with a string field called `name`: the number is submitted as E.164
		 *  (`+447412345678`), and a stored E.164 value is split back into country and number. */
		form: Omit<RemoteForm<Input, unknown>, 'for'> | RemoteForm<Input, unknown>;
		/** BCP 47 locale for the country names in the picker. */
		locale?: string;
		name: keyof Input & string;
		optional?: boolean;
	}

	let {
		children,
		class: className,
		defaultCountry = 'GB',
		disabled = false,
		form,
		locale = 'en',
		name,
		optional = false,
	}: Props = $props();

	// `form` and `name` are fixed for a field instance; the view is built once.
	// svelte-ignore state_referenced_locally
	const view = createFormView(form, name, 'hidden', ['']);
	const required = $derived(!optional);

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
	const stored = untrack(() => {
		const field = (form.fields as unknown as Record<string, { value(): string | undefined }>)[name];
		return field.value() ?? '';
	});
	const initial = parsePhoneNumberFromString(stored);

	let country = $state<CountryCode>(untrack(() => initial?.country ?? defaultCountry));
	let national = $state(initial ? withoutCountryCode(initial) : stored);

	const selected = $derived(options.find((o) => o.code === country) ?? options[0]);

	/** What gets submitted: E.164 when it parses, otherwise the digits so validation can explain. */
	const value = $derived.by(() => {
		const text = national.trim();
		if (text === '') return '';
		return (
			parsePhoneNumberFromString(text, country)?.number ??
			`+${getCountryCallingCode(country)}${text.replace(/\D/g, '')}`
		);
	});

	/** Tidy the number on blur; a typed +country code switches the selector to match. */
	function tidy() {
		const parsed = parsePhoneNumberFromString(national.trim(), country);
		if (parsed === undefined) return;
		if (parsed.country !== undefined) country = parsed.country;
		national = withoutCountryCode(parsed);
	}
</script>

<div class="form-field">
	{#if children}
		<FieldLabel for="{view.attrs.name}-national" {required}>{@render children()}</FieldLabel>
	{/if}
	<div class="flex gap-2">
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
				bind:value={country}
			>
				{#each options as option (option.code)}
					<option value={option.code}>{option.flag} {option.name} (+{option.dial})</option>
				{/each}
			</select>
		</div>
		<UiInput
			id="{view.attrs.name}-national"
			class={['min-w-0 flex-1', className].filter(Boolean).join(' ')}
			autocomplete="tel-national"
			{disabled}
			inputmode="tel"
			onblur={tidy}
			placeholder="7123 456789"
			type="tel"
			bind:value={national}
		/>
	</div>
	<input {...view.attrs} {value} />
	{#each view.issues() as issue, i (i)}
		<p class="form-error">{issue.message}</p>
	{/each}
</div>
