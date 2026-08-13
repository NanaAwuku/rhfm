import {
  useCreateSlide,
  useDeleteSlide,
  useSettings,
  useSlides,
  useUpdateSettings,
  useUpdateSlide,
  type Slide,
} from "@rhfm/api";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  cn,
  Field,
  Input,
  Skeleton,
  Textarea,
} from "@rhfm/ui";
import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";

import { ConfirmDialog, FormDialog, PageHeader, RowActions } from "../components/admin-ui";
import { useToast } from "../components/toast";

export function meta() {
  return [{ title: "Setups · RHFM Admin" }];
}

type Tab = "identity" | "theme" | "slideshow" | "about";

const TABS: Array<{ value: Tab; label: string }> = [
  { value: "identity", label: "Church identity" },
  { value: "theme", label: "Theme of the year" },
  { value: "slideshow", label: "Homepage slideshow" },
  { value: "about", label: "Mission & history" },
];

export default function Setups() {
  const [tab, setTab] = useState<Tab>("identity");
  const query = useSettings();

  return (
    <>
      <PageHeader
        title="Setups"
        description="Ministry-wide settings — the name and logo, this year's theme, and what appears on the homepage."
      />

      <div
        role="tablist"
        aria-label="Settings sections"
        className="mb-6 inline-flex flex-wrap gap-1 rounded-md bg-mist-200 p-1"
      >
        {TABS.map((item) => (
          <button
            key={item.value}
            role="tab"
            aria-selected={tab === item.value}
            onClick={() => setTab(item.value)}
            className={cn(
              "rounded px-4 py-1.5 text-sm font-medium transition-colors",
              tab === item.value
                ? "bg-white text-ink-900 shadow-soft"
                : "text-ink-500 hover:text-ink-800",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {query.isPending ? (
        <Skeleton className="h-96 w-full max-w-3xl" />
      ) : query.error ? (
        <Alert tone="danger" title="Couldn't load settings">
          {query.error.message}
        </Alert>
      ) : (
        <>
          {tab === "identity" ? <IdentityForm /> : null}
          {tab === "theme" ? <ThemeForm /> : null}
          {tab === "slideshow" ? <SlideshowPanel /> : null}
          {tab === "about" ? <AboutForm /> : null}
        </>
      )}
    </>
  );
}

function SaveRow({ pending, saved }: { pending: boolean; saved: boolean }) {
  return (
    <div className="flex items-center gap-4">
      <Button type="submit" size="lg" loading={pending}>
        Save changes
      </Button>
      {saved ? <span className="text-sm text-success-600">Saved.</span> : null}
    </div>
  );
}

function IdentityForm() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    update.mutate({
      church_name: String(form.get("church_name") ?? ""),
      short_name: String(form.get("short_name") ?? ""),
      logo_url: String(form.get("logo_url") ?? "") || null,
      favicon_url: String(form.get("favicon_url") ?? "") || null,
      tagline: String(form.get("tagline") ?? ""),
      headquarters: String(form.get("headquarters") ?? ""),
      phone: String(form.get("phone") ?? ""),
      email: String(form.get("email") ?? ""),
      socials: {
        facebook: String(form.get("facebook") ?? "") || null,
        instagram: String(form.get("instagram") ?? "") || null,
        youtube: String(form.get("youtube") ?? "") || null,
        x: String(form.get("x") ?? "") || null,
      },
    });
  }

  const error = update.error;

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-6">
      {error && !error.isValidationError ? (
        <Alert tone="danger" title="Couldn't save">
          {error.message}
        </Alert>
      ) : null}

      <Card>
        <CardHeader title="Name and logo" description="Used across both the site and this admin." />
        <CardBody className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-[1fr_10rem]">
            <Field label="Church name" required error={error?.fieldError("church_name")}>
              {({ id, describedBy, invalid }) => (
                <Input
                  id={id}
                  name="church_name"
                  defaultValue={settings?.church_name}
                  aria-describedby={describedBy}
                  invalid={invalid}
                />
              )}
            </Field>

            <Field label="Short name" hint="e.g. RHFM">
              {({ id, describedBy }) => (
                <Input
                  id={id}
                  name="short_name"
                  defaultValue={settings?.short_name}
                  aria-describedby={describedBy}
                />
              )}
            </Field>
          </div>

          <Field label="Tagline">
            {({ id, describedBy }) => (
              <Input
                id={id}
                name="tagline"
                defaultValue={settings?.tagline}
                aria-describedby={describedBy}
              />
            )}
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Logo URL" hint="Shown in the header, footer and admin.">
              {({ id, describedBy }) => (
                <Input
                  id={id}
                  name="logo_url"
                  defaultValue={settings?.logo_url ?? ""}
                  aria-describedby={describedBy}
                />
              )}
            </Field>

            <Field label="Favicon URL" hint="The small icon in the browser tab.">
              {({ id, describedBy }) => (
                <Input
                  id={id}
                  name="favicon_url"
                  defaultValue={settings?.favicon_url ?? ""}
                  aria-describedby={describedBy}
                />
              )}
            </Field>
          </div>

          {settings?.logo_url ? (
            <div className="flex items-center gap-4 rounded-md bg-mist-100 p-4">
              <img src={settings.logo_url} alt="" className="size-16 object-contain" />
              <p className="text-xs text-ink-500">Current logo</p>
            </div>
          ) : null}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Contact" description="Shown in the footer and on the contact page." />
        <CardBody className="space-y-5">
          <Field label="Headquarters address">
            {({ id, describedBy }) => (
              <Input
                id={id}
                name="headquarters"
                defaultValue={settings?.headquarters}
                aria-describedby={describedBy}
              />
            )}
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Phone">
              {({ id, describedBy }) => (
                <Input id={id} name="phone" defaultValue={settings?.phone} aria-describedby={describedBy} />
              )}
            </Field>

            <Field label="Email" error={error?.fieldError("email")}>
              {({ id, describedBy, invalid }) => (
                <Input
                  id={id}
                  name="email"
                  type="email"
                  defaultValue={settings?.email}
                  aria-describedby={describedBy}
                  invalid={invalid}
                />
              )}
            </Field>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Social media" description="Leave blank to hide the icon." />
        <CardBody className="grid gap-5 sm:grid-cols-2">
          {(
            [
              ["facebook", "Facebook"],
              ["instagram", "Instagram"],
              ["youtube", "YouTube"],
              ["x", "X (Twitter)"],
            ] as const
          ).map(([name, label]) => (
            <Field key={name} label={label}>
              {({ id, describedBy }) => (
                <Input
                  id={id}
                  name={name}
                  type="url"
                  defaultValue={settings?.socials[name] ?? ""}
                  aria-describedby={describedBy}
                />
              )}
            </Field>
          ))}
        </CardBody>
      </Card>

      <SaveRow pending={update.isPending} saved={update.isSuccess} />
    </form>
  );
}

function ThemeForm() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    update.mutate({
      theme_of_year: {
        year: Number(form.get("year")) || new Date().getFullYear(),
        title: String(form.get("title") ?? ""),
        scripture_reference: String(form.get("scripture_reference") ?? ""),
        scripture_text: String(form.get("scripture_text") ?? "") || null,
      },
    });
  }

  const theme = settings?.theme_of_year;

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-6">
      {update.error && !update.error.isValidationError ? (
        <Alert tone="danger" title="Couldn't save">
          {update.error.message}
        </Alert>
      ) : null}

      <Card>
        <CardHeader
          title="Theme of the year"
          description="Appears on the homepage hero and in the band beneath it."
        />
        <CardBody className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-[8rem_1fr]">
            <Field label="Year" required>
              {({ id, describedBy }) => (
                <Input
                  id={id}
                  name="year"
                  type="number"
                  min={2000}
                  max={2100}
                  defaultValue={theme?.year}
                  aria-describedby={describedBy}
                />
              )}
            </Field>

            <Field label="Theme" required>
              {({ id, describedBy }) => (
                <Input
                  id={id}
                  name="title"
                  placeholder="My God is Able"
                  defaultValue={theme?.title}
                  aria-describedby={describedBy}
                />
              )}
            </Field>
          </div>

          <Field label="Scripture reference" required hint="e.g. 2 Corinthians 9:8">
            {({ id, describedBy }) => (
              <Input
                id={id}
                name="scripture_reference"
                defaultValue={theme?.scripture_reference}
                aria-describedby={describedBy}
              />
            )}
          </Field>

          <Field label="Scripture text" hint="Optional. Shown in full beneath the theme.">
            {({ id, describedBy }) => (
              <Textarea
                id={id}
                name="scripture_text"
                rows={4}
                defaultValue={theme?.scripture_text ?? ""}
                aria-describedby={describedBy}
              />
            )}
          </Field>
        </CardBody>
      </Card>

      <SaveRow pending={update.isPending} saved={update.isSuccess} />
    </form>
  );
}

