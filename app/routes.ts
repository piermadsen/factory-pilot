import { index, layout, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  // Every route that needs a signed-in user goes inside this layout.
  layout("routes/protected.tsx", [index("routes/tasks.tsx")]),
  route("sign-in", "routes/sign-in.tsx"),
  route("sign-up", "routes/sign-up.tsx"),
  route("sign-out", "routes/sign-out.ts"),
  route("health", "routes/health.ts"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
