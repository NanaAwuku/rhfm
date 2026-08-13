import { Loader2 } from "lucide-react";
import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { createElement, useId } from "react";

import { cn } from "./cn";

export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12", className)} {...props} />;
}

export function Prose({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-3xl px-5 sm:px-8", className)} {...props} />;
}

export function Section({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={cn("py-24 sm:py-32 lg:py-40", className)} {...props} />;
}

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  className?: string;
  as?: "h1" | "h2";
  invert?: boolean;
  rule?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
  as = "h2",
  invert = false,
  rule = true,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {rule ? (
        <div
          className={cn("gold-rule reveal-rule mb-7", align === "center" && "mx-auto")}
          aria-hidden
        />
      ) : null}

      {eyebrow ? (
        <p className={cn("eyebrow mb-4", invert ? "text-gold-300" : "text-gold-600")}>{eyebrow}</p>
      ) : null}

      {createElement(
        as,
        {
          className: cn(
            "display text-4xl font-semibold sm:text-5xl",
            invert && "text-white",
          ),
        },
        title,
      )}

      {description ? (
        <p
          className={cn(
            "mt-6 text-lg leading-relaxed",
            invert ? "text-mist-300" : "text-ink-500",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "gold" | "outline";
type ButtonSize = "sm" | "md" | "lg" | "xl";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-navy-900 text-white hover:bg-navy-800 shadow-soft hover:shadow-lifted",
  secondary: "bg-white text-ink-800 ring-1 ring-mist-300 ring-inset hover:bg-mist-100 shadow-sm",
  ghost: "text-ink-600 hover:bg-mist-200 hover:text-ink-900",
  danger: "bg-danger-500 text-white hover:bg-danger-600",
  gold: "bg-gold-400 text-ink-900 hover:bg-gold-300 shadow-soft hover:shadow-glow",
  outline: "text-white ring-1 ring-white/25 ring-inset hover:bg-white/10 backdrop-blur-sm",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "h-8 px-3.5 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-base",
  xl: "h-15 px-9 text-base",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium",
        "transition-all duration-300 ease-[var(--ease-out-expo)]",
        "disabled:pointer-events-none disabled:opacity-45",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-card bg-white shadow-soft ring-1 ring-mist-200/70", className)}
      {...props}
    />
  );
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-6 sm:p-7", className)} {...props} />;
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 border-b border-mist-200 px-6 py-5",
        className,
      )}
    >
      <div className="min-w-0">
        <h3 className="font-sans text-base font-semibold tracking-normal text-ink-800">{title}</h3>
        {description ? <p className="mt-1 text-sm text-ink-500">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

type BadgeTone = "neutral" | "navy" | "gold" | "success" | "warning" | "danger" | "glass";

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: "bg-mist-200 text-ink-600",
  navy: "bg-navy-100 text-navy-700",
  gold: "bg-gold-100 text-gold-600",
  success: "bg-success-100 text-success-600",
  warning: "bg-warning-100 text-warning-600",
  danger: "bg-danger-100 text-danger-600",
  glass: "glass text-white",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium capitalize",
        BADGE_TONES[tone],
        className,
      )}
      {...props}
    />
  );
}

const FIELD_BASE =
  "block w-full rounded-lg border-0 bg-white px-4 py-2.5 text-sm text-ink-800 ring-1 ring-mist-300 ring-inset transition-shadow placeholder:text-ink-400 focus:ring-2 focus:ring-navy-500 disabled:bg-mist-100 disabled:text-ink-400";

const FIELD_INVALID = "ring-danger-500 focus:ring-danger-500";

interface FieldWrapperProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: (props: { id: string; describedBy: string | undefined; invalid: boolean }) => ReactNode;
}

