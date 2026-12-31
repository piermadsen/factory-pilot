import { envContext } from "~/lib/context.server";
import type { Route } from "./+types/health";

/** Reports whether this app and the Supabase services behind it can answer. */
export async function loader({ context }: Route.LoaderArgs) {
  const env = context.get(envContext);
  const isHealthy = await fetch(new URL("/auth/v1/health", env.SUPABASE_URL), {
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY },
    signal: AbortSignal.timeout(3000),
  }).then(
    (response) => response.ok,
    () => false,
  );
  return Response.json(
    { status: isHealthy ? "ok" : "unavailable" },
    { status: isHealthy ? 200 : 503 },
  );
}
