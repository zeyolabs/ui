# CLAUDE.md

@docs/typography.md
@docs/forms.md

`@zeyolabs/ui`: shared, project-agnostic Svelte 5 components for SvelteKit 3 apps.
`showcase/` is the live component reference.

- Nothing project-specific goes here: no brand colours (apps map their brand onto the tokens),
  no site names, no app code. The showcase stays brand-neutral.
- Shipped as source: `exports`/`files` must cover every public file; components import their
  `.svelte`/`.ts` siblings and `@zeyolabs/kit`, never an app.
- Svelte 5 runes only. Remote forms (Kit 3): every control renders from
  `form.fields.<name>.as(...)`, including hidden inputs and submit buttons; a hand-written `name`
  is rejected (`form_field_unbound`).
- Async Svelte: components may `await` in markup; `svelte.config.js` at the root exists only so
  svelte-check and editors compile them with `experimental.async`.
- Dependency versions are exact; `svelte`, `@sveltejs/kit` and `@zeyolabs/kit` are peers.
- A release is a `vYYYY.M.N` tag on `main` (see README): merging publishes nothing. Never publish by
  hand, and only tag when the user asks.
