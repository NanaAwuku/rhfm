import {
  formatShortDate,
  useContactMessages,
  useDashboardStats,
  useSermons,
  useSettings,
  useUpcomingEvents,
} from "@rhfm/api";
import { Badge, Button, Card, CardHeader, Skeleton } from "@rhfm/ui";
import {
  ArrowUpRight,
  CalendarDays,
  Church,
  Mail,
  Map,
  Mic,
  Plus,
  Quote,
  Users,
} from "lucide-react";
import { Link } from "react-router";

import { BarChart, PageHeader, PublishBadge, StatCard } from "../components/admin-ui";

export function meta() {
  return [{ title: "Dashboard · RHFM Admin" }];
}

export default function Dashboard() {
  const stats = useDashboardStats();
  const settings = useSettings();
  const recentSermons = useSermons({ per_page: 5, include_drafts: true });
  const upcoming = useUpcomingEvents();
  const messages = useContactMessages({ per_page: 5 });

  const theme = settings.data?.theme_of_year;
  const unread = stats.data?.unread_messages_count ?? 0;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="An overview of the ministry across all five regions."
        action={
          <div className="flex gap-2">
            <Link to="/sermons/new">
              <Button variant="secondary">
                <Plus className="size-4" aria-hidden />
                Sermon
              </Button>
            </Link>
            <Link to="/events/new">
              <Button>
                <Plus className="size-4" aria-hidden />
                New event
              </Button>
            </Link>
          </div>
        }
      />

      {theme ? (
        <Card className="mb-6 overflow-hidden">
          <div className="mesh-dark grain relative flex flex-wrap items-center justify-between gap-5 p-6">
            <div>
              <p className="text-2xs font-semibold tracking-widest text-gold-300 uppercase">
                Live on the homepage · Theme for {theme.year}
              </p>
              <p className="mt-2 font-display text-2xl font-semibold text-white">{theme.title}</p>
              <p className="mt-1 text-sm text-white/50">{theme.scripture_reference}</p>
            </div>
            <Link to="/setups">
              <Button variant="outline" size="sm">
                Change in Setups
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Button>
            </Link>
          </div>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Assemblies"
          value={stats.data?.branches_count ?? 0}
          icon={<Church className="size-4" />}
          loading={stats.isPending}
          hint={`Across ${stats.data?.regions_count ?? 0} regions`}
        />
        <StatCard
          label="Upcoming events"
          value={stats.data?.upcoming_events_count ?? 0}
          icon={<CalendarDays className="size-4" />}
          loading={stats.isPending}
        />
        <StatCard
          label="Sermons"
          value={stats.data?.sermons_count ?? 0}
          icon={<Mic className="size-4" />}
          loading={stats.isPending}
        />
        <StatCard
          label="Unread messages"
          value={unread}
          icon={<Mail className="size-4" />}
          tone={unread > 0 ? "danger" : "neutral"}
          loading={stats.isPending}
          hint={unread > 0 ? "Needs a reply" : "Inbox clear"}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Regions"
          value={stats.data?.regions_count ?? 0}
          icon={<Map className="size-4" />}
          loading={stats.isPending}
        />
        <StatCard
          label="Testimonies"
          value={stats.data?.testimonies_count ?? 0}
          icon={<Quote className="size-4" />}
          tone="gold"
          loading={stats.isPending}
        />
        <StatCard
          label="Admin users"
          value={stats.data?.users_count ?? 0}
          icon={<Users className="size-4" />}
          loading={stats.isPending}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Assemblies by region"
            description="Where the ministry currently has a presence."
            action={
              <Link
                to="/branches"
                className="text-sm font-medium text-navy-600 hover:text-navy-800"
              >
                Manage
              </Link>
            }
          />
          <div className="p-6">
            <BarChart
              data={stats.data?.branches_by_region}
              isPending={stats.isPending}
              valueLabel="assemblies"
            />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Recent messages"
            action={
              <Link
                to="/messages"
                className="text-sm font-medium text-navy-600 hover:text-navy-800"
              >
                All
              </Link>
            }
          />
          <div className="divide-y divide-mist-200">
            {messages.isPending ? (
              <div className="space-y-3 p-5">
                {Array.from({ length: 3 }, (_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : messages.data?.data.length === 0 ? (
              <p className="p-6 text-sm text-ink-400">Nothing in the inbox.</p>
            ) : (
              messages.data?.data.slice(0, 5).map((message) => (
                <Link
                  key={message.id}
                  to="/messages"
                  className="block p-4 transition-colors hover:bg-navy-50/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-ink-800">{message.subject}</p>
                    {!message.is_read ? <Badge tone="navy">New</Badge> : null}
                  </div>
                  <p className="mt-1 truncate text-xs text-ink-400">
                    {message.name} · {formatShortDate(message.created_at)}
                  </p>
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Recently added sermons"
            action={
              <Link
                to="/sermons"
                className="text-sm font-medium text-navy-600 hover:text-navy-800"
              >
                Manage
              </Link>
            }
          />
          <ul className="divide-y divide-mist-200">
            {recentSermons.isPending
              ? Array.from({ length: 4 }, (_, index) => (
                  <li key={index} className="p-4">
                    <Skeleton className="h-10 w-full" />
                  </li>
                ))
              : recentSermons.data?.data.map((sermon) => (
                  <li key={sermon.id}>
                    <Link
                      to={`/sermons/${sermon.id}/edit`}
                      className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-navy-50/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink-800">{sermon.title}</p>
                        <p className="mt-0.5 truncate text-xs text-ink-400">
                          {sermon.preacher} · {formatShortDate(sermon.preached_at)}
                        </p>
                      </div>
                      <PublishBadge publishedAt={sermon.published_at} />
                    </Link>
                  </li>
                ))}
          </ul>
        </Card>

        <Card>
          <CardHeader
            title="Next few events"
            action={
              <Link to="/events" className="text-sm font-medium text-navy-600 hover:text-navy-800">
                Manage
              </Link>
            }
          />
          <ul className="divide-y divide-mist-200">
            {upcoming.isPending
              ? Array.from({ length: 4 }, (_, index) => (
                  <li key={index} className="p-4">
                    <Skeleton className="h-10 w-full" />
                  </li>
                ))
              : upcoming.data?.slice(0, 5).map((event) => (
                  <li key={event.id}>
                    <Link
                      to={`/events/${event.id}/edit`}
                      className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-navy-50/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink-800">{event.title}</p>
                        <p className="mt-0.5 truncate text-xs text-ink-400">
                          {event.branch?.name ?? "Ministry-wide"} · {event.location}
                        </p>
                      </div>
                      <span className="numeral shrink-0 text-xs text-ink-500">
                        {formatShortDate(event.starts_at)}
                      </span>
                    </Link>
                  </li>
                ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
