import { getContext, setContext } from 'svelte';

const KEY = Symbol('form');

export interface FormContext {
	/**
	 * Holds submits until `ready()` is true (e.g. a bot-check token still on its way): a submit
	 * pressed meanwhile is queued and sent once every hold is ready. Returns the unregister.
	 */
	holdSubmit(ready: () => boolean): () => void;
	/**
	 * Calls `listener` each time a sent submit finishes; `failed` = rejected with issues, an
	 * error result, or a throw (a redirect counts as success). Not called for submits kit's
	 * preflight blocks (nothing sent) or before a re-auth retry. Returns the unregister.
	 */
	onSettled(listener: (failed: boolean) => void): () => void;
	/** `true` while a submit from the enclosing `<Form>` is in flight. */
	readonly pending: boolean;
	/** `true` while a submit waits on a `holdSubmit`. */
	readonly queued: boolean;
}

export function setFormContext(context: FormContext) {
	setContext(KEY, context);
}

/** `undefined` outside a `<Form>`. */
export function getFormContext(): FormContext | undefined {
	return getContext(KEY);
}
