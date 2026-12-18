import { getContext, setContext } from 'svelte';

const KEY = Symbol('form-defaults');

export interface FormDefaults {
	/**
	 * Used by every `<Form>` that has no `onReauth` prop of its own. Open a confirm prompt and
	 * resolve `true` once it passes: the form is then sent again.
	 */
	onReauth?: () => Promise<boolean>;
}

/**
 * Sets app-wide `<Form>` defaults. Call it once during a root layout's setup, where context can
 * be set; a form's own prop still wins.
 */
export function setFormDefaults(defaults: FormDefaults) {
	setContext(KEY, defaults);
}

/** `undefined` when no layout above called `setFormDefaults`. */
export function getFormDefaults(): FormDefaults | undefined {
	return getContext(KEY);
}
