<script lang="ts">
	import Mail from '@lucide/svelte/icons/mail';
	import {
		Button,
		Checkbox,
		CheckboxGroup,
		Combobox,
		Field,
		FileInput,
		Form,
		Input,
		isLoading,
		MobileInput,
		Option,
		Radio,
		SearchBar,
		Select,
		Switch,
		TextArea,
	} from '@zeyolabs/ui/form';
	import * as NativeSelect from '@zeyolabs/ui/form/native-select';
	import Cluster from '@zeyolabs/ui/layout/Cluster.svelte';
	import Stack from '@zeyolabs/ui/layout/Stack.svelte';
	import PageHero from '@zeyolabs/ui/page-hero/PageHero.svelte';
	import InfoTip from '@zeyolabs/ui/popover/InfoTip.svelte';
	import Popover from '@zeyolabs/ui/popover/Popover.svelte';
	import Text from '@zeyolabs/ui/text/Text.svelte';

	import { demoContactForm } from '#lib/remote/demo.remote.js';
	import {
		DEMO_CONTACT_TOPICS,
		DEMO_INTERESTS,
		DemoContactSchema,
	} from '#lib/schemas/demo-contact.schema.js';
	import ShowcaseSection from '#lib/showcase/ShowcaseSection.svelte';

	const topicOptions = DEMO_CONTACT_TOPICS.map((value) => ({
		label: value === 'bug' ? 'Bug report' : value[0].toUpperCase() + value.slice(1),
		value,
	}));

	const f = demoContactForm.fields;
	let plan = $state<string | undefined>('growth');
	let priority = $state<string | undefined>('normal');
	const priorityOptions = [
		{ label: 'Low', value: 'low' },
		{ label: 'Normal', value: 'normal' },
		{ label: 'High', value: 'high' },
	];

	let campaignSearch = $state('');
	let campaignSearchOpen = $state(false);
	let debouncedSearch = $state('');
	const campaigns = ['Acme launch', 'Q3 follow-up', 'Warm re-engage', 'Holiday promo'];
	const filteredCampaigns = $derived(
		campaigns.filter((name) => name.toLowerCase().includes(campaignSearch.trim().toLowerCase()))
	);

	let emailValue = $state('');
	let nativePlan = $state<string | undefined>();
</script>

<svelte:head>
	<title>Forms — Zeyo UI</title>
</svelte:head>

<PageHero
	eyebrow="Components"
	sub="Every field below runs through a real SvelteKit remote form (no database — it just returns a success message). This is the pattern every app form should follow, not a hand-rolled input + onsubmit."
	title="Forms"
/>

<ShowcaseSection
	code={`<Input placeholder="Default (35px)" />
<Input placeholder="Small (28px)" size="sm" />`}
	description="Omit size for the default 35px height. size='sm' is the one shorter footprint (28px) — for filter bars, dense panels, inline row editing. Same two-tier scale as Button."
	title="Sizes"
>
	<Input placeholder="Default (35px)" />
	<Input placeholder="Small (28px)" size="sm" />
</ShowcaseSection>

<ShowcaseSection
	code={`<!-- f = demoContactForm.fields -->
<Form form={demoContactForm} schema={DemoContactSchema}>
  <Field field={f.name} label="Name">
    <Input {...f.name.as('text')} />
  </Field>
  <Field field={f.mobile} label="Mobile" optional>
    <MobileInput {...f.mobile.as('text')} />
  </Field>
  <Field field={f.topic} label="Topic">
    <Select {...f.topic.as('select')} getKey={(o) => o.value} getLabel={(o) => o.label}
      items={topicOptions} placeholder="Topic" />
  </Field>
  <Field field={f.urgent} inline label="Urgent" labelFirst optional>
    <Switch {...f.urgent.as('checkbox')} variant="onoff" />
  </Field>
  <Field field={f.interests} group label="Interested in">
    <CheckboxGroup {...f.interests.as('select multiple')} items={DEMO_INTERESTS} />
  </Field>
  <Button loading={isLoading(demoContactForm)} type="submit">Send</Button>
</Form>`}
	description="Every control is a primitive inside <Field>: the primitive takes the remote-form field's .as(...) spread. Field adds the label, required star and issues. The submit button is type='submit' with loading set to isLoading(form). Wired to src/lib/remote/demo.remote.ts; the success message is toasted automatically."
	title="A complete form"
