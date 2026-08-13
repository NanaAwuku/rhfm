import {
  formatShortDate,
  useBranches,
  useCreateUser,
  useCurrentUser,
  useDeleteUser,
  useUpdateUser,
  useUsers,
  type User,
} from "@rhfm/api";
import { Alert, Badge, Button, Checkbox, Field, Input, Pagination, Select } from "@rhfm/ui";
import { Plus, Search } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";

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
  return [{ title: "Users · RHFM Admin" }];
}

const ROLES: Array<{ value: User["role"]; label: string; hint: string }> = [
  { value: "super_admin", label: "Super admin", hint: "Everything, including Users and Setups." },
  { value: "admin", label: "Admin", hint: "All content across every assembly." },
  { value: "editor", label: "Editor", hint: "Content for their own assembly only." },
];

const ROLE_TONES = {
  super_admin: "gold",
  admin: "navy",
  editor: "neutral",
} as const;

export default function Users() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const page = Number(searchParams.get("page")) || 1;

  const { data: me } = useCurrentUser();
  const query = useUsers({ page, per_page: 15, ...(search ? { search } : {}) });
  const branches = useBranches();

  const [editing, setEditing] = useState<User | null>(null);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<User | null>(null);

  const toast = useToast();

  const close = () => {
    setEditing(null);
    setCreating(false);
  };

  const create = useCreateUser({ onSuccess: () => { close(); toast.success("User saved."); } });
  const update = useUpdateUser({ onSuccess: () => { close(); toast.success("User saved."); } });
  const remove = useDeleteUser({ onSuccess: () => { setPendingDelete(null); toast.success("User deleted."); } });

  const mutation = editing ? update : create;

  function updateParam(key: string, value: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== "page") next.delete("page");
      return next;
    });
  }

  function handleSubmit(form: FormData) {
    const branchId = Number(form.get("branch_id"));
    const password = String(form.get("password") ?? "");

    const base = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      role: String(form.get("role") ?? "editor") as User["role"],
      branch_id: branchId > 0 ? branchId : null,
      avatar_url: editing?.avatar_url ?? null,
      is_active: form.get("is_active") === "on",
    };

    if (editing) {
      update.mutate({ id: editing.id, input: password ? { ...base, password } : base });
    } else {
      create.mutate({ ...base, password });
    }
  }

  const columns: Array<Column<User>> = [
    {
      key: "name",
      header: "User",
      render: (user) => (
        <div className="flex items-center gap-3">
          {user.avatar_url ? (
            <img src={user.avatar_url} alt="" className="size-9 shrink-0 rounded-full object-cover" />
          ) : null}
          <div className="min-w-0">
            <p className="truncate font-medium text-ink-800">
              {user.name}
              {user.id === me?.id ? <span className="ml-1.5 text-xs text-ink-400">(you)</span> : null}
            </p>
            <p className="truncate text-xs text-ink-400">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (user) => <Badge tone={ROLE_TONES[user.role]}>{user.role.replace("_", " ")}</Badge>,
    },
    {
      key: "branch",
      header: "Assembly",
      secondary: true,
      render: (user) => user.branch?.name ?? "All assemblies",
    },
    {
      key: "status",
      header: "Status",
      render: (user) =>
        user.is_active ? (
          <Badge tone="success">Active</Badge>
        ) : (
          <Badge tone="danger">Disabled</Badge>
        ),
    },
    {
      key: "last_login",
      header: "Last login",
      secondary: true,
      render: (user) => (
        <span className="text-xs tabular-nums">
          {user.last_login_at ? formatShortDate(user.last_login_at) : "Never"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (user) => (
        <RowActions
          label={user.name}
          onEdit={() => setEditing(user)}
          onDelete={user.id === me?.id ? undefined : () => setPendingDelete(user)}
        />
      ),
    },
  ];

  const pageInfo = query.data?.meta;
  const deleteError =
    remove.error?.isValidationError === true
      ? Object.values(remove.error.fieldErrors)[0]?.[0]
      : remove.error?.message;

  return (
    <>
      <PageHeader
        title="Users"
        description="Who can sign in to this admin, and what they are allowed to change."
        action={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" aria-hidden />
            New user
          </Button>
        }
      />

      {remove.error ? (
        <Alert tone="danger" title="Couldn't delete that user" className="mb-6">
          {deleteError}
        </Alert>
      ) : null}

      <div className="relative mb-6 max-w-md">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-400"
          aria-hidden
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => updateParam("search", event.target.value)}
          placeholder="Search by name or email"
          aria-label="Search users"
          className="pl-9"
        />
      </div>

      <DataTable
        rows={query.data?.data}
        columns={columns}
        rowKey={(user) => user.id}
        isPending={query.isPending}
        error={query.error}
        emptyTitle="No users found"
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

      <FormDialog
        open={creating || editing !== null}
        wide
        title={editing ? `Edit ${editing.name}` : "New user"}
        description="Editors can only manage content for the assembly they are assigned to."
        submitLabel={editing ? "Save changes" : "Create user"}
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

          <Field label="Email address" required error={mutation.error?.fieldError("email")}>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                name="email"
                type="email"
                autoComplete="off"
                defaultValue={editing?.email}
                aria-describedby={describedBy}
                invalid={invalid}
              />
            )}
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Role" required error={mutation.error?.fieldError("role")}>
            {({ id, describedBy, invalid }) => (
              <Select
                id={id}
                name="role"
                defaultValue={editing?.role ?? "editor"}
                aria-describedby={describedBy}
                invalid={invalid}
              >
                {ROLES.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field label="Assembly" hint="Required for editors; ignored for admins.">
            {({ id, describedBy }) => (
              <Select
                id={id}
                name="branch_id"
                defaultValue={editing?.branch?.id ?? ""}
                aria-describedby={describedBy}
              >
                <option value="">All assemblies</option>
                {branches.data?.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>

        <Field
          label={editing ? "New password" : "Password"}
          required={!editing}
          hint={editing ? "Leave blank to keep their current password." : "At least 8 characters."}
          error={mutation.error?.fieldError("password")}
        >
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              name="password"
              type="password"
              autoComplete="new-password"
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>

        <Checkbox
          name="is_active"
          defaultChecked={editing ? editing.is_active : true}
          label="Active — can sign in to the admin"
        />

        <ul className="space-y-1 rounded-md bg-mist-100 p-4 text-xs text-ink-500">
          {ROLES.map((role) => (
            <li key={role.value}>
              <span className="font-medium text-ink-700">{role.label}:</span> {role.hint}
            </li>
          ))}
        </ul>
      </FormDialog>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this user?"
        description={`${pendingDelete?.name} will lose access to the admin immediately. Consider deactivating them instead if this is temporary.`}
        loading={remove.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) remove.mutate(pendingDelete.id);
        }}
      />
    </>
  );
}
