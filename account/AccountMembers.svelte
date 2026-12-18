<script lang="ts">
	import Trash from '@lucide/svelte/icons/trash';
	import UserPlus from '@lucide/svelte/icons/user-plus';
	import { toast } from 'svelte-sonner';

	import type { AccountMembersApi } from './types';

	import Badge from '../badge/Badge.svelte';
	import Boundary from '../boundary/Boundary.svelte';
	import Card from '../card/Card.svelte';
	import Button from '../form/Button.svelte';
	import Field from '../form/Field.svelte';
	import Form from '../form/Form.svelte';
	import { isLoading } from '../form/isLoading';
	import Input from '../form/primitives/Input.svelte';
	import Option from '../form/primitives/Option.svelte';
	import Select from '../form/primitives/Select.svelte';
	import SelectPlaceholder from '../form/primitives/SelectPlaceholder.svelte';
	import SkeletonText from '../skeleton/SkeletonText.svelte';
	import Span from '../text/Span.svelte';
	import Title from '../text/Title.svelte';

	/**
	 * Members of the request's account: who is in it, with which policy,
	 * pending invites, and an invite form. Controls appear only when the caller's policy allows
	 * them; the server checks again on every change.
	 */
	let { api, title = 'Members' }: { api: AccountMembersApi; title?: string } = $props();

	type PolicyOption = { key: string; name: string };

	const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });

	async function run(work: () => Promise<unknown>, done?: string) {
		try {
			await work();
			if (done) toast.success(done);
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Something went wrong');
		}
	}
</script>

<Boundary message="Could not load the members.">
	{const data = $derived(await api.members())}
	{const assignable = $derived(
		data.policies.filter((p) => p.key !== 'owner' || data.me.policy === 'owner') as PolicyOption[]
	)}
	{const policyName = (key: string) => data.policies.find((p) => p.key === key)?.name ?? key}

	<Card gap="sm" padding="md">
		<Title level={2} size="xs">{title}</Title>
		<ul class="account-list">
			{#each data.members as member (member.userId)}
				<li>
					<div class="who">
						<Span bold>{member.name}</Span>
						<Span color="tertiary" size="sm">{member.email}</Span>
					</div>
					{#if data.can.manage && member.userId !== data.me.userId && (member.policy !== 'owner' || data.me.policy === 'owner')}
						<Select
							class="policy"
							onchange={(policy) =>
								policy &&
								policy !== member.policy &&
								run(() => api.setPolicy({ policy, userId: member.userId }), 'Policy changed')}
							placeholder="Policy"
							value={member.policy}
						>
							{#each assignable as p (p.key)}
								<Option value={p.key}>{p.name}</Option>
							{/each}
						</Select>
						<Button
							aria-label="Remove {member.email}"
							icon
							onclick={() =>
								run(() => api.remove({ userId: member.userId }), `Removed ${member.email}`)}
							size="sm"
							variant="ghost-destructive"
						>
							<Trash size={13} />
						</Button>
					{:else}
						<Badge color={member.policy === 'owner' ? 'purple' : 'secondary'}>
							{policyName(member.policy)}
						</Badge>
					{/if}
				</li>
			{/each}
		</ul>

		{#if data.invites.length}
			<Title level={3} size="xs">Pending invitations</Title>
			<ul class="account-list">
				{#each data.invites as invite (invite.email)}
					<li>
						<div class="who">
							<Span bold>{invite.email}</Span>
							<Span color="tertiary" size="sm">
								{policyName(invite.policy)}, expires {day.format(invite.expiresAt)}
							</Span>
						</div>
						{#if data.can.invite}
							<Button
								onclick={() => run(() => api.revoke({ email: invite.email }), 'Invitation revoked')}
								size="sm"
								variant="ghost"
							>
								Revoke
							</Button>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}

		{#if data.can.invite}
			<Form class="account-invite" form={api.invite} schema={api.inviteSchema}>
				<Field field={api.invite.fields.email} label="Invite by email">
					<Input
						{...api.invite.fields.email.as('email')}
						autocomplete="email"
						placeholder="name@example.com"
					/>
				</Field>
				<Field field={api.invite.fields.policy} label="Policy">
					<Select {...api.invite.fields.policy.as('select')}>
						<SelectPlaceholder>Choose a policy</SelectPlaceholder>
						{#each assignable as p (p.key)}
							<Option value={p.key}>{p.name}</Option>
						{/each}
					</Select>
				</Field>
				<Button loading={isLoading(api.invite)} type="submit">
					<UserPlus size={14} /> Invite
				</Button>
			</Form>
		{/if}
	</Card>

	{#snippet pending()}
		<SkeletonText lines={5} />
	{/snippet}
</Boundary>

<style>
	.account-list {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.account-list li {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 0;
		border-top: 1px solid var(--bds);
	}
	.who {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.account-list :global(.policy) {
		width: 160px;
	}
	:global(form.account-invite) {
		display: grid;
		grid-template-columns: 2fr 1fr auto;
		gap: 8px;
		align-items: end;
		padding-top: 8px;
		border-top: 1px solid var(--bds);
	}
	@media (max-width: 640px) {
		:global(form.account-invite) {
			grid-template-columns: 1fr;
		}
	}
</style>
