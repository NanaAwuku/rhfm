import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";

import * as api from "./endpoints";
import { ApiError } from "./http";
import { queryKeys } from "./query-keys";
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

type QueryOpts<T> = Omit<UseQueryOptions<T, ApiError>, "queryKey" | "queryFn">;
type MutationOpts<TData, TVars> = UseMutationOptions<TData, ApiError, TVars>;

function useInvalidatingMutation<TData, TVars>(
  mutationFn: (vars: TVars) => Promise<TData>,
  invalidate: ReadonlyArray<readonly unknown[]>,
  options?: MutationOpts<TData, TVars>,
) {
  const client = useQueryClient();
  return useMutation<TData, ApiError, TVars>({
    mutationFn,
    ...options,
    onSuccess: (...args) => {
      for (const key of invalidate) void client.invalidateQueries({ queryKey: key });
      options?.onSuccess?.(...args);
    },
  });
}

type IdAnd<T> = { id: number; input: Partial<T> };

const STATS = queryKeys.dashboard.stats;

export function useRegions(options?: QueryOpts<Region[]>) {
  return useQuery<Region[], ApiError>({
    queryKey: queryKeys.regions.all,
    queryFn: ({ signal }) => api.regions.list(signal),
    staleTime: 1000 * 60 * 10,
    ...options,
  });
}

export function useCreateRegion(options?: MutationOpts<Region, RegionInput>) {
  return useInvalidatingMutation(api.regions.create, [queryKeys.regions.all, STATS], options);
}

export function useUpdateRegion(options?: MutationOpts<Region, IdAnd<RegionInput>>) {
  return useInvalidatingMutation(
    ({ id, input }: IdAnd<RegionInput>) => api.regions.update(id, input),
    [queryKeys.regions.all, queryKeys.branches.all],
    options,
  );
}

export function useDeleteRegion(options?: MutationOpts<void, number>) {
  return useInvalidatingMutation(
    api.regions.remove,
    [queryKeys.regions.all, queryKeys.branches.all, STATS],
    options,
  );
}

export function useBranches(params?: ListParams, options?: QueryOpts<Branch[]>) {
  return useQuery<Branch[], ApiError>({
    queryKey: queryKeys.branches.list(params),
    queryFn: ({ signal }) => api.branches.list(params, signal),
    staleTime: 1000 * 60 * 5,
    ...options,
  });
}

export function useBranch(slug: string | undefined, options?: QueryOpts<Branch>) {
  return useQuery<Branch, ApiError>({
    queryKey: queryKeys.branches.detail(slug ?? ""),
    queryFn: ({ signal }) => api.branches.bySlug(slug!, signal),
    enabled: Boolean(slug),
    ...options,
  });
}

export function useCreateBranch(options?: MutationOpts<Branch, BranchInput>) {
  return useInvalidatingMutation(
    api.branches.create,
    [queryKeys.branches.all, queryKeys.regions.all, STATS],
    options,
  );
}

export function useUpdateBranch(options?: MutationOpts<Branch, IdAnd<BranchInput>>) {
  return useInvalidatingMutation(
    ({ id, input }: IdAnd<BranchInput>) => api.branches.update(id, input),
    [queryKeys.branches.all, queryKeys.regions.all],
    options,
  );
}

export function useDeleteBranch(options?: MutationOpts<void, number>) {
  return useInvalidatingMutation(
    api.branches.remove,
    [queryKeys.branches.all, queryKeys.regions.all, STATS],
    options,
  );
}

export function useLeaders(params?: ListParams, options?: QueryOpts<Leader[]>) {
  return useQuery<Leader[], ApiError>({
    queryKey: queryKeys.leaders.list(params),
    queryFn: ({ signal }) => api.leaders.list(params, signal),
    ...options,
  });
}

export function useCreateLeader(options?: MutationOpts<Leader, LeaderInput>) {
  return useInvalidatingMutation(api.leaders.create, [queryKeys.leaders.all], options);
}

export function useUpdateLeader(options?: MutationOpts<Leader, IdAnd<LeaderInput>>) {
  return useInvalidatingMutation(
    ({ id, input }: IdAnd<LeaderInput>) => api.leaders.update(id, input),
    [queryKeys.leaders.all],
    options,
  );
}

export function useDeleteLeader(options?: MutationOpts<void, number>) {
  return useInvalidatingMutation(api.leaders.remove, [queryKeys.leaders.all], options);
}

export function useSermons(params?: ListParams, options?: QueryOpts<PaginatedResponse<Sermon>>) {
  return useQuery<PaginatedResponse<Sermon>, ApiError>({
    queryKey: queryKeys.sermons.list(params),
    queryFn: ({ signal }) => api.sermons.list(params, signal),
    ...options,
  });
}

