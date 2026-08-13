import { useCreateRegion, useDeleteRegion, useRegions, useUpdateRegion, type Region } from "@rhfm/api";
import { Alert, Button, Field, Input } from "@rhfm/ui";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { useToast } from "../components/toast";
import {
  ConfirmDialog,
  DataTable,
  FormDialog,
  PageHeader,
  RowActions,
  type Column,
} from "../components/admin-ui";

export function meta() {
  return [{ title: "Regions · RHFM Admin" }];
}

export default function Regions() {
  const query = useRegions();

  const [editing, setEditing] = useState<Region | null>(null);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Region | null>(null);

  const toast = useToast();

  const close = () => {
    setEditing(null);
    setCreating(false);
  };

  const create = useCreateRegion({ onSuccess: () => { close(); toast.success("Region saved."); } });
  const update = useUpdateRegion({ onSuccess: () => { close(); toast.success("Region saved."); } });
  const remove = useDeleteRegion({ onSuccess: () => { setPendingDelete(null); toast.success("Region deleted."); } });

  const mutation = editing ? update : create;

  function handleSubmit(form: FormData) {
    const input = {
      name: String(form.get("name") ?? ""),
      sort_order: Number(form.get("sort_order")) || 0,
    };
    if (editing) update.mutate({ id: editing.id, input });
    else create.mutate(input);
  }

  const columns: Array<Column<Region>> = [
    {
      key: "name",
      header: "Region",
      render: (region) => <span className="font-medium text-ink-800">{region.name}</span>,
    },
    {
      key: "slug",
      header: "Slug",
      secondary: true,
      render: (region) => <span className="font-mono text-xs text-ink-400">{region.slug}</span>,
    },
    {
      key: "branches",
      header: "Assemblies",
      render: (region) => (
        <Link
          to={`/branches?region=${region.slug}`}
          className="font-medium text-navy-600 tabular-nums hover:underline"
        >
          {region.branches_count}
        </Link>
      ),
    },
    {
      key: "order",
      header: "Order",
      secondary: true,
      render: (region) => <span className="tabular-nums">{region.sort_order}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (region) => (
        <RowActions
          label={region.name}
          onEdit={() => setEditing(region)}
          onDelete={() => setPendingDelete(region)}
        />
      ),
    },
  ];

  const open = creating || editing !== null;
  const deleteError =
    remove.error?.isValidationError === true
      ? Object.values(remove.error.fieldErrors)[0]?.[0]
      : remove.error?.message;

  return (
    <>
      <PageHeader
        title="Regions"
        description="The five regional groupings that assemblies belong to."
        action={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" aria-hidden />
            New region
          </Button>
        }
      />

      {remove.error ? (
        <Alert tone="danger" title="Couldn't delete that region" className="mb-6">
          {deleteError}
        </Alert>
      ) : null}

      <DataTable
        rows={query.data}
        columns={columns}
        rowKey={(region) => region.id}
        isPending={query.isPending}
        error={query.error}
        emptyTitle="No regions yet"
        emptyDescription="Add a region before creating assemblies."
      />

      <FormDialog
        open={open}
        title={editing ? "Edit region" : "New region"}
        description="Assemblies are grouped by region on the public branches page."
        submitLabel={editing ? "Save changes" : "Create region"}
        loading={mutation.isPending}
        error={mutation.error && !mutation.error.isValidationError ? mutation.error.message : null}
        onSubmit={handleSubmit}
        onClose={close}
      >
        <Field label="Name" required error={mutation.error?.fieldError("name")}>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              name="name"
              defaultValue={editing?.name}
              placeholder="e.g. Western"
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>

        <Field
          label="Sort order"
          hint="Lower numbers appear first."
          error={mutation.error?.fieldError("sort_order")}
        >
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              name="sort_order"
              type="number"
              min={0}
              defaultValue={editing?.sort_order ?? (query.data?.length ?? 0) + 1}
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>
      </FormDialog>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this region?"
        description={
          pendingDelete?.branches_count
            ? `“${pendingDelete.name}” still has ${pendingDelete.branches_count} assemblies. Move them to another region first.`
            : `“${pendingDelete?.name}” will be removed. This cannot be undone.`
        }
        loading={remove.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) remove.mutate(pendingDelete.id);
        }}
      />
    </>
  );
}
