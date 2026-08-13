import { config, useCurrentUser, useLogout, useSettings } from "@rhfm/api";
import { cn, Container, Spinner } from "@rhfm/ui";
import {
  CalendarDays,
  ChevronsLeft,
  Church,
  ExternalLink,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Map,
  Menu,
  Mic,
  Quote,
  Settings2,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";

import { CommandPalette } from "./command-palette";
import { ToastProvider } from "./toast";

const NAV_GROUPS = [
  {
    heading: null,
    items: [{ to: "/", label: "Dashboard", icon: LayoutDashboard, end: true, superOnly: false }],
  },
  {
    heading: "Structure",
    items: [
      { to: "/regions", label: "Regions", icon: Map, end: false, superOnly: false },
      { to: "/branches", label: "Branches", icon: Church, end: false, superOnly: false },
      { to: "/leadership", label: "Leadership", icon: Users, end: false, superOnly: false },
    ],
  },
  {
    heading: "Content",
    items: [
      { to: "/events", label: "Events", icon: CalendarDays, end: false, superOnly: false },
      { to: "/sermons", label: "Sermons", icon: Mic, end: false, superOnly: false },
      { to: "/testimonies", label: "Testimonies", icon: Quote, end: false, superOnly: false },
      { to: "/gallery", label: "Gallery", icon: Images, end: false, superOnly: false },
      { to: "/messages", label: "Messages", icon: Mail, end: false, superOnly: false },
    ],
  },
  {
    heading: "Administration",
    items: [
      { to: "/users", label: "Users", icon: UserCog, end: false, superOnly: true },
      { to: "/setups", label: "Setups", icon: Settings2, end: false, superOnly: true },
    ],
  },
];

const COLLAPSE_KEY = "rhfm.admin.sidebar-collapsed";

export default function ProtectedLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { data: user, isPending, error } = useCurrentUser();
  const { data: settings } = useSettings();

  const [navOpen, setNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "true");
  }, []);

  function toggleCollapsed() {
    setCollapsed((value) => {
      localStorage.setItem(COLLAPSE_KEY, String(!value));
      return !value;
    });
  }

  useEffect(() => {
    if (error?.isUnauthenticated) {
      navigate(`/login?next=${encodeURIComponent(location.pathname)}`, { replace: true });
    }
  }, [error, navigate, location.pathname]);

  useEffect(() => setNavOpen(false), [location.pathname]);

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist-100">
        <Spinner className="size-7" />
      </div>
    );
  }

  if (!user) return null;

  const isSuper = user.role === "super_admin";

  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-mist-100">
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-40 flex flex-col bg-navy-990 text-mist-300 transition-all duration-300 ease-[var(--ease-out-expo)]",
            "lg:sticky lg:inset-y-auto lg:top-0 lg:h-screen lg:translate-x-0 lg:self-start",
            collapsed ? "lg:w-[4.5rem]" : "lg:w-64",
            "w-64",
            navOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div
            className={cn(
              "flex h-16 shrink-0 items-center gap-3 border-b border-white/8",
              collapsed ? "lg:justify-center lg:px-0" : "px-4",
            )}
          >
            {settings?.logo_url ? (
              <img src={settings.logo_url} alt="" className="size-9 shrink-0 object-contain" />
            ) : null}

            <div className={cn("min-w-0 leading-tight", collapsed && "lg:hidden")}>
              <p className="truncate font-display text-sm font-semibold text-white">
                {settings?.short_name ?? "RHFM"}
              </p>
              <p className="text-2xs font-medium tracking-widest text-white/35 uppercase">Admin</p>
            </div>

            <button
              onClick={() => setNavOpen(false)}
              aria-label="Close navigation"
              className="ml-auto rounded-lg p-1.5 text-white/50 hover:bg-white/10 lg:hidden"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <nav aria-label="Admin sections" className="flex-1 space-y-6 overflow-y-auto p-3">
            {NAV_GROUPS.map((group, groupIndex) => {
              const items = group.items.filter((item) => !item.superOnly || isSuper);
              if (items.length === 0) return null;

              return (
                <div key={group.heading ?? groupIndex}>
                  {group.heading ? (
                    <p
                      className={cn(
                        "mb-2 px-3 text-2xs font-semibold tracking-widest text-white/30 uppercase",
                        collapsed && "lg:hidden",
                      )}
                    >
                      {group.heading}
                    </p>
                  ) : null}

                  <div className="space-y-0.5">
                    {items.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        title={collapsed ? item.label : undefined}
                        className={({ isActive }) =>
                          cn(
                            "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                            collapsed && "lg:justify-center lg:px-0",
                            isActive
                              ? "bg-white/10 text-white"
                              : "text-white/55 hover:bg-white/5 hover:text-white",
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive ? (
                              <span
                                className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-gold-400"
                                aria-hidden
                              />
                            ) : null}
                            <item.icon className="size-4 shrink-0" aria-hidden />
                            <span className={cn("truncate", collapsed && "lg:hidden")}>
                              {item.label}
                            </span>
                          </>
                        )}
                      </NavLink>
                    ))}
                  </div>
                </div>
              );
            })}
          </nav>

          <div className="shrink-0 space-y-1 border-t border-white/8 p-3">
            <a
              href={config.publicSiteUrl}
              target="_blank"
              rel="noreferrer noopener"
              title={collapsed ? "View public site" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/55 transition-colors hover:bg-white/5 hover:text-white",
                collapsed && "lg:justify-center lg:px-0",
              )}
            >
              <ExternalLink className="size-4 shrink-0" aria-hidden />
              <span className={cn(collapsed && "lg:hidden")}>View public site</span>
            </a>

            <button
              onClick={toggleCollapsed}
              className={cn(
                "hidden w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/40 transition-colors hover:bg-white/5 hover:text-white lg:flex",
                collapsed && "lg:justify-center lg:px-0",
              )}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <ChevronsLeft
                className={cn("size-4 shrink-0 transition-transform", collapsed && "rotate-180")}
                aria-hidden
              />
              <span className={cn(collapsed && "lg:hidden")}>Collapse</span>
            </button>
          </div>
        </aside>

        {navOpen ? (
          <div
            className="fixed inset-0 z-30 bg-ink-900/50 backdrop-blur-sm lg:hidden"
            onClick={() => setNavOpen(false)}
            aria-hidden
          />
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-mist-200 bg-mist-50/90 px-4 backdrop-blur-xl sm:px-6">
            <button
              onClick={() => setNavOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-2 text-ink-600 hover:bg-mist-200 lg:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </button>

            <CommandPalette isSuperAdmin={isSuper} />

            <div className="ml-auto flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium text-ink-800">{user.name}</p>
                <p className="text-xs text-ink-400 capitalize">
                  {user.role.replace("_", " ")}
                  {user.branch ? ` · ${user.branch.name}` : ""}
                </p>
              </div>

              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt=""
                  className="size-9 rounded-full object-cover ring-1 ring-mist-300"
                />
              ) : null}

              <SignOutButton />
            </div>
          </header>

          <main className="flex-1 py-8">
            <Container className="max-w-none px-4 sm:px-6 lg:px-8">
              <Outlet />
            </Container>
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}

function SignOutButton() {
  const navigate = useNavigate();
  const logout = useLogout({ onSuccess: () => navigate("/login", { replace: true }) });

  return (
    <button
      onClick={() => logout.mutate()}
      disabled={logout.isPending}
      className="rounded-lg p-2 text-ink-400 transition-colors hover:bg-mist-200 hover:text-ink-800 disabled:opacity-50"
      aria-label="Sign out"
      title="Sign out"
    >
      <LogOut className="size-5" aria-hidden />
    </button>
  );
}
