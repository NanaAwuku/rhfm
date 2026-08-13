# Redemption Hour Faith Ministries — frontend

A public website and an admin webapp for RHFM: twenty-two assemblies across five
regions of Ghana. Both are built entirely against a mock API, so the whole thing
runs and demos today with no backend at all. When the Laravel API is ready, it is
a config change rather than a rewrite.

```bash
npm install
npm run msw:init     # once, to place the service worker in each app
npm run dev          # site on :5173, admin on :5174
```

Sign in to the admin with `gs@rhfm.org.gh` / `password` (the login screen offers
a one-click fill while mocking).

---

## The one idea this is built around

Components never see fixtures. They make **real HTTP calls** — `GET /api/branches?region=eastern` —
with real loading states, real pagination and real error handling. A
[Mock Service Worker](https://mswjs.io) sits in front of the network and answers
them from an in-memory database.

```
component  →  useBranches()  →  fetch('/api/branches')  →  ┤ MSW ├  →  fixtures
                                                            ╵
                                          remove this and it hits Laravel instead
```

That seam is the whole design. It means:

- **Swapping to the real API is a two-line env change.** No component is touched.
- Loading, empty, 404 and 422 states are exercised during development rather
  than discovered after integration.
- The admin genuinely mutates data. Create an assembly in the admin and it
  appears on the public site — both talk to the same mock database.

### Making the switch

In `apps/web/.env` and `apps/admin/.env`:

```diff
- VITE_API_URL=/api
- VITE_ENABLE_MOCKS=true
+ VITE_API_URL=https://api.rhfm.org.gh/api
+ VITE_ENABLE_MOCKS=false
```

That is the entire migration. The mock layer sits behind a build-time-eliminated
dynamic import, so turning it off doesn't just disable it — msw and every fixture
(~470 kB) disappear from the production bundle. Verified in both directions.

For local development against `php artisan serve`, uncomment the `server.proxy`
block in each `vite.config.ts` instead of setting an absolute URL — that avoids
CORS entirely.

---

## Content

Everything is RHFM's real content, taken from the current site:

- **Full church history** — the 1977 origins in Archbishop Benson Idahosa's
  television ministry, the thirteen who met at Lartebiokorshie, the 1980s
  breakaway, the 1992 move to Bubuashie, and the succession through to Apostle
  Joseph Amoah in February 2020.
- **All 22 assemblies** across Greater Accra, Eastern, Ashanti, Central and
  Northern — with their ministers, landmark directions, Ghana Post GPS codes and
  phone numbers.
- **The executive team** — Apostle Joseph Amoah, Apostle Francis Mangortey,
  Apostle Dr. Eric Amprofi Boham, Apostle Dr. Joseph Acheampong and the assembly
  heads.
- Mission, vision, values, and the 2025 theme (*My God is Able*, 2 Cor 9:8).

### What is invented, and clearly marked

Some things the ministry has not published, so the fixtures use realistic
stand-ins rather than inventing facts. **Replace these before launch:**

| Area | Status |
| --- | --- |
| Sermons | Titles/summaries written to match the ministry's actual teaching. **No audio files** — the sermon page says so rather than showing a dead player. |
| Events | Plausible ministry events (convention, crusades, Bible Institute intake). Real dates needed. |
| Testimonies | Written in the style of the four on the current site. Real ones needed. |
| Service times | The same placeholder pattern on every assembly. **The current site does not publish these per branch** — confirm with each assembly. The admin exposes them per branch for exactly this reason. |
| Email addresses | `@rhfm.org.gh` is assumed. |

### Images

`apps/web/public/assets/` holds the **real** RHFM logo, favicon and the
photographs of Apostle Amoah and Apostle Mangortey, pulled from the current site.

Everything else in `assets/cc/` is licensed from Wikimedia Commons — real
Ghanaian churches, congregations and choirs — standing in until RHFM supplies its
own photography. **CC BY and CC BY-SA require visible attribution**, so the
credit is carried on each image record and rendered on the Gallery page and in
the slideshow corner. When RHFM's own photos replace them, the credits list
empties itself.

Photographers credited: Efo Komla, Bright Kwame Ayisi, Kingdom of Light 1,
Graciousbounty, Flixtey, Daniel Jeddman, Akiwumi, Fquasie, Goldenwabbit.

---

## Layout

```
jchurch/
├── apps/
│   ├── web/            Public site — React Router, prerendered to static HTML
│   └── admin/          Content webapp — SPA behind a login
├── packages/
│   ├── api/            The contract: schemas, client, hooks, mocks
│   └── ui/             Shared design system
└── scripts/
    └── check-contract.mts
```

`packages/api` is the important one. Both apps import the same types, fetchers
and cache keys, so if a field is renamed it is renamed once.

### Public site

Mirrors RHFM's existing navigation exactly:

**Home** (slideshow, theme of the year, mission/vision/values, events, sermons,
regions, testimonies, gallery) · **History** · **Leadership** · **Events** ·
**Sermons** · **Testimonies** · **Branches** (grouped by region, searchable by
town/pastor/GPS code) · **Gallery** · **Contact**

### Admin

| Section | What it does |
| --- | --- |
| **Dashboard** | Counts, assemblies-per-region, recent sermons/events/messages |
| **Regions** | CRUD. Refuses to delete a region that still holds assemblies |
| **Branches** | Full CRUD — ministers, landmark location, GPS code, phones, service times, HQ flag |
| **Leadership** | Executives, regional apostles, assembly heads |
| **Events / Sermons** | CRUD with drafts, branch assignment, featured flags |
| **Testimonies** | Approve, publish and feature member submissions |
| **Gallery** | Albums, plus a first-class attribution block per image |
| **Messages** | Contact-form inbox with read/unread |
| **Users** | Roles + branch scoping (super admin / admin / editor) |
| **Setups** | Church name & logo, theme of the year, homepage slideshow, mission & history |

Users and Setups are **super-admin only**, enforced server-side with a 403 —
not just hidden in the sidebar.

---

## What the mock API actually does

Not a folder of static JSON. The handlers reproduce Laravel closely enough that
code written against them works unchanged against the real thing:

- **`LengthAwarePaginator` output**, exactly — `{ data, links, meta }`, 1-indexed
  `current_page`, `null` on `links.next` at the last page, correct `from`/`to`.
- **422 validation** in Laravel's shape and wording, keyed by field.
- **Bad login credentials return 422 keyed on `email`** — what Laravel actually
  does, not the 401 most people assume.
- **401 unauthenticated, 403 unauthorised** — an editor really is refused Users
  and Setups.
- **Referential integrity** — deleting a region with assemblies is refused;
  renaming one propagates into every embedded `branch.region`; deleting a branch
  nulls its references rather than leaving them dangling.
- **Drafts.** The admin sends `include_drafts=true`; the public site never does.
- **Public submissions can't self-publish** — a testimony posted from the website
  arrives unpublished and unfeatured regardless of what the payload claims.
- Artificial latency (`VITE_MOCK_LATENCY`) so skeletons get used.

State lives in memory and resets on reload — the right trade-off for a prototype,
and the reason the admin feels like the real product.

### Verifying it

```bash
npm run check:contract
```

Runs the handlers in Node and asserts **74 properties** of the contract, parsing
every row against the Zod schemas. Point it at the real API later and it becomes
a check that Laravel matches what the frontend was built against.

---

## SEO and prerendering

React Router framework mode with `ssr: false` + `prerender` produces **static
HTML files** — no Node server to deploy. The last build generated **55 pages**:
9 static routes plus one for every assembly, sermon and event.

**Worth being clear about the limit.** Prerendered HTML contains the real
`<title>`, description and Open Graph tags for every page, plus all hardcoded
copy — so link previews and search results are correct everywhere, and the
History page's milestones and hero copy are crawlable. It does **not** contain
API-driven body text (individual assembly details, sermon summaries), because
that is fetched client-side.

If indexing that matters, flip `ssr: true` and move the fetches into route
loaders once Laravel is live — the routes are already structured for it.

---

## Deploying

Both apps compile to **static files** — no Node server. `apps/web/build/client`
is prerendered HTML plus a SPA fallback; `apps/admin/build/client` is a single
`index.html`. Either can sit on Nginx, Apache, Netlify, Vercel, Cloudflare Pages
or straight inside Laravel's `public/`.

The one rule for both: **a catch-all rewrite to `index.html`**, so a hard refresh
on `/branches/koforidua` or `/sermons/12/edit` doesn't 404.

### Option A — subdomains (recommended)

| | Serves |
|---|---|
| `rhfm.org.gh` | `apps/web/build/client` |
| `admin.rhfm.org.gh` | `apps/admin/build/client` |
| `api.rhfm.org.gh` | John's Laravel app |

```bash
npm run build
```

`apps/web/.env`

```
VITE_API_URL=https://api.rhfm.org.gh/api
VITE_ENABLE_MOCKS=false
```

`apps/admin/.env`

```
VITE_API_URL=https://api.rhfm.org.gh/api
VITE_ENABLE_MOCKS=false
VITE_PUBLIC_SITE_URL=https://rhfm.org.gh
```

Cleanest separation: the two deploy independently, and the admin subdomain can be
IP-restricted or put behind Cloudflare Access without touching the public site.
Because the API is on a different origin, Laravel needs `config/cors.php` to allow
both — and if you use Sanctum cookies, `SANCTUM_STATEFUL_DOMAINS` and
`SESSION_DOMAIN=.rhfm.org.gh` so the cookie is shared across subdomains.

### Option B — one domain, admin on a sub-path

| | Serves |
|---|---|
| `rhfm.org.gh` | `apps/web/build/client` |
| `rhfm.org.gh/admin` | `apps/admin/build/client` |
| `rhfm.org.gh/api` | Laravel |

```bash
npm run build:web
ADMIN_BASE=/admin/ npm run build:admin
```

`ADMIN_BASE` sets both Vite's `base` (so assets resolve to `/admin/assets/…`
rather than the site root) and React Router's `basename`. Both are wired already —
without the first, the admin loads a blank page with 404s in the console.

