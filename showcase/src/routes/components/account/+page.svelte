<script lang="ts">
	import AuthCard from '@zeyolabs/ui/account/AuthCard.svelte';
	import InviteAccept from '@zeyolabs/ui/account/InviteAccept.svelte';
	import Passkeys from '@zeyolabs/ui/account/Passkeys.svelte';
	import SignIn from '@zeyolabs/ui/account/SignIn.svelte';
	import PageHero from '@zeyolabs/ui/page-hero/PageHero.svelte';

	import ShowcaseSection from '#lib/showcase/ShowcaseSection.svelte';

	const login = {
		accessEmail: null,
		codeSent: false,
		error: null,
		next: '/',
		turnstileAction: 'sign-in',
		turnstileSiteKey: null,
	};
	const day = 24 * 60 * 60 * 1000;
	const passkeys = [
		{ createdAt: Date.now() - 30 * day, id: 'a', lastUsedAt: Date.now() - day, name: 'MacBook' },
		{ createdAt: Date.now() - 3 * day, id: 'b', lastUsedAt: null, name: 'iPhone' },
	];
	const invite = {
		error: null,
		invite: { accountName: 'Example Shop', email: 'sam@example.com' },
		signedInAs: 'sam@example.com',
		token: 'demo',
	};
</script>

<svelte:head>
	<title>Account — Zeyo UI</title>
</svelte:head>

<PageHero
	eyebrow="Components"
	sub="The sign-in, invite and passkey pages. Each takes the data the app's page load returns, and the passkey client talks to the app's /auth/passkey routes."
	title="Account"
/>

<ShowcaseSection
	code={`<AuthCard title="Example Shop admin" accent>
	<SignIn {data} intro="Sign in with a passkey or an emailed code." />
</AuthCard>`}
	description="Passkey where the browser has one, else an emailed code. Errors and the code step come from the load."
	title="Sign in"
>
	<AuthCard accent title="Example Shop admin">
		<SignIn data={login} intro="Sign in with a passkey or an emailed code." />
	</AuthCard>
</ShowcaseSection>

<ShowcaseSection
	code={`<SignIn data={{ ...data, codeSent: true }} />`}
	description="After the email form, the code step: one field drawn as six boxes, so paste and autofill from the email work. It submits itself when the last character lands."
	title="Sign in: code"
>
	<AuthCard accent title="Example Shop admin">
		<SignIn data={{ ...login, codeSent: true }} />
	</AuthCard>
</ShowcaseSection>

<ShowcaseSection
	code={`<InviteAccept {data} accent />`}
	description="Who is invited to which account, or why the invitation can't be accepted."
	title="Invitation"
>
	<InviteAccept accent data={invite} />
</ShowcaseSection>

<ShowcaseSection
	code={`<Passkeys fresh={data.fresh} passkeys={data.passkeys} />`}
	description="List, remove and add passkeys. Adding one needs a recent sign-in."
	title="Passkeys"
>
	<div style="width: 100%; max-width: 36rem;">
		<Passkeys fresh={false} {passkeys} />
	</div>
</ShowcaseSection>