function SlideshowPanel() {
  const query = useSlides();

  const [editing, setEditing] = useState<Slide | null>(null);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Slide | null>(null);

  const close = () => {
    setEditing(null);
    setCreating(false);
  };

  const toast = useToast();
  const create = useCreateSlide({ onSuccess: () => { close(); toast.success("Slide saved."); } });
  const update = useUpdateSlide({ onSuccess: () => { close(); toast.success("Slide saved."); } });
  const remove = useDeleteSlide({ onSuccess: () => { setPendingDelete(null); toast.success("Slide removed."); } });

  const mutation = editing ? update : create;

  function handleSubmit(form: FormData) {
    const input = {
      title: String(form.get("title") ?? ""),
      subtitle: String(form.get("subtitle") ?? "") || null,
      image_url: String(form.get("image_url") ?? ""),
      cta_label: String(form.get("cta_label") ?? "") || null,
      cta_url: String(form.get("cta_url") ?? "") || null,
      credit: editing?.credit ?? null,
      is_active: form.get("is_active") === "on",
      sort_order: Number(form.get("sort_order")) || 0,
    };
    if (editing) update.mutate({ id: editing.id, input });
    else create.mutate(input);
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-sm text-ink-500">
          Slides rotate automatically on the homepage. Inactive slides are kept but not shown.
        </p>
        <Button onClick={() => setCreating(true)}>
          <Plus className="size-4" aria-hidden />
          Add slide
        </Button>
      </div>

      {query.isPending ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-32 w-full" />
          ))}
        </div>
      ) : (
        <ul className="space-y-4">
          {query.data?.map((slide) => (
            <li key={slide.id}>
              <Card className="flex flex-wrap gap-5 p-5 sm:flex-nowrap">
                <img
                  src={slide.image_url}
                  alt=""
                  className="h-24 w-full shrink-0 rounded object-cover sm:w-40"
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-ink-800">{slide.title}</p>
                    {slide.is_active ? (
                      <Badge tone="success">Active</Badge>
                    ) : (
                      <Badge tone="neutral">Hidden</Badge>
                    )}
                  </div>
                  {slide.subtitle ? (
                    <p className="mt-1 text-sm text-ink-500">{slide.subtitle}</p>
                  ) : null}
                  {slide.cta_label ? (
                    <p className="mt-2 text-xs text-ink-400">
                      Button: “{slide.cta_label}” → {slide.cta_url}
                    </p>
                  ) : null}
                </div>
                <RowActions
                  label={slide.title}
                  onEdit={() => setEditing(slide)}
                  onDelete={() => setPendingDelete(slide)}
                />
              </Card>
            </li>
          ))}
        </ul>
      )}

      <FormDialog
        open={creating || editing !== null}
        wide
        title={editing ? "Edit slide" : "Add slide"}
        submitLabel={editing ? "Save changes" : "Add slide"}
        loading={mutation.isPending}
        error={mutation.error && !mutation.error.isValidationError ? mutation.error.message : null}
        onSubmit={handleSubmit}
        onClose={close}
      >
        <Field label="Headline" required error={mutation.error?.fieldError("title")}>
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

        <Field label="Subtitle" hint="Optional. Shown in gold beneath the headline.">
          {({ id, describedBy }) => (
            <Input
              id={id}
              name="subtitle"
              defaultValue={editing?.subtitle ?? ""}
              aria-describedby={describedBy}
            />
          )}
        </Field>

        <Field label="Image URL" required error={mutation.error?.fieldError("image_url")}>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              name="image_url"
              placeholder="/assets/cross3.jpg"
              defaultValue={editing?.image_url}
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Button label" hint="Optional.">
            {({ id, describedBy }) => (
              <Input
                id={id}
                name="cta_label"
                placeholder="Find an assembly"
                defaultValue={editing?.cta_label ?? ""}
                aria-describedby={describedBy}
              />
            )}
          </Field>

          <Field label="Button link" hint="e.g. /branches">
            {({ id, describedBy }) => (
              <Input
                id={id}
                name="cta_url"
                defaultValue={editing?.cta_url ?? ""}
                aria-describedby={describedBy}
              />
            )}
          </Field>
        </div>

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

        <Checkbox
          name="is_active"
          defaultChecked={editing ? editing.is_active : true}
          label="Active — show this slide on the homepage"
        />
      </FormDialog>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Remove this slide?"
        description={`“${pendingDelete?.title}” will be removed from the homepage slideshow.`}
        confirmLabel="Remove"
        loading={remove.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) remove.mutate(pendingDelete.id);
        }}
      />
    </div>
  );
}

