import type { Attachment } from 'svelte/attachments';

import { tick } from 'svelte';

/**
 * Report a changed hidden input to the enclosing remote form, as typing in a native input does:
 * kit reads the new value and `<Form>` marks itself dirty and re-checks. Waits a tick so the
 * input's new value is rendered first.
 */
export function emitInput(getElement: () => EventTarget | null | undefined): void {
	void tick().then(() => getElement()?.dispatchEvent(new Event('input', { bubbles: true })));
}

/**
 * Run `restore` when the enclosing form resets. A form reset leaves hidden inputs as they were, so
 * a primitive that submits through one puts its starting value back itself. Use on that input:
 * `<input {@attach onFormReset(() => (value = initial))} … />`.
 */
export function onFormReset(restore: () => void): Attachment<HTMLInputElement | HTMLSelectElement> {
	return (node) => {
		const form = node.form;
		if (!form) return;
		form.addEventListener('reset', restore);
		return () => form.removeEventListener('reset', restore);
	};
}
