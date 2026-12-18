import type { Snippet } from 'svelte';

/** Shared context key linking a declarative `<Option>` to its ancestor `<Combobox>`. */
export const SELECT_FIELD_CONTEXT = Symbol('web-svelte:select-field');

export type SelectFieldEntry = {
	content: Snippet;
	label: string;
	/** The option's typed value — read back as `unknown`, cast to `V` by `<Combobox>` (the
	 *  only place that knows the concrete `V` for this instance). */
	value: unknown;
};

export type SelectFieldContext = {
	/** Live search query, only set by `<Combobox>` — `<Option>` filters itself against it. */
	getQuery?: () => string;
	register: (key: string, entry: SelectFieldEntry) => void;
	/** Set by `<OptionRegistrar>`: the option only registers its label and renders nothing. */
	registerOnly?: boolean;
	unregister: (key: string) => void;
};

/** Set by a native `<Select>`: the `<Option>` then renders an `<option>` instead of a Combobox row. */
export const NATIVE_SELECT_CONTEXT = Symbol('web-svelte:native-select');

export type NativeSelectContext = {
	/** A named (form-field) select compares and returns values as strings. */
	readonly stringify: boolean;
};
