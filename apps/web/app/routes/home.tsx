import {
  formatShortDate,
  splitDateParts,
  useFeaturedTestimonies,
  useGallery,
  useRegions,
  useSermons,
  useSettings,
  useSlides,
  useUpcomingEvents,
} from "@rhfm/api";
import {
  Container,
  CountUp,
  Marquee,
  Reveal,
  Section,
  SectionHeading,
  Skeleton,
} from "@rhfm/ui";
import { ArrowRight, ArrowUpRight, Quote } from "lucide-react";
import { Link } from "react-router";

import { Hero } from "../components/hero";
import { QueryState } from "../components/query-state";
import { pageMeta, SITE_NAME } from "../lib/seo";

export function meta() {
  return pageMeta({
    title: SITE_NAME,
    description:
      "Redemption Hour Faith Ministries — twenty-two assemblies across five regions of Ghana. To reach the unreached for Jesus Christ and to disciple them for the Kingdom of God.",
  });
}

export default function Home() {
  const settings = useSettings();
  const slides = useSlides();
  const events = useUpcomingEvents();
  const sermons = useSermons({ per_page: 4 });
  const testimonies = useFeaturedTestimonies();
  const regions = useRegions();
  const gallery = useGallery();

  const branchTotal = (regions.data ?? []).reduce((sum, r) => sum + r.branches_count, 0);
  const theme = settings.data?.theme_of_year;

  return (
    <>
      <Hero slides={slides.data ?? []} settings={settings.data} isPending={slides.isPending} />

      {theme?.scripture_text ? (
        <div className="border-y border-mist-200 bg-navy-990 py-5">
          <Marquee duration={60}>
            {[0, 1, 2].map((key) => (
              <span key={key} className="flex items-center">
                <span className="px-8 font-display text-lg text-white/70 italic sm:text-xl">
                  “{theme.scripture_text}”
                </span>
                <span className="size-1.5 shrink-0 rounded-full bg-gold-400" aria-hidden />
              </span>
            ))}
          </Marquee>
        </div>
      ) : null}

      <Section className="mesh-light">
        <Container>
          <div className="grid gap-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <SectionHeading
                eyebrow="Who we are"
                title={
                  <>
                    We love God.
                    <br />
                    We believe in God.
                  </>
                }
                description="Since 1977, from a prayer meeting of thirteen people in an office at Lartebiokorshie."
              />

              <Link
                to="/history"
                className="link-wipe mt-9 inline-flex items-center gap-2 text-sm font-medium text-navy-700"
              >
                Read our full history
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>

            <div className="space-y-px overflow-hidden rounded-card bg-mist-200 ring-1 ring-mist-200">
              {settings.isPending
                ? Array.from({ length: 3 }, (_, index) => (
                    <Skeleton key={index} className="h-44 w-full rounded-none" />
                  ))
                : (
                    [
                      { label: "Our Mission", body: settings.data?.mission },
                      { label: "Our Vision", body: settings.data?.vision },
                      {
                        label: "Our Values",
                        body: settings.data?.values.join(" · "),
                      },
                    ] as const
                  ).map((item, index) => (
                    <Reveal
                      key={item.label}
                      delay={index * 80}
                      className="group flex gap-7 bg-white p-8 transition-colors duration-500 hover:bg-mist-50 sm:gap-10 sm:p-11"
                    >
                      <span
                        className="numeral shrink-0 text-4xl text-mist-300 transition-colors duration-500 group-hover:text-gold-400 sm:text-5xl"
                        aria-hidden
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h3 className="text-xl font-semibold sm:text-2xl">{item.label}</h3>
                        <p className="mt-3 text-base leading-relaxed text-ink-500">{item.body}</p>
                      </div>
                    </Reveal>
                  ))}
            </div>
          </div>
        </Container>
      </Section>

      <section className="mesh-dark grain relative overflow-hidden py-24 sm:py-28">
        <Container>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
            {[
              { value: branchTotal || 22, label: "Assemblies", suffix: "" },
              { value: regions.data?.length ?? 5, label: "Regions", suffix: "" },
              { value: 2026 - (settings.data?.founded_year ?? 1977), label: "Years of ministry", suffix: "" },
              { value: 1, label: "Bible institute", suffix: "" },
            ].map((stat, index) => (
              <Reveal key={stat.label} delay={index * 70}>
                <dd className="numeral text-6xl font-semibold text-white sm:text-7xl">
                  <CountUp value={stat.value} />
                  <span className="text-gold-400">{stat.suffix}</span>
                </dd>
                <dt className="mt-3 text-sm tracking-wider text-white/45 uppercase">{stat.label}</dt>
              </Reveal>
            ))}
          </dl>
        </Container>
      </section>

      <Section>
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Our assemblies"
              title="Find your place, wherever you are"
              description="From Bubuashie to Savelugu. You are welcome at any of them."
            />
            <Link
              to="/branches"
              className="link-wipe inline-flex items-center gap-2 text-sm font-medium text-navy-700"
            >
              All assemblies
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </Container>

        <div className="no-scrollbar mt-14 flex gap-5 overflow-x-auto px-5 pb-4 sm:px-8 lg:px-12">
          {regions.isPending
            ? Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} className="h-64 w-72 shrink-0" />
              ))
            : regions.data?.map((region, index) => (
                <Link
                  key={region.id}
                  to={`/branches?region=${region.slug}`}
                  className="lift group relative flex h-64 w-72 shrink-0 flex-col justify-between overflow-hidden rounded-card bg-navy-900 p-7 text-white"
                >
                  <div
                    className="absolute inset-0 bg-gradient-to-br from-navy-700/60 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    aria-hidden
                  />
                  <span className="numeral relative text-xs text-white/35">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="relative">
                    <p className="display text-3xl font-semibold">{region.name}</p>
                    <p className="mt-2 text-sm text-white/50">
                      {region.branches_count} assembl{region.branches_count === 1 ? "y" : "ies"}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="absolute top-6 right-6 size-5 text-white/30 transition-all duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-gold-400"
                    aria-hidden
                  />
                </Link>
              ))}
        </div>
      </Section>

      <Section className="bg-mist-100">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow="Teaching" title="Recent messages" />
            <Link
              to="/sermons"
              className="link-wipe inline-flex items-center gap-2 text-sm font-medium text-navy-700"
            >
              All sermons
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          <div className="mt-14">
            <QueryState
              isPending={sermons.isPending}
              error={sermons.error}
              isEmpty={sermons.data?.data.length === 0}
              skeleton={
                <div className="space-y-px">
                  {Array.from({ length: 4 }, (_, index) => (
                    <Skeleton key={index} className="h-28 w-full rounded-none" />
                  ))}
                </div>
              }
            >
              <ul className="border-t border-mist-300">
                {sermons.data?.data.map((sermon, index) => (
                  <li key={sermon.id} className="border-b border-mist-300">
                    <Reveal delay={index * 60}>
                      <Link
                        to={`/sermons/${sermon.slug}`}
                        className="group grid items-center gap-4 py-8 transition-colors sm:grid-cols-[auto_1fr_auto] sm:gap-8"
                      >
                        <span className="numeral text-sm text-mist-400 transition-colors group-hover:text-gold-500">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div className="min-w-0">
                          {sermon.series ? (
                            <p className="eyebrow mb-2 text-gold-600">{sermon.series}</p>
                          ) : null}
                          <h3 className="text-2xl font-semibold transition-colors group-hover:text-navy-600 sm:text-3xl">
                            {sermon.title}
                          </h3>
                          <p className="mt-2 text-sm text-ink-400">
                            {sermon.preacher}
                            {sermon.scripture_reference ? ` · ${sermon.scripture_reference}` : ""}
                            {" · "}
                            {formatShortDate(sermon.preached_at)}
                          </p>
                        </div>

                        <ArrowUpRight
                          className="hidden size-6 shrink-0 text-mist-400 transition-all duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-navy-700 sm:block"
                          aria-hidden
                        />
                      </Link>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </QueryState>
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow="What's on" title="Coming up" />
            <Link
              to="/events"
              className="link-wipe inline-flex items-center gap-2 text-sm font-medium text-navy-700"
            >
              Full calendar
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          <div className="mt-14">
            <QueryState
              isPending={events.isPending}
              error={events.error}
              isEmpty={events.data?.length === 0}
              skeleton={
                <div className="grid gap-5 md:grid-cols-3 md:grid-rows-2">
                  <Skeleton className="md:col-span-2 md:row-span-2 md:h-[26rem]" />
                  <Skeleton className="h-48" />
                  <Skeleton className="h-48" />
                </div>
              }
              emptyTitle="No events scheduled"
              emptyDescription="Regular services continue at every assembly."
            >
              {(() => {
                const [lead, ...rest] = events.data ?? [];
                if (!lead) return null;
                const leadDate = splitDateParts(lead.starts_at);

                return (
                  <div className="grid gap-5 md:grid-cols-3 md:grid-rows-2">
                    <Reveal className="md:col-span-2 md:row-span-2">
                      <Link
                        to={`/events/${lead.slug}`}
                        className="group relative flex h-full min-h-[22rem] flex-col justify-end overflow-hidden rounded-card bg-navy-900 p-8 text-white sm:p-10"
                      >
                        {lead.image_url ? (
                          <img
                            src={lead.image_url}
                            alt=""
                            className="absolute inset-0 size-full object-cover opacity-45 transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : null}
                        <div
                          className="absolute inset-0 bg-gradient-to-t from-navy-990 via-navy-990/60 to-transparent"
                          aria-hidden
                        />

                        <div className="relative">
                          <div className="mb-5 inline-flex items-center gap-2 rounded-full glass px-3.5 py-1.5 text-xs font-medium">
                            <span className="size-1.5 rounded-full bg-gold-400" aria-hidden />
                            Next up · {lead.category}
                          </div>
                          <h3 className="display text-4xl font-semibold sm:text-5xl">{lead.title}</h3>
                          <p className="mt-4 max-w-md text-white/65">
                            {leadDate.weekday} {leadDate.day} {leadDate.month} · {lead.location}
                          </p>
                        </div>
                      </Link>
                    </Reveal>

                    {rest.slice(0, 2).map((event, index) => {
                      const date = splitDateParts(event.starts_at);
                      return (
                        <Reveal key={event.id} delay={(index + 1) * 90}>
                          <Link
                            to={`/events/${event.slug}`}
                            className="lift group flex h-full min-h-48 flex-col justify-between rounded-card bg-white p-7 ring-1 ring-mist-200"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <span className="numeral block text-3xl font-semibold text-navy-800">
                                  {date.day}
                                </span>
                                <span className="text-xs tracking-wider text-ink-400 uppercase">
                                  {date.month}
                                </span>
                              </div>
                              <ArrowUpRight
                                className="size-5 text-mist-400 transition-all duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-navy-700"
                                aria-hidden
                              />
                            </div>
                            <div>
                              <h3 className="text-lg leading-snug font-semibold">{event.title}</h3>
                              <p className="mt-1.5 truncate text-sm text-ink-400">{event.location}</p>
                            </div>
                          </Link>
                        </Reveal>
                      );
                    })}
                  </div>
                );
              })()}
            </QueryState>
          </div>
        </Container>
      </Section>

      <Section className="mesh-dark grain relative overflow-hidden">
        <Container>
          <SectionHeading
            invert
            align="center"
            eyebrow="Testimonies"
            title="What the Lord has done"
          />

          <div className="mt-16">
            <QueryState
              isPending={testimonies.isPending}
              error={testimonies.error}
              isEmpty={testimonies.data?.length === 0}
              skeleton={
                <div className="grid gap-5 lg:grid-cols-3">
                  {Array.from({ length: 3 }, (_, index) => (
                    <Skeleton key={index} className="h-72 bg-white/10" />
                  ))}
                </div>
              }
            >
              <div className="grid gap-5 lg:grid-cols-3">
                {testimonies.data?.slice(0, 3).map((testimony, index) => (
                  <Reveal
                    key={testimony.id}
                    delay={index * 90}
                    as="figure"
                    className="flex h-full flex-col rounded-card glass p-8"
                  >
                    <Quote className="size-8 shrink-0 text-gold-400/70" aria-hidden />
                    <blockquote className="mt-6 flex-1 leading-relaxed text-white/80">
                      {testimony.body}
                    </blockquote>
                    {testimony.scripture_reference ? (
                      <p className="mt-5 font-display text-sm text-gold-300 italic">
                        {testimony.scripture_reference}
                      </p>
                    ) : null}
                    <figcaption className="mt-7 border-t border-white/10 pt-5">
                      <p className="font-medium text-white">{testimony.name}</p>
                      <p className="mt-0.5 text-xs text-white/45">
                        {[testimony.occupation, testimony.branch?.name].filter(Boolean).join(" · ")}
                      </p>
                    </figcaption>
                  </Reveal>
                ))}
              </div>
            </QueryState>

            <div className="mt-14 text-center">
              <Link
                to="/testimonies"
                className="inline-flex h-13 items-center gap-2 rounded-full px-7 text-sm font-medium text-white ring-1 ring-white/25 ring-inset transition-colors hover:bg-white/10"
              >
                Read more testimonies
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </Container>
      </Section>

      <Section className="pb-32">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow="Gallery" title="Life in the ministry" />
            <Link
              to="/gallery"
              className="link-wipe inline-flex items-center gap-2 text-sm font-medium text-navy-700"
            >
              View gallery
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          <div className="mt-14 grid auto-rows-[11rem] grid-cols-2 gap-4 sm:grid-cols-4">
            {gallery.isPending
              ? Array.from({ length: 6 }, (_, index) => (
                  <Skeleton key={index} className={index === 0 ? "col-span-2 row-span-2" : ""} />
                ))
              : gallery.data?.slice(0, 6).map((image, index) => (
                  <Link
                    key={image.id}
                    to="/gallery"
                    className={cnTile(index)}
                    aria-label={`View ${image.title} in the gallery`}
                  >
                    <img
                      src={image.image_url}
                      alt={image.title}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:scale-105"
                    />
                  </Link>
                ))}
          </div>
        </Container>
      </Section>
    </>
  );
}

function cnTile(index: number): string {
  const base = "group overflow-hidden rounded-lg bg-mist-200";
  if (index === 0) return `${base} col-span-2 row-span-2`;
  if (index === 3) return `${base} sm:col-span-2`;
  return base;
}
