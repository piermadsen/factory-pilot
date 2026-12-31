import { Form, Outlet } from "react-router";
import { quietButtonClass } from "~/components/styles";
import { requireUser } from "~/lib/middleware.server";
import type { Route } from "./+types/protected";

export const middleware: Route.MiddlewareFunction[] = [requireUser];

// Without a loader, moving between child routes in the browser could skip the middleware.
export function loader() {
  return null;
}

export default function Protected() {
  return (
    <>
      <header className="flex justify-end">
        <Form method="post" action="/sign-out">
          <button type="submit" className={quietButtonClass}>
            Sign out
          </button>
        </Form>
      </header>
      <Outlet />
    </>
  );
}