>
	<Form class="demo-form" form={demoContactForm} schema={DemoContactSchema}>
		<Field field={f.name} label="Name">
			<Input {...f.name.as('text')} placeholder="Jane Doe" />
		</Field>
		<Field field={f.email} label="Email">
			<Input {...f.email.as('email')} placeholder="jane@company.com" />
		</Field>
		<Field field={f.mobile} label="Mobile" optional>
			<MobileInput {...f.mobile.as('text')} />
		</Field>
		<Field field={f.topic} label="Topic">
			<Select
				{...f.topic.as('select')}
				getKey={(opt) => opt.value}
				getLabel={(opt) => opt.label}
				items={topicOptions}
				placeholder="Topic"
			/>
		</Field>
		<Field field={f.seats} label="Seats" optional>
			<Input {...f.seats.as('number')} placeholder="e.g. 5" />
		</Field>
		<Field field={f.message} label="Message" optional>
			<TextArea {...f.message.as('text')} placeholder="Anything else?" />
		</Field>
		<Field field={f.urgent} inline label="Urgent" labelFirst optional>
			<Switch {...f.urgent.as('checkbox')} variant="onoff" />
		</Field>
		<Field field={f.subscribe} inline label="Subscribe to updates" optional>
			<Checkbox {...f.subscribe.as('checkbox')} />
		</Field>
		<Field field={f.interests} group label="Interested in" optional>
			<CheckboxGroup
				{...f.interests.as('select multiple')}
				getLabel={(i) => i[0].toUpperCase() + i.slice(1)}
				items={DEMO_INTERESTS}
			/>
		</Field>
		<Button class="mt-1" loading={isLoading(demoContactForm)} type="submit">Send</Button>
	</Form>
</ShowcaseSection>

<ShowcaseSection
	code={`<Radio name="plan" value="starter" bind:group={plan}>Starter</Radio>
<Radio name="plan" value="growth" bind:group={plan}>Growth</Radio>
<Radio name="plan" value="scale" disabled bind:group={plan}>Scale</Radio>`}
	description="@zeyolabs/ui/form: one radio option. In a remote form spread f.as('radio', value) onto each, inside <Field group>. Options that share a name form a group, and group holds the selected value, so the options can sit anywhere (a table row, beside other content), not only inside one wrapper. Styled and spaced like Checkbox."
	title="Radio"
>
	<Stack gap="sm">
		<Radio name="plan" value="starter" bind:group={plan}>Starter</Radio>
		<Radio
			name="plan"
			description="Rows with the same value count as one lead."
			value="growth"
			bind:group={plan}
		>
			Growth
		</Radio>
		<Radio name="plan" disabled value="scale" bind:group={plan}>Scale (not available)</Radio>
		<Text color="secondary" size="sm">Selected: {plan}</Text>
	</Stack>
</ShowcaseSection>

<ShowcaseSection
	code={`<InfoTip label="About matching leads">
  Rows with the same value count as the same lead.
</InfoTip>`}
	description="@zeyolabs/ui/popover — a small info icon whose tooltip shows on hover or keyboard focus. Use it for a short explanation next to a label or column header. align='right' makes the tooltip open leftwards, for one placed in the last column."
	title="InfoTip"
>
	<Cluster gap="xs" nowrap>
		<Text>Match leads by</Text>
		<InfoTip label="About matching leads">
			Rows with the same value in this column count as the same lead, so each lead is only added
			once.
		</InfoTip>
	</Cluster>
</ShowcaseSection>

<ShowcaseSection
	code={`<Combobox placeholder="Priority" bind:value={priority}>
  {#each priorityOptions as opt (opt.value)}
    <Option label={opt.label} value={opt.value}>{opt.label}</Option>
  {/each}
</Combobox>`}
	description="@zeyolabs/ui/form — type to filter (fuzzy match). See the dedicated Combobox page for multi-select, header/footer snippets, and form-bound usage; Select's items/getKey/getLabel/getValue array (also on that page) is the non-searchable alternative."
	title="Combobox"
