import { Container } from "@rhfm/ui";
import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  description,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  aside?: ReactNode;
}) {
  return (
    <section className="mesh-dark grain relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
          <div className="max-w-3xl">
            <div className="gold-rule mb-7" aria-hidden />
            <p className="eyebrow text-gold-300">{eyebrow}</p>
            <h1 className="display mt-5 text-5xl font-semibold text-white sm:text-6xl">{title}</h1>
            {description ? (
              <p className="mt-7 max-w-2xl text-lg leading-relaxed text-white/60">{description}</p>
            ) : null}
          </div>

          {aside ? <div className="lg:justify-self-end">{aside}</div> : null}
        </div>
      </Container>
    </section>
  );
}
