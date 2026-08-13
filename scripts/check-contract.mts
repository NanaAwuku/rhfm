import { setupServer } from "msw/node";

import { handlers } from "../packages/api/src/mocks/handlers";
import {
  branchSchema,
  eventSchema,
  leaderSchema,
  regionSchema,
  sermonSchema,
  settingsSchema,
  slideSchema,
  testimonySchema,
  userSchema,
} from "../packages/api/src/schemas";

const server = setupServer(...handlers);
server.listen({ onUnhandledRequest: "error" });

const BASE = "http://localhost/api";
let failures = 0;

function check(label: string, condition: boolean, detail?: unknown) {
  if (condition) {
    console.log(`  PASS  ${label}`);
  } else {
    failures += 1;
    console.log(`  FAIL  ${label}`, detail !== undefined ? JSON.stringify(detail) : "");
  }
}

async function json(path: string, init?: RequestInit) {
  const response = await fetch(`${BASE}${path}`, init);
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  return { status: response.status, body } as { status: number; body: any };
}

const SUPER = { Authorization: "Bearer mock-token-rhfm:1", "Content-Type": "application/json" };
const EDITOR = { Authorization: "Bearer mock-token-rhfm:3", "Content-Type": "application/json" };
const JSON_ONLY = { "Content-Type": "application/json" };

console.log("\n— RHFM structure: regions and branches —");
{
  const regions = await json("/regions");
  check("five regions seeded", regions.body.data.length === 5, regions.body.data.length);
  check("regions match schema", regions.body.data.every((r: unknown) => regionSchema.safeParse(r).success));
  check(
    "branches_count is populated",
    regions.body.data.every((r: any) => typeof r.branches_count === "number"),
  );

  const branches = await json("/branches");
  check("22+ assemblies seeded", branches.body.data.length >= 22, branches.body.data.length);
  check("branches match schema", branches.body.data.every((b: unknown) => branchSchema.safeParse(b).success));
  check(
    "counts agree between the two endpoints",
    regions.body.data.reduce((sum: number, r: any) => sum + r.branches_count, 0) ===
      branches.body.data.length,
  );
  check(
    "exactly one headquarters",
    branches.body.data.filter((b: any) => b.is_headquarters).length === 1,
  );
  check(
    "every branch embeds its region",
    branches.body.data.every((b: any) => b.region?.id && b.region?.name && b.region?.slug),
  );
  check(
    "Ghana Post GPS codes are well-formed",
    branches.body.data
      .filter((b: any) => b.digital_address)
      .every((b: any) => /^[A-Z][A-Z0-9]-[A-Z0-9]{3,4}-\d{4}$/.test(b.digital_address)),
    branches.body.data.filter(
      (b: any) => b.digital_address && !/^[A-Z][A-Z0-9]-[A-Z0-9]{3,4}-\d{4}$/.test(b.digital_address),
    ).map((b: any) => b.digital_address),
  );

  const eastern = await json("/branches?region=eastern");
  check(
    "region filter works",
    eastern.body.data.length > 0 && eastern.body.data.every((b: any) => b.region.slug === "eastern"),
    eastern.body.data.length,
  );

  const search = await json("/branches?search=Koforidua");
  check("search matches on name", search.body.data.length >= 1, search.body.data.length);

  const gps = await json("/branches?search=EN-115-9501");
  check("search matches on GPS code", gps.body.data.length === 1, gps.body.data.length);

  const paged = await json("/branches?paginate=true&per_page=5&page=2");
  check("branches paginate on request", paged.body.meta?.current_page === 2, paged.body.meta);
  check("meta.from is 6 on page 2 of 5-per-page", paged.body.meta?.from === 6, paged.body.meta?.from);
}

console.log("\n— referential integrity —");
{
  const before = await json("/regions");
  const eastern = before.body.data.find((r: any) => r.slug === "eastern");

  const blocked = await json(`/regions/${eastern.id}`, { method: "DELETE", headers: SUPER });
  check("cannot delete a region that still has assemblies", blocked.status === 422, blocked.status);

  const renamed = await json(`/regions/${eastern.id}`, {
    method: "PUT",
    headers: SUPER,
    body: JSON.stringify({ name: "Eastern Region Renamed" }),
  });
  check("region rename returns 200", renamed.status === 200, renamed.status);

  const after = await json(`/branches?region=${renamed.body.data.slug}`);
  check(
    "rename propagates to embedded branch.region",
    after.body.data.length > 0 &&
      after.body.data.every((b: any) => b.region.name === "Eastern Region Renamed"),
  );

  await json(`/regions/${eastern.id}`, {
    method: "PUT",
    headers: SUPER,
    body: JSON.stringify({ name: "Eastern" }),
  });
}

