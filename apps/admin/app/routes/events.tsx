import { formatShortDate, formatTime, useDeleteEvent, useEvents, type Event } from "@rhfm/api";
import { Badge, Button, cn, Input } from "@rhfm/ui";
import { Plus, Search } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";

import {
  ConfirmDialog,
  DataTable,
  PageHeader,
  PublishBadge,
  RowActions,
  type Column,
} from "../components/admin-ui";
import { Pagination } from "@rhfm/ui";

export function meta() {
  return [{ title: "Events · RHFM Admin" }];
}

const TABS = [
  { value: "upcoming", label: "Upcoming" },
  { value: "past", label: "Past" },
  { value: "all", label: "All" },
];

export default function AdminEvents() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [pendingDelete, setPendingDelete] = useState<Event | null>(null);

  const when = searchParams.get("when") ?? "upcoming";
  const search = searchParams.get("search") ?? "";
  const page = Number(searchParams.get("page")) || 1;

  const query = useEvents({
    when,
    page,
    per_page: 15,
    include_drafts: true,
    ...(search ? { search } : {}),
  });

  const remove = useDeleteEvent({ onSuccess: () => setPendingDelete(null) });

  function updateParam(key: string, value: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== "page") next.delete("page");
      return next;
    });
  }

  const columns: Array<Column<Event>> = [
    {
      key: "title",
      header: "Event",
      render: (event) => (
        <div className="min-w-0">
          <Link
            to={`/events/${event.id}/edit`}
            className="font-medium text-ink-800 hover:text-navy-600"
          >
            {event.title}
          </Link>
          <p className="mt-0.5 truncate text-xs text-ink-400">{event.location}</p>
        </div>
      ),
    },
    {
      key: "category",
      header: "Type",
      secondary: true,
      render: (event) => <Badge tone="navy">{event.category}</Badge>,
    },
    {
      key: "branch",
      header: "Assembly",
      secondary: true,
      render: (event) => event.branch?.name ?? "Ministry-wide",
    },
    {
      key: "starts",
      header: "Starts",
      render: (event) => (
        <div className="text-xs tabular-nums">
          <p className="text-ink-700">{formatShortDate(event.starts_at)}</p>
          <p className="text-ink-400">{formatTime(event.starts_at)}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (event) => <PublishBadge publishedAt={event.published_at} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (event) => (
        <RowActions
          label={event.title}
          onEdit={() => navigate(`/events/${event.id}/edit`)}
          onDelete={() => setPendingDelete(event)}
        />
      ),
    },
  ];

  const pageInfo = query.data?.meta;

  return (
    <>
      <PageHeader
        title="Events"
        description="Conventions, crusades, prayer meetings and outreach across the ministry."
        action={
          <Link to="/events/new">
            <Button>
              <Plus className="size-4" aria-hidden />
              New event
            </Button>
          </Link>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div
          role="tablist"
          aria-label="Filter by date"
          className="inline-flex rounded-md bg-mist-200 p-1"
        >
          {TABS.map((tab) => (
            <button
              key={tab.value}
              role="tab"
              aria-selected={when === tab.value}
              onClick={() => updateParam("when", tab.value)}
              className={cn(
                "rounded px-4 py-1.5 text-sm font-medium transition-colors",
                when === tab.value
                  ? "bg-white text-ink-900 shadow-soft"
                  : "text-ink-500 hover:text-ink-800",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-400"
            aria-hidden
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => updateParam("search", event.target.value)}
            placeholder="Search events"
            aria-label="Search events"
            className="pl-9"
          />
        </div>
      </div>

      <DataTable
        rows={query.data?.data}
        columns={columns}
        rowKey={(event) => event.id}
        isPending={query.isPending}
        error={query.error}
        emptyTitle="No events found"
        emptyDescription={when === "past" ? "Nothing in the archive." : "Add something to the calendar."}
        emptyAction={
          <Link to="/events/new">
            <Button>Add an event</Button>
          </Link>
        }
      />

      {pageInfo ? (
        <Pagination
          className="mt-6"
          currentPage={pageInfo.current_page}
          lastPage={pageInfo.last_page}
          total={pageInfo.total}
          from={pageInfo.from}
          to={pageInfo.to}
          onPageChange={(next) => updateParam("page", String(next))}
        />
      ) : null}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this event?"
        description={`“${pendingDelete?.title}” will disappear from the public calendar. This cannot be undone.`}
        loading={remove.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) remove.mutate(pendingDelete.id);
        }}
      />
    </>
  );
}
