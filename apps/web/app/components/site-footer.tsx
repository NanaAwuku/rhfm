import { useRegions, useSettings } from "@rhfm/api";
import { Container } from "@rhfm/ui";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router";

const WELCOME = [
  { to: "/", label: "Home" },
  { to: "/history", label: "Our history" },
  { to: "/leadership", label: "Leadership" },
  { to: "/contact", label: "Contact us" },
];

const EXPLORE = [
  { to: "/sermons", label: "Sermons" },
  { to: "/events", label: "Events" },
  { to: "/testimonies", label: "Testimonies" },
  { to: "/gallery", label: "Gallery" },
];

export function SiteFooter() {
  const { data: settings } = useSettings();
  const { data: regions } = useRegions();

  return (
    <footer className="mesh-dark grain relative overflow-hidden text-mist-300">
      <Container className="border-b border-white/10 py-24 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <p className="eyebrow text-gold-300">Visit us</p>
            <h2 className="display mt-5 text-5xl font-semibold text-white sm:text-6xl">
              There is a seat
              <br />
              for you on Sunday.
            </h2>
          </div>

          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link
              to="/branches"
              className="group inline-flex h-14 items-center gap-3 rounded-full bg-gold-400 px-8 font-semibold text-ink-900 transition-colors hover:bg-gold-300"
            >
              Find an assembly
              <ArrowUpRight
                className="size-4 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-14 items-center rounded-full px-7 font-medium text-white ring-1 ring-white/25 ring-inset transition-colors hover:bg-white/10"
            >
              Get in touch
            </Link>
          </div>
        </div>
      </Container>

      <Container className="py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              {settings?.logo_url ? (
                <img src={settings.logo_url} alt="" className="size-12 object-contain" />
              ) : null}
              <p className="font-display text-lg leading-tight font-semibold text-white">
                Redemption Hour
                <span className="block text-gold-400">Faith Ministries</span>
              </p>
            </div>

            <p className="mt-6 max-w-xs text-sm leading-relaxed text-white/50">
              {settings?.tagline}
            </p>

            {settings ? (
              <p className="mt-5 text-xs text-white/35">
                Serving since {settings.founded_year} · Member, Ghana Pentecostal and Charismatic
                Council
              </p>
            ) : null}
          </div>

          <FooterColumn heading="Welcome" links={WELCOME} className="lg:col-span-2" />
          <FooterColumn heading="Explore" links={EXPLORE} className="lg:col-span-2" />

          <div className="lg:col-span-2">
            <p className="eyebrow text-white/40">Regions</p>
            <ul className="mt-5 space-y-3">
              {regions?.map((region) => (
                <li key={region.id}>
                  <Link
                    to={`/branches?region=${region.slug}`}
                    className="group flex items-center justify-between gap-3 text-sm text-white/60 transition-colors hover:text-white"
                  >
                    <span>{region.name}</span>
                    <span className="numeral text-xs text-white/25">{region.branches_count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="eyebrow text-white/40">Headquarters</p>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />
                <span className="text-white/60">{settings?.headquarters ?? "—"}</span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />
                <a
                  href={`tel:${settings?.phone ?? ""}`}
                  className="text-white/60 transition-colors hover:text-white"
                >
                  {settings?.phone ?? "—"}
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />
                <a
                  href={`mailto:${settings?.email ?? ""}`}
                  className="break-all text-white/60 transition-colors hover:text-white"
                >
                  {settings?.email ?? "—"}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-white/10 pt-8 text-xs text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()}{" "}
            {settings?.church_name ?? "Redemption Hour Faith Ministries"}
          </p>
          <Link to="/gallery" className="transition-colors hover:text-white/70">
            Photo credits
          </Link>
        </div>
      </Container>
    </footer>
  );
}

function FooterColumn({
  heading,
  links,
  className,
}: {
  heading: string;
  links: Array<{ to: string; label: string }>;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="eyebrow text-white/40">{heading}</p>
      <ul className="mt-5 space-y-3">
        {links.map((link) => (
          <li key={link.to}>
            <Link
              to={link.to}
              className="text-sm text-white/60 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
