# Decisions

All dated 2026-12-31.

**React Router on Cloudflare Workers with Supabase.** The approved default stack for new apps. The versions are the current major releases: React Router 8, the Cloudflare Vite plugin 2 with `cloudflare.config.ts`, and TypeScript 7.

**Biome for linting and formatting, not ESLint and Prettier.** typescript-eslint does not support TypeScript 7 yet, and the usual accessibility plugin does not support ESLint 10. Biome covers types, React and accessibility in one dependency. Its check for unhandled promises is still experimental.

**The browser never talks to Supabase.** Everything goes through the Worker, so there is one place to check access and validate input, and scripts cannot read the session. The cost is no live updates.

**Ownership is checked in the app and in the database.** Row level security is the real boundary. The filter in each query is a second check and helps the database use its index.

**Column grants on `tasks`.** Users can insert only `user_id` and `title`, and update only `is_done`. A new editable column needs its own grant.

**Tests run the production build.** Playwright uses the built app in the Workers runtime, with no retries, so flaky tests stay visible.

**CI checks its own rules.** `ci.test.ts` fails if a job is missing from `gate`, an action is not pinned to a commit, or the workflow gains secrets or write access. A pull request can still edit that test, so changes under `.github/` need a human reviewer.

**`ws` is overridden in `package.json`.** Cloudflare's local tooling pins a version with known vulnerabilities. Remove the override once `npm audit` passes without it.

## Known limits

- Supabase limits sign-in attempts by IP address. It sees the Worker's address, not the visitor's, so all visitors share one limit. Settle this before real use.
- There is no password reset.
- Email confirmation is off in the local and CI stack, so the "check your email" path is not covered by a browser test.
