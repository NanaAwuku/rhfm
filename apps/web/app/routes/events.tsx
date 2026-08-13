import { formatTime, splitDateParts, useBranches, useEvents } from "@rhfm/api";
import { cn, Container, Pagination, Reveal, Section, Select, Skeleton } from "@rhfm/ui";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Link, useSearchParams } from "react-router";

import { PageHero } from "../components/page-hero";
import { QueryState } from "../components/query-state";
import { pageMeta } from "../lib/seo";

export function meta() {
  return pageMeta({
    title: "Events",
    description:
      "Conventions, crusades, prayer meetings and outreach across the assemblies of Redemption Hour Faith Ministries.",
  });
}

const CATEGORIES = [
  { value: "", label: "All types" },
  { value: "convention", label: "Conventions" },
  { value: "crusade", label: "Crusades" },
  { value: "service", label: "Services" },
  { value: "prayer", label: "Prayer" },
  { value: "youth", label: "Youth" },
  { value: "outreach", label: "Outreach" },
  { value: "training", label: "Training" },
];

const TABS = [
  { value: "upcoming", label: "Upcoming" },
  { value: "past", label: "Past" },
];

export default function Events() {
  const [searchParams, setSearchParams] = useSearchParams();

  const when = searchParams.get("when") ?? "upcoming";
  const category = searchParams.get("category") ?? "";
  const branch = searchParams.get("branch") ?? "";
  const page = Number(searchParams.get("page")) || 1;

  const branches = useBranches();
  const query = useEvents({
    when,
    page,
    per_page: 12,
    ...(category ? { category } : {}),
    ...(branch ? { branch } : {}),
  });

  function updateParam(key: string, value: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== "page") next.delete("page");
      return next;
    });
  }

  const pageInfo = query.data?.meta;

  return (
    <>
      <PageHero
        eyebrow="Calendar"
        title={
          <>
            Events across
            <br />
            the ministry.
          </>
        }
        description="Conventions, crusades, prayer meetings and outreach — at the headquarters and in every region."
      />

      <div className="sticky top-20 z-30 border-b border-mist-200 bg-mist-50/90 py-5 backdrop-blur-xl lg:top-24">
        <Container>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Filter events by date"
              className="inline-flex self-start rounded-full bg-mist-200 p-1"
            >
              {TABS.map((tab) => (
                <button
                  key={tab.value}
                  role="tab"
                  aria-selected={when === tab.value}
                  onClick={() => updateParam("when", tab.value)}
                  className={cn(
                    "rounded-full px-5 py-2 text-sm font-medium transition-all duration-300",
                    when === tab.value
                      ? "bg-white text-ink-900 shadow-sm"
                      : "text-ink-500 hover:text-ink-800",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:w-auto">
              <Select
                value={category}
                onChange={(event) => updateParam("category", event.target.value)}
                aria-label="Filter by event type"
                className="rounded-full"
              >
                {CATEGORIES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>

              <Select
                value={branch}
                onChange={(event) => updateParam("branch", event.target.value)}
                aria-label="Filter by assembly"
                className="rounded-full"
              >
                <option value="">All assemblies</option>
                {branches.data?.map((item) => (
                  <option key={item.id} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </Container>
      </div>

      <Section className="pt-16">
        <Container>
          <p className="mb-10 text-sm text-ink-400" aria-live="polite">
            {query.isPending
              ? "Loading events…"
              : `${pageInfo?.total ?? 0} event${pageInfo?.total === 1 ? "" : "s"}`}
          </p>

          <QueryState
            isPending={query.isPending}
            error={query.error}
            isEmpty={query.data?.data.length === 0}
            skeleton={
              <div className="space-y-px">
                {Array.from({ length: 6 }, (_, index) => (
                  <Skeleton key={index} className="h-32 w-full rounded-none" />
                ))}
              </div>
            }
            emptyTitle={when === "past" ? "Nothing in the archive yet" : "No events scheduled"}
            emptyDescription={
              when === "past"
                ? "Past events appear here once they have taken place."
                : "Regular services continue at every assembly — see the branches page for times."
            }
          >
            <ul className="border-t border-mist-300">
              {query.data?.data.map((event, index) => {
                const date = splitDateParts(event.starts_at);
                return (
                  <li key={event.id} className="border-b border-mist-300">
                    <Reveal delay={index * 40}>
                      <Link
                        to={`/events/${event.slug}`}
                        className="group grid items-center gap-5 py-8 sm:grid-cols-[6rem_1fr_auto] sm:gap-8"
                      >
                        <div className="flex items-baseline gap-2 sm:block">
                          <span className="numeral block text-4xl font-semibold text-navy-800 transition-colors group-hover:text-gold-500">
                            {date.day}
                          </span>
                          <span className="text-xs tracking-wider text-ink-400 uppercase">
                            {date.month} · {date.weekday}
                          </span>
                        </div>

                        <div className="min-w-0">
                          <p className="eyebrow mb-2 text-gold-600">{event.category}</p>
                          <h2 className="display text-2xl font-semibold transition-colors group-hover:text-navy-600 sm:text-3xl">
                            {event.title}
                          </h2>
                          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-400">
                            <span className="flex items-center gap-1.5">
                              <MapPin className="size-3.5" aria-hidden />
                              {event.location}
                            </span>
                            <span>{formatTime(event.starts_at)}</span>
                            {event.branch ? <span>{event.branch.name}</span> : null}
                          </p>
                        </div>

                        <ArrowUpRight
                          className="hidden size-6 shrink-0 text-mist-400 transition-all duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-navy-700 sm:block"
                          aria-hidden
                        />
                      </Link>
                    </Reveal>
                  </li>
                );
              })}
            </ul>
          </QueryState>

          {pageInfo ? (
            <Pagination
              className="mt-14"
              currentPage={pageInfo.current_page}
              lastPage={pageInfo.last_page}
              total={pageInfo.total}
              from={pageInfo.from}
              to={pageInfo.to}
              onPageChange={(next) => {
                updateParam("page", String(next));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          ) : null}
        </Container>
      </Section>
    </>
  );
}
