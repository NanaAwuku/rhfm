import { useSettings } from "@rhfm/api";
import { cn, Container } from "@rhfm/ui";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/history", label: "History", end: false },
  { to: "/leadership", label: "Leadership", end: false },
  { to: "/sermons", label: "Sermons", end: false },
  { to: "/events", label: "Events", end: false },
  { to: "/testimonies", label: "Testimonies", end: false },
  { to: "/gallery", label: "Gallery", end: false },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { data: settings } = useSettings();

  const overlay = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const solid = scrolled || !overlay || open;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-[var(--ease-out-expo)]",
          solid
            ? "border-b border-navy-900/8 bg-mist-50/85 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <Container>
          <div
            className={cn(
              "flex items-center justify-between gap-6 transition-all duration-500",
              scrolled ? "h-16" : "h-20 lg:h-24",
            )}
          >
            <Link to="/" className="group flex min-w-0 items-center gap-3">
              {settings?.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt=""
                  className={cn(
                    "shrink-0 object-contain transition-all duration-500",
                    scrolled ? "size-9" : "size-11 lg:size-12",
                  )}
                />
              ) : null}
              <span className="min-w-0">
                <span
                  className={cn(
                    "block font-display leading-[1.1] font-semibold tracking-tighter transition-colors",
                    solid ? "text-ink-900" : "text-white",
                    scrolled ? "text-base" : "text-lg lg:text-xl",
                  )}
                >
                  Redemption Hour
                </span>
                <span
                  className={cn(
                    "block text-2xs font-medium tracking-widest uppercase transition-colors",
                    solid ? "text-gold-600" : "text-gold-300",
                  )}
                >
                  Faith Ministries
                </span>
              </span>
            </Link>

            <nav aria-label="Main" className="hidden items-center gap-1 xl:flex">
              {NAV_LINKS.slice(1).map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    cn(
                      "relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
                      solid
                        ? isActive
                          ? "text-ink-900"
                          : "text-ink-500 hover:text-ink-900"
                        : isActive
                          ? "text-white"
                          : "text-white/65 hover:text-white",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {link.label}
                      {isActive ? (
                        <span
                          className="absolute inset-x-4 -bottom-0.5 h-px bg-gold-400"
                          aria-hidden
                        />
                      ) : null}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <Link
                to="/branches"
                className={cn(
                  "hidden h-11 items-center gap-1.5 rounded-full px-5 text-sm font-medium transition-all duration-300 sm:inline-flex",
                  solid
                    ? "bg-navy-900 text-white hover:bg-navy-800"
                    : "bg-white/10 text-white ring-1 ring-white/25 ring-inset backdrop-blur-sm hover:bg-white/20",
                )}
              >
                Find an assembly
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>

              <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-controls="site-nav"
                aria-label={open ? "Close menu" : "Open menu"}
                className={cn(
                  "inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors xl:hidden",
                  solid ? "text-ink-700 hover:bg-mist-200" : "text-white hover:bg-white/10",
                )}
              >
                {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
              </button>
            </div>
          </div>
        </Container>
      </header>

      <div
        id="site-nav"
        className={cn(
          "fixed inset-0 z-40 mesh-dark grain transition-all duration-500 ease-[var(--ease-out-expo)] xl:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <Container className="flex h-full flex-col justify-center pt-20 pb-12">
          <nav aria-label="Mobile">
            <ul className="space-y-1">
              {NAV_LINKS.map((link, index) => (
                <li
                  key={link.to}
                  style={{
                    transitionDelay: open ? `${120 + index * 45}ms` : "0ms",
                  }}
                  className={cn(
                    "transition-all duration-500 ease-[var(--ease-out-expo)]",
                    open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
                  )}
                >
                  <NavLink
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                      cn(
                        "display flex items-baseline gap-4 py-2 text-4xl font-semibold transition-colors sm:text-5xl",
                        isActive ? "text-gold-300" : "text-white/85 hover:text-white",
                      )
                    }
                  >
                    <span className="numeral text-xs text-white/25">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div
            style={{ transitionDelay: open ? "460ms" : "0ms" }}
            className={cn(
              "mt-12 flex flex-wrap gap-3 transition-all duration-500",
              open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
            )}
          >
            <Link
              to="/branches"
              className="inline-flex h-13 items-center gap-2 rounded-full bg-gold-400 px-7 font-semibold text-ink-900"
            >
              Find an assembly
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-13 items-center rounded-full px-7 font-medium text-white ring-1 ring-white/25 ring-inset"
            >
              Contact us
            </Link>
          </div>
        </Container>
      </div>
    </>
  );
}
