import { delay, http, HttpResponse } from "msw";

import { config } from "../config";
import type {
  Branch,
  ContactMessage,
  DashboardStats,
  Event,
  GalleryImage,
  Leader,
  Region,
  Sermon,
  Slide,
  Testimony,
  User,
} from "../schemas";
import { mockCredentials } from "./credentials";
import { db, nextId, recountRegions, slugify, syncBranchRefs, uniqueSlug } from "./db";
import { placeholderAvatar, placeholderImage } from "./placeholder";
import {
  created,
  matchesSearch,
  noContent,
  notFound,
  paginate,
  resource,
  route,
  sortByDateAsc,
  sortByDateDesc,
  unauthenticated,
  validate,
  validationFailed,
  type RuleSet,
} from "./helpers";

const MOCK_TOKEN = "mock-token-rhfm";

function pause() {
  return delay(config.mockLatency);
}

function currentUser(request: Request): User | null {
  const header = request.headers.get("Authorization");
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice(7);
  if (!token.startsWith(MOCK_TOKEN)) return null;
  const id = Number(token.split(":")[1] ?? 1);
  return db.users.find((user) => user.id === id && user.is_active) ?? null;
}

function nowIso() {
  return new Date().toISOString();
}

function isPublished(row: { published_at: string | null }): boolean {
  return row.published_at !== null && new Date(row.published_at).getTime() <= Date.now();
}