console.log("\n— branch create / delete cascade —");
{
  const created = await json("/branches", {
    method: "POST",
    headers: SUPER,
    body: JSON.stringify({
      name: "Takoradi Assembly",
      region_id: 4,
      location: "Market Circle, Takoradi",
      pastors: "Rev. Test Minister",
      phones: "0201234567, 0209876543",
    }),
  });
  check("POST /branches returns 201", created.status === 201, created.status);
  check("created branch matches schema", branchSchema.safeParse(created.body.data).success);
  check("slug drops the “Assembly” suffix", created.body.data.slug === "takoradi", created.body.data.slug);
  check("comma-separated pastors become an array", Array.isArray(created.body.data.pastors));
  check("phones split on comma", created.body.data.phones.length === 2, created.body.data.phones);

  const id = created.body.data.id;

  const sermon = await json("/sermons", {
    method: "POST",
    headers: SUPER,
    body: JSON.stringify({
      title: "A Message At Takoradi",
      preacher: "Rev. Test Minister",
      summary: "A message preached to test the branch cascade behaviour.",
      preached_at: new Date().toISOString(),
      branch_id: id,
      published_at: new Date().toISOString(),
    }),
  });
  check("sermon attaches to the new branch", sermon.body.data.branch?.id === id, sermon.body.data.branch);

  const removed = await json(`/branches/${id}`, { method: "DELETE", headers: SUPER });
  check("DELETE /branches returns 204", removed.status === 204, removed.status);

  const orphan = await json(`/sermons/${sermon.body.data.slug}`);
  check("sermon survives its branch being deleted", orphan.status === 200, orphan.status);
  check("…with branch nulled rather than dangling", orphan.body.data.branch === null, orphan.body.data.branch);

  await json(`/sermons/${sermon.body.data.id}`, { method: "DELETE", headers: SUPER });
}

console.log("\n— Laravel paginator shape —");
{
  const { body } = await json("/sermons?page=2&per_page=4");
  check("has data / links / meta", "data" in body && "links" in body && "meta" in body);
  check("meta.current_page is 1-indexed and honoured", body.meta.current_page === 2, body.meta);
  check("links.prev populated on page 2", typeof body.links.prev === "string");
  check("rows match the Sermon schema", body.data.every((r: unknown) => sermonSchema.safeParse(r).success));

  const last = await json(`/sermons?per_page=4&page=${body.meta.last_page}`);
  check("links.next is null on the last page", last.body.links.next === null, last.body.links.next);
}

console.log("\n— drafts are hidden from the public list —");
{
  const created = await json("/sermons", {
    method: "POST",
    headers: SUPER,
    body: JSON.stringify({
      title: "A Draft Nobody Should See",
      preacher: "Apostle Joseph Amoah",
      summary: "Saved without a published_at, so the public site must not return it.",
      preached_at: new Date().toISOString(),
    }),
  });
  check("POST returns 201", created.status === 201, created.status);

  const pub = await json("/sermons?search=Draft%20Nobody");
  check("draft absent from public list", pub.body.meta.total === 0, pub.body.meta.total);

  const admin = await json("/sermons?search=Draft%20Nobody&include_drafts=true");
  check("draft visible with include_drafts=true", admin.body.meta.total === 1, admin.body.meta.total);

  await json(`/sermons/${created.body.data.id}`, { method: "DELETE", headers: SUPER });
}

console.log("\n— 422 validation, Laravel-shaped —");
{
  const { status, body } = await json("/branches", {
    method: "POST",
    headers: SUPER,
    body: JSON.stringify({ name: "ab", location: "" }),
  });
  check("status is 422", status === 422, status);
  check("errors keyed by field", typeof body.errors === "object");
  check("message mirrors the first error", body.message === body.errors[Object.keys(body.errors)[0]][0]);
  check("min-length rule fires", body.errors.name?.[0]?.includes("at least 3"), body.errors.name);
  check("required rule fires", body.errors.location?.[0]?.includes("required"), body.errors.location);
  check("foreign key is validated", Array.isArray(body.errors.region_id), body.errors.region_id);
}

console.log("\n— auth and roles —");
{
  const anon = await json("/branches", { method: "POST", headers: JSON_ONLY, body: "{}" });
  check("write without a token is 401", anon.status === 401, anon.status);

  const me = await json("/auth/me");
  check("GET /auth/me without a token is 401", me.status === 401, me.status);

  const bad = await json("/auth/login", {
    method: "POST",
    headers: JSON_ONLY,
    body: JSON.stringify({ email: "gs@rhfm.org.gh", password: "wrongpassword" }),
  });
  check("bad credentials are 422 keyed on email (Laravel behaviour)", bad.status === 422 && Array.isArray(bad.body.errors.email));

  const disabled = await json("/auth/login", {
    method: "POST",
    headers: JSON_ONLY,
    body: JSON.stringify({ email: "nkawkaw@rhfm.org.gh", password: "password" }),
  });
  check("deactivated accounts cannot sign in", disabled.status === 422, disabled.status);

  const ok = await json("/auth/login", {
    method: "POST",
    headers: JSON_ONLY,
    body: JSON.stringify({ email: "gs@rhfm.org.gh", password: "password" }),
  });
  check("good credentials return token + user", ok.status === 200 && typeof ok.body.data.token === "string");
  check("user matches schema", userSchema.safeParse(ok.body.data.user).success);

  const editorUsers = await json("/users", {
    method: "POST",
    headers: EDITOR,
    body: JSON.stringify({ name: "Sneaky", email: "s@x.com", role: "admin", password: "password1" }),
  });
  check("editors cannot create users (403)", editorUsers.status === 403, editorUsers.status);

  const editorSettings = await json("/settings", {
    method: "PUT",
    headers: EDITOR,
    body: JSON.stringify({ church_name: "Hijacked Ministries" }),
  });
  check("editors cannot change Setups (403)", editorSettings.status === 403, editorSettings.status);

  const dupe = await json("/users", {
    method: "POST",
    headers: SUPER,
    body: JSON.stringify({
      name: "Duplicate",
      email: "gs@rhfm.org.gh",
      role: "editor",
      password: "password1",
    }),
  });
  check("duplicate emails are rejected", dupe.status === 422 && Array.isArray(dupe.body.errors.email));

  const self = await json("/users/1", { method: "DELETE", headers: SUPER });
  check("cannot delete your own account", self.status === 422, self.status);
}

