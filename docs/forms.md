# Forms

Every form field is a `Field` with a primitive in its snippet. `Field` adds the label, the required
star and the field's issues; the primitive takes the remote-form field's `.as(...)` spread.

```svelte
<script>
	import { Button, Field, Form, Input, isLoading, MobileInput, Select } from '@zeyolabs/ui/form';

	const f = saveContact.fields;
</script>

<Form form={saveContact} schema={ContactSchema}>
	<Field field={f.name} label="Name">
		{#snippet children(field)}<Input {...field.as('text')} />{/snippet}
	</Field>
	<Field field={f.mobile} label="Mobile" optional>
		{#snippet children(field)}<MobileInput {...field.as('text')} />{/snippet}
	</Field>
	<Field field={f.topic} label="Topic">
		{#snippet children(field)}
			<Select {...field.as('select')} items={topics} placeholder="Topic" />
		{/snippet}
	</Field>
	<Button loading={isLoading(saveContact)} type="submit">Save</Button>
</Form>
```

## Which spread

| Primitive                     | Spread                                                           | `Field` props       |
| ----------------------------- | ---------------------------------------------------------------- | ------------------- |
| `Input`                       | `as('text' \| 'email' \| 'number' \| 'date' \| 'time' \| 'url')` |                     |
| `TextArea`, `MobileInput`     | `as('text')`                                                     |                     |
| `Select`, `Combobox`          | `as('select')`                                                   |                     |
| `Combobox multiple`           | `as('select multiple')`                                          | `group`             |
| `CheckboxGroup`               | `as('select multiple')`                                          | `group`             |
| `Checkbox`                    | `as('checkbox')`                                                 | `inline`            |
| `Switch`                      | `as('checkbox')`                                                 | `inline labelFirst` |
| `Radio` (one per option)      | `as('radio', value)`                                             | `group`             |
| `Slider`, `IntervalInput`     | `as('number')`                                                   |                     |
| `FileInput`                   | `as('file')`                                                     |                     |
| `RichTextInput`, `ColorInput` | `as('text')`                                                     | `group`             |
| `DateRangeInput`              | `start={f.from.as('date')} end={f.to.as('date')}`                |                     |

`group` renders a `<fieldset>` instead of a `<label>`, for controls holding several inputs or
buttons (labels can't nest, and a click on a label would press the first button inside).

## Without a form

The same primitives work on local state: `bind:value` (or `bind:checked`) and `onchange`. Use that
for filters, search boxes and controls that save on change through a `command()`. Wrap one in
`Label` for a label without issues.

## Buttons

`Button` defaults to `type="button"`. A submit button is `type="submit"` inside the `<form>`, with
`loading={isLoading(form)}` for the spinner. A button outside the form submits it with the HTML
`form` attribute (`form="form-id"`).
