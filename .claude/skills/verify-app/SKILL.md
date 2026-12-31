---

name: verify-app
description: Run the factory-pilot app and check that it really works, locally or through the pull request run. Use after changing pages, forms, sign-in, the database or CI, and before saying a change is done.
---

# Verify the app

Passing types and unit tests do not show that the app works. Check the behavior you changed in the running app.

## With Docker

```sh
npm ci
npm run db:start && npm run db:env
npm run db:test
npx playwright install chromium
npm run test:e2e
```

To look at it yourself, run `npm run build && npm run preview -- --port 4173` and open http://localhost:4173. Sign up with any `@example.com` address. No email is sent and no confirmation is needed. Stop the stack with `npm run db:stop`.

## Without Docker

Signing in and tasks need Supabase, so only the public pages work:

1. Copy `.env.example` to `.env`. Set `SUPABASE_URL=http://127.0.0.1:54321` and any text as the key.
2. Build and preview as above. `/sign-in`, `/sign-up` and an unknown address should load. `/health` returns 503, which is correct here.
3. Push the branch and let the pull request run check the rest. The `e2e` job uploads `playwright-report`, with a screenshot of every test at both sizes. Download it with `gh run download <run-id> --name playwright-report` and look at the pages you changed.

Report which checks ran locally and which ran in the pull request.

## What to check

| Changed                 | Confirm                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------- |
| A page                  | Works at 375px wide, with the keyboard alone, and has no accessibility violations     |
| A form                  | Bad input shows a clear message and saves nothing                                     |
| Anything with user data | A second user cannot see it, or change it by sending the request directly             |
| The database            | `npm run db:test` passes and `npm run db:types` leaves no diff                        |
| Errors or logs          | Preview output is one JSON line per event, with no addresses, form values or messages |

Add a test in `e2e/` for any new behavior a user can see.

## When something fails

- **`gate` is red:** open it to see each job's result, then fix the job that failed.
- **`database` fails on generated types:** the log shows the difference. Run `npm run db:types`, or apply that difference if you have no Docker.
- **"Missing or invalid environment variables":** `.env` is missing or incomplete. Rebuild after changing it, because the build copies it for preview.
