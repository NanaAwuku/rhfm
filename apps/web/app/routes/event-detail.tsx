import { formatDate, formatTime, isUpcoming, useEvent } from "@rhfm/api";
import { Alert, Badge, Button, Card, Container, Section, Skeleton } from "@rhfm/ui";
import { ArrowLeft, CalendarPlus, Church, Clock, MapPin, Ticket } from "lucide-react";
import { Link, useParams } from "react-router";

import { QueryState } from "../components/query-state";
import { pageMeta, useSeo } from "../lib/seo";

export function meta() {
  return pageMeta({
    title: "Event",
    description: "A gathering of Redemption Hour Faith Ministries.",
  });
}

export default function EventDetail() {
  const { slug } = useParams();
  const query = useEvent(slug);
  const event = query.data;

  useSeo(
    {
      title: event?.title ?? "Event",
      description: event?.description.split("\n")[0],
      image: event?.image_url,
    },
    Boolean(event),
  );

  return (
    <Section>
      <Container>
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800"
        >
          <ArrowLeft className="size-4" aria-hidden />
          All events
        </Link>

        <div className="mt-8">
          <QueryState
            isPending={query.isPending}
            error={query.error}
            skeleton={
              <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
                <div>
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="mt-4 h-10 w-3/4" />
                  <Skeleton className="mt-8 aspect-[16/9] w-full" />
                </div>
                <Skeleton className="h-72 w-full" />
              </div>
            }
          >
            {event ? (
              <article className="grid gap-10 lg:grid-cols-[1fr_20rem] lg:gap-14">
                <div className="min-w-0">
                  <Badge tone="navy">{event.category}</Badge>

                  <h1 className="mt-3 display text-4xl font-semibold sm:text-5xl lg:text-6xl">
                    {event.title}
                  </h1>

                  {!isUpcoming(event.starts_at) ? (
                    <Alert tone="warning" className="mt-6">
                      This event has already taken place. Have a look at what's coming up next.
                    </Alert>
                  ) : null}

                  {event.image_url ? (
                    <img
                      src={event.image_url}
                      alt=""
                      className="mt-8 aspect-[16/9] w-full rounded-card object-cover shadow-lifted"
                    />
                  ) : null}

                  <div className="prose-rhfm mt-8">
                    {event.description.split("\n\n").map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                </div>

                <aside className="lg:sticky lg:top-32 lg:self-start">
                  <Card className="p-6">
                    <dl className="space-y-4 text-sm">
                      <div className="flex gap-3">
                        <Clock className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden />
                        <div>
                          <dt className="text-xs text-ink-400">When</dt>
                          <dd className="font-medium text-ink-700">{formatDate(event.starts_at)}</dd>
                          <dd className="text-ink-500">
                            {formatTime(event.starts_at)}
                            {event.ends_at ? ` – ${formatTime(event.ends_at)}` : ""}
                          </dd>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden />
                        <div>
                          <dt className="text-xs text-ink-400">Where</dt>
                          <dd className="font-medium text-ink-700">{event.location}</dd>
                        </div>
                      </div>

                      {event.branch ? (
                        <div className="flex gap-3">
                          <Church className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden />
                          <div>
                            <dt className="text-xs text-ink-400">Hosted by</dt>
                            <dd>
                              <Link
                                to={`/branches/${event.branch.slug}`}
                                className="font-medium text-navy-600 hover:underline"
                              >
                                {event.branch.name}
                              </Link>
                            </dd>
                          </div>
                        </div>
                      ) : null}
                    </dl>

                    <div className="mt-6 space-y-2 border-t border-mist-200 pt-5">
                      {event.registration_url ? (
                        <a
                          href={event.registration_url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="block"
                        >
                          <Button className="w-full">
                            <Ticket className="size-4" aria-hidden />
                            Register
                          </Button>
                        </a>
                      ) : null}

                      <a href={buildCalendarLink(event)} target="_blank" rel="noreferrer noopener">
                        <Button variant="secondary" className="w-full">
                          <CalendarPlus className="size-4" aria-hidden />
                          Add to calendar
                        </Button>
                      </a>
                    </div>
                  </Card>
                </aside>
              </article>
            ) : null}
          </QueryState>
        </div>
      </Container>
    </Section>
  );
}

function buildCalendarLink(event: {
  title: string;
  description: string;
  location: string;
  starts_at: string;
  ends_at: string | null;
}): string {
  const stamp = (iso: string) => iso.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end =
    event.ends_at ?? new Date(new Date(event.starts_at).getTime() + 3_600_000).toISOString();

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${stamp(event.starts_at)}/${stamp(end)}`,
    details: event.description.split("\n\n")[0] ?? "",
    location: event.location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
