import { useBranches, useDeleteBranch, useRegions, type Branch } from "@rhfm/api";
import { Badge, Button, cn, Input } from "@rhfm/ui";
import { Plus, Search } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";

import { ConfirmDialog, DataTable, PageHeader, RowActions, type Column } from "../components/admin-ui";

export function meta() {
  return [{ title: "Branches · RHFM Admin" }];
}

export default function Branches() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [pendingDelete, setPendingDelete] = useState<Branch | null>(null);

  const region = searchParams.get("region") ?? "";
  const search = searchParams.get("search") ?? "";

  const regions = useRegions();
  const query = useBranches({
    ...(region ? { region } : {}),
    ...(search ? { search } : {}),
  });

  const remove = useDeleteBranch({ onSuccess: () => setPendingDelete(null) });

  function updateParam(key: string, value: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });
  }

  const columns: Array<Column<Branch>> = [
    {
      key: "name",
      header: "Assembly",
      render: (branch) => (
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Link
              to={`/branches/${branch.id}/edit`}
              className="font-medium text-ink-800 hover:text-navy-600"
            >
              {branch.name}
            </Link>
            {branch.is_headquarters ? <Badge tone="gold">HQ</Badge> : null}
          </div>
          <p className="mt-0.5 truncate text-xs text-ink-400">{branch.location}</p>
        </div>
      ),
    },
    {
      key: "region",
      header: "Region",
      render: (branch) => <Badge tone="navy">{branch.region.name}</Badge>,
    },
    {
      key: "pastors",
      header: "Pastor(s)",
      secondary: true,
      render: (branch) => (
        <span className="text-ink-600">{branch.pastors.join(", ") || "—"}</span>
      ),
    },
    {
      key: "gps",
      header: "GPS",
      secondary: true,
      render: (branch) => (
        <span className="font-mono text-xs text-ink-400">{branch.digital_address ?? "—"}</span>
      ),
    },
    {
      key: "phones",
      header: "Contact",
      secondary: true,
      render: (branch) => (
        <span className="text-xs text-ink-500 tabular-nums">
          {branch.phones.join(" / ") || "—"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (branch) => (
        <RowActions
          label={branch.name}
          onEdit={() => navigate(`/branches/${branch.id}/edit`)}
          onDelete={() => setPendingDelete(branch)}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Branches"
        description="Every assembly, its ministers, directions and contact numbers."
        action={
          <Link to="/branches/new">
            <Button>
              <Plus className="size-4" aria-hidden />
              New assembly
            </Button>
          </Link>
        }
      />

      <div className="mb-6 space-y-4">
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-400"
            aria-hidden
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => updateParam("search", event.target.value)}
            placeholder="Search by name, town, pastor or GPS code"
            aria-label="Search assemblies"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => updateParam("region", "")}
            aria-pressed={region === ""}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              region === "" ? "bg-navy-700 text-white" : "bg-mist-200 text-ink-600 hover:bg-mist-300",
            )}
          >
            All regions
          </button>
          {regions.data?.map((item) => (
            <button
              key={item.id}
              onClick={() => updateParam("region", item.slug)}
              aria-pressed={region === item.slug}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                region === item.slug
                  ? "bg-navy-700 text-white"
                  : "bg-mist-200 text-ink-600 hover:bg-mist-300",
              )}
            >
              {item.name}
              <span className="ml-1.5 text-xs opacity-60 tabular-nums">{item.branches_count}</span>
            </button>
          ))}
        </div>
      </div>

      <DataTable
        rows={query.data}
        columns={columns}
        rowKey={(branch) => branch.id}
        isPending={query.isPending}
        error={query.error}
        skeletonRows={10}
        emptyTitle="No assemblies found"
        emptyDescription={search ? "Try a different search term." : "Add the first assembly."}
        emptyAction={
          <Link to="/branches/new">
            <Button>Add an assembly</Button>
          </Link>
        }
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this assembly?"
        description={`“${pendingDelete?.name}” will be removed from the public site. Sermons and events stay, but lose their link to this assembly.`}
        loading={remove.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) remove.mutate(pendingDelete.id);
        }}
      />
    </>
  );
}
