import { getContext, setContext } from 'svelte';

const KEY = Symbol('native-select');

interface NativeSelectContext {
	/** Named (form-field) selects compare as strings, see `NativeSelect.svelte`. */
	readonly stringify: boolean;
}

export function setNativeSelectContext(context: NativeSelectContext) {
	setContext(KEY, context);
}

export function getNativeSelectContext(): NativeSelectContext | undefined {
	return getContext(KEY);
}

/** Strings a select/option value for a named select; `null`/`undefined` pass through so a
 * placeholder keeps no value. */
export function toSelectValue(value: unknown, stringify: boolean): unknown {
	if (!stringify || value == null) return value;
	return Array.isArray(value) ? value.map(String) : String(value);
}
