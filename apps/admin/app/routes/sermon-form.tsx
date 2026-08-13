import {
  fromDateTimeLocal,
  toDateTimeLocal,
  useBranches,
  useCreateSermon,
  useSermons,
  useUpdateSermon,
  type SermonInput,
} from "@rhfm/api";
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  Field,
  Input,
  Select,
  Textarea,
} from "@rhfm/ui";
import { ArrowLeft } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { PageHeader } from "../components/admin-ui";
import { useToast } from "../components/toast";

export function meta() {
  return [{ title: "Edit sermon · RHFM Admin" }];
}

export default function SermonForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const toast = useToast();

  const branches = useBranches();
  const list = useSermons({ per_page: 100, include_drafts: true });
  const existing = isEdit ? list.data?.data.find((sermon) => sermon.id === Number(id)) : undefined;

  const create = useCreateSermon({ onSuccess: () => { toast.success("Sermon saved."); navigate("/sermons"); } });
  const update = useUpdateSermon({ onSuccess: () => { toast.success("Sermon saved."); navigate("/sermons"); } });

  const mutation = isEdit ? update : create;
  const error = mutation.error;

  const [publishNow, setPublishNow] = useState(true);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    const durationMinutes = Number(form.get("duration_minutes"));
    const branchId = Number(form.get("branch_id"));

    const input: SermonInput = {
      title: String(form.get("title") ?? ""),
      preacher: String(form.get("preacher") ?? ""),
      series: String(form.get("series") ?? "") || null,
      scripture_reference: String(form.get("scripture_reference") ?? "") || null,
      summary: String(form.get("summary") ?? ""),
      body: String(form.get("body") ?? "") || null,
      audio_url: String(form.get("audio_url") ?? "") || null,
      video_url: String(form.get("video_url") ?? "") || null,
      thumbnail_url: existing?.thumbnail_url ?? null,
      duration_seconds: durationMinutes > 0 ? Math.round(durationMinutes * 60) : null,
      branch_id: branchId > 0 ? branchId : null,
      preached_at:
        fromDateTimeLocal(String(form.get("preached_at") ?? "")) ?? new Date().toISOString(),
      published_at: publishNow ? new Date().toISOString() : (existing?.published_at ?? null),
      is_featured: form.get("is_featured") === "on",
      tags: String(form.get("tags") ?? "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    };

    if (isEdit && existing) update.mutate({ id: existing.id, input });
    else create.mutate(input);
  }

  if (isEdit && list.isPending) return <p className="text-sm text-ink-400">Loading sermon…</p>;

  if (isEdit && !existing) {
    return (
      <Alert tone="danger" title="Sermon not found">
        That sermon may have been deleted. <Link to="/sermons">Back to the list</Link>.
      </Alert>
    );
  }

  return (
    <>
      <Link
        to="/sermons"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All sermons
      </Link>

      <PageHeader
        title={isEdit ? "Edit sermon" : "New sermon"}
        description={
          isEdit
            ? "Changes go live on the public site as soon as you save."
            : "Add a message to the sermon library."
        }
      />

      <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-6">
        {error && !error.isValidationError ? (
          <Alert tone="danger" title="Couldn't save">
            {error.message}
          </Alert>
        ) : null}
        {error?.isValidationError ? (
          <Alert tone="danger" title="Please check the highlighted fields">
            {error.message}
          </Alert>
        ) : null}

        <Card>
          <CardHeader title="The message" />
          <CardBody className="space-y-5">
            <Field label="Title" required error={error?.fieldError("title")}>
              {({ id: fieldId, describedBy, invalid }) => (
                <Input
                  id={fieldId}
                  name="title"
                  defaultValue={existing?.title}
                  aria-describedby={describedBy}
                  invalid={invalid}
                />
              )}
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Preacher" required error={error?.fieldError("preacher")}>
                {({ id: fieldId, describedBy, invalid }) => (
                  <Input
                    id={fieldId}
                    name="preacher"
                    placeholder="Apostle Joseph Amoah"
                    defaultValue={existing?.preacher}
                    aria-describedby={describedBy}
                    invalid={invalid}
                  />
                )}
              </Field>

              <Field label="Assembly" hint="Where it was preached. Optional.">
                {({ id: fieldId, describedBy }) => (
                  <Select
                    id={fieldId}
                    name="branch_id"
                    defaultValue={existing?.branch?.id ?? ""}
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

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Series"
                hint="Leave blank for a standalone message."
                error={error?.fieldError("series")}
              >
                {({ id: fieldId, describedBy, invalid }) => (
                  <Input
                    id={fieldId}
                    name="series"
                    placeholder="Theme 2025: My God Is Able"
                    defaultValue={existing?.series ?? ""}
                    aria-describedby={describedBy}
                    invalid={invalid}
                  />
                )}
              </Field>

              <Field
                label="Passage"
                hint="e.g. 2 Corinthians 9:8"
                error={error?.fieldError("scripture_reference")}
              >
                {({ id: fieldId, describedBy, invalid }) => (
                  <Input
                    id={fieldId}
                    name="scripture_reference"
                    defaultValue={existing?.scripture_reference ?? ""}
                    aria-describedby={describedBy}
                    invalid={invalid}
                  />
                )}
              </Field>
            </div>

            <Field
              label="Preached on"
              required
              error={error?.fieldError("preached_at")}
            >
              {({ id: fieldId, describedBy, invalid }) => (
                <Input
                  id={fieldId}
                  name="preached_at"
                  type="datetime-local"
                  defaultValue={toDateTimeLocal(existing?.preached_at ?? new Date().toISOString())}
                  aria-describedby={describedBy}
                  invalid={invalid}
                />
              )}
            </Field>

            <Field
              label="Summary"
              required
              hint="One or two sentences. This is what appears on cards and in search results."
              error={error?.fieldError("summary")}
            >
              {({ id: fieldId, describedBy, invalid }) => (
                <Textarea
                  id={fieldId}
                  name="summary"
                  rows={3}
                  defaultValue={existing?.summary}
                  aria-describedby={describedBy}
                  invalid={invalid}
                />
              )}
            </Field>

            <Field label="Full notes" hint="Optional. Shown on the sermon page.">
              {({ id: fieldId, describedBy }) => (
                <Textarea
                  id={fieldId}
                  name="body"
                  rows={8}
                  defaultValue={existing?.body ?? ""}
                  aria-describedby={describedBy}
                />
              )}
            </Field>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Media" description="Where the recordings live." />
          <CardBody className="space-y-5">
            <Field label="Audio URL" error={error?.fieldError("audio_url")}>
              {({ id: fieldId, describedBy, invalid }) => (
                <Input
                  id={fieldId}
                  name="audio_url"
                  type="url"
                  placeholder="https://…/sermon.mp3"
                  defaultValue={existing?.audio_url ?? ""}
                  aria-describedby={describedBy}
                  invalid={invalid}
                />
              )}
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Video URL" error={error?.fieldError("video_url")}>
                {({ id: fieldId, describedBy, invalid }) => (
                  <Input
                    id={fieldId}
                    name="video_url"
                    type="url"
                    placeholder="https://youtu.be/…"
                    defaultValue={existing?.video_url ?? ""}
                    aria-describedby={describedBy}
                    invalid={invalid}
                  />
                )}
              </Field>

              <Field label="Length (minutes)" error={error?.fieldError("duration_seconds")}>
                {({ id: fieldId, describedBy, invalid }) => (
                  <Input
                    id={fieldId}
                    name="duration_minutes"
                    type="number"
                    min={0}
                    defaultValue={
                      existing?.duration_seconds
                        ? Math.round(existing.duration_seconds / 60)
                        : undefined
                    }
                    aria-describedby={describedBy}
                    invalid={invalid}
                  />
                )}
              </Field>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Publishing" />
          <CardBody className="space-y-5">
            <Field label="Tags" hint="Comma-separated, e.g. faith, grace, theme-2025">
              {({ id: fieldId, describedBy }) => (
                <Input
                  id={fieldId}
                  name="tags"
                  defaultValue={existing?.tags.join(", ")}
                  aria-describedby={describedBy}
                />
              )}
            </Field>

            <Checkbox
              name="is_featured"
              defaultChecked={existing?.is_featured}
              label="Feature this sermon on the homepage"
            />

            <Checkbox
              checked={publishNow}
              onChange={(event) => setPublishNow(event.target.checked)}
              label="Publish immediately — untick to save as a draft"
            />
          </CardBody>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" size="lg" loading={mutation.isPending}>
            {isEdit ? "Save changes" : "Create sermon"}
          </Button>
          <Link to="/sermons">
            <Button type="button" variant="secondary" size="lg">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </>
  );
}
