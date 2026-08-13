import { destroy, getMany, getOne, getPaginated, post, put, setToken } from "./http";
import type { ListParams, PaginatedResponse } from "./types";
import type {
  Branch,
  BranchInput,
  ContactMessage,
  DashboardStats,
  Event,
  EventInput,
  GalleryImage,
  GalleryImageInput,
  Leader,
  LeaderInput,
  Region,
  RegionInput,
  Sermon,
  SermonInput,
  Settings,
  SettingsInput,
  Slide,
  SlideInput,
  Testimony,
  TestimonyInput,
  User,
  UserInput,
} from "./schemas";

export const regions = {
  list: (signal?: AbortSignal) => getMany<Region>("/regions", undefined, signal),
  bySlug: (slug: string, signal?: AbortSignal) =>
    getOne<Region>(`/regions/${slug}`, undefined, signal),
  create: (input: RegionInput) => post<Region>("/regions", input),
  update: (id: number, input: Partial<RegionInput>) => put<Region>(`/regions/${id}`, input),
  remove: (id: number) => destroy(`/regions/${id}`),
};

export const branches = {
  list: (params?: ListParams, signal?: AbortSignal) =>
    getMany<Branch>("/branches", params, signal),
  paginated: (params?: ListParams, signal?: AbortSignal) =>
    getPaginated<Branch>("/branches", { ...params, paginate: true }, signal),
  bySlug: (slug: string, signal?: AbortSignal) =>
    getOne<Branch>(`/branches/${slug}`, undefined, signal),
  create: (input: BranchInput) => post<Branch>("/branches", input),
  update: (id: number, input: Partial<BranchInput>) => put<Branch>(`/branches/${id}`, input),
  remove: (id: number) => destroy(`/branches/${id}`),
};

export const leaders = {
  list: (params?: ListParams, signal?: AbortSignal) =>
    getMany<Leader>("/leaders", params, signal),
  create: (input: LeaderInput) => post<Leader>("/leaders", input),
  update: (id: number, input: Partial<LeaderInput>) => put<Leader>(`/leaders/${id}`, input),
  remove: (id: number) => destroy(`/leaders/${id}`),
};

export const sermons = {
  list: (params?: ListParams, signal?: AbortSignal) =>
    getPaginated<Sermon>("/sermons", params, signal),
  featured: (signal?: AbortSignal) => getMany<Sermon>("/sermons/featured", undefined, signal),
  latest: (signal?: AbortSignal) => getOne<Sermon>("/sermons/latest", undefined, signal),
  bySlug: (slug: string, signal?: AbortSignal) =>
    getOne<Sermon>(`/sermons/${slug}`, undefined, signal),
  create: (input: SermonInput) => post<Sermon>("/sermons", input),
  update: (id: number, input: Partial<SermonInput>) => put<Sermon>(`/sermons/${id}`, input),
  remove: (id: number) => destroy(`/sermons/${id}`),
};

export const events = {
  list: (params?: ListParams, signal?: AbortSignal) =>
    getPaginated<Event>("/events", params, signal),
  upcoming: (signal?: AbortSignal) => getMany<Event>("/events/upcoming", undefined, signal),
  bySlug: (slug: string, signal?: AbortSignal) =>
    getOne<Event>(`/events/${slug}`, undefined, signal),
  create: (input: EventInput) => post<Event>("/events", input),
  update: (id: number, input: Partial<EventInput>) => put<Event>(`/events/${id}`, input),
  remove: (id: number) => destroy(`/events/${id}`),
};

export const testimonies = {
  list: (params?: ListParams, signal?: AbortSignal) =>
    getPaginated<Testimony>("/testimonies", params, signal),
  featured: (signal?: AbortSignal) => getMany<Testimony>("/testimonies/featured", undefined, signal),
  create: (input: TestimonyInput) => post<Testimony>("/testimonies", input),
  update: (id: number, input: Partial<TestimonyInput>) =>
    put<Testimony>(`/testimonies/${id}`, input),
  remove: (id: number) => destroy(`/testimonies/${id}`),
};

export const gallery = {
  list: (params?: ListParams, signal?: AbortSignal) =>
    getMany<GalleryImage>("/gallery", params, signal),
  create: (input: GalleryImageInput) => post<GalleryImage>("/gallery", input),
  update: (id: number, input: Partial<GalleryImageInput>) =>
    put<GalleryImage>(`/gallery/${id}`, input),
  remove: (id: number) => destroy(`/gallery/${id}`),
};

export const slides = {
  list: (signal?: AbortSignal) => getMany<Slide>("/slides", undefined, signal),
  create: (input: SlideInput) => post<Slide>("/slides", input),
  update: (id: number, input: Partial<SlideInput>) => put<Slide>(`/slides/${id}`, input),
  remove: (id: number) => destroy(`/slides/${id}`),
};

export const settings = {
  get: (signal?: AbortSignal) => getOne<Settings>("/settings", undefined, signal),
  update: (input: SettingsInput) => put<Settings>("/settings", input),
};

export const users = {
  list: (params?: ListParams, signal?: AbortSignal) =>
    getPaginated<User>("/users", params, signal),
  create: (input: UserInput) => post<User>("/users", input),
  update: (id: number, input: Partial<UserInput>) => put<User>(`/users/${id}`, input),
  remove: (id: number) => destroy(`/users/${id}`),
};

export const contact = {
  list: (params?: ListParams, signal?: AbortSignal) =>
    getPaginated<ContactMessage>("/contact-messages", params, signal),
  send: (input: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    body: string;
    branch_id?: number | null;
  }) => post<ContactMessage>("/contact-messages", input),
  markRead: (id: number) => put<ContactMessage>(`/contact-messages/${id}`, { is_read: true }),
  remove: (id: number) => destroy(`/contact-messages/${id}`),
};

export const dashboard = {
  stats: (signal?: AbortSignal) => getOne<DashboardStats>("/dashboard/stats", undefined, signal),
};

export const auth = {
  async login(email: string, password: string) {
    const result = await post<{ token: string; user: User }>(
      "/auth/login",
      { email, password },
      { anonymous: true },
    );
    setToken(result.token);
    return result.user;
  },
  async logout() {
    try {
      await post<void>("/auth/logout");
    } finally {
      setToken(null);
    }
  },
  me: (signal?: AbortSignal) => getOne<User>("/auth/me", undefined, signal),
};

export type { PaginatedResponse };