export function useFeaturedSermons(options?: QueryOpts<Sermon[]>) {
  return useQuery<Sermon[], ApiError>({
    queryKey: queryKeys.sermons.featured(),
    queryFn: ({ signal }) => api.sermons.featured(signal),
    ...options,
  });
}

export function useLatestSermon(options?: QueryOpts<Sermon>) {
  return useQuery<Sermon, ApiError>({
    queryKey: queryKeys.sermons.latest(),
    queryFn: ({ signal }) => api.sermons.latest(signal),
    ...options,
  });
}

export function useSermon(slug: string | undefined, options?: QueryOpts<Sermon>) {
  return useQuery<Sermon, ApiError>({
    queryKey: queryKeys.sermons.detail(slug ?? ""),
    queryFn: ({ signal }) => api.sermons.bySlug(slug!, signal),
    enabled: Boolean(slug),
    ...options,
  });
}

export function useCreateSermon(options?: MutationOpts<Sermon, SermonInput>) {
  return useInvalidatingMutation(api.sermons.create, [queryKeys.sermons.all, STATS], options);
}

export function useUpdateSermon(options?: MutationOpts<Sermon, IdAnd<SermonInput>>) {
  return useInvalidatingMutation(
    ({ id, input }: IdAnd<SermonInput>) => api.sermons.update(id, input),
    [queryKeys.sermons.all],
    options,
  );
}

export function useDeleteSermon(options?: MutationOpts<void, number>) {
  return useInvalidatingMutation(api.sermons.remove, [queryKeys.sermons.all, STATS], options);
}

export function useEvents(params?: ListParams, options?: QueryOpts<PaginatedResponse<Event>>) {
  return useQuery<PaginatedResponse<Event>, ApiError>({
    queryKey: queryKeys.events.list(params),
    queryFn: ({ signal }) => api.events.list(params, signal),
    ...options,
  });
}

export function useUpcomingEvents(options?: QueryOpts<Event[]>) {
  return useQuery<Event[], ApiError>({
    queryKey: queryKeys.events.upcoming(),
    queryFn: ({ signal }) => api.events.upcoming(signal),
    ...options,
  });
}

export function useEvent(slug: string | undefined, options?: QueryOpts<Event>) {
  return useQuery<Event, ApiError>({
    queryKey: queryKeys.events.detail(slug ?? ""),
    queryFn: ({ signal }) => api.events.bySlug(slug!, signal),
    enabled: Boolean(slug),
    ...options,
  });
}

export function useCreateEvent(options?: MutationOpts<Event, EventInput>) {
  return useInvalidatingMutation(api.events.create, [queryKeys.events.all, STATS], options);
}

export function useUpdateEvent(options?: MutationOpts<Event, IdAnd<EventInput>>) {
  return useInvalidatingMutation(
    ({ id, input }: IdAnd<EventInput>) => api.events.update(id, input),
    [queryKeys.events.all],
    options,
  );
}

export function useDeleteEvent(options?: MutationOpts<void, number>) {
  return useInvalidatingMutation(api.events.remove, [queryKeys.events.all, STATS], options);
}

export function useTestimonies(
  params?: ListParams,
  options?: QueryOpts<PaginatedResponse<Testimony>>,
) {
  return useQuery<PaginatedResponse<Testimony>, ApiError>({
    queryKey: queryKeys.testimonies.list(params),
    queryFn: ({ signal }) => api.testimonies.list(params, signal),
    ...options,
  });
}

export function useFeaturedTestimonies(options?: QueryOpts<Testimony[]>) {
  return useQuery<Testimony[], ApiError>({
    queryKey: queryKeys.testimonies.featured(),
    queryFn: ({ signal }) => api.testimonies.featured(signal),
    ...options,
  });
}

export function useCreateTestimony(options?: MutationOpts<Testimony, TestimonyInput>) {
  return useInvalidatingMutation(
    api.testimonies.create,
    [queryKeys.testimonies.all, STATS],
    options,
  );
}

export function useUpdateTestimony(options?: MutationOpts<Testimony, IdAnd<TestimonyInput>>) {
  return useInvalidatingMutation(
    ({ id, input }: IdAnd<TestimonyInput>) => api.testimonies.update(id, input),
    [queryKeys.testimonies.all],
    options,
  );
}

export function useDeleteTestimony(options?: MutationOpts<void, number>) {
  return useInvalidatingMutation(
    api.testimonies.remove,
    [queryKeys.testimonies.all, STATS],
    options,
  );
}

export function useGallery(params?: ListParams, options?: QueryOpts<GalleryImage[]>) {
  return useQuery<GalleryImage[], ApiError>({
    queryKey: queryKeys.gallery.list(params),
    queryFn: ({ signal }) => api.gallery.list(params, signal),
    ...options,
  });
}

export function useCreateGalleryImage(options?: MutationOpts<GalleryImage, GalleryImageInput>) {
  return useInvalidatingMutation(api.gallery.create, [queryKeys.gallery.all], options);
}

