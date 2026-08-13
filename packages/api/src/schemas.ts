import { z } from "zod";

export const regionRefSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  slug: z.string(),
});

export const branchRefSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  slug: z.string(),
});

export const regionSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  slug: z.string(),
  branches_count: z.number().int(),
  sort_order: z.number().int(),
});

export const branchSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  slug: z.string(),
  region: regionRefSchema,
  pastors: z.array(z.string()),
  location: z.string(),
  digital_address: z.string().nullable(),
  phones: z.array(z.string()),
  email: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  image_url: z.string().nullable(),
  is_headquarters: z.boolean(),
  service_times: z.array(
    z.object({ label: z.string(), day: z.string(), starts_at: z.string() }),
  ),
  sort_order: z.number().int(),
});

export const leaderSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  title: z.string(),
  category: z.enum(["executive", "regional", "assembly"]),
  photo_url: z.string().nullable(),
  bio: z.string().nullable(),
  email: z.string().nullable(),
  branch: branchRefSchema.nullable(),
  sort_order: z.number().int(),
});

export const sermonSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  slug: z.string(),
  preacher: z.string(),
  series: z.string().nullable(),
  scripture_reference: z.string().nullable(),
  summary: z.string(),
  body: z.string().nullable(),
  audio_url: z.string().nullable(),
  video_url: z.string().nullable(),
  thumbnail_url: z.string().nullable(),
  duration_seconds: z.number().int().nullable(),
  branch: branchRefSchema.nullable(),
  preached_at: z.string(),
  published_at: z.string().nullable(),
  is_featured: z.boolean(),
  tags: z.array(z.string()),
  created_at: z.string(),
  updated_at: z.string(),
});

export const eventSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  category: z.enum([
    "convention",
    "crusade",
    "service",
    "prayer",
    "youth",
    "outreach",
    "training",
  ]),
  branch: branchRefSchema.nullable(),
  location: z.string(),
  starts_at: z.string(),
  ends_at: z.string().nullable(),
  is_all_day: z.boolean(),
  image_url: z.string().nullable(),
  registration_url: z.string().nullable(),
  published_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const testimonySchema = z.object({
  id: z.number().int(),
  name: z.string(),
  occupation: z.string().nullable(),
  body: z.string(),
  scripture_reference: z.string().nullable(),
  photo_url: z.string().nullable(),
  branch: branchRefSchema.nullable(),
  is_featured: z.boolean(),
  published_at: z.string().nullable(),
  created_at: z.string(),
});

export const imageCreditSchema = z.object({
  author: z.string(),
  license: z.string(),
  source: z.string(),
});

export const galleryImageSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  caption: z.string().nullable(),
  image_url: z.string(),
  album: z.string(),
  credit: imageCreditSchema.nullable(),
  taken_at: z.string().nullable(),
  sort_order: z.number().int(),
});

export const slideSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  subtitle: z.string().nullable(),
  image_url: z.string(),
  cta_label: z.string().nullable(),
  cta_url: z.string().nullable(),
  credit: imageCreditSchema.nullable(),
  is_active: z.boolean(),
  sort_order: z.number().int(),
});

export const themeOfYearSchema = z.object({
  year: z.number().int(),
  title: z.string(),
  scripture_reference: z.string(),
  scripture_text: z.string().nullable(),
});

export const settingsSchema = z.object({
  church_name: z.string(),
  short_name: z.string(),
  logo_url: z.string().nullable(),
  favicon_url: z.string().nullable(),
  tagline: z.string(),
  theme_of_year: themeOfYearSchema,
  mission: z.string(),
  vision: z.string(),
  values: z.array(z.string()),
  history: z.array(z.string()),
  history_scripture: z.string().nullable(),
  founded_year: z.number().int(),
  headquarters: z.string(),
  phone: z.string(),
  email: z.string(),
  socials: z.object({
    facebook: z.string().nullable(),
    instagram: z.string().nullable(),
    youtube: z.string().nullable(),
    x: z.string().nullable(),
  }),
});

export const userSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  email: z.string(),
  role: z.enum(["super_admin", "admin", "editor"]),
  branch: branchRefSchema.nullable(),
  avatar_url: z.string().nullable(),
  is_active: z.boolean(),
  last_login_at: z.string().nullable(),
  created_at: z.string(),
});

export const contactMessageSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  subject: z.string(),
  body: z.string(),
  branch: branchRefSchema.nullable(),
  is_read: z.boolean(),
  created_at: z.string(),
});

export const dashboardStatsSchema = z.object({
  regions_count: z.number().int(),
  branches_count: z.number().int(),
  sermons_count: z.number().int(),
  upcoming_events_count: z.number().int(),
  testimonies_count: z.number().int(),
  unread_messages_count: z.number().int(),
  users_count: z.number().int(),
  branches_by_region: z.array(z.object({ label: z.string(), value: z.number() })),
});

export type RegionRef = z.infer<typeof regionRefSchema>;
export type BranchRef = z.infer<typeof branchRefSchema>;
export type Region = z.infer<typeof regionSchema>;
export type Branch = z.infer<typeof branchSchema>;
export type Leader = z.infer<typeof leaderSchema>;
export type Sermon = z.infer<typeof sermonSchema>;
export type Event = z.infer<typeof eventSchema>;
export type Testimony = z.infer<typeof testimonySchema>;
export type ImageCredit = z.infer<typeof imageCreditSchema>;
export type GalleryImage = z.infer<typeof galleryImageSchema>;
export type Slide = z.infer<typeof slideSchema>;
export type ThemeOfYear = z.infer<typeof themeOfYearSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type User = z.infer<typeof userSchema>;
export type ContactMessage = z.infer<typeof contactMessageSchema>;
export type DashboardStats = z.infer<typeof dashboardStatsSchema>;

export type EventCategory = Event["category"];
export type LeaderCategory = Leader["category"];
export type UserRole = User["role"];

type Writable<T> = Omit<T, "id" | "created_at" | "updated_at" | "slug"> & { slug?: string };

export type BranchInput = Omit<Writable<Branch>, "region"> & { region_id: number };
export type LeaderInput = Omit<Writable<Leader>, "branch"> & { branch_id?: number | null };
export type SermonInput = Omit<Writable<Sermon>, "branch"> & { branch_id?: number | null };
export type EventInput = Omit<Writable<Event>, "branch"> & { branch_id?: number | null };
export type TestimonyInput = Omit<Writable<Testimony>, "branch"> & { branch_id?: number | null };
export type RegionInput = Omit<Writable<Region>, "branches_count">;
export type GalleryImageInput = Writable<GalleryImage>;
export type SlideInput = Writable<Slide>;
export type UserInput = Omit<Writable<User>, "branch" | "last_login_at"> & {
  branch_id?: number | null;
  password?: string;
};
export type SettingsInput = Partial<Settings>;
