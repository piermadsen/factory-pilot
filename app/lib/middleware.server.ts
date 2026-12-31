import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { type MiddlewareFunction, redirect } from "react-router";
import { envContext, requestIdContext, supabaseContext, userIdContext } from "./context.server";
import { log } from "./log.server";
import { createSupabase } from "./supabase.server";

type Middleware = MiddlewareFunction<Response>;

/** Logs the matched route pattern, not the URL, because a URL can carry personal data. */
export const logRequest: Middleware = async ({ request, context, pattern }, next) => {
  const start = Date.now();
  const response = await next();
  log("info", "request", {
    requestId: context.get(requestIdContext),
    method: request.method,
    route: pattern,
    status: response.status,
    durationMs: Date.now() - start,
  });
  return response;
};

/** The Content-Security-Policy needs a nonce per page, so entry.server.tsx sets that one. */
export const secureHeaders: Middleware = async (_args, next) => {
  const response = await next();
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "same-origin");
  response.headers.set("Strict-Transport-Security", "max-age=31536000");
  response.headers.set("X-Content-Type-Options", "nosniff");
  return response;
};

/** One client per request, so a refresh token is only used once. */
export const provideSupabase: Middleware = async ({ request, context }, next) => {
  const sessionHeaders = new Headers();
  context.set(supabaseContext, createSupabase(request, context.get(envContext), sessionHeaders));
  const response = await next();
  for (const cookie of sessionHeaders.getSetCookie()) {
    response.headers.append("Set-Cookie", cookie);
  }
  return response;
};

/** Lets only signed-in users through. The token signature is verified, not just read. */
export const requireUser: Middleware = async ({ context }) => {
  const { data, error } = await context.get(supabaseContext).auth.getClaims();
  if (isAuthRetryableFetchError(error)) throw error;
  if (!data) throw redirect("/sign-in");
  context.set(userIdContext, data.claims.sub);
};
