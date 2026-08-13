import {
  useBranches,
  useCreateBranch,
  useRegions,
  useUpdateBranch,
  type BranchInput,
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
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { PageHeader } from "../components/admin-ui";
import { useToast } from "../components/toast";

export function meta() {
  return [{ title: "Edit assembly · RHFM Admin" }];
}

function parseServiceTimes(value: string) {
  return value
    .split("\n")
    .map((line) => line.split("|").map((part) => part.trim()))
    .filter((parts) => parts.length >= 3 && parts[0])
    .map((parts) => ({ label: parts[0]!, day: parts[1]!, starts_at: parts[2]! }));
}

function formatServiceTimes(times: Array<{ label: string; day: string; starts_at: string }>) {
  return times.map((time) => `${time.label} | ${time.day} | ${time.starts_at}`).join("\n");
}

export default function BranchForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const toast = useToast();

  const regions = useRegions();
  const list = useBranches();
  const existing = isEdit ? list.data?.find((branch) => branch.id === Number(id)) : undefined;

  const create = useCreateBranch({ onSuccess: () => { toast.success("Assembly saved."); navigate("/branches"); } });
  const update = useUpdateBranch({ onSuccess: () => { toast.success("Assembly saved."); navigate("/branches"); } });

  const mutation = isEdit ? update : create;
  const error = mutation.error;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    const input: BranchInput = {
      name: String(form.get("name") ?? ""),
      region_id: Number(form.get("region_id")),
      pastors: String(form.get("pastors") ?? "")
        .split(",")
        .map((pastor) => pastor.trim())
        .filter(Boolean),
      location: String(form.get("location") ?? ""),
      digital_address: String(form.get("digital_address") ?? "") || null,
      phones: String(form.get("phones") ?? "")
        .split(/[,/]/)
        .map((phone) => phone.trim())
        .filter(Boolean),
      email: String(form.get("email") ?? "") || null,
      latitude: null,
      longitude: null,
      image_url: existing?.image_url ?? null,
      is_headquarters: form.get("is_headquarters") === "on",
      service_times: parseServiceTimes(String(form.get("service_times") ?? "")),
      sort_order: Number(form.get("sort_order")) || 0,
    };

    if (isEdit && existing) update.mutate({ id: existing.id, input });
    else create.mutate(input);
  }

  if (isEdit && list.isPending) return <p className="text-sm text-ink-400">Loading assembly…</p>;

  if (isEdit && !existing) {
    return (
      <Alert tone="danger" title="Assembly not found">
        That assembly may have been deleted. <Link to="/branches">Back to the list</Link>.
      </Alert>
    );
  }

  return (
    <>
      <Link
        to="/branches"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All assemblies
      </Link>

      <PageHeader
        title={isEdit ? `Edit ${existing?.name}` : "New assembly"}
        description="Everything here appears on the public branches page as soon as you save."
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
          <CardHeader title="Identity" />
          <CardBody className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Assembly name" required error={error?.fieldError("name")}>
                {({ id: fieldId, describedBy, invalid }) => (
                  <Input
                    id={fieldId}
                    name="name"
                    placeholder="e.g. Kwadaso Assembly"
                    defaultValue={existing?.name}
                    aria-describedby={describedBy}
                    invalid={invalid}
                  />
                )}
              </Field>

              <Field label="Region" required error={error?.fieldError("region_id")}>
                {({ id: fieldId, describedBy, invalid }) => (
                  <Select
                    id={fieldId}
                    name="region_id"
                    defaultValue={existing?.region.id ?? ""}
                    aria-describedby={describedBy}
                    invalid={invalid}
                  >
                    <option value="">Select a region…</option>
                    {regions.data?.map((region) => (
                      <option key={region.id} value={region.id}>
                        {region.name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>

            <Field
              label="Pastor(s)"
              hint="Separate multiple ministers with commas."
              error={error?.fieldError("pastors")}
            >
              {({ id: fieldId, describedBy, invalid }) => (
                <Input
                  id={fieldId}
                  name="pastors"
                  placeholder="Apostle Joseph Amoah, Rev. Samuel Oduro"
                  defaultValue={existing?.pastors.join(", ")}
                  aria-describedby={describedBy}
                  invalid={invalid}
                />
              )}
            </Field>

            <Checkbox
              name="is_headquarters"
              defaultChecked={existing?.is_headquarters}
              label="This assembly is the ministry headquarters"
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Finding the assembly" description="How people actually navigate." />
          <CardBody className="space-y-5">
            <Field
              label="Location"
              required
              hint="Landmark directions, e.g. “Behind Adweso Market, on the Abogri road”."
              error={error?.fieldError("location")}
            >
              {({ id: fieldId, describedBy, invalid }) => (
                <Input
                  id={fieldId}
                  name="location"
                  defaultValue={existing?.location}
                  aria-describedby={describedBy}
                  invalid={invalid}
                />
              )}
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Ghana Post GPS"
                hint="e.g. EN-115-9501"
                error={error?.fieldError("digital_address")}
              >
                {({ id: fieldId, describedBy, invalid }) => (
                  <Input
                    id={fieldId}
                    name="digital_address"
                    defaultValue={existing?.digital_address ?? ""}
                    aria-describedby={describedBy}
                    invalid={invalid}
                  />
                )}
              </Field>

              <Field
                label="Phone number(s)"
                hint="Separate with a comma or a slash."
                error={error?.fieldError("phones")}
              >
                {({ id: fieldId, describedBy, invalid }) => (
                  <Input
                    id={fieldId}
                    name="phones"
                    placeholder="0244231979 / 0551700123"
                    defaultValue={existing?.phones.join(" / ")}
                    aria-describedby={describedBy}
                    invalid={invalid}
                  />
                )}
              </Field>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Email" error={error?.fieldError("email")}>
                {({ id: fieldId, describedBy, invalid }) => (
                  <Input
                    id={fieldId}
                    name="email"
                    type="email"
                    defaultValue={existing?.email ?? ""}
                    aria-describedby={describedBy}
                    invalid={invalid}
                  />
                )}
              </Field>

              <Field label="Sort order" hint="Lower numbers appear first.">
                {({ id: fieldId, describedBy }) => (
                  <Input
                    id={fieldId}
                    name="sort_order"
                    type="number"
                    min={0}
                    defaultValue={existing?.sort_order ?? (list.data?.length ?? 0) + 1}
                    aria-describedby={describedBy}
                  />
                )}
              </Field>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Service times"
            description="One per line, as: Label | Day | Time"
          />
          <CardBody>
            <Field label="Service times" hint="e.g. Sunday Worship | Sunday | 08:00">
              {({ id: fieldId, describedBy }) => (
                <Textarea
                  id={fieldId}
                  name="service_times"
                  rows={5}
                  className="font-mono text-xs"
                  defaultValue={formatServiceTimes(existing?.service_times ?? [])}
                  aria-describedby={describedBy}
                />
              )}
            </Field>
          </CardBody>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" size="lg" loading={mutation.isPending}>
            {isEdit ? "Save changes" : "Create assembly"}
          </Button>
          <Link to="/branches">
            <Button type="button" variant="secondary" size="lg">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </>
  );
}