`.env` for both apps:

```
VITE_API_URL=/api
VITE_ENABLE_MOCKS=false
```

**Everything is same-origin**, so there is no CORS to configure and Sanctum's
session cookie works with no extra setup. This is the least fiddly option if the
church is on shared hosting.

Nginx:

```nginx
root /var/www/rhfm/web;

location /api { proxy_pass http://127.0.0.1:8000; }

location /admin {
    alias /var/www/rhfm/admin;
    try_files $uri $uri/ /admin/index.html;
}

location / { try_files $uri $uri/ /index.html; }
```

### Option C — inside Laravel's `public/`

Same URLs as option B, but no separate web server config — Laravel serves the
files itself:

```
public/
├── index.php          Laravel's front controller
├── assets/ …          web build, copied in
├── branches/ …
└── admin/             admin build, copied in
```

Build with `ADMIN_BASE=/admin/` as above, copy `apps/web/build/client/*` into
`public/` and `apps/admin/build/client/*` into `public/admin/`, then let Laravel's
existing `.htaccess` handle the rest. Add a catch-all route so unknown front-end
paths fall through to the prerendered HTML rather than Laravel's 404.

### Which to pick

Subdomains if the church has DNS control and you want the admin lockable
separately. Sub-path if you want one deploy target, no CORS, and the simplest
Sanctum setup — which for shared hosting is usually the right trade.

