import { useBranches, useSermons, useSettings } from "@rhfm/api";
import { cn } from "@rhfm/ui";
import {
  ArrowRight,
  CalendarDays,
  Church,
  CornerDownLeft,
  Images,
  LayoutDashboard,
  Mail,
  Map as MapIcon,
  Mic,
  Plus,
  Quote,
  Search,
  Settings2,
  UserCog,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { useNavigate } from "react-router";

interface Command {
  id: string;
  label: string;
  hint?: string;
  group: string;
  icon: ComponentType<{ className?: string }>;
  to: string;
}

const NAVIGATION: Command[] = [
  { id: "nav-dash", label: "Dashboard", group: "Go to", icon: LayoutDashboard, to: "/" },
  { id: "nav-regions", label: "Regions", group: "Go to", icon: MapIcon, to: "/regions" },
  { id: "nav-branches", label: "Branches", group: "Go to", icon: Church, to: "/branches" },
  { id: "nav-leaders", label: "Leadership", group: "Go to", icon: Users, to: "/leadership" },
  { id: "nav-events", label: "Events", group: "Go to", icon: CalendarDays, to: "/events" },
  { id: "nav-sermons", label: "Sermons", group: "Go to", icon: Mic, to: "/sermons" },
  { id: "nav-testimonies", label: "Testimonies", group: "Go to", icon: Quote, to: "/testimonies" },
  { id: "nav-gallery", label: "Gallery", group: "Go to", icon: Images, to: "/gallery" },
  { id: "nav-messages", label: "Messages", group: "Go to", icon: Mail, to: "/messages" },
];

const SUPER_NAVIGATION: Command[] = [
  { id: "nav-users", label: "Users", group: "Go to", icon: UserCog, to: "/users" },
  { id: "nav-setups", label: "Setups", group: "Go to", icon: Settings2, to: "/setups" },
];

const ACTIONS: Command[] = [
  { id: "new-branch", label: "New assembly", group: "Create", icon: Plus, to: "/branches/new" },
  { id: "new-event", label: "New event", group: "Create", icon: Plus, to: "/events/new" },
  { id: "new-sermon", label: "New sermon", group: "Create", icon: Plus, to: "/sermons/new" },
];

export function CommandPalette({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const branches = useBranches();
  const sermons = useSermons({ per_page: 100, include_drafts: true });
  const settings = useSettings();

  const commands = useMemo<Command[]>(() => {
    const records: Command[] = [
      ...(branches.data ?? []).map((branch) => ({
        id: `branch-${branch.id}`,
        label: branch.name,
        hint: `${branch.region.name} · ${branch.pastors[0] ?? "—"}`,
        group: "Assemblies",
        icon: Church,
        to: `/branches/${branch.id}/edit`,
      })),
      ...(sermons.data?.data ?? []).map((sermon) => ({
        id: `sermon-${sermon.id}`,
        label: sermon.title,
        hint: sermon.preacher,
        group: "Sermons",
        icon: Mic,
        to: `/sermons/${sermon.id}/edit`,
      })),
    ];

    return [...NAVIGATION, ...(isSuperAdmin ? SUPER_NAVIGATION : []), ...ACTIONS, ...records];
  }, [branches.data, sermons.data, isSuperAdmin]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const pool = needle
      ? commands
      : commands.filter((command) => command.group === "Go to" || command.group === "Create");

    const matched = needle
      ? pool.filter(
          (command) =>
            command.label.toLowerCase().includes(needle) ||
            command.hint?.toLowerCase().includes(needle),
        )
      : pool;

    return matched.slice(0, 40);
  }, [commands, query]);

  const groups = useMemo(() => {
    const map = new Map<string, Command[]>();
    for (const command of results) {
      const list = map.get(command.group) ?? [];
      list.push(command);
      map.set(command.group, list);
    }
    return [...map.entries()];
  }, [results]);

  const flat = groups.flatMap(([, items]) => items);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setActive(0);
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => (current + 1) % Math.max(flat.length, 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => (current - 1 + flat.length) % Math.max(flat.length, 1));
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const command = flat[active];
      if (command) {
        navigate(command.to);
        setOpen(false);
      }
    }
  }

  let cursor = -1;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="group flex h-9 w-full max-w-64 items-center gap-2.5 rounded-lg bg-mist-100 px-3 text-sm text-ink-400 ring-1 ring-mist-200 ring-inset transition-colors hover:bg-mist-200/70"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="flex-1 text-left">Search…</span>
        <kbd className="hidden rounded border border-mist-300 bg-white px-1.5 py-0.5 font-sans text-2xs text-ink-400 sm:block">
          ⌘K
        </kbd>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-[60] flex items-start justify-center bg-ink-900/50 p-4 pt-[12vh] backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            className="w-full max-w-xl animate-rise overflow-hidden rounded-xl bg-white shadow-float ring-1 ring-ink-900/10"
          >
            <div className="flex items-center gap-3 border-b border-mist-200 px-4">
              <Search className="size-4 shrink-0 text-ink-400" aria-hidden />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onKeyDown}
                placeholder={`Search ${settings.data?.short_name ?? "RHFM"} — assemblies, sermons, sections…`}
                aria-label="Search commands"
                aria-controls="command-results"
                aria-activedescendant={flat[active] ? `command-${flat[active].id}` : undefined}
                className="h-14 flex-1 border-0 bg-transparent text-base text-ink-900 placeholder:text-ink-400 focus:outline-none"
              />
              <kbd className="rounded border border-mist-300 px-1.5 py-0.5 font-sans text-2xs text-ink-400">
                ESC
              </kbd>
            </div>

            <ul
              ref={listRef}
              id="command-results"
              role="listbox"
              className="max-h-[52vh] overflow-y-auto p-2"
            >
              {flat.length === 0 ? (
                <li className="px-3 py-10 text-center text-sm text-ink-400">
                  Nothing matches “{query}”.
                </li>
              ) : (
                groups.map(([group, items]) => (
                  <li key={group}>
                    <p className="px-3 pt-3 pb-1.5 text-2xs font-semibold tracking-widest text-ink-400 uppercase">
                      {group}
                    </p>
                    <ul>
                      {items.map((command) => {
                        cursor += 1;
                        const index = cursor;
                        const isActive = index === active;

                        return (
                          <li key={command.id}>
                            <button
                              id={`command-${command.id}`}
                              role="option"
                              aria-selected={isActive}
                              data-index={index}
                              onMouseEnter={() => setActive(index)}
                              onClick={() => {
                                navigate(command.to);
                                setOpen(false);
                              }}
                              className={cn(
                                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                                isActive ? "bg-navy-900 text-white" : "text-ink-700",
                              )}
                            >
                              <command.icon
                                className={cn(
                                  "size-4 shrink-0",
                                  isActive ? "text-gold-300" : "text-ink-400",
                                )}
                              />
                              <span className="flex-1 truncate">{command.label}</span>
                              {command.hint ? (
                                <span
                                  className={cn(
                                    "hidden truncate text-xs sm:block",
                                    isActive ? "text-white/50" : "text-ink-400",
                                  )}
                                >
                                  {command.hint}
                                </span>
                              ) : null}
                              {isActive ? (
                                <CornerDownLeft className="size-3.5 shrink-0 text-white/50" aria-hidden />
                              ) : null}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ))
              )}
            </ul>

            <div className="flex items-center gap-4 border-t border-mist-200 bg-mist-50 px-4 py-2.5 text-2xs text-ink-400">
              <span className="flex items-center gap-1.5">
                <kbd className="rounded border border-mist-300 bg-white px-1 py-0.5">↑↓</kbd>
                navigate
              </span>
              <span className="flex items-center gap-1.5">
                <kbd className="rounded border border-mist-300 bg-white px-1 py-0.5">↵</kbd>
                open
              </span>
              <span className="ml-auto flex items-center gap-1.5">
                {flat.length} result{flat.length === 1 ? "" : "s"}
                <ArrowRight className="size-3" aria-hidden />
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
