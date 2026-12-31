import { createRequestHandler, RouterContextProvider } from "react-router";
import { envContext, requestIdContext } from "~/lib/context.server";
import { parseEnv } from "~/lib/env.server";

const handleRequest = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE,
);

export default {
  fetch(request, env) {
    const context = new RouterContextProvider();
    context.set(envContext, parseEnv(env));
    // Set here, not in middleware, because some requests are rejected before middleware runs.
    context.set(requestIdContext, request.headers.get("cf-ray") ?? crypto.randomUUID());
    return handleRequest(request, context);
  },
} satisfies ExportedHandler<Env>;
