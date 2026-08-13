import { Container } from "@rhfm/ui";
import type { ReactNode } from "react";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";

import { QueryProvider } from "./lib/query";

import "./app.css";

export function meta() {
  return [
    { title: "RHFM Admin" },
    { name: "robots", content: "noindex, nofollow" },
  ];
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-screen bg-mist-100">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <QueryProvider>
      <Outlet />
    </QueryProvider>
  );
}

export function ErrorBoundary({ error }: { error: unknown }) {
  const status = isRouteErrorResponse(error) ? error.status : null;

  return (
    <Container className="flex min-h-screen flex-col items-center justify-center py-24 text-center">
      <p className="text-xs font-semibold tracking-[0.18em] text-gold-600 uppercase">
        {status ?? "Error"}
      </p>
      <h1 className="mt-3 text-3xl font-semibold">
        {status === 404 ? "Page not found" : "Something went wrong"}
      </h1>
      <p className="mt-4 max-w-md text-ink-500">
        {status === 404
          ? "That admin page doesn't exist."
          : "An unexpected error stopped this page from loading."}
      </p>
      <a
        href="/"
        className="mt-8 inline-flex h-10 items-center rounded-md bg-navy-700 px-5 text-sm font-medium text-mist-50 hover:bg-navy-800"
      >
        Back to dashboard
      </a>

      {import.meta.env.DEV && error instanceof Error ? (
        <pre className="mt-10 max-w-3xl overflow-x-auto rounded-md bg-ink-900 p-4 text-left text-xs text-mist-200">
          {error.stack}
        </pre>
      ) : null}
    </Container>
  );
}
