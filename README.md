# factory-pilot

A small task list. People sign up, and each person sees and changes only their own tasks. It exists to test an automated delivery pipeline and to be the starting point for new apps. It is not a product and may be deleted.

Built with TypeScript, React Router, Tailwind, Supabase and Cloudflare Workers.

## Run it

You need Node 26 and, for the database, Docker.

```sh
npm ci
npm run db:start   # local Supabase, applies the migrations
npm run db:env     # writes its address and publishable key to .env
npm run dev
```

Without Docker the app still builds and starts, but signing in needs a Supabase stack. Copy `.env.example` to `.env` and fill in both values.

## Test it

| Command             | Checks                                                               | Needs Docker |
| ------------------- | -------------------------------------------------------------------- | ------------ |
| `npm run typecheck` | Types, after generating the Cloudflare and route types               | No           |
| `npm run lint`      | Lint rules and formatting (`npm run lint:fix` repairs them)          | No           |
| `npm test`          | Validation, logging, configuration and the CI rules                  | No           |
| `npm run db:test`   | Database rules, including that users cannot reach each other's tasks | Yes          |
| `npm run test:e2e`  | The built app in a browser, at desktop size and 375px wide           | Yes          |

Before the first browser run: `npx playwright install chromium`.

Every pull request runs all of these, plus a build, a dependency audit and a secret scan. The `gate` job passes only when every other job passed.

## Change the database

1. Create a migration with `npx supabase migration new <name>`, and enable row level security in it.
2. Add its tests to `supabase/tests/`.
3. Run `npx supabase db reset`, `npm run db:test` and `npm run db:types`, then commit the updated types.

## Deploy it

Deployment is not set up yet. In outline:

1. Create a Supabase project, apply the migrations with `npx supabase db push --remote=<project ref>`, and require email confirmation.
2. Sign in with `npx cf auth login`.
3. Run `npx cf deploy --secrets-file <file>`, where the file sets the two variables in `.env.example`.
4. Check that `/health` returns 200.

## More

[Vision](docs/VISION.md), [architecture](docs/ARCHITECTURE.md), [decisions](docs/DECISIONS.md) and [current state](docs/STATE.md).
