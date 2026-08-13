import { useLeaders, type Leader } from "@rhfm/api";
import { Container, Reveal, Section, Skeleton } from "@rhfm/ui";
import { ArrowUpRight, Mail } from "lucide-react";
import { Link } from "react-router";

import { PageHero } from "../components/page-hero";
import { QueryState } from "../components/query-state";
import { pageMeta } from "../lib/seo";

export function meta() {
  return pageMeta({
    title: "Leadership",
    description:
      "The executive team and regional leadership of Redemption Hour Faith Ministries, led by Apostle Joseph Amoah, General Overseer.",
  });
}

const GROUPS: Array<{ category: Leader["category"]; heading: string; blurb: string }> = [
  {
    category: "executive",
    heading: "Our executives",
    blurb: "The national leadership of the ministry.",
  },
  {
    category: "regional",
    heading: "Regional apostles",
    blurb: "Overseeing the assemblies within each region.",
  },
  {
    category: "assembly",
    heading: "Assembly heads",
    blurb: "Ministers leading individual assemblies.",
  },
];

export default function Leadership() {
  const query = useLeaders();
  const executives = query.data?.filter((leader) => leader.category === "executive") ?? [];

  return (
    <>
      <PageHero
        eyebrow="Leadership"
        title={
          <>
            Those the Lord
            <br />
            has set over us.
          </>
        }
        description="Before his death in 2009, Bishop J. O. Anokye ordained pastors as Apostles to oversee the regions. That structure carries the ministry today."
      />

      <QueryState
        isPending={query.isPending}
        error={query.error}
        isEmpty={query.data?.length === 0}
        skeleton={
          <Section>
            <Container>
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }, (_, index) => (
                  <Skeleton key={index} className="h-[30rem] w-full" />
                ))}
              </div>
            </Container>
          </Section>
        }
        emptyTitle="No leaders listed yet"
      >
        {executives.length ? (
          <Section>
            <Container>
              <div className="gold-rule reveal-rule mb-7" aria-hidden />
              <p className="eyebrow text-gold-600">{GROUPS[0]!.heading}</p>
              <h2 className="display mt-4 max-w-2xl text-4xl font-semibold sm:text-5xl">
                {GROUPS[0]!.blurb}
              </h2>

              <div className="mt-16 space-y-20 lg:space-y-28">
                {executives.map((leader, index) => (
                  <Reveal
                    key={leader.id}
                    className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-20 ${
                      index % 2 === 1 ? "lg:[&>figure]:order-2" : ""
                    }`}
                  >
                    <figure className="relative">
                      <div className="aspect-[4/5] overflow-hidden rounded-card bg-mist-200">
                        {leader.photo_url ? (
                          <img
                            src={leader.photo_url}
                            alt={leader.name}
                            loading="lazy"
                            className="size-full object-cover object-top"
                          />
                        ) : null}
                      </div>
                      <span
                        className="numeral absolute -top-6 -left-3 text-7xl font-semibold text-mist-300 lg:-left-8 lg:text-8xl"
                        aria-hidden
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </figure>

                    <div>
                      <p className="eyebrow text-gold-600">{leader.title}</p>
                      <h3 className="display mt-4 text-4xl font-semibold sm:text-5xl">
                        {leader.name}
                      </h3>

                      {leader.bio ? (
                        <p className="mt-7 text-lg leading-relaxed text-ink-500">{leader.bio}</p>
                      ) : null}

                      <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
                        {leader.branch ? (
                          <Link
                            to={`/branches/${leader.branch.slug}`}
                            className="group inline-flex items-center gap-2 text-sm font-medium text-navy-700"
                          >
                            {leader.branch.name}
                            <ArrowUpRight
                              className="size-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden
                            />
                          </Link>
                        ) : null}
                        {leader.email ? (
                          <a
                            href={`mailto:${leader.email}`}
                            className="inline-flex items-center gap-2 text-sm text-ink-400 transition-colors hover:text-navy-700"
                          >
                            <Mail className="size-3.5" aria-hidden />
                            {leader.email}
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </Container>
          </Section>
        ) : null}

        {GROUPS.slice(1).map((group, groupIndex) => {
          const members = query.data?.filter((leader) => leader.category === group.category) ?? [];
          if (members.length === 0) return null;

          return (
            <Section
              key={group.category}
              className={groupIndex % 2 === 0 ? "bg-mist-100" : ""}
            >
              <Container>
                <div className="gold-rule reveal-rule mb-7" aria-hidden />
                <p className="eyebrow text-gold-600">{group.heading}</p>
                <h2 className="display mt-4 max-w-2xl text-3xl font-semibold sm:text-4xl">
                  {group.blurb}
                </h2>

                <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {members.map((leader, index) => (
                    <Reveal key={leader.id} delay={index * 70}>
                      <article className="group h-full">
                        <div className="aspect-square overflow-hidden rounded-card bg-mist-200">
                          {leader.photo_url ? (
                            <img
                              src={leader.photo_url}
                              alt={leader.name}
                              loading="lazy"
                              className="size-full object-cover object-top transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:scale-105"
                            />
                          ) : null}
                        </div>
                        <h3 className="mt-5 text-lg leading-snug font-semibold">{leader.name}</h3>
                        <p className="mt-1 text-sm text-gold-600">{leader.title}</p>
                        {leader.branch ? (
                          <Link
                            to={`/branches/${leader.branch.slug}`}
                            className="link-wipe mt-2 inline-block text-sm text-ink-400"
                          >
                            {leader.branch.name}
                          </Link>
                        ) : null}
                      </article>
                    </Reveal>
                  ))}
                </div>
              </Container>
            </Section>
          );
        })}
      </QueryState>
    </>
  );
}
