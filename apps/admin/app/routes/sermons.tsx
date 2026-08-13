import { formatShortDate, useDeleteSermon, useSermons, type Sermon } from "@rhfm/api";
import { Button, Input, Pagination } from "@rhfm/ui";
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

export function meta() {
  return [{ title: "Sermons · RHFM Admin" }];
}

export default function AdminSermons() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [pendingDelete, setPendingDelete] = useState<Sermon | null>(null);

  const search = searchParams.get("search") ?? "";
  const page = Number(searchParams.get("page")) || 1;

  const query = useSermons({
    page,
    per_page: 15,
    include_drafts: true,
    ...(search ? { search } : {}),
  });

  const remove = useDeleteSermon({ onSuccess: () => setPendingDelete(null) });

  function updateParam(key: string, value: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== "page") next.delete("page");
      return next;
    });
  }

  const columns: Array<Column<Sermon>> = [
    {
      key: "title",
      header: "Title",
      render: (sermon) => (
        <div className="min-w-0">
          <Link
            to={`/sermons/${sermon.id}/edit`}
            className="font-medium text-ink-800 hover:text-navy-600"
          >
            {sermon.title}
          </Link>
          {sermon.series ? <p className="mt-0.5 text-xs text-ink-400">{sermon.series}</p> : null}
        </div>
      ),
    },
    { key: "preacher", header: "Preacher", secondary: true, render: (sermon) => sermon.preacher },
    {
      key: "branch",
      header: "Assembly",
      secondary: true,
      render: (sermon) => sermon.branch?.name ?? "—",
    },
    {
      key: "preached",
      header: "Preached",
      secondary: true,
      render: (sermon) => (
        <span className="tabular-nums">{formatShortDate(sermon.preached_at)}</span>
      ),
    },
    {
      key: "audio",
      header: "Audio",
      secondary: true,
      render: (sermon) =>
        sermon.audio_url ? (
          <span className="text-xs text-success-600">Uploaded</span>
        ) : (
          <span className="text-xs text-ink-400">None</span>
        ),
    },
    {
      key: "status",
      header: "Status",
      render: (sermon) => <PublishBadge publishedAt={sermon.published_at} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (sermon) => (
        <RowActions
          label={sermon.title}
          onEdit={() => navigate(`/sermons/${sermon.id}/edit`)}
          onDelete={() => setPendingDelete(sermon)}
        />
      ),
    },
  ];

  const pageInfo = query.data?.meta;

  return (
    <>
      <PageHeader
        title="Sermons"
        description="Everything in the public sermon library, plus anything still in draft."
        action={
          <Link to="/sermons/new">
            <Button>
              <Plus className="size-4" aria-hidden />
              New sermon
            </Button>
          </Link>
        }
      />

      <div className="relative mb-6 max-w-md">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-400"
          aria-hidden
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => updateParam("search", event.target.value)}
          placeholder="Search by title, preacher or passage"
          aria-label="Search sermons"
          className="pl-9"
        />
      </div>

      <DataTable
        rows={query.data?.data}
        columns={columns}
        rowKey={(sermon) => sermon.id}
        isPending={query.isPending}
        error={query.error}
        emptyTitle="No sermons found"
        emptyDescription={search ? "Try a different search term." : "Add the first sermon."}
        emptyAction={
          search ? null : (
            <Link to="/sermons/new">
              <Button>Add a sermon</Button>
            </Link>
          )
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
        title="Delete this sermon?"
        description={`“${pendingDelete?.title}” will be removed from the public site immediately. This cannot be undone.`}
        loading={remove.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) remove.mutate(pendingDelete.id);
        }}
      />
    </>
  );
}
