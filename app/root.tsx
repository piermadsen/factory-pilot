import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import type { Route } from "./+types/root";
import "./app.css";
import { logRequest, provideSupabase, secureHeaders } from "./lib/middleware.server";

export const middleware: Route.MiddlewareFunction[] = [logRequest, secureHeaders, provideSupabase];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <Meta />
        <Links />
      </head>
      <body className="bg-slate-50 text-slate-900">
        <div className="mx-auto min-h-dvh max-w-xl px-4 py-8">{children}</div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;
  const title = isNotFound ? "Page not found" : "Something went wrong";
  return (
    <main>
      <title>{title}</title>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2">
        {isNotFound
          ? "There is nothing at this address."
          : "The problem is on our side. Please try again in a moment."}
      </p>
      <Link to="/" reloadDocument className="mt-4 inline-block py-3 text-blue-700 underline">
        Go to your tasks
      </Link>
    </main>
  );
}