export function useUpdateGalleryImage(
  options?: MutationOpts<GalleryImage, IdAnd<GalleryImageInput>>,
) {
  return useInvalidatingMutation(
    ({ id, input }: IdAnd<GalleryImageInput>) => api.gallery.update(id, input),
    [queryKeys.gallery.all],
    options,
  );
}

export function useDeleteGalleryImage(options?: MutationOpts<void, number>) {
  return useInvalidatingMutation(api.gallery.remove, [queryKeys.gallery.all], options);
}

export function useSlides(options?: QueryOpts<Slide[]>) {
  return useQuery<Slide[], ApiError>({
    queryKey: queryKeys.slides.all,
    queryFn: ({ signal }) => api.slides.list(signal),
    ...options,
  });
}

export function useCreateSlide(options?: MutationOpts<Slide, SlideInput>) {
  return useInvalidatingMutation(api.slides.create, [queryKeys.slides.all], options);
}

export function useUpdateSlide(options?: MutationOpts<Slide, IdAnd<SlideInput>>) {
  return useInvalidatingMutation(
    ({ id, input }: IdAnd<SlideInput>) => api.slides.update(id, input),
    [queryKeys.slides.all],
    options,
  );
}

export function useDeleteSlide(options?: MutationOpts<void, number>) {
  return useInvalidatingMutation(api.slides.remove, [queryKeys.slides.all], options);
}

export function useSettings(options?: QueryOpts<Settings>) {
  return useQuery<Settings, ApiError>({
    queryKey: queryKeys.settings.all,
    queryFn: ({ signal }) => api.settings.get(signal),
    staleTime: 1000 * 60 * 60,
    ...options,
  });
}

export function useUpdateSettings(options?: MutationOpts<Settings, SettingsInput>) {
  return useInvalidatingMutation(api.settings.update, [queryKeys.settings.all], options);
}

export function useUsers(params?: ListParams, options?: QueryOpts<PaginatedResponse<User>>) {
  return useQuery<PaginatedResponse<User>, ApiError>({
    queryKey: queryKeys.users.list(params),
    queryFn: ({ signal }) => api.users.list(params, signal),
    ...options,
  });
}

export function useCreateUser(options?: MutationOpts<User, UserInput>) {
  return useInvalidatingMutation(api.users.create, [queryKeys.users.all, STATS], options);
}

export function useUpdateUser(options?: MutationOpts<User, IdAnd<UserInput>>) {
  return useInvalidatingMutation(
    ({ id, input }: IdAnd<UserInput>) => api.users.update(id, input),
    [queryKeys.users.all],
    options,
  );
}

export function useDeleteUser(options?: MutationOpts<void, number>) {
  return useInvalidatingMutation(api.users.remove, [queryKeys.users.all, STATS], options);
}

export function useContactMessages(
  params?: ListParams,
  options?: QueryOpts<PaginatedResponse<ContactMessage>>,
) {
  return useQuery<PaginatedResponse<ContactMessage>, ApiError>({
    queryKey: queryKeys.contact.list(params),
    queryFn: ({ signal }) => api.contact.list(params, signal),
    ...options,
  });
}

export function useSendContactMessage(
  options?: MutationOpts<
    ContactMessage,
    { name: string; email: string; phone?: string; subject: string; body: string; branch_id?: number | null }
  >,
) {
  return useMutation({ mutationFn: api.contact.send, ...options });
}

export function useMarkMessageRead(options?: MutationOpts<ContactMessage, number>) {
  return useInvalidatingMutation(api.contact.markRead, [queryKeys.contact.all, STATS], options);
}

export function useDashboardStats(options?: QueryOpts<DashboardStats>) {
  return useQuery<DashboardStats, ApiError>({
    queryKey: STATS,
    queryFn: ({ signal }) => api.dashboard.stats(signal),
    ...options,
  });
}

export function useCurrentUser(options?: QueryOpts<User>) {
  return useQuery<User, ApiError>({
    queryKey: queryKeys.auth.me,
    queryFn: ({ signal }) => api.auth.me(signal),
    retry: false,
    staleTime: 1000 * 60 * 5,
    ...options,
  });
}

export function useLogin(options?: MutationOpts<User, { email: string; password: string }>) {
  const client = useQueryClient();
  return useMutation<User, ApiError, { email: string; password: string }>({
    mutationFn: ({ email, password }) => api.auth.login(email, password),
    ...options,
    onSuccess: (user, ...rest) => {
      client.setQueryData(queryKeys.auth.me, user);
      options?.onSuccess?.(user, ...rest);
    },
  });
}

export function useLogout(options?: MutationOpts<void, void>) {
  const client = useQueryClient();
  return useMutation<void, ApiError, void>({
    mutationFn: () => api.auth.logout(),
    ...options,
    onSuccess: (...args) => {
      client.clear();
      options?.onSuccess?.(...args);
    },
  });
}