### Before going live

- Set `VITE_ENABLE_MOCKS=false` in both apps and confirm the mock chunk is gone
  from `build/client/assets`.
- Put the admin behind HTTPS — it posts credentials.
- Replace the placeholder content flagged above (sermon audio, event dates,
  per-branch service times).

---

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Both apps — site on :5173, admin on :5174 |
| `npm run build` | Production build of both |
| `npm run typecheck` | All four workspaces |
| `npm run check:contract` | Assert the mock API matches Laravel's shapes |
| `npm run msw:init` | Regenerate the service workers (after an msw upgrade) |

---

## Notes for John

Worth agreeing before the API is written, because it is baked into the fixtures:

1. **Auth mode.** `VITE_AUTH_MODE` is `token` (bearer token). For Sanctum SPA
   cookies set it to `sanctum` — `http.ts` already switches `credentials`, and
   `endpoints.ts` documents what the login call becomes.
2. **Routes.** `endpoints.ts` assumes conventional `apiResource` paths. If yours
   differ, that one file is the only thing to change.
3. **Slugs for public reads, ids for admin writes.** The site fetches
   `/branches/{slug}`; the admin writes to `/branches/{id}`.
4. **Envelopes.** Everything is wrapped in `{ "data": … }` — API Resources do
   this by default. Please don't disable it.
5. **`include_drafts=true`** is the flag the admin uses to see unpublished rows.
   Gate it behind auth server-side.
6. **Roles.** `super_admin` / `admin` / `editor`, with editors scoped to
   `branch_id`. Enforce this in policies, not just in the UI.

Extra endpoints beyond plain CRUD, all read-only: `/sermons/featured`,
`/sermons/latest`, `/events/upcoming`, `/testimonies/featured`, `/settings`,
`/slides`, `/dashboard/stats`.