>
	<Combobox placeholder="Priority" bind:value={priority}>
		{#each priorityOptions as opt (opt.value)}
			<Option label={opt.label} value={opt.value}>{opt.label}</Option>
		{/each}
	</Combobox>
</ShowcaseSection>

<ShowcaseSection
	code={`let query = $state('');
let open = $state(false);
const filtered = $derived(
  campaigns.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()))
);

<div style="position: relative;">
  <SearchBar
    defaultValue={query}
    onChange={(v) => { query = v; open = v.trim() !== ''; }}
    placeholder="Search…"
  />
  <Popover align="left" width={296} bind:open>
    {#each filtered as name}<div>{name}</div>{/each}
  </Popover>
</div>

<SearchBar debounce={300} onChange={(v) => (query = v)} placeholder="Debounced (300ms)…" />`}
	description="@zeyolabs/ui/form — an Input with a search icon baked in. onChange is required; SearchBar doesn't own the filter state itself, the parent does. Matches render in a Popover anchored underneath — position: fixed, so it overlays the page instead of inline content that pushes everything else down as the result count changes. For a search that hits the server, pass debounce (ms) so onChange waits until typing stops — the second field uses debounce={300}."
	title="Search"
>
	<div class="search-demo">
		<SearchBar
			defaultValue={campaignSearch}
			onChange={(v) => {
				campaignSearch = v;
				campaignSearchOpen = v.trim() !== '';
			}}
			placeholder="Search campaigns…"
		/>
		<Popover align="left" ariaLabel="Campaign matches" width={296} bind:open={campaignSearchOpen}>
			{#each filteredCampaigns as name (name)}
				<div class="search-result-row">{name}</div>
			{:else}
				<div class="search-result-empty">No campaigns match "{campaignSearch}".</div>
			{/each}
		</Popover>
	</div>
	<div class="search-demo">
		<SearchBar
			debounce={300}
			onChange={(v) => (debouncedSearch = v)}
			placeholder="Debounced (300ms)…"
		/>
		<Text class="mt-2" color="secondary" size="sm">Committed: "{debouncedSearch}"</Text>
	</div>
</ShowcaseSection>

<ShowcaseSection
	code={`<Input bind:value placeholder="Plain text" />
<Input bind:value icon={Mail} placeholder="jane@company.com" type="email" />`}
	description="The plain input: inside a Field it takes field.as(...); on its own a plain bindable value. SearchBar is just this with a Search icon and type='search' baked in. Reach for this for any local-state input a remote form doesn't own (filters, modal-local fields, dynamically-named fields a static Field name can't express)."
	title="Input"
>
	<div class="input-demo">
		<Input placeholder="Plain text" />
		<Input icon={Mail} placeholder="jane@company.com" type="email" bind:value={emailValue} />
	</div>
</ShowcaseSection>

<ShowcaseSection
	code={`<NativeSelect.Root bind:value={plan}>
  <NativeSelect.Placeholder selected>Pick a plan</NativeSelect.Placeholder>
  <NativeSelect.Opt value="free">Free</NativeSelect.Opt>
  <NativeSelect.Opt value="pro">Pro</NativeSelect.Opt>
</NativeSelect.Root>`}
	description="A styled native select: the OS picker on mobile. Options are written like option / optgroup. Use Select or Combobox for search or rich rows."
	title="NativeSelect"
>
	<div class="input-demo">
		<NativeSelect.Root bind:value={nativePlan}>
			<NativeSelect.Placeholder selected>Pick a plan</NativeSelect.Placeholder>
			<NativeSelect.Opt value="free">Free</NativeSelect.Opt>
			<NativeSelect.Opt value="pro">Pro</NativeSelect.Opt>
		</NativeSelect.Root>
	</div>
</ShowcaseSection>

<ShowcaseSection
	code={`<FileInput onSelect={(files) => console.log(files)} variant="button" />
<FileInput onSelect={(files) => console.log(files)} variant="dropzone" />`}
	description="Not wired to a form — reads the file for client-side use (preview, direct upload to R2, …) instead of submitting through FormData."
	title="FileInput"
>
	<div class="filepicker-demo">
		<FileInput onSelect={() => {}} variant="button" />
		<FileInput onSelect={() => {}} variant="dropzone" />
	</div>
</ShowcaseSection>

<style>
	:global(.demo-form) {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-sm);
		width: 100%;
		max-width: 420px;
	}
	.filepicker-demo {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-md);
		width: 100%;
		max-width: 360px;
	}
	.search-demo {
		position: relative;
		width: 100%;
		max-width: 320px;
	}
	.search-result-row {
		padding: var(--spacing-xs) var(--spacing-sm);
		font-size: 12.5px;
		color: var(--tx);
	}
	.search-result-empty {
		padding: var(--spacing-sm);
		font-size: 12px;
		color: var(--txs);
		text-align: center;
	}
	.input-demo {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-sm);
		width: 100%;
		max-width: 320px;
	}
</style>
