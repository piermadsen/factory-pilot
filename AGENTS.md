# factory-pilot

A task list where each user manages only their own tasks. It proves a delivery pipeline and is the template for new apps, so keep it minimal. This repo is public.

- Find your way with `docs/ARCHITECTURE.md`. Read `docs/STATE.md` before starting, and update it when the state changes.
- To run or check the app, use the `verify-app` skill in `.claude/skills/`.
- Before finishing: `npm run typecheck`, `npm run lint`, `npm test`. The database and browser tests need Docker. Without it, rely on the pull request run and say so.

## Rules

- A page that needs a user goes inside `routes/protected.tsx`. Its queries filter by the user ID, and its table has row level security with tests for a second user.
- Validate all form input on the server with a schema in `app/lib/validation.server.ts`.
- Log only through `app/lib/log.server.ts`. Never log secrets, personal data or error messages.
- Never edit `app/lib/database.types.ts` by hand. Use `npm run db:types`.
- Never weaken, skip or delete a check to make it pass. Changes under `.github/` need a human reviewer.
- Never commit secrets, personal details or internal names.
