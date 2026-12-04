import type { RemoteCommand, RemoteForm, RemoteQueryFunction } from '$app/server';
import type { StandardSchemaV1 } from '@standard-schema/spec';
import type { FormResult } from '@zeyolabs/kit/utils/form';

/** What the app's login page `load` returns for `SignIn`. */
export type SignInData = {
	/** The Cloudflare Access email, when Access sits in front. */
	accessEmail: null | string;
	/** True once a code has been emailed, which shows the code step. */
	codeSent: boolean;
	error: null | string;
	/** Where to go after signing in (a same-site path). */
	next: string;
	/** The `action` the Turnstile widget is rendered with. */
	turnstileAction: string;
	/** Null when the app has no Turnstile. */
	turnstileSiteKey: null | string;
};

/** What the app's account page `load` returns for `Passkeys`. */
export type PasskeysData = {
	/** Whether adding a passkey is allowed now without signing in again. */
	fresh: boolean;
	passkeys: {
		createdAt: number;
		id: string;
		lastUsedAt: null | number;
		name: string;
	}[];
};

/** What the app's invite page `load` returns for `InviteAccept`. */
export type InviteData = {
	error: null | string;
	invite: null | { accountName: string; email: string };
	signedInAs: null | string;
	token: string;
};

export type AccountPolicy = {
	builtIn: boolean;
	key: string;
	name: string;
	permissions: readonly string[];
};

/** What the app's members query returns for `AccountMembers` and `AccountPolicies`. */
export type AccountMembersData = {
	account: { id: number; name: string; slug: string };
	can: { invite: boolean; manage: boolean; managePolicies: boolean };
	invites: { email: string; expiresAt: number; policy: string }[];
	me: { policy: string; userId: number };
	members: { email: string; joinedAt: number; name: string; policy: string; userId: number }[];
	permissions: string[];
	policies: AccountPolicy[];
};

type InviteInput = { email: string; policy: string };
type PolicyInput = { key: string; name: string; permissions: string[] };

/** The app's remote functions behind `AccountMembers`. */
export type AccountMembersApi = {
	invite: RemoteForm<InviteInput, FormResult<void>>;
	inviteSchema: StandardSchemaV1<InviteInput, unknown>;
	members: RemoteQueryFunction<void, AccountMembersData>;
	remove: RemoteCommand<{ userId: number }, Promise<void>>;
	revoke: RemoteCommand<{ email: string }, Promise<void>>;
	setPolicy: RemoteCommand<{ policy: string; userId: number }, Promise<void>>;
};

/** The app's remote functions behind `AccountPolicies`. */
export type AccountPoliciesApi = {
	deletePolicy: RemoteCommand<{ key: string }, Promise<void>>;
	members: RemoteQueryFunction<void, AccountMembersData>;
	savePolicy: RemoteForm<PolicyInput, FormResult<void>>;
	savePolicySchema: StandardSchemaV1<PolicyInput, unknown>;
};
