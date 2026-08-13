import { formatShortDate, useBranches, useSermons } from "@rhfm/api";
import { Container, Input, Pagination, Reveal, Section, Select, Skeleton } from "@rhfm/ui";
import { ArrowUpRight, Search } from "lucide-react";
import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";

import { PageHero } from "../components/page-hero";
import { QueryState } from "../components/query-state";
import { pageMeta } from "../lib/seo";

export function meta() {
  return pageMeta({
    title: "Sermons",
    description:
      "Messages preached across the assemblies of Redemption Hour Faith Ministries. Browse by preacher, assembly or passage.",
  });
}

export default function Sermons() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const preacher = searchParams.get("preacher") ?? "";
  const branch = searchParams.get("branch") ?? "";
  const page = Number(searchParams.get("page")) || 1;

  const branches = useBranches();
  const query = useSermons({
    page,
    per_page: 12,
    ...(search ? { search } : {}),
    ...(preacher ? { preacher } : {}),
    ...(branch ? { branch } : {}),
  });

  const preachers = useMemo(() => {
    const names = new Set((query.data?.data ?? []).map((sermon) => sermon.preacher));
    if (preacher) names.add(preacher);
    return [...names].sort();
  }, [query.data, preacher]);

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
        eyebrow="Sermons"
        title={
          <>
            Teaching you can
            <br />
            come back to.
          </>
        }
        description="Messages preached across our assemblies, free to listen to and share."
      />

      <div className="sticky top-20 z-30 border-b border-mist-200 bg-mist-50/90 py-5 backdrop-blur-xl lg:top-24">
        <Container>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative lg:col-span-2">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-400"
                aria-hidden
              />
              <Input
                type="search"
                value={search}
                onChange={(event) => updateParam("search", event.target.value)}
                placeholder="Search titles, passages or preachers"
                aria-label="Search sermons"
                className="rounded-full pl-11"
              />
            </div>

            <Select
              value={preacher}
              onChange={(event) => updateParam("preacher", event.target.value)}
              aria-label="Filter by preacher"
              className="rounded-full"
            >
              <option value="">All preachers</option>
              {preachers.map((name) => (
                <option key={name} value={name}>
                  {name}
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
        </Container>
      </div>

      <Section className="pt-16">
        <Container>
          <p className="mb-10 text-sm text-ink-400" aria-live="polite">
            {query.isPending
              ? "Loading sermons…"
              : `${pageInfo?.total ?? 0} sermon${pageInfo?.total === 1 ? "" : "s"}`}
          </p>

          <QueryState
            isPending={query.isPending}
            error={query.error}
            isEmpty={query.data?.data.length === 0}
            skeleton={
              <div className="space-y-px">
                {Array.from({ length: 8 }, (_, index) => (
                  <Skeleton key={index} className="h-28 w-full rounded-none" />
                ))}
              </div>
            }
            emptyTitle="No sermons match those filters"
            emptyDescription="Try a broader search, or clear the preacher and assembly filters."
          >
            <ul className="border-t border-mist-300">
              {query.data?.data.map((sermon, index) => (
                <li key={sermon.id} className="border-b border-mist-300">
                  <Reveal delay={index * 40}>
                    <Link
                      to={`/sermons/${sermon.slug}`}
                      className="group grid items-baseline gap-3 py-8 sm:grid-cols-[4rem_1fr_auto] sm:gap-8"
                    >
                      <span className="numeral text-sm text-mist-400 transition-colors group-hover:text-gold-500">
                        {String((pageInfo?.from ?? 1) + index).padStart(2, "0")}
                      </span>

                      <div className="min-w-0">
                        {sermon.series ? (
                          <p className="eyebrow mb-2 text-gold-600">{sermon.series}</p>
                        ) : null}
                        <h2 className="display text-2xl font-semibold transition-colors group-hover:text-navy-600 sm:text-3xl">
                          {sermon.title}
                        </h2>
                        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-ink-500">
                          {sermon.summary}
                        </p>
                        <p className="mt-3 text-xs text-ink-400">
                          {sermon.preacher}
                          {sermon.scripture_reference ? ` · ${sermon.scripture_reference}` : ""}
                          {sermon.branch ? ` · ${sermon.branch.name}` : ""}
                          {" · "}
                          {formatShortDate(sermon.preached_at)}
                        </p>
                      </div>

                      <ArrowUpRight
                        className="hidden size-6 shrink-0 self-center text-mist-400 transition-all duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-navy-700 sm:block"
                        aria-hidden
                      />
                    </Link>
                  </Reveal>
                </li>
              ))}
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
