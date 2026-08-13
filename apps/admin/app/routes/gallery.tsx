import {
  useCreateGalleryImage,
  useDeleteGalleryImage,
  useGallery,
  useUpdateGalleryImage,
  type GalleryImage,
} from "@rhfm/api";
import { Alert, Badge, Button, Field, Input, Textarea } from "@rhfm/ui";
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
  return [{ title: "Gallery · RHFM Admin" }];
}

export default function AdminGallery() {
  const query = useGallery();

  const [editing, setEditing] = useState<GalleryImage | null>(null);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<GalleryImage | null>(null);

  const toast = useToast();

  const close = () => {
    setEditing(null);
    setCreating(false);
  };

  const create = useCreateGalleryImage({ onSuccess: () => { close(); toast.success("Image saved."); } });
  const update = useUpdateGalleryImage({ onSuccess: () => { close(); toast.success("Image saved."); } });
  const remove = useDeleteGalleryImage({ onSuccess: () => { setPendingDelete(null); toast.success("Image removed."); } });

  const mutation = editing ? update : create;

  function handleSubmit(form: FormData) {
    const author = String(form.get("credit_author") ?? "").trim();
    const input = {
      title: String(form.get("title") ?? ""),
      caption: String(form.get("caption") ?? "") || null,
      image_url: String(form.get("image_url") ?? ""),
      album: String(form.get("album") ?? ""),
      credit: author
        ? {
            author,
            license: String(form.get("credit_license") ?? ""),
            source: String(form.get("credit_source") ?? ""),
          }
        : null,
      taken_at: editing?.taken_at ?? null,
      sort_order: Number(form.get("sort_order")) || 0,
    };
    if (editing) update.mutate({ id: editing.id, input });
    else create.mutate(input);
  }

  const columns: Array<Column<GalleryImage>> = [
    {
      key: "image",
      header: "Image",
      render: (image) => (
        <div className="flex items-center gap-3">
          <img
            src={image.image_url}
            alt=""
            className="size-12 shrink-0 rounded object-cover"
            loading="lazy"
          />
          <div className="min-w-0">
            <p className="truncate font-medium text-ink-800">{image.title}</p>
            <p className="truncate text-xs text-ink-400">{image.caption ?? "—"}</p>
          </div>
        </div>
      ),
    },
    { key: "album", header: "Album", render: (image) => <Badge tone="navy">{image.album}</Badge> },
    {
      key: "credit",
      header: "Credit",
      secondary: true,
      render: (image) =>
        image.credit ? (
          <span className="text-xs text-ink-500">
            {image.credit.author} · {image.credit.license}
          </span>
        ) : (
          <span className="text-xs text-ink-400">Own photo</span>
        ),
    },
    {
      key: "order",
      header: "Order",
      secondary: true,
      render: (image) => <span className="tabular-nums">{image.sort_order}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (image) => (
        <RowActions
          label={image.title}
          onEdit={() => setEditing(image)}
          onDelete={() => setPendingDelete(image)}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Gallery"
        description="Photographs shown on the public Gallery page, grouped into albums."
        action={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" aria-hidden />
            Add image
          </Button>
        }
      />

      <Alert tone="info" className="mb-6">
        Images are referenced by URL. Upload files to the server (or a storage bucket) and paste the
        path here — for example <code className="font-mono text-xs">/assets/church.jpg</code>.
      </Alert>

      <DataTable
        rows={query.data}
        columns={columns}
        rowKey={(image) => image.id}
        isPending={query.isPending}
        error={query.error}
        emptyTitle="No images yet"
        emptyDescription="Add photographs to populate the Gallery page."
      />

      <FormDialog
        open={creating || editing !== null}
        wide
        title={editing ? "Edit image" : "Add image"}
        submitLabel={editing ? "Save changes" : "Add image"}
        loading={mutation.isPending}
        error={mutation.error && !mutation.error.isValidationError ? mutation.error.message : null}
        onSubmit={handleSubmit}
        onClose={close}
      >
        <Field label="Title" required error={mutation.error?.fieldError("title")}>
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

        <Field label="Image URL" required error={mutation.error?.fieldError("image_url")}>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              name="image_url"
              placeholder="/assets/church.jpg"
              defaultValue={editing?.image_url}
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Album"
            required
            hint="e.g. Worship, Music, Our assemblies"
            error={mutation.error?.fieldError("album")}
          >
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                name="album"
                defaultValue={editing?.album}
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

        <Field label="Caption" hint="Optional.">
          {({ id, describedBy }) => (
            <Textarea
              id={id}
              name="caption"
              rows={2}
              defaultValue={editing?.caption ?? ""}
              aria-describedby={describedBy}
            />
          )}
        </Field>

        <fieldset className="rounded-md border border-mist-200 p-4">
          <legend className="px-1 text-xs font-semibold tracking-wide text-ink-500 uppercase">
            Attribution
          </legend>
          <p className="mb-4 text-xs text-ink-400">
            Leave blank for the ministry's own photographs. Required for anything licensed from
            elsewhere.
          </p>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Photographer">
                {({ id, describedBy }) => (
                  <Input
                    id={id}
                    name="credit_author"
                    defaultValue={editing?.credit?.author ?? ""}
                    aria-describedby={describedBy}
                  />
                )}
              </Field>

              <Field label="Licence">
                {({ id, describedBy }) => (
                  <Input
                    id={id}
                    name="credit_license"
                    placeholder="CC BY-SA 4.0"
                    defaultValue={editing?.credit?.license ?? ""}
                    aria-describedby={describedBy}
                  />
                )}
              </Field>
            </div>

            <Field label="Source URL">
              {({ id, describedBy }) => (
                <Input
                  id={id}
                  name="credit_source"
                  type="url"
                  defaultValue={editing?.credit?.source ?? ""}
                  aria-describedby={describedBy}
                />
              )}
            </Field>
          </div>
        </fieldset>
      </FormDialog>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Remove this image?"
        description={`“${pendingDelete?.title}” will be removed from the Gallery page.`}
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
