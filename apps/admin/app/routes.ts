import { index, layout, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  route("login", "routes/login.tsx"),

  layout("components/protected-layout.tsx", [
    index("routes/dashboard.tsx"),

    route("regions", "routes/regions.tsx"),

    route("branches", "routes/branches.tsx"),
    route("branches/new", "routes/branch-form.tsx", { id: "branch-new" }),
    route("branches/:id/edit", "routes/branch-form.tsx", { id: "branch-edit" }),

    route("leadership", "routes/leadership.tsx"),

    route("events", "routes/events.tsx"),
    route("events/new", "routes/event-form.tsx", { id: "event-new" }),
    route("events/:id/edit", "routes/event-form.tsx", { id: "event-edit" }),

    route("sermons", "routes/sermons.tsx"),
    route("sermons/new", "routes/sermon-form.tsx", { id: "sermon-new" }),
    route("sermons/:id/edit", "routes/sermon-form.tsx", { id: "sermon-edit" }),

    route("testimonies", "routes/testimonies.tsx"),
    route("gallery", "routes/gallery.tsx"),
    route("messages", "routes/messages.tsx"),
    route("users", "routes/users.tsx"),
    route("setups", "routes/setups.tsx"),
  ]),
] satisfies RouteConfig;
