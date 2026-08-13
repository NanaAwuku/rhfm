import {
  useBranches,
  useCreateLeader,
  useDeleteLeader,
  useLeaders,
  useUpdateLeader,
  type Leader,
} from "@rhfm/api";
import { Badge, Button, Field, Input, Select, Textarea } from "@rhfm/ui";
import { Plus } from "lucide-react";
import { useState } from "react";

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
  return [{ title: "Leadership · RHFM Admin" }];
}

const CATEGORIES: Array<{ value: Leader["category"]; label: string }> = [
  { value: "executive", label: "Executive" },
  { value: "regional", label: "Regional apostle" },
  { value: "assembly", label: "Assembly head" },
];

export default function Leadership() {
  const query = useLeaders();
  const branches = useBranches();

  const [editing, setEditing] = useState<Leader | null>(null);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Leader | null>(null);

  const toast = useToast();

  const close = () => {
    setEditing(null);
    setCreating(false);
  };

  const create = useCreateLeader({ onSuccess: () => { close(); toast.success("Leader saved."); } });
  const update = useUpdateLeader({ onSuccess: () => { close(); toast.success("Leader saved."); } });
  const remove = useDeleteLeader({ onSuccess: () => { setPendingDelete(null); toast.success("Leader removed."); } });

  const mutation = editing ? update : create;

  function handleSubmit(form: FormData) {
    const branchId = Number(form.get("branch_id"));
    const input = {
      name: String(form.get("name") ?? ""),
      title: String(form.get("title") ?? ""),
      category: String(form.get("category") ?? "executive") as Leader["category"],
      bio: String(form.get("bio") ?? "") || null,
      email: String(form.get("email") ?? "") || null,
      photo_url: String(form.get("photo_url") ?? "") || null,
      branch_id: branchId > 0 ? branchId : null,
      sort_order: Number(form.get("sort_order")) || 0,
    };
    if (editing) update.mutate({ id: editing.id, input });
    else create.mutate(input);
  }

  const columns: Array<Column<Leader>> = [
    {
      key: "name",
      header: "Name",
      render: (leader) => (
        <div className="flex items-center gap-3">
          {leader.photo_url ? (
            <img
              src={leader.photo_url}
              alt=""
              className="size-9 shrink-0 rounded-full object-cover object-top"
            />
          ) : null}
          <div className="min-w-0">
            <p className="truncate font-medium text-ink-800">{leader.name}</p>
            <p className="truncate text-xs text-ink-400">{leader.title}</p>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Group",
      render: (leader) => (
        <Badge tone={leader.category === "executive" ? "gold" : "navy"}>{leader.category}</Badge>
      ),
    },
    {
      key: "branch",
      header: "Assembly",
      secondary: true,
      render: (leader) => leader.branch?.name ?? "—",
    },
    {
      key: "order",
      header: "Order",
      secondary: true,
      render: (leader) => <span className="tabular-nums">{leader.sort_order}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (leader) => (
        <RowActions
          label={leader.name}
          onEdit={() => setEditing(leader)}
          onDelete={() => setPendingDelete(leader)}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Leadership"
        description="The executives, regional apostles and assembly heads shown on the public Leadership page."
        action={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" aria-hidden />
            Add leader
          </Button>
        }
      />

      <DataTable
        rows={query.data}
        columns={columns}
        rowKey={(leader) => leader.id}
        isPending={query.isPending}
        error={query.error}
        emptyTitle="No leaders listed"
        emptyDescription="Add the executive team to populate the Leadership page."
      />

      <FormDialog
        open={creating || editing !== null}
        wide
        title={editing ? "Edit leader" : "Add leader"}
        submitLabel={editing ? "Save changes" : "Add leader"}
        loading={mutation.isPending}
        error={mutation.error && !mutation.error.isValidationError ? mutation.error.message : null}
        onSubmit={handleSubmit}
        onClose={close}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" required error={mutation.error?.fieldError("name")}>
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

          <Field
            label="Title"
            required
            hint="e.g. General Overseer"
            error={mutation.error?.fieldError("title")}
          >
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                name="title"
                defaultValue={editing?.title}
                aria-describedby={describedBy}
                invalid={invalid}
              />
            )}
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Group" required error={mutation.error?.fieldError("category")}>
            {({ id, describedBy, invalid }) => (
              <Select
                id={id}
                name="category"
                defaultValue={editing?.category ?? "executive"}
                aria-describedby={describedBy}
                invalid={invalid}
              >
                {CATEGORIES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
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
                <option value="">No assembly</option>
                {branches.data?.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email" error={mutation.error?.fieldError("email")}>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                name="email"
                type="email"
                defaultValue={editing?.email ?? ""}
                aria-describedby={describedBy}
                invalid={invalid}
              />
            )}
          </Field>

          <Field label="Sort order" hint="Lower numbers appear first.">
            {({ id, describedBy }) => (
              <Input
                id={id}
                name="sort_order"
                type="number"
                min={0}
                defaultValue={editing?.sort_order ?? (query.data?.length ?? 0) + 1}
                aria-describedby={describedBy}
              />
            )}
          </Field>
        </div>

        <Field label="Photo URL" hint="Leave blank to use a generated placeholder.">
          {({ id, describedBy }) => (
            <Input
              id={id}
              name="photo_url"
              placeholder="/assets/Amoah.jpg"
              defaultValue={editing?.photo_url ?? ""}
              aria-describedby={describedBy}
            />
          )}
        </Field>

        <Field label="Biography" hint="Optional. Shown on the Leadership page.">
          {({ id, describedBy }) => (
            <Textarea
              id={id}
              name="bio"
              rows={4}
              defaultValue={editing?.bio ?? ""}
              aria-describedby={describedBy}
            />
          )}
        </Field>
      </FormDialog>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Remove this leader?"
        description={`“${pendingDelete?.name}” will no longer appear on the Leadership page.`}
        confirmLabel="Remove"
        loading={remove.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) remove.mutate(pendingDelete.id);
        }}
      />
    </>
  );
}