function AboutForm() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    update.mutate({
      mission: String(form.get("mission") ?? ""),
      vision: String(form.get("vision") ?? ""),
      values: String(form.get("values") ?? "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
      history: String(form.get("history") ?? "")
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
      history_scripture: String(form.get("history_scripture") ?? "") || null,
      founded_year: Number(form.get("founded_year")) || 1977,
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-6">
      {update.error && !update.error.isValidationError ? (
        <Alert tone="danger" title="Couldn't save">
          {update.error.message}
        </Alert>
      ) : null}

      <Card>
        <CardHeader title="Mission, vision and values" description="Shown on the homepage." />
        <CardBody className="space-y-5">
          <Field label="Our mission" required>
            {({ id, describedBy }) => (
              <Textarea
                id={id}
                name="mission"
                rows={2}
                defaultValue={settings?.mission}
                aria-describedby={describedBy}
              />
            )}
          </Field>

          <Field label="Our vision" required>
            {({ id, describedBy }) => (
              <Textarea
                id={id}
                name="vision"
                rows={2}
                defaultValue={settings?.vision}
                aria-describedby={describedBy}
              />
            )}
          </Field>

          <Field label="Our values" hint="Comma-separated.">
            {({ id, describedBy }) => (
              <Input
                id={id}
                name="values"
                defaultValue={settings?.values.join(", ")}
                aria-describedby={describedBy}
              />
            )}
          </Field>

          <Field label="Founded" hint="The year the ministry began.">
            {({ id, describedBy }) => (
              <Input
                id={id}
                name="founded_year"
                type="number"
                min={1900}
                max={2100}
                defaultValue={settings?.founded_year}
                aria-describedby={describedBy}
                className="max-w-32"
              />
            )}
          </Field>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Church history"
          description="Separate paragraphs with a blank line. Shown on the History page."
        />
        <CardBody className="space-y-5">
          <Field label="History">
            {({ id, describedBy }) => (
              <Textarea
                id={id}
                name="history"
                rows={20}
                className="font-mono text-xs leading-relaxed"
                defaultValue={settings?.history.join("\n\n")}
                aria-describedby={describedBy}
              />
            )}
          </Field>

          <Field label="Closing scripture" hint="Optional. Shown in a highlighted card.">
            {({ id, describedBy }) => (
              <Textarea
                id={id}
                name="history_scripture"
                rows={3}
                defaultValue={settings?.history_scripture ?? ""}
                aria-describedby={describedBy}
              />
            )}
          </Field>
        </CardBody>
      </Card>

      <SaveRow pending={update.isPending} saved={update.isSuccess} />
    </form>
  );
}
