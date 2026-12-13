/** `true` while a submit of this remote form is in flight: `<Button loading={isLoading(form)}>`. */
export function isLoading(form: { readonly pending: number }): boolean {
	return form.pending > 0;
}
