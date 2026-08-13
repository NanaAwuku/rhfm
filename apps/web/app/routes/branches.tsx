import { useBranches, useRegions } from "@rhfm/api";
import { cn, Container, CountUp, Input, Reveal, Section, Skeleton } from "@rhfm/ui";
import { ArrowUpRight, MapPin, Phone, Search, Users } from "lucide-react";
import { Link, useSearchParams } from "react-router";

import { PageHero } from "../components/page-hero";
import { QueryState } from "../components/query-state";
import { pageMeta } from "../lib/seo";

export function meta() {
  return pageMeta({
    title: "Our branches",
    description:
      "Twenty-two Redemption Hour Faith Ministries assemblies across Greater Accra, Eastern, Ashanti, Central and Northern Ghana. Find pastors, locations and phone numbers.",
  });
}

export default function Branches() {
  const [searchParams, setSearchParams] = useSearchParams();

  const region = searchParams.get("region") ?? "";
  const search = searchParams.get("search") ?? "";

  const regions = useRegions();
  const query = useBranches({
    ...(region ? { region } : {}),
    ...(search ? { search } : {}),
  });

  function updateParam(key: string, value: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });
  }

  const grouped = region
    ? null
    : (regions.data ?? []).map((item) => ({
        region: item,
        branches: (query.data ?? []).filter((branch) => branch.region.id === item.id),
      }));

  return (
    <>
      <PageHero
        eyebrow="Assemblies"
        title={
          <>
            Find a branch
            <br />
            near you.
          </>
        }
        description="Every assembly listed with its ministers, directions, Ghana Post GPS address and phone numbers. You are welcome at any of them."
        aside={
          <div className="lg:text-right">
            <p className="numeral text-6xl font-semibold text-gold-400">
              <CountUp value={query.data?.length ?? 22} />
            </p>
            <p className="mt-1 text-xs tracking-wider text-white/40 uppercase">
              Assemblies nationwide
            </p>
          </div>
        }
      />

      <div className="sticky top-20 z-30 border-b border-mist-200 bg-mist-50/90 py-5 backdrop-blur-xl lg:top-24">
        <Container>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-400"
                aria-hidden
              />
              <Input
                type="search"
                value={search}
                onChange={(event) => updateParam("search", event.target.value)}
                placeholder="Search town, landmark, pastor or GPS code"
                aria-label="Search assemblies"
                className="rounded-full pl-11"
              />
            </div>

            <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:px-0">
              <FilterChip active={region === ""} onClick={() => updateParam("region", "")}>
                All regions
              </FilterChip>
              {regions.data?.map((item) => (
                <FilterChip
                  key={item.id}
                  active={region === item.slug}
                  onClick={() => updateParam("region", item.slug)}
                  count={item.branches_count}
                >
                  {item.name}
                </FilterChip>
              ))}
            </div>
          </div>
        </Container>
      </div>

      <Section className="pt-16">
        <Container>
          <p className="mb-10 text-sm text-ink-400" aria-live="polite">
            {query.isPending
              ? "Loading assemblies…"
              : `${query.data?.length ?? 0} assembl${query.data?.length === 1 ? "y" : "ies"}`}
          </p>

          <QueryState
            isPending={query.isPending}
            error={query.error}
            isEmpty={query.data?.length === 0}
            skeleton={
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 9 }, (_, index) => (
                  <Skeleton key={index} className="h-60 w-full" />
                ))}
              </div>
            }
            emptyTitle="No assemblies match that search"
            emptyDescription="Try a different town, or clear the region filter."
          >
            {grouped ? (
              <div className="space-y-24">
                {grouped
                  .filter((group) => group.branches.length > 0)
                  .map((group) => (
                    <div key={group.region.id}>
                      <div className="mb-10 flex items-baseline gap-5 border-b border-mist-300 pb-5">
                        <h2 className="display text-3xl font-semibold sm:text-4xl">
                          {group.region.name}
                        </h2>
                        <span className="numeral text-sm text-ink-400">
                          {String(group.branches.length).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {group.branches.map((branch, index) => (
                          <Reveal key={branch.id} delay={index * 45}>
                            <BranchTile branch={branch} />
                          </Reveal>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {query.data?.map((branch, index) => (
                  <Reveal key={branch.id} delay={index * 45}>
                    <BranchTile branch={branch} />
                  </Reveal>
                ))}
              </div>
            )}
          </QueryState>
        </Container>
      </Section>
    </>
  );
}

function FilterChip({
  active,
  onClick,
  count,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300",
        active
          ? "bg-navy-900 text-white"
          : "bg-white text-ink-600 ring-1 ring-mist-300 ring-inset hover:bg-mist-100",
      )}
    >
      {children}
      {count !== undefined ? (
        <span className={cn("numeral text-xs", active ? "text-white/50" : "text-ink-400")}>
          {count}
        </span>
      ) : null}
    </button>
  );
}

function BranchTile({ branch }: { branch: import("@rhfm/api").Branch }) {
  return (
    <Link
      to={`/branches/${branch.slug}`}
      className="lift group flex h-full flex-col rounded-card bg-white p-7 ring-1 ring-mist-200"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-xl leading-snug font-semibold transition-colors group-hover:text-navy-600">
            {branch.name.replace(/ Assembly$/, "")}
          </h3>
          <p className="mt-1 text-xs tracking-wider text-gold-600 uppercase">
            {branch.region.name}
            {branch.is_headquarters ? " · Headquarters" : ""}
          </p>
        </div>
        <ArrowUpRight
          className="size-5 shrink-0 text-mist-400 transition-all duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-navy-700"
          aria-hidden
        />
      </div>

      <dl className="mt-6 flex-1 space-y-3 text-sm text-ink-500">
        <div className="flex gap-2.5">
          <Users className="mt-0.5 size-3.5 shrink-0 text-navy-400" aria-hidden />
          <dt className="sr-only">Pastors</dt>
          <dd>{branch.pastors.join(", ") || "—"}</dd>
        </div>
        <div className="flex gap-2.5">
          <MapPin className="mt-0.5 size-3.5 shrink-0 text-navy-400" aria-hidden />
          <dt className="sr-only">Location</dt>
          <dd>{branch.location}</dd>
        </div>
      </dl>

      <div className="mt-6 flex items-center justify-between gap-4 border-t border-mist-200 pt-4">
        {branch.digital_address ? (
          <span className="font-mono text-2xs text-ink-400">{branch.digital_address}</span>
        ) : (
          <span />
        )}
        {branch.phones.length ? (
          <span className="flex items-center gap-1.5 text-xs text-navy-600">
            <Phone className="size-3" aria-hidden />
            {branch.phones[0]}
          </span>
        ) : null}
      </div>
    </Link>
  );
}