export function Field({ label, hint, error, required, children }: FieldWrapperProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-ink-700">
        {label}
        {required ? (
          <span className="ml-0.5 text-danger-500" aria-hidden>
            *
          </span>
        ) : null}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {error ? (
        <p id={errorId} className="mt-2 text-sm text-danger-600">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-2 text-sm text-ink-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Input({
  className,
  invalid,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      className={cn(FIELD_BASE, invalid && FIELD_INVALID, className)}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

export function Textarea({
  className,
  invalid,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      className={cn(FIELD_BASE, "min-h-24 resize-y", invalid && FIELD_INVALID, className)}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

export function Select({
  className,
  invalid,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <select
      className={cn(FIELD_BASE, "pr-9", invalid && FIELD_INVALID, className)}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

export function Checkbox({
  label,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        className={cn(
          "mt-0.5 size-4 rounded border-mist-300 text-navy-700 focus:ring-navy-500",
          className,
        )}
        {...props}
      />
      <label htmlFor={id} className="text-sm text-ink-600">
        {label}
      </label>
    </div>
  );
}

type AlertTone = "info" | "success" | "warning" | "danger";

const ALERT_TONES: Record<AlertTone, string> = {
  info: "bg-navy-50 text-navy-700 ring-navy-200",
  success: "bg-success-100 text-success-600 ring-success-600/20",
  warning: "bg-warning-100 text-warning-600 ring-warning-600/20",
  danger: "bg-danger-100 text-danger-600 ring-danger-500/25",
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: AlertTone;
  title?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("rounded-lg px-5 py-4 text-sm ring-1 ring-inset", ALERT_TONES[tone], className)}
    >
      {title ? <p className="font-semibold">{title}</p> : null}
      {children ? <div className={cn(title && "mt-1")}>{children}</div> : null}
    </div>
  );
}

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("animate-pulse rounded-lg bg-mist-200", className)} aria-hidden {...props} />
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span role="status" aria-label="Loading">
      <Loader2 className={cn("size-5 animate-spin text-ink-400", className)} aria-hidden />
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-card border border-dashed border-mist-300 bg-mist-100/50 px-6 py-20 text-center",
        className,
      )}
    >
      {icon ? <div className="mb-4 flex justify-center text-ink-400">{icon}</div> : null}
      <p className="font-display text-xl font-semibold text-ink-800">{title}</p>
      {description ? (
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-500">{description}</p>
      ) : null}
      {action ? <div className="mt-7">{action}</div> : null}
    </div>
  );
}

export interface PaginationProps {
  currentPage: number;
  lastPage: number;
  total: number;
  from: number | null;
  to: number | null;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  lastPage,
  total,
  from,
  to,
  onPageChange,
  className,
}: PaginationProps) {
  if (lastPage <= 1) return null;

  const pages: Array<number | "gap"> = [];
  for (let page = 1; page <= lastPage; page += 1) {
    const withinWindow = Math.abs(page - currentPage) <= 1;
    if (page === 1 || page === lastPage || withinWindow) {
      pages.push(page);
    } else if (pages[pages.length - 1] !== "gap") {
      pages.push("gap");
    }
  }

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex flex-wrap items-center justify-between gap-5", className)}
    >
      <p className="text-sm text-ink-500">
        <span className="font-medium text-ink-800">{from ?? 0}</span>–
        <span className="font-medium text-ink-800">{to ?? 0}</span> of{" "}
        <span className="font-medium text-ink-800">{total}</span>
      </p>

      <div className="flex items-center gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
        >
          Previous
        </Button>

        {pages.map((page, index) =>
          page === "gap" ? (
            <span key={`gap-${index}`} className="px-1.5 text-sm text-ink-400">
              …
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              aria-current={page === currentPage ? "page" : undefined}
              className={cn(
                "size-9 rounded-full text-sm font-medium transition-colors",
                page === currentPage
                  ? "bg-navy-900 text-white"
                  : "text-ink-600 hover:bg-mist-200",
              )}
            >
              {page}
            </button>
          ),
        )}

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= lastPage}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
