# State

Last updated 2026-12-31.

## Working

- The app: sign-up, sign-in, sign-out, and create, complete, reopen and delete tasks, at desktop size and 375px wide.
- Separation between users, tested in the database and by sending direct requests as a second user.
- Pull request checks. `gate` passes only when every other job succeeds, and a deliberate failing test turned it red.

## Not done

- `gate` does not block merges yet, because `main` has no branch protection.
- Nothing is deployed. There is no hosted Supabase project or Cloudflare Worker.
- There is no error monitoring. It is planned for the first launch.
- The limits listed in [DECISIONS.md](DECISIONS.md) are open.

## Next

1. Add branch protection on `main` that requires `gate`.
2. Create a staging environment, deploy to it and check `/health`.
