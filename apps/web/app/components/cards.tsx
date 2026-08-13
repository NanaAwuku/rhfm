import {
  formatDate,
  formatShortDate,
  formatTime,
  splitDateParts,
  type Branch,
  type Event,
  type Sermon,
  type Testimony,
} from "@rhfm/api";
import { Badge, Card, Skeleton } from "@rhfm/ui";
import { BookOpen, Clock, MapPin, Mic, Phone, Quote, Users } from "lucide-react";
import { Link } from "react-router";

const CATEGORY_TONES = {
  convention: "gold",
  crusade: "navy",
  service: "navy",
  prayer: "neutral",
  youth: "warning",
  outreach: "success",
  training: "neutral",
} as const;

export function SermonCard({ sermon }: { sermon: Sermon }) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lifted">
      <Link to={`/sermons/${sermon.slug}`} className="block">
        <div className="aspect-[16/9] overflow-hidden bg-mist-200">
          {sermon.thumbnail_url ? (
            <img
              src={sermon.thumbnail_url}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {sermon.series ? (
          <p className="text-xs font-semibold tracking-[0.14em] text-gold-600 uppercase">
            {sermon.series}
          </p>
        ) : null}

        <h3 className="mt-1.5 text-lg leading-snug font-semibold">
          <Link to={`/sermons/${sermon.slug}`} className="hover:text-navy-600">
            {sermon.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-3 flex-1 text-sm text-ink-500">{sermon.summary}</p>

        <dl className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-400">
          <div className="flex items-center gap-1.5">
            <Mic className="size-3.5" aria-hidden />
            <dt className="sr-only">Preacher</dt>
            <dd>{sermon.preacher}</dd>
          </div>
          {sermon.scripture_reference ? (
            <div className="flex items-center gap-1.5">
              <BookOpen className="size-3.5" aria-hidden />
              <dt className="sr-only">Passage</dt>
              <dd>{sermon.scripture_reference}</dd>
            </div>
          ) : null}
        </dl>

        <p className="mt-3 border-t border-mist-200 pt-3 text-xs text-ink-400">
          {formatDate(sermon.preached_at)}
          {sermon.branch ? ` · ${sermon.branch.name}` : ""}
        </p>
      </div>
    </Card>
  );
}

export function EventCard({ event }: { event: Event }) {
  const { day, month, weekday } = splitDateParts(event.starts_at);

  return (
    <Card className="flex h-full gap-4 p-5 transition-shadow hover:shadow-lifted">
      <div
        className="flex size-16 shrink-0 flex-col items-center justify-center rounded-md bg-navy-700 text-white"
        aria-hidden
      >
        <span className="text-[0.6rem] font-medium tracking-wider uppercase opacity-70">
          {weekday}
        </span>
        <span className="font-display text-xl leading-none font-bold">{day}</span>
        <span className="text-[0.6rem] font-medium tracking-wider uppercase opacity-70">
          {month}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <Badge tone={CATEGORY_TONES[event.category]}>{event.category}</Badge>

        <h3 className="mt-2 text-base leading-snug font-semibold">
          <Link to={`/events/${event.slug}`} className="hover:text-navy-600">
            {event.title}
          </Link>
        </h3>

        <div className="mt-2 space-y-1 text-xs text-ink-400">
          <p className="flex items-center gap-1.5">
            <Clock className="size-3.5 shrink-0" aria-hidden />
            <span>
              {formatShortDate(event.starts_at)} · {formatTime(event.starts_at)}
              {event.ends_at ? `–${formatTime(event.ends_at)}` : ""}
            </span>
          </p>
          <p className="flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{event.location}</span>
          </p>
        </div>
      </div>
    </Card>
  );
}

export function BranchCard({ branch }: { branch: Branch }) {
  return (
    <Card className="flex h-full flex-col p-5 transition-shadow hover:shadow-lifted">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base leading-snug font-semibold">
          <Link to={`/branches/${branch.slug}`} className="hover:text-navy-600">
            {branch.name}
          </Link>
        </h3>
        {branch.is_headquarters ? <Badge tone="gold">HQ</Badge> : null}
      </div>

      <p className="mt-1 text-xs font-medium tracking-wide text-gold-600 uppercase">
        {branch.region.name}
      </p>

      <dl className="mt-4 flex-1 space-y-2 text-sm text-ink-500">
        <div className="flex gap-2">
          <Users className="mt-0.5 size-3.5 shrink-0 text-navy-400" aria-hidden />
          <dt className="sr-only">Pastors</dt>
          <dd>{branch.pastors.join(", ") || "—"}</dd>
        </div>
        <div className="flex gap-2">
          <MapPin className="mt-0.5 size-3.5 shrink-0 text-navy-400" aria-hidden />
          <dt className="sr-only">Location</dt>
          <dd>
            {branch.location}
            {branch.digital_address ? (
              <span className="mt-0.5 block font-mono text-xs text-ink-400">
                {branch.digital_address}
              </span>
            ) : null}
          </dd>
        </div>
      </dl>

      {branch.phones.length ? (
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-mist-200 pt-3 text-xs">
          {branch.phones.map((phone) => (
            <a
              key={phone}
              href={`tel:${phone}`}
              className="flex items-center gap-1.5 text-navy-600 hover:underline"
            >
              <Phone className="size-3.5" aria-hidden />
              {phone}
            </a>
          ))}
        </div>
      ) : null}
    </Card>
  );
}

export function TestimonyCard({ testimony }: { testimony: Testimony }) {
  return (
    <Card className="flex h-full flex-col p-6">
      <Quote className="size-7 shrink-0 text-gold-300" aria-hidden />

      <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink-600">
        {testimony.body}
      </blockquote>

      {testimony.scripture_reference ? (
        <p className="mt-4 font-display text-sm text-navy-600 italic">
          {testimony.scripture_reference}
        </p>
      ) : null}

      <figcaption className="mt-5 flex items-center gap-3 border-t border-mist-200 pt-4">
        {testimony.photo_url ? (
          <img src={testimony.photo_url} alt="" className="size-9 rounded-full" loading="lazy" />
        ) : null}
        <div className="min-w-0 text-sm">
          <p className="truncate font-medium text-ink-800">{testimony.name}</p>
          <p className="truncate text-xs text-ink-400">
            {[testimony.occupation, testimony.branch?.name].filter(Boolean).join(" · ") || "—"}
          </p>
        </div>
      </figcaption>
    </Card>
  );
}

export function CardSkeletonGrid({ count = 6, media = true }: { count?: number; media?: boolean }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-card border border-mist-200 bg-white p-5">
          {media ? <Skeleton className="mb-4 aspect-[16/9] w-full" /> : null}
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-5 w-4/5" />
          <Skeleton className="mt-2 h-4 w-full" />
          <Skeleton className="mt-1.5 h-4 w-3/4" />
          <Skeleton className="mt-4 h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex gap-4 rounded-card border border-mist-200 bg-white p-5">
          <Skeleton className="size-16 shrink-0" />
          <div className="flex-1">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="mt-2.5 h-5 w-4/5" />
            <Skeleton className="mt-3 h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
