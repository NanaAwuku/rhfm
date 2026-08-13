import {
  formatShortDate,
  useBranches,
  useCreateTestimony,
  useDeleteTestimony,
  useTestimonies,
  useUpdateTestimony,
  type Testimony,
} from "@rhfm/api";
import { Badge, Button, Checkbox, Field, Input, Pagination, Select, Textarea } from "@rhfm/ui";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";

import { useToast } from "../components/toast";
import {
  ConfirmDialog,
  DataTable,
  FormDialog,
  PageHeader,
  PublishBadge,
  RowActions,
  type Column,
} from "../components/admin-ui";

export function meta() {
  return [{ title: "Testimonies · RHFM Admin" }];
}

export default function AdminTestimonies() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;

  const query = useTestimonies({ page, per_page: 15, include_drafts: true });
  const branches = useBranches();

  const [editing, setEditing] = useState<Testimony | null>(null);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Testimony | null>(null);

  const toast = useToast();

  const close = () => {
    setEditing(null);
    setCreating(false);
  };

  const create = useCreateTestimony({ onSuccess: () => { close(); toast.success("Testimony saved."); } });
  const update = useUpdateTestimony({ onSuccess: () => { close(); toast.success("Testimony saved."); } });
  const remove = useDeleteTestimony({ onSuccess: () => { setPendingDelete(null); toast.success("Testimony deleted."); } });

  const mutation = editing ? update : create;

  function handleSubmit(form: FormData) {
    const branchId = Number(form.get("branch_id"));
    const input = {
      name: String(form.get("name") ?? ""),
      occupation: String(form.get("occupation") ?? "") || null,
      body: String(form.get("body") ?? ""),
      scripture_reference: String(form.get("scripture_reference") ?? "") || null,
      photo_url: editing?.photo_url ?? null,
      branch_id: branchId > 0 ? branchId : null,
      is_featured: form.get("is_featured") === "on",
      published_at:
        form.get("published") === "on"
          ? (editing?.published_at ?? new Date().toISOString())
          : null,
    };
    if (editing) update.mutate({ id: editing.id, input });
    else create.mutate(input);
  }

  const columns: Array<Column<Testimony>> = [
    {
      key: "name",
      header: "From",
      render: (testimony) => (
        <div className="min-w-0">
          <p className="font-medium text-ink-800">{testimony.name}</p>
          <p className="truncate text-xs text-ink-400">{testimony.occupation ?? "—"}</p>
        </div>
      ),
    },
    {
      key: "body",
      header: "Testimony",
      render: (testimony) => (
        <p className="line-clamp-2 max-w-md text-sm text-ink-500">{testimony.body}</p>
      ),
    },
    {
      key: "branch",
      header: "Assembly",
      secondary: true,
      render: (testimony) => testimony.branch?.name ?? "—",
    },
    {
      key: "featured",
      header: "Featured",
      secondary: true,
      render: (testimony) =>
        testimony.is_featured ? <Badge tone="gold">Homepage</Badge> : <span className="text-ink-400">—</span>,
    },
    {
      key: "received",
      header: "Received",
      secondary: true,
      render: (testimony) => (
        <span className="text-xs tabular-nums">{formatShortDate(testimony.created_at)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (testimony) => <PublishBadge publishedAt={testimony.published_at} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (testimony) => (
        <RowActions
          label={`testimony from ${testimony.name}`}
          onEdit={() => setEditing(testimony)}
          onDelete={() => setPendingDelete(testimony)}
        />
      ),
    },
  ];

  const pageInfo = query.data?.meta;

  return (
    <>
      <PageHeader
        title="Testimonies"
        description="Accounts submitted by members. Unpublished ones are waiting for approval."
        action={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" aria-hidden />
            Add testimony
          </Button>
        }
      />

      <DataTable
        rows={query.data?.data}
        columns={columns}
        rowKey={(testimony) => testimony.id}
        isPending={query.isPending}
        error={query.error}
        emptyTitle="No testimonies yet"
        emptyDescription="Testimonies submitted through the website appear here for approval."
      />

      {pageInfo ? (
        <Pagination
          className="mt-6"
          currentPage={pageInfo.current_page}
          lastPage={pageInfo.last_page}
          total={pageInfo.total}
          from={pageInfo.from}
          to={pageInfo.to}
          onPageChange={(next) =>
            setSearchParams((current) => {
              const params = new URLSearchParams(current);
              params.set("page", String(next));
              return params;
            })
          }
        />
      ) : null}

      <FormDialog
        open={creating || editing !== null}
        wide
        title={editing ? "Edit testimony" : "Add testimony"}
        submitLabel={editing ? "Save changes" : "Add testimony"}
        loading={mutation.isPending}
        error={mutation.error && !mutation.error.isValidationError ? mutation.error.message : null}
        onSubmit={handleSubmit}
        onClose={close}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" required error={mutation.error?.fieldError("name")}>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                name="name"
                defaultValue={editing?.name}
                aria-describedby={describedBy}
                invalid={invalid}
              />
            )}
          </Field>

          <Field label="Occupation" hint="Optional.">
            {({ id, describedBy }) => (
              <Input
                id={id}
                name="occupation"
                placeholder="e.g. Trader, Abossey Okai"
                defaultValue={editing?.occupation ?? ""}
                aria-describedby={describedBy}
              />
            )}
          </Field>
        </div>

        <Field label="Testimony" required error={mutation.error?.fieldError("body")}>
          {({ id, describedBy, invalid }) => (
            <Textarea
              id={id}
              name="body"
              rows={6}
              defaultValue={editing?.body}
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Scripture" hint="Optional, e.g. Romans 10:17">
            {({ id, describedBy }) => (
              <Input
                id={id}
                name="scripture_reference"
                defaultValue={editing?.scripture_reference ?? ""}
                aria-describedby={describedBy}
              />
            )}
          </Field>

          <Field label="Assembly" hint="Optional.">
            {({ id, describedBy }) => (
              <Select
                id={id}
                name="branch_id"
                defaultValue={editing?.branch?.id ?? ""}
                aria-describedby={describedBy}
              >
                <option value="">Not specified</option>
                {branches.data?.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>

        <Checkbox
          name="published"
          defaultChecked={editing ? editing.published_at !== null : true}
          label="Published — visible on the public Testimonies page"
        />
        <Checkbox
          name="is_featured"
          defaultChecked={editing?.is_featured}
          label="Feature on the homepage"
        />
      </FormDialog>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this testimony?"
        description={`The testimony from ${pendingDelete?.name} will be permanently removed.`}
        loading={remove.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) remove.mutate(pendingDelete.id);
        }}
      />
    </>
  );
}
