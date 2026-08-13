import type { Config } from "@react-router/dev/config";

const STATIC_ROUTES = [
  "/",
  "/history",
  "/leadership",
  "/events",
  "/sermons",
  "/testimonies",
  "/branches",
  "/gallery",
  "/contact",
];

async function detailRoutes(): Promise<string[]> {
  try {
    const { db } = await import("../../packages/api/src/mocks/db");
    return [
      ...db.branches.map((branch) => `/branches/${branch.slug}`),
      ...db.sermons.map((sermon) => `/sermons/${sermon.slug}`),
      ...db.events.map((event) => `/events/${event.slug}`),
    ];
  } catch {
    return [];
  }
}

export default {
  ssr: false,
  async prerender() {
    return [...STATIC_ROUTES, ...(await detailRoutes())];
  },
} satisfies Config;