console.log("\n— content endpoints —");
{
  const leaders = await json("/leaders");
  check("leaders match schema", leaders.body.data.every((r: unknown) => leaderSchema.safeParse(r).success));
  check(
    "executives are present",
    leaders.body.data.some((l: any) => l.category === "executive" && l.title === "General Overseer"),
  );
  check(
    "leaders are sorted",
    leaders.body.data.every((l: any, i: number, a: any[]) => i === 0 || a[i - 1].sort_order <= l.sort_order),
  );

  const upcoming = await json("/events");
  check("default event list is upcoming only", upcoming.body.data.every((e: any) => new Date(e.starts_at) >= new Date()));
  check("events ascending by date", upcoming.body.data.every((e: any, i: number, a: any[]) => i === 0 || new Date(a[i - 1].starts_at) <= new Date(e.starts_at)));
  check("events match schema", upcoming.body.data.every((r: unknown) => eventSchema.safeParse(r).success));

  const past = await json("/events?when=past");
  check("past filter returns only past events", past.body.data.every((e: any) => new Date(e.starts_at) < new Date()));

  const testimonies = await json("/testimonies");
  check("testimonies match schema", testimonies.body.data.every((r: unknown) => testimonySchema.safeParse(r).success));

  const featured = await json("/testimonies/featured");
  check("featured testimonies are all flagged", featured.body.data.every((t: any) => t.is_featured));

  const slides = await json("/slides");
  check("slides match schema", slides.body.data.every((r: unknown) => slideSchema.safeParse(r).success));
  check("only active slides are returned", slides.body.data.every((s: any) => s.is_active));

  const gallery = await json("/gallery");
  check(
    "CC-licensed gallery images carry attribution",
    gallery.body.data
      .filter((g: any) => g.credit)
      .every((g: any) => g.credit.author && g.credit.license && g.credit.source),
  );

  const settings = await json("/settings");
  check("settings match schema", settingsSchema.safeParse(settings.body.data).success, settingsSchema.safeParse(settings.body.data).error?.issues?.slice(0, 2));
  check("theme of the year is set", settings.body.data.theme_of_year.title.length > 0);
  check("history has multiple paragraphs", settings.body.data.history.length >= 5, settings.body.data.history.length);
}

console.log("\n— public submissions —");
{
  const message = await json("/contact-messages", {
    method: "POST",
    headers: JSON_ONLY,
    body: JSON.stringify({
      name: "Test Person",
      email: "test@example.com",
      subject: "Testing the contact form",
      body: "This is a smoke test of the public contact form endpoint.",
    }),
  });
  check("public can send a message without auth", message.status === 201, message.status);
  check("new messages start unread", message.body.data.is_read === false);

  const testimony = await json("/testimonies", {
    method: "POST",
    headers: JSON_ONLY,
    body: JSON.stringify({
      name: "Anonymous Member",
      body: "Submitted from the public site, so it should wait for approval.",
      is_featured: true,
      published_at: new Date().toISOString(),
    }),
  });
  check("public testimony is accepted", testimony.status === 201, testimony.status);
  check("…but is not auto-published", testimony.body.data.published_at === null);
  check("…and cannot self-feature", testimony.body.data.is_featured === false);

  const inbox = await json("/contact-messages");
  check("reading the inbox requires auth", inbox.status === 401, inbox.status);
}

console.log("\n— 404s —");
{
  const sermon = await json("/sermons/this-does-not-exist");
  check("unknown sermon slug 404s", sermon.status === 404, sermon.status);

  const branch = await json("/branches/nowhere-assembly");
  check("unknown branch slug 404s", branch.status === 404, branch.status);
}

server.close();

console.log(`\n${failures === 0 ? "ALL CHECKS PASSED" : `${failures} CHECK(S) FAILED`}\n`);
process.exit(failures === 0 ? 0 : 1);
