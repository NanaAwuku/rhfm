import { Button, Container, ScrollProgress } from "@rhfm/ui";
import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
} from "react-router";

import { SiteFooter } from "./components/site-footer";
import { SiteHeader } from "./components/site-header";
import { QueryProvider } from "./lib/query";

import "./app.css";

export function links() {
  return [{ rel: "icon", href: "/assets/favicon.png", type: "image/png" }];
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GH">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#020814" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-screen bg-mist-50">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const location = useLocation();
  const overlay = location.pathname === "/";

  return (
    <QueryProvider>
      <ScrollProgress />

      <div className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-navy-900 focus:px-5 focus:py-3 focus:text-sm focus:text-white"
        >
          Skip to content
        </a>

        <SiteHeader />

        <main id="main" className={overlay ? "flex-1" : "flex-1 pt-20 lg:pt-24"}>
          <Outlet />
        </main>

        <SiteFooter />
      </div>
    </QueryProvider>
  );
}

export function ErrorBoundary({ error }: { error: unknown }) {
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <Container className="flex min-h-[80vh] flex-col items-center justify-center py-32 text-center">
      <p className="numeral text-7xl font-semibold text-mist-300">
        {isRouteErrorResponse(error) ? error.status : "Error"}
      </p>
      <h1 className="display mt-6 text-4xl font-semibold sm:text-5xl">
        {isNotFound ? "Page not found" : "Something went wrong"}
      </h1>
      <p className="mt-5 max-w-md text-lg text-ink-500">
        {isNotFound
          ? "That page has moved or never existed. The links below should get you back on track."
          : "An unexpected error stopped this page from loading. Please try again in a moment."}
      </p>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button size="lg" onClick={() => window.location.assign("/")}>
          Back to home
        </Button>
        <Link to="/contact">
          <Button variant="secondary" size="lg">
            Contact us
          </Button>
        </Link>
      </div>

      {import.meta.env.DEV && error instanceof Error ? (
        <pre className="mt-12 max-w-2xl overflow-x-auto rounded-lg bg-ink-900 p-5 text-left text-xs text-mist-200">
          {error.stack}
        </pre>
      ) : null}
    </Container>
  );
}
