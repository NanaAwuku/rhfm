import {
  fromDateTimeLocal,
  toDateTimeLocal,
  useBranches,
  useCreateEvent,
  useEvents,
  useUpdateEvent,
  type EventInput,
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
  return [{ title: "Edit event · RHFM Admin" }];
}

const CATEGORIES: Array<{ value: EventInput["category"]; label: string }> = [
  { value: "convention", label: "Convention" },
  { value: "crusade", label: "Crusade" },
  { value: "service", label: "Service" },
  { value: "prayer", label: "Prayer" },
  { value: "youth", label: "Youth" },
  { value: "outreach", label: "Outreach" },
  { value: "training", label: "Training" },
];

export default function EventForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const toast = useToast();

  const branches = useBranches();
  const list = useEvents({ when: "all", per_page: 100, include_drafts: true });
  const existing = isEdit ? list.data?.data.find((event) => event.id === Number(id)) : undefined;

  const create = useCreateEvent({ onSuccess: () => { toast.success("Event saved."); navigate("/events"); } });
  const update = useUpdateEvent({ onSuccess: () => { toast.success("Event saved."); navigate("/events"); } });

  const mutation = isEdit ? update : create;
  const error = mutation.error;

  const [publishNow, setPublishNow] = useState(true);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const branchId = Number(form.get("branch_id"));

    const input: EventInput = {
      title: String(form.get("title") ?? ""),
      description: String(form.get("description") ?? ""),
      category: String(form.get("category") ?? "service") as EventInput["category"],
      branch_id: branchId > 0 ? branchId : null,
      location: String(form.get("location") ?? ""),
      starts_at: fromDateTimeLocal(String(form.get("starts_at") ?? "")) ?? new Date().toISOString(),
      ends_at: fromDateTimeLocal(String(form.get("ends_at") ?? "")),
      is_all_day: form.get("is_all_day") === "on",
      image_url: existing?.image_url ?? null,
      registration_url: String(form.get("registration_url") ?? "") || null,
      published_at: publishNow ? new Date().toISOString() : (existing?.published_at ?? null),
    };

    if (isEdit && existing) update.mutate({ id: existing.id, input });
    else create.mutate(input);
  }

  if (isEdit && list.isPending) return <p className="text-sm text-ink-400">Loading event…</p>;

  if (isEdit && !existing) {
    return (
      <Alert tone="danger" title="Event not found">
        That event may have been deleted. <Link to="/events">Back to the list</Link>.
      </Alert>
    );
  }

  return (
    <>
      <Link
        to="/events"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All events
      </Link>

      <PageHeader
        title={isEdit ? "Edit event" : "New event"}
        description="Published events appear on the public calendar straight away."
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
          <CardHeader title="Details" />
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

            <Field
              label="Description"
              required
              hint="What is it, who is it for, and what should someone expect?"
              error={error?.fieldError("description")}
            >
              {({ id: fieldId, describedBy, invalid }) => (
                <Textarea
                  id={fieldId}
                  name="description"
                  rows={6}
                  defaultValue={existing?.description}
                  aria-describedby={describedBy}
                  invalid={invalid}
                />
              )}
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Type" required error={error?.fieldError("category")}>
                {({ id: fieldId, describedBy, invalid }) => (
                  <Select
                    id={fieldId}
                    name="category"
                    defaultValue={existing?.category ?? "service"}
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

              <Field
                label="Hosting assembly"
                hint="Leave blank for a ministry-wide event."
              >
                {({ id: fieldId, describedBy }) => (
                  <Select
                    id={fieldId}
                    name="branch_id"
                    defaultValue={existing?.branch?.id ?? ""}
                    aria-describedby={describedBy}
                  >
                    <option value="">Ministry-wide</option>
                    {branches.data?.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>

            <Field label="Location" required error={error?.fieldError("location")}>
              {({ id: fieldId, describedBy, invalid }) => (
                <Input
                  id={fieldId}
                  name="location"
                  placeholder="Bubuashie Headquarters"
                  defaultValue={existing?.location}
                  aria-describedby={describedBy}
                  invalid={invalid}
                />
              )}
            </Field>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="When" />
          <CardBody className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Starts" required error={error?.fieldError("starts_at")}>
                {({ id: fieldId, describedBy, invalid }) => (
                  <Input
                    id={fieldId}
                    name="starts_at"
                    type="datetime-local"
                    defaultValue={toDateTimeLocal(existing?.starts_at ?? new Date().toISOString())}
                    aria-describedby={describedBy}
                    invalid={invalid}
                  />
                )}
              </Field>

              <Field label="Ends" error={error?.fieldError("ends_at")}>
                {({ id: fieldId, describedBy, invalid }) => (
                  <Input
                    id={fieldId}
                    name="ends_at"
                    type="datetime-local"
                    defaultValue={toDateTimeLocal(existing?.ends_at)}
                    aria-describedby={describedBy}
                    invalid={invalid}
                  />
                )}
              </Field>
            </div>

            <Checkbox name="is_all_day" defaultChecked={existing?.is_all_day} label="All-day event" />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Registration & publishing" />
          <CardBody className="space-y-5">
            <Field
              label="Registration link"
              hint="Optional external ticketing or sign-up page."
              error={error?.fieldError("registration_url")}
            >
              {({ id: fieldId, describedBy, invalid }) => (
                <Input
                  id={fieldId}
                  name="registration_url"
                  type="url"
                  defaultValue={existing?.registration_url ?? ""}
                  aria-describedby={describedBy}
                  invalid={invalid}
                />
              )}
            </Field>

            <Checkbox
              checked={publishNow}
              onChange={(changeEvent) => setPublishNow(changeEvent.target.checked)}
              label="Publish immediately — untick to save as a draft"
            />
          </CardBody>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" size="lg" loading={mutation.isPending}>
            {isEdit ? "Save changes" : "Create event"}
          </Button>
          <Link to="/events">
            <Button type="button" variant="secondary" size="lg">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </>
  );
}
