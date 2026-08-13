import { useSettings } from "@rhfm/api";
import { Container, CountUp, Reveal, Section, Skeleton } from "@rhfm/ui";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

import { PageHero } from "../components/page-hero";
import { QueryState } from "../components/query-state";
import { pageMeta } from "../lib/seo";

export function meta() {
  return pageMeta({
    title: "Our history",
    description:
      "From a prayer meeting of thirteen people in 1977, born out of Archbishop Benson Idahosa's television ministry, to twenty-two assemblies across Ghana.",
  });
}

const MILESTONES = [
  {
    year: "1977",
    title: "Born out of a broadcast",
    body: "Archbishop Benson Idahosa's television ministry reaches Ghana. Thirteen people begin meeting for prayer at his office in Lartebiokorshie.",
  },
  {
    year: "1980",
    title: "Recognised",
    body: "Registered with the Accra Municipal Authority at the Lartebiokorshie house.",
  },
  {
    year: "1982",
    title: "The eighth member",
    body: "The church joins the Ghana Pentecostal Council — now the Ghana Pentecostal and Charismatic Council.",
  },
  {
    year: "1992",
    title: "A home at Bubuashie",
    body: "The church moves from Lartebiokorshie to Bubuashie, worshipping under canopy while the building goes up.",
  },
  {
    year: "2010",
    title: "A new overseer",
    body: "Apostle Dr. Samuel Otoo is inducted as General Overseer, succeeding the late Bishop J. O. Anokye.",
  },
  {
    year: "2020",
    title: "The present day",
    body: "Apostle Joseph Amoah becomes General Overseer, leading twenty-two assemblies across five regions.",
  },
];

export default function History() {
  const query = useSettings();
  const settings = query.data;

  return (
    <>
      <PageHero
        eyebrow="Church history"
        title={
          <>
            Thirteen people,
            <br />
            one office, and a
            <br />
            television broadcast.
          </>
        }
        description="Redemption Hour Faith Ministries began in 1977 as a prayer meeting in Lartebiokorshie. Today it is twenty-two assemblies across five regions of Ghana."
        aside={
          <dl className="flex gap-10 lg:flex-col lg:gap-7 lg:text-right">
            <div>
              <dd className="numeral text-5xl font-semibold text-gold-400">
                <CountUp value={1977} duration={2000} />
              </dd>
              <dt className="mt-1 text-xs tracking-wider text-white/40 uppercase">Founded</dt>
            </div>
            <div>
              <dd className="numeral text-5xl font-semibold text-white">
                <CountUp value={22} />
              </dd>
              <dt className="mt-1 text-xs tracking-wider text-white/40 uppercase">Assemblies</dt>
            </div>
          </dl>
        }
      />

      <Section className="bg-mist-100">
        <Container>
          <div className="grid gap-x-16 gap-y-3 lg:grid-cols-[minmax(0,14rem)_1fr]">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <div className="gold-rule reveal-rule mb-6" aria-hidden />
              <p className="eyebrow text-gold-600">The road here</p>
              <p className="mt-4 font-display text-2xl leading-snug font-semibold">
                Six moments that shaped the ministry.
              </p>
            </div>

            <ol className="border-t border-mist-300">
              {MILESTONES.map((milestone, index) => (
                <li key={milestone.year} className="border-b border-mist-300">
                  <Reveal
                    delay={index * 50}
                    className="grid gap-4 py-10 sm:grid-cols-[7rem_1fr] sm:gap-10"
                  >
                    <span className="numeral text-4xl font-semibold text-gold-500 sm:text-5xl">
                      {milestone.year}
                    </span>
                    <div>
                      <h3 className="text-xl font-semibold sm:text-2xl">{milestone.title}</h3>
                      <p className="mt-3 leading-relaxed text-ink-500">{milestone.body}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <div className="mx-auto max-w-3xl">
            <div className="gold-rule reveal-rule mb-7" aria-hidden />
            <p className="eyebrow text-gold-600">In full</p>
            <h2 className="display mt-4 mb-12 text-4xl font-semibold sm:text-5xl">
              The whole account
            </h2>

            <QueryState
              isPending={query.isPending}
              error={query.error}
              skeleton={
                <div className="space-y-4">
                  {Array.from({ length: 16 }, (_, index) => (
                    <Skeleton key={index} className="h-5 w-full" />
                  ))}
                </div>
              }
            >
              <div className="prose-rhfm">
                {settings?.history.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              {settings?.history_scripture ? (
                <blockquote className="mt-16 border-l-2 border-gold-400 pl-7 font-display text-2xl leading-snug text-ink-800 italic sm:text-3xl">
                  {settings.history_scripture}
                </blockquote>
              ) : null}
            </QueryState>
          </div>
        </Container>
      </Section>

      <Section className="mesh-dark grain relative overflow-hidden">
        <Container className="text-center">
          <h2 className="display mx-auto max-w-2xl text-4xl font-semibold text-white sm:text-5xl">
            Where the ministry stands today
          </h2>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              to="/leadership"
              className="group inline-flex h-14 items-center gap-3 rounded-full bg-gold-400 px-8 font-semibold text-ink-900 transition-colors hover:bg-gold-300"
            >
              Meet our leadership
              <ArrowRight
                className="size-4 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1"
                aria-hidden
              />
            </Link>
            <Link
              to="/branches"
              className="inline-flex h-14 items-center rounded-full px-7 font-medium text-white ring-1 ring-white/25 ring-inset transition-colors hover:bg-white/10"
            >
              All assemblies
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
