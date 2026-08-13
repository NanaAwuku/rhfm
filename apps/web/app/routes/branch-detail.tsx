import { useBranch, useBranches, useEvents, useSermons } from "@rhfm/api";
import { Badge, Button, Card, Container, Section, Skeleton } from "@rhfm/ui";
import { ArrowLeft, Clock, MapPin, Navigation, Phone, Users } from "lucide-react";
import { Link, useParams } from "react-router";

import { BranchCard, EventCard, SermonCard } from "../components/cards";
import { QueryState } from "../components/query-state";
import { pageMeta, useSeo } from "../lib/seo";

export function meta() {
  return pageMeta({
    title: "Assembly",
    description: "A Redemption Hour Faith Ministries assembly.",
  });
}

export default function BranchDetail() {
  const { slug } = useParams();
  const query = useBranch(slug);
  const branch = query.data;

  const events = useEvents({ branch: slug, per_page: 4 }, { enabled: Boolean(slug) });
  const sermons = useSermons({ branch: slug, per_page: 3 }, { enabled: Boolean(slug) });
  const siblings = useBranches(
    { region: branch?.region.slug },
    { enabled: Boolean(branch?.region.slug) },
  );

  useSeo(
    {
      title: branch?.name ?? "Assembly",
      description: branch
        ? `${branch.name} — ${branch.location}. Pastored by ${branch.pastors.join(", ")}.`
        : undefined,
      image: branch?.image_url,
    },
    Boolean(branch),
  );

  return (
    <>
      <Section className="pb-0">
        <Container>
          <Link
            to="/branches"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800"
          >
            <ArrowLeft className="size-4" aria-hidden />
            All assemblies
          </Link>

          <div className="mt-8">
            <QueryState
              isPending={query.isPending}
              error={query.error}
              skeleton={
                <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
                  <div>
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="mt-4 h-12 w-3/4" />
                    <Skeleton className="mt-8 aspect-[16/9] w-full" />
                  </div>
                  <Skeleton className="h-80 w-full" />
                </div>
              }
            >
              {branch ? (
                <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge tone="navy">{branch.region.name} Region</Badge>
                      {branch.is_headquarters ? <Badge tone="gold">Headquarters</Badge> : null}
                    </div>

                    <h1 className="mt-4 display text-4xl font-semibold sm:text-5xl lg:text-6xl">
                      {branch.name}
                    </h1>

                    <p className="mt-4 text-lg text-ink-500">{branch.location}</p>

                    {branch.image_url ? (
                      <img
                        src={branch.image_url}
                        alt=""
                        className="mt-8 aspect-[16/9] w-full rounded-card object-cover shadow-lifted"
                      />
                    ) : null}

                    {branch.service_times.length ? (
                      <div className="mt-10">
                        <h2 className="text-xl font-semibold">Service times</h2>
                        <ul className="mt-4 divide-y divide-mist-200 rounded-card border border-mist-200 bg-white">
                          {branch.service_times.map((service) => (
                            <li
                              key={`${service.day}-${service.label}`}
                              className="flex items-center justify-between gap-4 px-5 py-3.5"
                            >
                              <div>
                                <p className="font-medium text-ink-800">{service.label}</p>
                                <p className="text-xs text-ink-400">{service.day}</p>
                              </div>
                              <p className="flex items-center gap-1.5 text-sm text-ink-600 tabular-nums">
                                <Clock className="size-3.5 text-gold-500" aria-hidden />
                                {service.starts_at}
                              </p>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-2 text-xs text-ink-400">
                          Please call ahead to confirm — times occasionally change for special
                          services.
                        </p>
                      </div>
                    ) : null}
                  </div>

                  <aside className="lg:sticky lg:top-32 lg:self-start">
                    <Card className="p-6">
                      <h2 className="text-sm font-semibold text-ink-800">Assembly details</h2>

                      <dl className="mt-5 space-y-4 text-sm">
                        <div className="flex gap-3">
                          <Users className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden />
                          <div>
                            <dt className="text-xs text-ink-400">
                              Pastor{branch.pastors.length === 1 ? "" : "s"}
                            </dt>
                            {branch.pastors.map((pastor) => (
                              <dd key={pastor} className="font-medium text-ink-700">
                                {pastor}
                              </dd>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <MapPin className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden />
                          <div>
                            <dt className="text-xs text-ink-400">Find us</dt>
                            <dd className="text-ink-700">{branch.location}</dd>
                            {branch.digital_address ? (
                              <dd className="mt-1 font-mono text-xs text-ink-500">
                                {branch.digital_address}
                              </dd>
                            ) : null}
                          </div>
                        </div>

                        {branch.phones.length ? (
                          <div className="flex gap-3">
                            <Phone className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden />
                            <div>
                              <dt className="text-xs text-ink-400">Call us</dt>
                              {branch.phones.map((phone) => (
                                <dd key={phone}>
                                  <a
                                    href={`tel:${phone}`}
                                    className="font-medium text-navy-600 hover:underline"
                                  >
                                    {phone}
                                  </a>
                                </dd>
                              ))}
                            </div>
                          </div>
                        ) : null}
                      </dl>

                      <div className="mt-6 border-t border-mist-200 pt-5">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            `${branch.digital_address ?? ""} ${branch.location} ${branch.region.name} Ghana`.trim(),
                          )}`}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          <Button variant="secondary" className="w-full">
                            <Navigation className="size-4" aria-hidden />
                            Open in Maps
                          </Button>
                        </a>
                        <Link to="/contact" className="mt-2 block">
                          <Button variant="ghost" className="w-full">
                            Send a message
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  </aside>
                </div>
              ) : null}
            </QueryState>
          </div>
        </Container>
      </Section>

      {events.data?.data.length ? (
        <Section className="bg-mist-100">
          <Container>
            <h2 className="text-2xl font-semibold">Coming up at {branch?.name}</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {events.data.data.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {sermons.data?.data.length ? (
        <Section>
          <Container>
            <h2 className="text-2xl font-semibold">Messages from this assembly</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {sermons.data.data.map((sermon) => (
                <SermonCard key={sermon.id} sermon={sermon} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {branch && siblings.data && siblings.data.length > 1 ? (
        <Section className="bg-mist-100">
          <Container>
            <h2 className="text-2xl font-semibold">
              Other assemblies in {branch.region.name}
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {siblings.data
                .filter((item) => item.id !== branch.id)
                .slice(0, 3)
                .map((item) => (
                  <BranchCard key={item.id} branch={item} />
                ))}
            </div>
          </Container>
        </Section>
      ) : null}
    </>
  );
}
