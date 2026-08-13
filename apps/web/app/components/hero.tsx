import type { Settings, Slide } from "@rhfm/api";
import { cn, Container, Magnetic, Skeleton } from "@rhfm/ui";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";

const SLIDE_DURATION = 5000;

export function Hero({
  slides,
  settings,
  isPending,
}: {
  slides: Slide[];
  settings: Settings | undefined;
  isPending: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = slides.length;
  const go = useCallback((next: number) => setIndex((next + count) % Math.max(count, 1)), [count]);

  useEffect(() => {
    if (paused || count <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(
      () => setIndex((current) => (current + 1) % count),
      SLIDE_DURATION,
    );
    return () => window.clearTimeout(timer);
  }, [paused, count, index]);

  const active = slides[index];
  const theme = settings?.theme_of_year;

  return (
    <section
      className="relative isolate min-h-[100svh] overflow-hidden bg-navy-990"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {slides.map((slide, slideIndex) => (
        <img
          key={slide.id}
          src={slide.image_url}
          alt=""
          aria-hidden={slideIndex !== index}
          className={cn(
            "absolute inset-0 size-full object-cover transition-opacity duration-[1600ms] ease-[var(--ease-out-expo)]",
            slideIndex === index ? "opacity-100" : "opacity-0",
          )}
          loading={slideIndex === 0 ? "eager" : "lazy"}
          fetchPriority={slideIndex === 0 ? "high" : undefined}
        />
      ))}

      <div
        className="absolute inset-0 bg-gradient-to-t from-navy-990 via-navy-990/55 to-navy-990/70"
        aria-hidden
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-navy-990/90 via-navy-990/30 to-transparent"
        aria-hidden
      />
      <div className="grain absolute inset-0" aria-hidden />

      <Container className="relative flex min-h-[100svh] flex-col justify-end pt-32 pb-14">
        <div className="max-w-5xl">
          {theme ? (
            <div className="mb-8 inline-flex items-center gap-3 rounded-full glass px-4 py-2 text-white/90">
              <span className="size-1.5 rounded-full bg-gold-400" aria-hidden />
              <span className="text-xs font-medium tracking-wider uppercase">
                Theme for {theme.year}
              </span>
              <span className="h-3 w-px bg-white/20" aria-hidden />
              <span className="text-xs">{theme.scripture_reference}</span>
            </div>
          ) : null}

          {isPending ? (
            <>
              <Skeleton className="h-16 w-full max-w-3xl bg-white/10" />
              <Skeleton className="mt-4 h-16 w-2/3 max-w-2xl bg-white/10" />
            </>
          ) : (
            <h1 className="display text-6xl font-semibold text-white sm:text-7xl">
              {theme?.title ?? "Redemption Hour"}
              <span className="mt-3 block text-3xl font-normal text-white/55 sm:text-4xl">
                {active?.title ?? "Redemption Hour Faith Ministries"}
              </span>
            </h1>
          )}

          <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/70">
            {active?.subtitle ??
              "Twenty-two assemblies across five regions of Ghana, reaching the unreached for Jesus Christ."}
          </p>

          <div className="mt-11 flex flex-wrap items-center gap-4">
            <Magnetic>
              <Link
                to="/branches"
                className="group inline-flex h-14 items-center gap-3 rounded-full bg-gold-400 px-8 text-base font-semibold text-ink-900 transition-colors hover:bg-gold-300"
              >
                Find an assembly near you
                <ArrowRight
                  className="size-4 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1"
                  aria-hidden
                />
              </Link>
            </Magnetic>

            <Link
              to="/sermons"
              className="inline-flex h-14 items-center gap-2 rounded-full px-7 text-base font-medium text-white ring-1 ring-white/25 ring-inset backdrop-blur-sm transition-colors hover:bg-white/10"
            >
              Listen to a message
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>

        {count > 1 ? (
          <div className="mt-16 flex items-end justify-between gap-6 border-t border-white/10 pt-6">
            <div className="flex items-center gap-4">
              {slides.map((slide, slideIndex) => (
                <button
                  key={slide.id}
                  onClick={() => go(slideIndex)}
                  aria-label={`Go to slide ${slideIndex + 1}`}
                  aria-current={slideIndex === index}
                  className="group flex items-center gap-3"
                >
                  <span
                    className={cn(
                      "numeral text-xs transition-colors",
                      slideIndex === index ? "text-gold-300" : "text-white/30 group-hover:text-white/60",
                    )}
                  >
                    {String(slideIndex + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "h-px transition-all duration-700 ease-[var(--ease-out-expo)]",
                      slideIndex === index
                        ? "w-14 bg-gold-400"
                        : "w-6 bg-white/25 group-hover:bg-white/50",
                    )}
                  />
                </button>
              ))}
            </div>

            {active?.credit ? (
              <p className="hidden text-2xs text-white/35 sm:block">
                Photo:{" "}
                <a
                  href={active.credit.source}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="underline underline-offset-2 hover:text-white/60"
                >
                  {active.credit.author}
                </a>{" "}
                · {active.credit.license}
              </p>
            ) : null}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
