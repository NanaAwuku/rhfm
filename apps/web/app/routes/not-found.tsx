import { Container, Section } from "@rhfm/ui";
import { Link } from "react-router";

import { pageMeta } from "../lib/seo";

export function meta() {
  return pageMeta({
    title: "Page not found",
    description: "That page doesn't exist. Here are some places you might have been heading.",
  });
}

const SUGGESTIONS = [
  { to: "/branches", label: "Our branches" },
  { to: "/sermons", label: "Sermons" },
  { to: "/events", label: "Events" },
  { to: "/history", label: "Our history" },
  { to: "/contact", label: "Contact us" },
];

export default function NotFound() {
  return (
    <Section>
      <Container className="flex min-h-[55vh] flex-col items-center justify-center text-center">
        <p className="font-display text-6xl font-bold text-mist-300">404</p>
        <h1 className="mt-4 text-3xl font-semibold">We couldn't find that page</h1>
        <p className="mt-4 max-w-md text-ink-500">
          It may have moved, or the link might have a typo in it. Try one of these instead.
        </p>

        <ul className="mt-8 flex flex-wrap justify-center gap-2">
          {SUGGESTIONS.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="inline-flex h-10 items-center rounded-md bg-mist-200 px-4 text-sm font-medium text-ink-700 transition-colors hover:bg-mist-300"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
