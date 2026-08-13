import type { ApiError } from "@rhfm/api";
import { Alert, Badge, Button, Card, cn, EmptyState, Skeleton } from "@rhfm/ui";
import { Inbox, Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

export function PageHeader({
  title,
  description,
  action,
  breadcrumb,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  breadcrumb?: ReactNode;
}) {
  return (
    <div className="mb-8">
      {breadcrumb ? <div className="mb-4">{breadcrumb}</div> : null}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tighter">{title}</h1>
          {description ? (
            <p className="mt-2 max-w-2xl text-sm text-ink-500">{description}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon,
  tone = "neutral",
  loading = false,
  hint,
}: {
  label: string;
  value: number | string;
  icon: ReactNode;
  tone?: "neutral" | "gold" | "danger";
  loading?: boolean;
  hint?: string;
}) {
  return (
    <Card className="group relative overflow-hidden p-5 transition-shadow duration-300 hover:shadow-lifted">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-ink-500">{label}</p>
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-110",
            tone === "gold" && "bg-gold-100 text-gold-600",
            tone === "danger" && "bg-danger-100 text-danger-600",
            tone === "neutral" && "bg-navy-50 text-navy-700",
          )}
          aria-hidden
        >
          {icon}
        </span>
      </div>

      {loading ? (
        <Skeleton className="mt-4 h-10 w-20" />
      ) : (
        <p className="numeral mt-3 text-4xl font-semibold text-ink-900">{value}</p>
      )}

      {hint ? <p className="mt-1.5 text-xs text-ink-400">{hint}</p> : null}
    </Card>
  );
}

export interface BarDatum {
  label: string;
  value: number;
}

export function BarChart({
  data,
  isPending,
  valueLabel = "value",
}: {
  data: BarDatum[] | undefined;
  isPending: boolean;
  valueLabel?: string;
}) {
  if (isPending) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-9 w-full" />
        ))}
      </div>
    );
  }

  const rows = data ?? [];
  if (rows.length === 0) {
    return <p className="py-8 text-center text-sm text-ink-400">No data yet.</p>;
  }

  const peak = Math.max(...rows.map((row) => row.value), 1);

  return (
    <ul className="space-y-3.5">
      {rows.map((row) => {
        const share = (row.value / peak) * 100;

        return (
          <li key={row.label} className="group">
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <span className="font-medium text-ink-700">{row.label}</span>
              <span className="numeral text-ink-500">{row.value}</span>
            </div>

            <div
              className="h-2.5 overflow-hidden rounded-full bg-mist-200"
              role="img"
              aria-label={`${row.label}: ${row.value} ${valueLabel}`}
              title={`${row.label} — ${row.value} ${valueLabel}`}
            >
              <div
                className="h-full rounded-full bg-navy-600 transition-[width] duration-[900ms] ease-[var(--ease-out-expo)] group-hover:bg-navy-700"
                style={{ width: `${share}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export interface Column<T> {
  key: string;
  header: string;
  secondary?: boolean;
  align?: "left" | "right";
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  rows: T[] | undefined;
  columns: Array<Column<T>>;
  rowKey: (row: T) => string | number;
  isPending: boolean;
  error: ApiError | null;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  skeletonRows?: number;
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  isPending,
  error,
  emptyTitle = "Nothing here yet",
  emptyDescription,
  emptyAction,
  skeletonRows = 8,
}: DataTableProps<T>) {
  if (error) {
    return (
      <Alert tone="danger" title="Couldn't load this list">
        {error.message}
      </Alert>
    );
  }

  if (!isPending && rows?.length === 0) {
    return (
      <EmptyState
        icon={<Inbox className="size-8" aria-hidden />}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-mist-200">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "bg-mist-50/80 px-5 py-3.5 text-2xs font-semibold tracking-widest text-ink-400 uppercase",
                    column.align === "right" ? "text-right" : "text-left",
                    column.secondary && "hidden sm:table-cell",
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-mist-200">
            {isPending
              ? Array.from({ length: skeletonRows }, (_, index) => (
                  <tr key={index}>
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn("px-5 py-4", column.secondary && "hidden sm:table-cell")}
                      >
                        <Skeleton className="h-4 w-full max-w-40" />
                      </td>
                    ))}
                  </tr>
                ))
              : rows?.map((row) => (
                  <tr
                    key={rowKey(row)}
                    className="group transition-colors hover:bg-navy-50/40"
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn(
                          "px-5 py-4 align-middle",
                          column.align === "right" ? "text-right" : "text-left",
                          column.secondary && "hidden sm:table-cell",
                        )}
                      >
                        {column.render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function PublishBadge({ publishedAt }: { publishedAt: string | null }) {
  if (!publishedAt) return <Badge tone="neutral">Draft</Badge>;

  const isScheduled = new Date(publishedAt).getTime() > Date.now();
  return isScheduled ? (
    <Badge tone="warning">Scheduled</Badge>
  ) : (
    <Badge tone="success">Published</Badge>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      className="m-auto w-full max-w-md rounded-xl bg-white p-0 shadow-float ring-1 ring-ink-900/10 backdrop:bg-ink-900/50 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-500">{description}</p>

        <div className="mt-7 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}

interface FormDialogProps {
  open: boolean;
  title: string;
  description?: string;
  submitLabel?: string;
  loading?: boolean;
  error?: string | null;
  onSubmit: (form: FormData) => void;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}

export function FormDialog({
  open,
  title,
  description,
  submitLabel = "Save",
  loading = false,
  error,
  onSubmit,
  onClose,
  children,
  wide = false,
}: FormDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={cn(
        "m-auto max-h-[90vh] w-full rounded-xl bg-white p-0 shadow-float ring-1 ring-ink-900/10 backdrop:bg-ink-900/50 backdrop:backdrop-blur-sm",
        wide ? "max-w-2xl" : "max-w-lg",
      )}
    >
      {open ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(new FormData(event.currentTarget));
          }}
          noValidate
        >
          <div className="border-b border-mist-200 px-6 py-5">
            <h2 className="font-display text-xl font-semibold">{title}</h2>
            {description ? <p className="mt-1.5 text-sm text-ink-500">{description}</p> : null}
          </div>

          <div className="max-h-[60vh] space-y-5 overflow-y-auto px-6 py-6">
            {error ? (
              <Alert tone="danger" title="Couldn't save">
                {error}
              </Alert>
            ) : null}
            {children}
          </div>

          <div className="flex justify-end gap-2 border-t border-mist-200 bg-mist-50 px-6 py-4">
            <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {submitLabel}
            </Button>
          </div>
        </form>
      ) : null}
    </dialog>
  );
}

export function RowActions({
  onEdit,
  onDelete,
  label,
}: {
  onEdit: () => void;
  onDelete?: () => void;
  label: string;
}) {
  return (
    <div className="flex justify-end gap-1 opacity-60 transition-opacity group-hover:opacity-100">
      <Button variant="ghost" size="sm" aria-label={`Edit ${label}`} onClick={onEdit}>
        <Pencil className="size-4" aria-hidden />
      </Button>
      {onDelete ? (
        <Button variant="ghost" size="sm" aria-label={`Delete ${label}`} onClick={onDelete}>
          <Trash2 className="size-4 text-danger-500" aria-hidden />
        </Button>
      ) : null}
    </div>
  );
}
