import type { ListParams } from "./types";

export const queryKeys = {
  regions: {
    all: ["regions"] as const,
    detail: (slug: string) => ["regions", "detail", slug] as const,
  },
  branches: {
    all: ["branches"] as const,
    list: (params?: ListParams) => ["branches", "list", params ?? {}] as const,
    detail: (slug: string) => ["branches", "detail", slug] as const,
  },
  leaders: {
    all: ["leaders"] as const,
    list: (params?: ListParams) => ["leaders", "list", params ?? {}] as const,
  },
  sermons: {
    all: ["sermons"] as const,
    list: (params?: ListParams) => ["sermons", "list", params ?? {}] as const,
    featured: () => ["sermons", "featured"] as const,
    latest: () => ["sermons", "latest"] as const,
    detail: (slug: string) => ["sermons", "detail", slug] as const,
  },
  events: {
    all: ["events"] as const,
    list: (params?: ListParams) => ["events", "list", params ?? {}] as const,
    upcoming: () => ["events", "upcoming"] as const,
    detail: (slug: string) => ["events", "detail", slug] as const,
  },
  testimonies: {
    all: ["testimonies"] as const,
    list: (params?: ListParams) => ["testimonies", "list", params ?? {}] as const,
    featured: () => ["testimonies", "featured"] as const,
  },
  gallery: {
    all: ["gallery"] as const,
    list: (params?: ListParams) => ["gallery", "list", params ?? {}] as const,
  },
  slides: { all: ["slides"] as const },
  settings: { all: ["settings"] as const },
  users: {
    all: ["users"] as const,
    list: (params?: ListParams) => ["users", "list", params ?? {}] as const,
  },
  contact: {
    all: ["contact-messages"] as const,
    list: (params?: ListParams) => ["contact-messages", "list", params ?? {}] as const,
  },
  dashboard: { stats: ["dashboard", "stats"] as const },
  auth: { me: ["auth", "me"] as const },
} as const;
