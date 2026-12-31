# Architecture

One Cloudflare Worker renders the pages and handles every form. The browser never talks to Supabase.

```
browser -> Worker (React Router) -> Supabase Auth
                                 -> Supabase Data API -> Postgres with row level security
```

## Where things are

| Path                      | Holds                                                                    |
| ------------------------- | ------------------------------------------------------------------------ |
| `workers/app.ts`          | Worker entry. Validates the environment and gives the request an ID      |
| `app/root.tsx`            | Page shell, error page, and middleware for logs, headers and the session |
| `app/routes.ts`           | Every route. Those that need a user sit inside `routes/protected.tsx`    |
| `app/lib/*.server.ts`     | Server-only code. The build fails if browser code imports it             |
| `app/lib/tasks.server.ts` | All task queries                                                         |
| `supabase/migrations/`    | The schema, grants and policies                                          |
| `supabase/tests/`, `e2e/` | Database and browser tests                                               |

## A request

1. Root middleware starts the request log, sets security headers and creates one Supabase client from the session cookie.
2. For protected routes, `requireUser` verifies the signature on the session token, then stores the user ID or redirects to `/sign-in`.
3. The route validates form data with Zod and calls a function in `tasks.server.ts`, which filters by that user ID.
4. Postgres applies row level security to the same query, using the user's own token.

## Security boundaries

- **Between users:** steps 3 and 4 enforce ownership separately, so one mistake does not expose data. The app has no key that bypasses row level security.
- **Session:** the cookie is `HttpOnly`, `SameSite=Lax` and, over HTTPS, `Secure`. React Router refuses forms posted from another site.
- **Page:** a content security policy allows only the app's own scripts.
- **Logs:** `log.server.ts` writes a fixed list of fields. Addresses, form values and error messages are left out because they can hold personal data. Each error shares a request ID with its request.

## Health

`/health` returns 200 when the app is configured and Supabase Auth answers, and 503 otherwise. It does not query the database.
