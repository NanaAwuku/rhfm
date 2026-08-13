import { useTestimonies } from "@rhfm/api";
import { Container, Pagination, Reveal, Section, Skeleton } from "@rhfm/ui";
import { Quote } from "lucide-react";
import { useSearchParams } from "react-router";

import { PageHero } from "../components/page-hero";
import { QueryState } from "../components/query-state";
import { pageMeta } from "../lib/seo";

export function meta() {
  return pageMeta({
    title: "Testimonies",
    description:
      "Accounts of what God has done, from members across the assemblies of Redemption Hour Faith Ministries.",
  });
}

export default function Testimonies() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;

  const query = useTestimonies({ page, per_page: 9 });
  const pageInfo = query.data?.meta;

  function goToPage(next: number) {
    setSearchParams((current) => {
      const params = new URLSearchParams(current);
      params.set("page", String(next));
      return params;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <PageHero
        eyebrow="Testimonies"
        title={
          <>
            What the Lord
            <br />
            has done.
          </>
        }
        description="The word of God is near, in our mouth and in our heart. These are accounts from members across our assemblies."
      />

      <Section>
        <Container>
          <QueryState
            isPending={query.isPending}
            error={query.error}
            isEmpty={query.data?.data.length === 0}
            skeleton={
              <div className="columns-1 gap-6 md:columns-2 lg:columns-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <Skeleton key={index} className="mb-6 h-64 w-full" />
                ))}
              </div>
            }
            emptyTitle="No testimonies published yet"
            emptyDescription="Check back soon — this page is updated as testimonies are shared."
          >
            <div className="columns-1 gap-6 md:columns-2 lg:columns-3">
              {query.data?.data.map((testimony, index) => (
                <Reveal
                  key={testimony.id}
                  delay={index * 50}
                  as="figure"
                  className="mb-6 break-inside-avoid rounded-card bg-white p-8 ring-1 ring-mist-200"
                >
                  <Quote className="size-7 text-gold-400" aria-hidden />

                  <blockquote className="mt-5 leading-relaxed text-ink-600">
                    {testimony.body}
                  </blockquote>

                  {testimony.scripture_reference ? (
                    <p className="mt-5 font-display text-lg text-navy-600 italic">
                      {testimony.scripture_reference}
                    </p>
                  ) : null}

                  <figcaption className="mt-7 border-t border-mist-200 pt-5">
                    <p className="font-semibold text-ink-800">{testimony.name}</p>
                    <p className="mt-0.5 text-sm text-ink-400">
                      {[testimony.occupation, testimony.branch?.name].filter(Boolean).join(" · ") ||
                        "—"}
                    </p>
                  </figcaption>
                </Reveal>
              ))}
            </div>
          </QueryState>

          {pageInfo ? (
            <Pagination
              className="mt-14"
              currentPage={pageInfo.current_page}
              lastPage={pageInfo.last_page}
              total={pageInfo.total}
              from={pageInfo.from}
              to={pageInfo.to}
              onPageChange={goToPage}
            />
          ) : null}
        </Container>
      </Section>
    </>
  );
}
