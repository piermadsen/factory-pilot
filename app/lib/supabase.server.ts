import { createServerClient, parseCookieHeader, serializeCookieHeader } from "@supabase/ssr";
import type { Database } from "./database.types";
import type { AppEnv } from "./env.server";

export type Supabase = ReturnType<typeof createSupabase>;

/**
 * Creates the Supabase client for one request, acting as the signed-in user.
 * Refreshed session cookies are written to `responseHeaders`.
 */
export function createSupabase(request: Request, env: AppEnv, responseHeaders: Headers) {
  return createServerClient<Database>(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    // No browser code talks to Supabase, so scripts never need the session.
    cookieOptions: { httpOnly: true, secure: new URL(request.url).protocol === "https:" },
    cookies: {
      getAll: () => parseCookieHeader(request.headers.get("Cookie") ?? ""),
      setAll(cookies, cacheHeaders) {
        for (const { name, value, options } of cookies) {
          responseHeaders.append("Set-Cookie", serializeCookieHeader(name, value, options));
        }
        for (const [name, value] of Object.entries(cacheHeaders)) {
          responseHeaders.set(name, value);
        }
      },
    },
  });
}
