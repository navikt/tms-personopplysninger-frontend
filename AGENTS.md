# personopplysninger

Astro 7 SSR app where people see and change the personal data Nav holds about them (`nav.no/person/personopplysninger`), in nb, nn and en. React 18, Aksel 7 (`--a-*` tokens), TypeScript 5, pnpm 10, Node 24.

## Commands

- Install: `pnpm install`. The `@navikt` packages need a GitHub token with `read:packages` in `~/.npmrc`; if install fails on auth, stop and ask.
- Dev: `pnpm run dev`, served at `http://localhost:4321/person/personopplysninger/nb/`. Mocks run inside it through `@navikt/astro-mocks` (routes in `src/mocks/mocks.ts`, data in `src/mocks/fixtures`); there is no separate mock server.
- Before you say a change is done: `pnpm run verify` (Biome, `astro check`, unit tests in `test/unittest`). A test that renders an `.astro` file must be named `*.astro.test.ts`.
- When a page or visible text changed: `pnpm run test:e2e`. The Playwright specs in `test/integration` cover browser flows and accessibility (axe), and start the dev server themselves. Needs `pnpm run test:e2e:install` the first time.
- Two unit tests compare against stored snapshots. Read the diff before updating one; use Vitest's `-u` only when the change is intended.

## Rules

- Use the `astro` skill before editing `.astro`, `.tsx`, `.ts` or `.css` files. If `/astro` or `/commit` is missing, tell the developer to trust this folder in Copilot CLI and start a new session.
- This repo is on Aksel 7 and React 18; do not use Aksel 8 or React 19 APIs. Where the skill and the code here differ, follow the code here: CSS follows `src/shared/styles/CONVENTIONS.md` (`classnames`, `:global(.navds-*)`, spacing as `--a-spacing-*`), forms use `useState` and react-hook-form, pages fetch with `hentFraApi` and no `server:defer`, and log messages are Norwegian.
- Ask first before changing authentication (`src/middleware.ts`, `@navikt/astro-auth`), TokenX token exchange and its local bypass (`src/shared/utils/server/oboToken.ts`, `Astro.locals.token`), `astro.config.mjs` (except a new `env.schema` entry), the redirect allowlist in `src/shared/utils/client/redirects.ts`, or anything that logs personal data, and before adding a dependency.
- Localized pages are in `src/pages/[locale]/`, their sections in vertical slices under `src/features/<feature>/` (components, text, types, utils and styles for one feature live together), components used by more than one feature in `src/shared/<component>/`. A feature must not import components from another feature; move them to `src/shared/` instead. Calls made on the server with the exchanged token go through `src/shared/utils/server/`; calls from the browser go through `src/shared/utils/client/apiClient.ts`.
- New visible text goes in nb, nn and en as `text.key[language]`, in the nearest `*Text.ts` file or `src/shared/language/text.ts`. Leave old hardcoded strings alone.
- Import across folders with the `@src/` alias (`src/`).
