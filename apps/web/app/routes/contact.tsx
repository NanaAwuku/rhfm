import { useBranches, useSendContactMessage, useSettings } from "@rhfm/api";
import {
  Alert,
  Button,
  Card,
  Container,
  Field,
  Input,
  Section,
  Select,
  Textarea,
} from "@rhfm/ui";
import { Mail, MapPin, Phone } from "lucide-react";
import type { FormEvent } from "react";
import { Link } from "react-router";

import { PageHero } from "../components/page-hero";
import { pageMeta } from "../lib/seo";

export function meta() {
  return pageMeta({
    title: "Contact us",
    description:
      "Get in touch with Redemption Hour Faith Ministries, or find the assembly nearest to you across Ghana.",
  });
}

export default function Contact() {
  const { data: settings } = useSettings();
  const branches = useBranches();
  const mutation = useSendContactMessage();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const branchId = Number(form.get("branch_id"));

    mutation.mutate({
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? "") || undefined,
      subject: String(form.get("subject") ?? ""),
      body: String(form.get("body") ?? ""),
      branch_id: branchId > 0 ? branchId : null,
    });
  }

  const error = mutation.error;

  return (
    <>
      <PageHero
        eyebrow="Contact us"
        title={<>We would like to<br />hear from you.</>}
        description="A question about the ministry, an assembly you would like to visit, or a request for prayer — this reaches a real person."
      />

      <Section>
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-16">
          <div>
            {mutation.isSuccess ? (
              <Alert tone="success" title="Message sent">
                Thank you — we have received it. Someone will be in touch, usually within two working
                days.
              </Alert>
            ) : (
              <Card className="p-6 sm:p-8">
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {error && !error.isValidationError ? (
                    <Alert tone="danger" title="That didn't send">
                      {error.message}
                    </Alert>
                  ) : null}

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Your name" required error={error?.fieldError("name")}>
                      {({ id, describedBy, invalid }) => (
                        <Input
                          id={id}
                          name="name"
                          autoComplete="name"
                          aria-describedby={describedBy}
                          invalid={invalid}
                        />
                      )}
                    </Field>

                    <Field label="Email address" required error={error?.fieldError("email")}>
                      {({ id, describedBy, invalid }) => (
                        <Input
                          id={id}
                          name="email"
                          type="email"
                          autoComplete="email"
                          aria-describedby={describedBy}
                          invalid={invalid}
                        />
                      )}
                    </Field>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Phone" hint="Optional." error={error?.fieldError("phone")}>
                      {({ id, describedBy, invalid }) => (
                        <Input
                          id={id}
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          aria-describedby={describedBy}
                          invalid={invalid}
                        />
                      )}
                    </Field>

                    <Field
                      label="Which assembly?"
                      hint="Optional — helps us route your message."
                    >
                      {({ id, describedBy }) => (
                        <Select id={id} name="branch_id" aria-describedby={describedBy}>
                          <option value="">No particular assembly</option>
                          {branches.data?.map((branch) => (
                            <option key={branch.id} value={branch.id}>
                              {branch.name}
                            </option>
                          ))}
                        </Select>
                      )}
                    </Field>
                  </div>

                  <Field label="Subject" required error={error?.fieldError("subject")}>
                    {({ id, describedBy, invalid }) => (
                      <Input id={id} name="subject" aria-describedby={describedBy} invalid={invalid} />
                    )}
                  </Field>

                  <Field
                    label="Message"
                    required
                    hint="Tell us as much or as little as you like."
                    error={error?.fieldError("body")}
                  >
                    {({ id, describedBy, invalid }) => (
                      <Textarea
                        id={id}
                        name="body"
                        rows={6}
                        aria-describedby={describedBy}
                        invalid={invalid}
                      />
                    )}
                  </Field>

                  <Button type="submit" size="lg" loading={mutation.isPending}>
                    Send message
                  </Button>
                </form>
              </Card>
            )}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-32 lg:self-start">
            <Card className="p-6">
              <h2 className="text-sm font-semibold text-ink-800">Headquarters</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden />
                  <div>
                    <dt className="text-xs text-ink-400">Address</dt>
                    <dd className="text-ink-700">{settings?.headquarters ?? "—"}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden />
                  <div>
                    <dt className="text-xs text-ink-400">Phone</dt>
                    <dd>
                      <a
                        href={`tel:${settings?.phone ?? ""}`}
                        className="text-navy-600 hover:underline"
                      >
                        {settings?.phone ?? "—"}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden />
                  <div>
                    <dt className="text-xs text-ink-400">Email</dt>
                    <dd>
                      <a
                        href={`mailto:${settings?.email ?? ""}`}
                        className="break-all text-navy-600 hover:underline"
                      >
                        {settings?.email ?? "—"}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>
            </Card>

            <Card className="p-6">
              <h2 className="text-sm font-semibold text-ink-800">Looking for an assembly?</h2>
              <p className="mt-2 text-sm text-ink-500">
                All {branches.data?.length ?? 22} assemblies are listed with their ministers,
                directions and phone numbers.
              </p>
              <Link to="/branches" className="mt-4 block">
                <Button variant="secondary" className="w-full">
                  Browse branches
                </Button>
              </Link>
            </Card>
          </aside>
        </div>
      </Container>
      </Section>
    </>
  );
}
