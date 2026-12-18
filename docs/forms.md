# Forms

Every form field is a `Field` with a primitive as its child. `Field` adds the label, the required
star and the field's issues; the primitive takes the remote-form field's `.as(...)` spread.

```svelte
<script>
	import { Button, Field, Form, Input, isLoading, MobileInput, Select } from '@zeyolabs/ui/form';

	const f = saveContact.fields;
</script>

<Form form={saveContact} schema={ContactSchema}>
	<Field field={f.name} label="Name">
		<Input {...f.name.as('text')} />
	</Field>
	<Field field={f.mobile} label="Mobile" optional>
		<MobileInput {...f.mobile.as('text')} />
	</Field>
	<Field field={f.topic} label="Topic">
		<Select.Root {...f.topic.as('select')}>
			<Select.Placeholder>Topic</Select.Placeholder>
			{#each topics as topic (topic.id)}
				<Select.Opt value={topic.id}>{topic.name}</Select.Opt>
			{/each}
		</Select.Root>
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

## Select

`Select` (`Select.Root`) is a native `<select>`, so mobile gets the OS picker and browser autofill works. Write the
options as children, like `<option>`: `<Select.Opt value={id}>Label</Select.Opt>`, with `<Select.Placeholder>` first for the empty choice (add
`selected` when nothing is bound, e.g. a standalone `bind:value`). A form field submits the
selected value as a string; `bind:value` without a `name` gives the typed value (a number stays a
number). Where the browser supports customizable select (Chromium 135+, Safari 27) the list is
styled and a `Select.Opt` can hold rich content (an icon); elsewhere only its text shows.

`Combobox` takes the same options (`Option`, also `Select.Opt`) and adds search and multiple choice, so changing one to the
other is only the tag.

## Validation and re-auth

`Form` validates on submit by default: nothing shows until the first submit attempt, then fields
re-check on every change so issues clear as they are fixed. `validateOn="input"` validates from
the first change; `validateOn="never"` checks only on submit, for inputs that submit themselves
(a PIN) so a server message stays while the user retypes.

When the server asks the user to re-verify (kit's `Reauth.isRequired`), `Form` calls `onReauth`
and resends on `true`. Set it once for the app in the root layout instead of on every form:

```svelte
<script lang="ts">
	import { setFormDefaults } from '@zeyolabs/ui/form';

	setFormDefaults({ onReauth: () => reauthPrompt.ask() });
</script>
```

A form's own `onReauth` prop wins. Without either, the rejection is an ordinary error and dev mode
logs a hint. Apps that never use `Reauth` set nothing.

## Without a form

The same primitives work on local state: `bind:value` (or `bind:checked`) and `onchange`. Use that
for filters, search boxes and controls that save on change through a `command()`. Wrap one in
`Label` for a label without issues.

## Buttons

`Button` defaults to `type="button"`. A submit button is `type="submit"` inside the `<form>`, with
`loading={isLoading(form)}` for the spinner. A button outside the form submits it with the HTML
`form` attribute (`form="form-id"`).

`variant="ghost"` has no border or fill until hover. `Button` text is weight 500, and text controls
are 16px on touch screens so iOS does not zoom on focus. A hovered default button fills with
`--primary-hover`, which defaults to a darkened `--primary`; set it when that looks muddy.
