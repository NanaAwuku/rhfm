import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("history", "routes/history.tsx"),
  route("leadership", "routes/leadership.tsx"),
  route("events", "routes/events.tsx"),
  route("events/:slug", "routes/event-detail.tsx"),
  route("sermons", "routes/sermons.tsx"),
  route("sermons/:slug", "routes/sermon-detail.tsx"),
  route("testimonies", "routes/testimonies.tsx"),
  route("branches", "routes/branches.tsx"),
  route("branches/:slug", "routes/branch-detail.tsx"),
  route("gallery", "routes/gallery.tsx"),
  route("contact", "routes/contact.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