async function body(request: Request): Promise<Record<string, unknown>> {
  try {
    return ((await request.json()) ?? {}) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function str(value: unknown, fallback = ""): string {
  return value === undefined || value === null ? fallback : String(value);
}

function nullableStr(value: unknown): string | null {
  const text = str(value).trim();
  return text.length ? text : null;
}

function strArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).map((s) => s.trim()).filter(Boolean);
  return str(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function branchRefFor(value: unknown) {
  const id = Number(value);
  if (!Number.isFinite(id) || id <= 0) return null;
  const branch = db.branches.find((candidate) => candidate.id === id);
  return branch ? { id: branch.id, name: branch.name, slug: branch.slug } : null;
}

function activeRules(rules: RuleSet, payload: Record<string, unknown>): RuleSet {
  return Object.fromEntries(Object.entries(rules).filter(([field]) => field in payload));
}

const regionRules: RuleSet = {
  name: [{ type: "required" }, { type: "string", max: 80, min: 3 }],
};

const branchRules: RuleSet = {
  name: [{ type: "required" }, { type: "string", max: 120, min: 3 }],
  region_id: [{ type: "required" }, { type: "integer", min: 1 }],
  location: [{ type: "required" }, { type: "string", max: 200, min: 3 }],
  email: [{ type: "email" }],
};

const leaderRules: RuleSet = {
  name: [{ type: "required" }, { type: "string", max: 120, min: 3 }],
  title: [{ type: "required" }, { type: "string", max: 120, min: 2 }],
  category: [{ type: "required" }, { type: "in", values: ["executive", "regional", "assembly"] }],
  email: [{ type: "email" }],
};

const sermonRules: RuleSet = {
  title: [{ type: "required" }, { type: "string", max: 160, min: 3 }],
  preacher: [{ type: "required" }, { type: "string", max: 120, min: 3 }],
  summary: [{ type: "required" }, { type: "string", max: 500, min: 10 }],
  preached_at: [{ type: "required" }, { type: "date" }],
  duration_seconds: [{ type: "integer", min: 0 }],
};

const eventRules: RuleSet = {
  title: [{ type: "required" }, { type: "string", max: 160, min: 3 }],
  description: [{ type: "required" }, { type: "string", min: 10 }],
  category: [
    { type: "required" },
    {
      type: "in",
      values: ["convention", "crusade", "service", "prayer", "youth", "outreach", "training"],
    },
  ],
  location: [{ type: "required" }, { type: "string", max: 160 }],
  starts_at: [{ type: "required" }, { type: "date" }],
};

const testimonyRules: RuleSet = {
  name: [{ type: "required" }, { type: "string", max: 120, min: 2 }],
  body: [{ type: "required" }, { type: "string", min: 20, max: 2000 }],
};

const galleryRules: RuleSet = {
  title: [{ type: "required" }, { type: "string", max: 160, min: 2 }],
  image_url: [{ type: "required" }, { type: "string" }],
  album: [{ type: "required" }, { type: "string", max: 80 }],
};

const slideRules: RuleSet = {
  title: [{ type: "required" }, { type: "string", max: 160, min: 3 }],
  image_url: [{ type: "required" }, { type: "string" }],
};

const userRules: RuleSet = {
  name: [{ type: "required" }, { type: "string", max: 120, min: 3 }],
  email: [{ type: "required" }, { type: "email" }],
  role: [{ type: "required" }, { type: "in", values: ["super_admin", "admin", "editor"] }],
};

export const handlers = [

  http.post(route("/auth/login"), async ({ request }) => {
    await pause();
    const payload = await body(request);

    const errors = validate(payload, {
      email: [{ type: "required" }, { type: "email" }],
      password: [{ type: "required" }, { type: "string", min: 6 }],
    });
    if (Object.keys(errors).length) return validationFailed(errors);

    const user = db.users.find(
      (candidate) => candidate.email.toLowerCase() === str(payload.email).toLowerCase(),
    );

    if (!user || payload.password !== mockCredentials.password) {
      return validationFailed({ email: ["These credentials do not match our records."] });
    }
    if (!user.is_active) {
      return validationFailed({ email: ["This account has been deactivated."] });
    }

    user.last_login_at = nowIso();
    return HttpResponse.json({ data: { token: `${MOCK_TOKEN}:${user.id}`, user } });
  }),

  http.post(route("/auth/logout"), async () => {
    await pause();
    return noContent();
  }),

  http.get(route("/auth/me"), async ({ request }) => {
    await pause();
    const user = currentUser(request);
    return user ? resource(user) : unauthenticated();
  }),

  http.get(route("/regions"), async () => {
    await pause();
    recountRegions();
    return resource([...db.regions].sort((a, b) => a.sort_order - b.sort_order));
  }),

  http.post(route("/regions"), async ({ request }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const payload = await body(request);
    const errors = validate(payload, regionRules);
    if (Object.keys(errors).length) return validationFailed(errors);

    const region: Region = {
      id: nextId(db.regions),
      name: str(payload.name),
      slug: uniqueSlug(str(payload.slug || payload.name), db.regions),
      branches_count: 0,
      sort_order: Number(payload.sort_order) || db.regions.length + 1,
    };
    db.regions.push(region);
    return created(region);
  }),

  http.put(route("/regions/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const index = db.regions.findIndex((region) => region.id === Number(params.id));
    if (index === -1) return notFound();
    const existing = db.regions[index]!;

    const payload = await body(request);
    const errors = validate(payload, activeRules(regionRules, payload));
    if (Object.keys(errors).length) return validationFailed(errors);

    const updated: Region = {
      ...existing,
      ...(payload as Partial<Region>),
      id: existing.id,
      slug:
        payload.name && payload.name !== existing.name
          ? uniqueSlug(str(payload.name), db.regions, existing.id)
          : existing.slug,
    };
    db.regions[index] = updated;

    for (const branch of db.branches) {
      if (branch.region.id === updated.id) {
        branch.region = { id: updated.id, name: updated.name, slug: updated.slug };
      }
    }
    return resource(updated);
  }),

  http.delete(route("/regions/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const id = Number(params.id);
    const index = db.regions.findIndex((region) => region.id === id);
    if (index === -1) return notFound();

    const attached = db.branches.filter((branch) => branch.region.id === id).length;
    if (attached > 0) {
      return validationFailed({
        region: [`This region still has ${attached} assemb${attached === 1 ? "ly" : "lies"}. Move or delete them first.`],
      });
    }

    db.regions.splice(index, 1);
    return noContent();
  }),

  http.get(route("/branches"), async ({ request }) => {
    await pause();
    const url = new URL(request.url);
    const region = url.searchParams.get("region");
    const search = url.searchParams.get("search");

    const rows = db.branches
      .filter(
        (branch) =>
          (!region || branch.region.slug === region || String(branch.region.id) === region) &&
          matchesSearch(
            search,
            branch.name,
            branch.location,
            branch.digital_address,
            branch.region.name,
            branch.pastors.join(" "),
          ),
      )
      .sort((a, b) => a.sort_order - b.sort_order);

    if (url.searchParams.get("paginate") === "true") {
      return HttpResponse.json(paginate(rows, url, 15));
    }
    return resource(rows);
  }),

  http.get(route("/branches/:slug"), async ({ params }) => {
    await pause();
    const branch = db.branches.find((candidate) => candidate.slug === params.slug);
    return branch ? resource(branch) : notFound();
  }),

  http.post(route("/branches"), async ({ request }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const payload = await body(request);
    const errors = validate(payload, branchRules);
    const region = db.regions.find((candidate) => candidate.id === Number(payload.region_id));
    if (payload.region_id !== undefined && !region) {
      errors.region_id = ["The selected region is invalid."];
    }
    if (Object.keys(errors).length) return validationFailed(errors);

    const name = str(payload.name);
    const branch: Branch = {
      id: nextId(db.branches),
      name,
      slug: uniqueSlug(str(payload.slug || name.replace(/ Assembly$/, "")), db.branches),
      region: { id: region!.id, name: region!.name, slug: region!.slug },
      pastors: strArray(payload.pastors),
      location: str(payload.location),
      digital_address: nullableStr(payload.digital_address),
      phones: strArray(payload.phones),
      email: nullableStr(payload.email),
      latitude: payload.latitude === null || payload.latitude === undefined ? null : Number(payload.latitude),
      longitude: payload.longitude === null || payload.longitude === undefined ? null : Number(payload.longitude),
      image_url: nullableStr(payload.image_url) ?? placeholderImage(name, name),
      is_headquarters: Boolean(payload.is_headquarters),
      service_times: Array.isArray(payload.service_times)
        ? (payload.service_times as Branch["service_times"])
        : [],
      sort_order: Number(payload.sort_order) || db.branches.length + 1,
    };

    db.branches.push(branch);
    recountRegions();
    return created(branch);
  }),

  http.put(route("/branches/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const index = db.branches.findIndex((branch) => branch.id === Number(params.id));
    if (index === -1) return notFound();
    const existing = db.branches[index]!;

    const payload = await body(request);
    const errors = validate(payload, activeRules(branchRules, payload));
    if (Object.keys(errors).length) return validationFailed(errors);

    const region =
      payload.region_id !== undefined
        ? db.regions.find((candidate) => candidate.id === Number(payload.region_id))
        : undefined;
    if (payload.region_id !== undefined && !region) {
      return validationFailed({ region_id: ["The selected region is invalid."] });
    }

    const name = payload.name !== undefined ? str(payload.name) : existing.name;
    const updated: Branch = {
      ...existing,
      name,
      slug:
        payload.name && payload.name !== existing.name
          ? uniqueSlug(name.replace(/ Assembly$/, ""), db.branches, existing.id)
          : existing.slug,
      region: region ? { id: region.id, name: region.name, slug: region.slug } : existing.region,
      pastors: payload.pastors !== undefined ? strArray(payload.pastors) : existing.pastors,
      location: payload.location !== undefined ? str(payload.location) : existing.location,
      digital_address:
        payload.digital_address !== undefined
          ? nullableStr(payload.digital_address)
          : existing.digital_address,
      phones: payload.phones !== undefined ? strArray(payload.phones) : existing.phones,
      email: payload.email !== undefined ? nullableStr(payload.email) : existing.email,
      image_url: payload.image_url !== undefined ? nullableStr(payload.image_url) : existing.image_url,
      is_headquarters:
        payload.is_headquarters !== undefined
          ? Boolean(payload.is_headquarters)
          : existing.is_headquarters,
      service_times: Array.isArray(payload.service_times)
        ? (payload.service_times as Branch["service_times"])
        : existing.service_times,
      sort_order: payload.sort_order !== undefined ? Number(payload.sort_order) : existing.sort_order,
    };

    db.branches[index] = updated;
    recountRegions();
    syncBranchRefs(updated.id, { id: updated.id, name: updated.name, slug: updated.slug });
    return resource(updated);
  }),

  http.delete(route("/branches/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const id = Number(params.id);
    const index = db.branches.findIndex((branch) => branch.id === id);
    if (index === -1) return notFound();

    db.branches.splice(index, 1);
    recountRegions();
    syncBranchRefs(id, null);
    return noContent();
  }),

  http.get(route("/leaders"), async ({ request }) => {
    await pause();
    const url = new URL(request.url);
    const category = url.searchParams.get("category");

    const rows = db.leaders
      .filter((leader) => !category || leader.category === category)
      .sort((a, b) => a.sort_order - b.sort_order);
    return resource(rows);
  }),

  http.post(route("/leaders"), async ({ request }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const payload = await body(request);
    const errors = validate(payload, leaderRules);
    if (Object.keys(errors).length) return validationFailed(errors);

    const name = str(payload.name);
    const leader: Leader = {
      id: nextId(db.leaders),
      name,
      title: str(payload.title),
      category: payload.category as Leader["category"],
      photo_url: nullableStr(payload.photo_url) ?? placeholderAvatar(name),
      bio: nullableStr(payload.bio),
      email: nullableStr(payload.email),
      branch: branchRefFor(payload.branch_id),
      sort_order: Number(payload.sort_order) || db.leaders.length + 1,
    };
    db.leaders.push(leader);
    return created(leader);
  }),

  http.put(route("/leaders/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const index = db.leaders.findIndex((leader) => leader.id === Number(params.id));
    if (index === -1) return notFound();
    const existing = db.leaders[index]!;

    const payload = await body(request);
    const errors = validate(payload, activeRules(leaderRules, payload));
    if (Object.keys(errors).length) return validationFailed(errors);

    const updated: Leader = {
      ...existing,
      ...(payload as Partial<Leader>),
      id: existing.id,
      branch: "branch_id" in payload ? branchRefFor(payload.branch_id) : existing.branch,
    };
    db.leaders[index] = updated;
    return resource(updated);
  }),

  http.delete(route("/leaders/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();
    const index = db.leaders.findIndex((leader) => leader.id === Number(params.id));
    if (index === -1) return notFound();
    db.leaders.splice(index, 1);
    return noContent();
  }),

  http.get(route("/sermons/featured"), async () => {
    await pause();
    return resource(db.sermons.filter((sermon) => sermon.is_featured && isPublished(sermon)));
  }),

  http.get(route("/sermons/latest"), async () => {
    await pause();
    const latest = sortByDateDesc(db.sermons.filter(isPublished), "preached_at")[0];
    return latest ? resource(latest) : notFound("No sermons have been published yet.");
  }),

  http.get(route("/sermons"), async ({ request }) => {
    await pause();
    const url = new URL(request.url);
    const search = url.searchParams.get("search");
    const preacher = url.searchParams.get("preacher");
    const branch = url.searchParams.get("branch");
    const includeDrafts = url.searchParams.get("include_drafts") === "true";

    const rows = db.sermons
      .filter((sermon) => includeDrafts || isPublished(sermon))
      .filter(
        (sermon) =>
          matchesSearch(search, sermon.title, sermon.summary, sermon.preacher, sermon.scripture_reference) &&
          (!preacher || sermon.preacher === preacher) &&
          (!branch || sermon.branch?.slug === branch),
      );

    return HttpResponse.json(paginate(sortByDateDesc(rows, "preached_at"), url, 9));
  }),

  http.get(route("/sermons/:slug"), async ({ params }) => {
    await pause();
    const sermon = db.sermons.find((candidate) => candidate.slug === params.slug);
    return sermon ? resource(sermon) : notFound();
  }),

  http.post(route("/sermons"), async ({ request }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const payload = await body(request);
    const errors = validate(payload, sermonRules);
    if (Object.keys(errors).length) return validationFailed(errors);

    const title = str(payload.title);
    const sermon: Sermon = {
      id: nextId(db.sermons),
      title,
      slug: uniqueSlug(str(payload.slug || title), db.sermons),
      preacher: str(payload.preacher),
      series: nullableStr(payload.series),
      scripture_reference: nullableStr(payload.scripture_reference),
      summary: str(payload.summary),
      body: nullableStr(payload.body),
      audio_url: nullableStr(payload.audio_url),
      video_url: nullableStr(payload.video_url),
      thumbnail_url: nullableStr(payload.thumbnail_url) ?? placeholderImage(title, title),
      duration_seconds: payload.duration_seconds ? Number(payload.duration_seconds) : null,
      branch: branchRefFor(payload.branch_id),
      preached_at: new Date(str(payload.preached_at)).toISOString(),
      published_at: payload.published_at ? new Date(str(payload.published_at)).toISOString() : null,
      is_featured: Boolean(payload.is_featured),
      tags: strArray(payload.tags),
      created_at: nowIso(),
      updated_at: nowIso(),
    };

    db.sermons.unshift(sermon);
    return created(sermon);
  }),

  http.put(route("/sermons/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const index = db.sermons.findIndex((sermon) => sermon.id === Number(params.id));
    if (index === -1) return notFound();
    const existing = db.sermons[index]!;

    const payload = await body(request);
    const errors = validate(payload, activeRules(sermonRules, payload));
    if (Object.keys(errors).length) return validationFailed(errors);

    const updated: Sermon = {
      ...existing,
      ...(payload as Partial<Sermon>),
      id: existing.id,
      slug:
        payload.title && payload.title !== existing.title
          ? uniqueSlug(str(payload.title), db.sermons, existing.id)
          : existing.slug,
      tags: payload.tags !== undefined ? strArray(payload.tags) : existing.tags,
      branch: "branch_id" in payload ? branchRefFor(payload.branch_id) : existing.branch,
      created_at: existing.created_at,
      updated_at: nowIso(),
    };

    db.sermons[index] = updated;
    return resource(updated);
  }),

  http.delete(route("/sermons/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();
    const index = db.sermons.findIndex((sermon) => sermon.id === Number(params.id));
    if (index === -1) return notFound();
    db.sermons.splice(index, 1);
    return noContent();
  }),

  http.get(route("/events/upcoming"), async () => {
    await pause();
    const upcoming = db.events
      .filter((event) => isPublished(event) && new Date(event.starts_at).getTime() >= Date.now())
      .sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime());
    return resource(upcoming.slice(0, 6));
  }),

  http.get(route("/events"), async ({ request }) => {
    await pause();
    const url = new URL(request.url);
    const search = url.searchParams.get("search");
    const category = url.searchParams.get("category");
    const branch = url.searchParams.get("branch");
    const when = url.searchParams.get("when") ?? "upcoming";
    const includeDrafts = url.searchParams.get("include_drafts") === "true";

    const rows = db.events
      .filter((event) => includeDrafts || isPublished(event))
      .filter((event) => {
        const startsAt = new Date(event.starts_at).getTime();
        if (when === "upcoming" && startsAt < Date.now()) return false;
        if (when === "past" && startsAt >= Date.now()) return false;
        return (
          matchesSearch(search, event.title, event.description, event.location) &&
          (!category || event.category === category) &&
          (!branch || event.branch?.slug === branch)
        );
      });

    const ordered =
      when === "past" ? sortByDateDesc(rows, "starts_at") : sortByDateAsc(rows, "starts_at");
    return HttpResponse.json(paginate(ordered, url, 10));
  }),

  http.get(route("/events/:slug"), async ({ params }) => {
    await pause();
    const event = db.events.find((candidate) => candidate.slug === params.slug);
    return event ? resource(event) : notFound();
  }),

  http.post(route("/events"), async ({ request }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const payload = await body(request);
    const errors = validate(payload, eventRules);
    if (Object.keys(errors).length) return validationFailed(errors);

    const title = str(payload.title);
    const event: Event = {
      id: nextId(db.events),
      title,
      slug: uniqueSlug(str(payload.slug || title), db.events),
      description: str(payload.description),
      category: payload.category as Event["category"],
      branch: branchRefFor(payload.branch_id),
      location: str(payload.location),
      starts_at: new Date(str(payload.starts_at)).toISOString(),
      ends_at: payload.ends_at ? new Date(str(payload.ends_at)).toISOString() : null,
      is_all_day: Boolean(payload.is_all_day),
      image_url: nullableStr(payload.image_url) ?? placeholderImage(title, title),
      registration_url: nullableStr(payload.registration_url),
      published_at: payload.published_at ? new Date(str(payload.published_at)).toISOString() : null,
      created_at: nowIso(),
      updated_at: nowIso(),
    };

    db.events.push(event);
    return created(event);
  }),

  http.put(route("/events/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const index = db.events.findIndex((event) => event.id === Number(params.id));
    if (index === -1) return notFound();
    const existing = db.events[index]!;

    const payload = await body(request);
    const errors = validate(payload, activeRules(eventRules, payload));
    if (Object.keys(errors).length) return validationFailed(errors);

    const updated: Event = {
      ...existing,
      ...(payload as Partial<Event>),
      id: existing.id,
      slug:
        payload.title && payload.title !== existing.title
          ? uniqueSlug(str(payload.title), db.events, existing.id)
          : existing.slug,
      branch: "branch_id" in payload ? branchRefFor(payload.branch_id) : existing.branch,
      created_at: existing.created_at,
      updated_at: nowIso(),
    };

    db.events[index] = updated;
    return resource(updated);
  }),

  http.delete(route("/events/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();
    const index = db.events.findIndex((event) => event.id === Number(params.id));
    if (index === -1) return notFound();
    db.events.splice(index, 1);
    return noContent();
  }),

  http.get(route("/testimonies/featured"), async () => {
    await pause();
    return resource(db.testimonies.filter((item) => item.is_featured && isPublished(item)));
  }),

  http.get(route("/testimonies"), async ({ request }) => {
    await pause();
    const url = new URL(request.url);
    const search = url.searchParams.get("search");
    const branch = url.searchParams.get("branch");
    const includeDrafts = url.searchParams.get("include_drafts") === "true";

    const rows = db.testimonies
      .filter((item) => includeDrafts || isPublished(item))
      .filter(
        (item) =>
          matchesSearch(search, item.name, item.body, item.occupation) &&
          (!branch || item.branch?.slug === branch),
      );

    return HttpResponse.json(paginate(sortByDateDesc(rows, "created_at"), url, 9));
  }),

  http.post(route("/testimonies"), async ({ request }) => {
    await pause();
    const payload = await body(request);
    const errors = validate(payload, testimonyRules);
    if (Object.keys(errors).length) return validationFailed(errors);

    const isStaff = currentUser(request) !== null;
    const name = str(payload.name);
    const testimony: Testimony = {
      id: nextId(db.testimonies),
      name,
      occupation: nullableStr(payload.occupation),
      body: str(payload.body),
      scripture_reference: nullableStr(payload.scripture_reference),
      photo_url: nullableStr(payload.photo_url) ?? placeholderAvatar(name),
      branch: branchRefFor(payload.branch_id),
      is_featured: isStaff ? Boolean(payload.is_featured) : false,
      published_at: isStaff && payload.published_at ? new Date(str(payload.published_at)).toISOString() : null,
      created_at: nowIso(),
    };

    db.testimonies.unshift(testimony);
    return created(testimony);
  }),

  http.put(route("/testimonies/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const index = db.testimonies.findIndex((item) => item.id === Number(params.id));
    if (index === -1) return notFound();
    const existing = db.testimonies[index]!;

    const payload = await body(request);
    const errors = validate(payload, activeRules(testimonyRules, payload));
    if (Object.keys(errors).length) return validationFailed(errors);

    const updated: Testimony = {
      ...existing,
      ...(payload as Partial<Testimony>),
      id: existing.id,
      branch: "branch_id" in payload ? branchRefFor(payload.branch_id) : existing.branch,
      created_at: existing.created_at,
    };
    db.testimonies[index] = updated;
    return resource(updated);
  }),

  http.delete(route("/testimonies/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();
    const index = db.testimonies.findIndex((item) => item.id === Number(params.id));
    if (index === -1) return notFound();
    db.testimonies.splice(index, 1);
    return noContent();
  }),

  http.get(route("/gallery"), async ({ request }) => {
    await pause();
    const url = new URL(request.url);
    const album = url.searchParams.get("album");
    const rows = db.galleryImages
      .filter((image) => !album || image.album === album)
      .sort((a, b) => a.sort_order - b.sort_order);
    return resource(rows);
  }),

  http.post(route("/gallery"), async ({ request }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const payload = await body(request);
    const errors = validate(payload, galleryRules);
    if (Object.keys(errors).length) return validationFailed(errors);

    const image: GalleryImage = {
      id: nextId(db.galleryImages),
      title: str(payload.title),
      caption: nullableStr(payload.caption),
      image_url: str(payload.image_url),
      album: str(payload.album),
      credit: (payload.credit as GalleryImage["credit"]) ?? null,
      taken_at: payload.taken_at ? new Date(str(payload.taken_at)).toISOString() : null,
      sort_order: Number(payload.sort_order) || db.galleryImages.length + 1,
    };
    db.galleryImages.push(image);
    return created(image);
  }),

  http.put(route("/gallery/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();
    const index = db.galleryImages.findIndex((image) => image.id === Number(params.id));
    if (index === -1) return notFound();

    const payload = await body(request);
    const errors = validate(payload, activeRules(galleryRules, payload));
    if (Object.keys(errors).length) return validationFailed(errors);

    const updated = { ...db.galleryImages[index]!, ...(payload as Partial<GalleryImage>) };
    db.galleryImages[index] = updated;
    return resource(updated);
  }),

  http.delete(route("/gallery/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();
    const index = db.galleryImages.findIndex((image) => image.id === Number(params.id));
    if (index === -1) return notFound();
    db.galleryImages.splice(index, 1);
    return noContent();
  }),

  http.get(route("/slides"), async ({ request }) => {
    await pause();
    const url = new URL(request.url);
    const all = url.searchParams.get("all") === "true";
    const rows = db.slides
      .filter((slide) => all || slide.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
    return resource(rows);
  }),

  http.post(route("/slides"), async ({ request }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const payload = await body(request);
    const errors = validate(payload, slideRules);
    if (Object.keys(errors).length) return validationFailed(errors);

    const slide: Slide = {
      id: nextId(db.slides),
      title: str(payload.title),
      subtitle: nullableStr(payload.subtitle),
      image_url: str(payload.image_url),
      cta_label: nullableStr(payload.cta_label),
      cta_url: nullableStr(payload.cta_url),
      credit: (payload.credit as Slide["credit"]) ?? null,
      is_active: payload.is_active === undefined ? true : Boolean(payload.is_active),
      sort_order: Number(payload.sort_order) || db.slides.length + 1,
    };
    db.slides.push(slide);
    return created(slide);
  }),

  http.put(route("/slides/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();
    const index = db.slides.findIndex((slide) => slide.id === Number(params.id));
    if (index === -1) return notFound();

    const payload = await body(request);
    const errors = validate(payload, activeRules(slideRules, payload));
    if (Object.keys(errors).length) return validationFailed(errors);

    const updated = { ...db.slides[index]!, ...(payload as Partial<Slide>) };
    db.slides[index] = updated;
    return resource(updated);
  }),

  http.delete(route("/slides/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();
    const index = db.slides.findIndex((slide) => slide.id === Number(params.id));
    if (index === -1) return notFound();
    db.slides.splice(index, 1);
    return noContent();
  }),

  http.get(route("/settings"), async () => {
    await pause();
    return resource(db.settings);
  }),

  http.put(route("/settings"), async ({ request }) => {
    await pause();
    const user = currentUser(request);
    if (!user) return unauthenticated();
    if (user.role !== "super_admin") {
      return HttpResponse.json({ message: "This action is unauthorized." }, { status: 403 });
    }

    const payload = await body(request);
    const errors = validate(payload, {
      church_name: [{ type: "string", min: 3, max: 160 }],
      email: [{ type: "email" }],
    });
    if (Object.keys(errors).length) return validationFailed(errors);

    Object.assign(db.settings, payload);
    return resource(db.settings);
  }),

  http.get(route("/users"), async ({ request }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();

    const url = new URL(request.url);
    const search = url.searchParams.get("search");
    const role = url.searchParams.get("role");

    const rows = db.users.filter(
      (user) => (!role || user.role === role) && matchesSearch(search, user.name, user.email),
    );
    return HttpResponse.json(paginate(sortByDateDesc(rows, "created_at"), url, 10));
  }),

  http.post(route("/users"), async ({ request }) => {
    await pause();
    const actor = currentUser(request);
    if (!actor) return unauthenticated();
    if (actor.role !== "super_admin") {
      return HttpResponse.json({ message: "This action is unauthorized." }, { status: 403 });
    }

    const payload = await body(request);
    const errors = validate(payload, {
      ...userRules,
      password: [{ type: "required" }, { type: "string", min: 8 }],
    });
    if (
      db.users.some((user) => user.email.toLowerCase() === str(payload.email).toLowerCase())
    ) {
      errors.email = ["The email has already been taken."];
    }
    if (Object.keys(errors).length) return validationFailed(errors);

    const name = str(payload.name);
    const user: User = {
      id: nextId(db.users),
      name,
      email: str(payload.email),
      role: payload.role as User["role"],
      branch: branchRefFor(payload.branch_id),
      avatar_url: placeholderAvatar(name),
      is_active: payload.is_active === undefined ? true : Boolean(payload.is_active),
      last_login_at: null,
      created_at: nowIso(),
    };
    db.users.push(user);
    return created(user);
  }),

  http.put(route("/users/:id"), async ({ request, params }) => {
    await pause();
    const actor = currentUser(request);
    if (!actor) return unauthenticated();
    if (actor.role !== "super_admin") {
      return HttpResponse.json({ message: "This action is unauthorized." }, { status: 403 });
    }

    const index = db.users.findIndex((user) => user.id === Number(params.id));
    if (index === -1) return notFound();
    const existing = db.users[index]!;

    const payload = await body(request);
    const errors = validate(payload, activeRules(userRules, payload));
    if (
      payload.email &&
      db.users.some(
        (user) => user.id !== existing.id && user.email.toLowerCase() === str(payload.email).toLowerCase(),
      )
    ) {
      errors.email = ["The email has already been taken."];
    }
    if (Object.keys(errors).length) return validationFailed(errors);

    const updated: User = {
      ...existing,
      ...(payload as Partial<User>),
      id: existing.id,
      branch: "branch_id" in payload ? branchRefFor(payload.branch_id) : existing.branch,
      created_at: existing.created_at,
    };
    db.users[index] = updated;
    return resource(updated);
  }),

  http.delete(route("/users/:id"), async ({ request, params }) => {
    await pause();
    const actor = currentUser(request);
    if (!actor) return unauthenticated();
    if (actor.role !== "super_admin") {
      return HttpResponse.json({ message: "This action is unauthorized." }, { status: 403 });
    }

    const id = Number(params.id);
    if (id === actor.id) {
      return validationFailed({ user: ["You cannot delete your own account."] });
    }
    const index = db.users.findIndex((user) => user.id === id);
    if (index === -1) return notFound();
    db.users.splice(index, 1);
    return noContent();
  }),

  http.get(route("/contact-messages"), async ({ request }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();
    const url = new URL(request.url);
    return HttpResponse.json(paginate(sortByDateDesc(db.contactMessages, "created_at"), url, 10));
  }),

  http.post(route("/contact-messages"), async ({ request }) => {
    await pause();
    const payload = await body(request);

    const errors = validate(payload, {
      name: [{ type: "required" }, { type: "string", max: 120, min: 2 }],
      email: [{ type: "required" }, { type: "email" }],
      subject: [{ type: "required" }, { type: "string", max: 160, min: 3 }],
      body: [{ type: "required" }, { type: "string", min: 10, max: 2000 }],
    });
    if (Object.keys(errors).length) return validationFailed(errors);

    const message: ContactMessage = {
      id: nextId(db.contactMessages),
      name: str(payload.name),
      email: str(payload.email),
      phone: nullableStr(payload.phone),
      subject: str(payload.subject),
      body: str(payload.body),
      branch: branchRefFor(payload.branch_id),
      is_read: false,
      created_at: nowIso(),
    };
    db.contactMessages.unshift(message);
    return created(message);
  }),

  http.put(route("/contact-messages/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();
    const index = db.contactMessages.findIndex((item) => item.id === Number(params.id));
    if (index === -1) return notFound();
    const updated = { ...db.contactMessages[index]!, is_read: true };
    db.contactMessages[index] = updated;
    return resource(updated);
  }),

  http.delete(route("/contact-messages/:id"), async ({ request, params }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();
    const index = db.contactMessages.findIndex((item) => item.id === Number(params.id));
    if (index === -1) return notFound();
    db.contactMessages.splice(index, 1);
    return noContent();
  }),

  http.get(route("/dashboard/stats"), async ({ request }) => {
    await pause();
    if (!currentUser(request)) return unauthenticated();
    recountRegions();

    const stats: DashboardStats = {
      regions_count: db.regions.length,
      branches_count: db.branches.length,
      sermons_count: db.sermons.length,
      upcoming_events_count: db.events.filter(
        (event) => new Date(event.starts_at).getTime() >= Date.now(),
      ).length,
      testimonies_count: db.testimonies.length,
      unread_messages_count: db.contactMessages.filter((item) => !item.is_read).length,
      users_count: db.users.length,
      branches_by_region: [...db.regions]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((region) => ({ label: region.name, value: region.branches_count })),
    };

    return resource(stats);
  }),
];

export { mockCredentials, slugify };
