# @zeyolabs/ui

Shared Svelte 5 components, form fields (remote-form aware), skeletons, `Boundary`, design
tokens and base CSS for SvelteKit 3 apps. Depends on
`@zeyolabs/kit`.

Published as source (`.svelte` / `.ts` / `.css`, no build step): the consuming app compiles it.

## Install

```
pnpm add -E @zeyolabs/ui @zeyolabs/kit
```

In the app's CSS, import the tokens and let Tailwind scan the components:

```css
@import '@zeyolabs/ui/tokens.css';
@import '@zeyolabs/ui/base.css';
@source "../node_modules/@zeyolabs/ui";
```

The app must enable async Svelte and remote functions in its `vite.config.ts`
(`compilerOptions.experimental.async`, `experimental.remoteFunctions`).

## Showcase

`showcase/` is a SvelteKit app rendering every component live (ui.zeyo.dev).
`pnpm showcase:dev`, `pnpm showcase:build`. It deploys on push to main
(`deploy-showcase.yaml`, with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from the `production` environment, which only `main` can use).

## Versions

A release is a tag. Pushing `vYYYY.M.N` on a commit that is on `main` publishes that version
(`.github/workflows/publish.yaml`); merging to `main` publishes nothing, so dependency bumps and
docs don't make releases. Versions are `YYYY.M.N` in London time: `N` counts that month's releases
and resets each month (`2026.11.7`, `2026.11.8`, then `2026.12.0`). `package.json`'s version in the
repo is not updated. To release the current `main`:

```sh
git fetch --tags origin
month=$(TZ=Europe/London date +%Y.%-m)
last=$(git tag --list "v$month.*" | sed 's/.*\.//' | sort -n | tail -1)
tag="v$month.$(( ${last:--1} + 1 ))"
git tag "$tag" origin/main && git push origin "$tag"
```

Publishing uses npm trusted publishing (no stored token).

## Checks

`pnpm check`: prettier, eslint, and svelte-check through the showcase.
