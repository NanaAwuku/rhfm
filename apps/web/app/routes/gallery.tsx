import { useGallery, type GalleryImage } from "@rhfm/api";
import { cn, Container, Reveal, Section, Skeleton } from "@rhfm/ui";
import { X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";

import { PageHero } from "../components/page-hero";
import { QueryState } from "../components/query-state";
import { pageMeta } from "../lib/seo";

export function meta() {
  return pageMeta({
    title: "Gallery",
    description: "Photographs from the life of Redemption Hour Faith Ministries.",
  });
}

export default function Gallery() {
  const [searchParams, setSearchParams] = useSearchParams();
  const album = searchParams.get("album") ?? "";

  const query = useGallery();
  const [lightbox, setLightbox] = useState<GalleryImage | null>(null);

  const albums = useMemo(
    () => Array.from(new Set((query.data ?? []).map((image) => image.album))),
    [query.data],
  );

  const images = (query.data ?? []).filter((image) => !album || image.album === album);

  const credits = useMemo(() => {
    const seen = new Map<string, NonNullable<GalleryImage["credit"]>>();
    for (const image of query.data ?? []) {
      if (image.credit) seen.set(`${image.credit.author}|${image.credit.license}`, image.credit);
    }
    return [...seen.values()];
  }, [query.data]);

  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title={<>Life in the<br />ministry.</>}
        description="Photographs from across our assemblies."
      />

      <Section>
      <Container>
        {albums.length > 1 ? (
          <div className="mb-12 flex flex-wrap gap-2">
            <FilterChip active={album === ""} onClick={() => setAlbum(setSearchParams, "")}>
              All
            </FilterChip>
            {albums.map((name) => (
              <FilterChip
                key={name}
                active={album === name}
                onClick={() => setAlbum(setSearchParams, name)}
              >
                {name}
              </FilterChip>
            ))}
          </div>
        ) : null}

        <div>
          <QueryState
            isPending={query.isPending}
            error={query.error}
            isEmpty={images.length === 0}
            skeleton={
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {Array.from({ length: 12 }, (_, index) => (
                  <Skeleton key={index} className="aspect-square w-full" />
                ))}
              </div>
            }
            emptyTitle="No photographs in this album yet"
          >
            <ul className="columns-2 gap-4 sm:columns-3 lg:columns-4">
              {images.map((image, index) => (
                <li key={image.id} className="mb-4 break-inside-avoid">
                  <Reveal delay={index * 30}>
                    <button
                      onClick={() => setLightbox(image)}
                      className="group relative block w-full overflow-hidden rounded-lg bg-mist-200"
                      aria-label={`View ${image.title}`}
                    >
                      <img
                        src={image.image_url}
                        alt={image.title}
                        loading="lazy"
                        className="w-full transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:scale-105"
                      />
                      <span
                        className="absolute inset-0 bg-gradient-to-t from-navy-990/70 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                        aria-hidden
                      />
                      <span className="absolute inset-x-4 bottom-4 translate-y-2 text-left text-sm font-medium text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                        {image.title}
                      </span>
                    </button>
                  </Reveal>
                </li>
              ))}
            </ul>
          </QueryState>
        </div>

        {credits.length ? (
          <div className="mt-16 border-t border-mist-200 pt-8">
            <h2 className="text-sm font-semibold text-ink-700">Photo credits</h2>
            <p className="mt-2 max-w-2xl text-sm text-ink-500">
              Some photographs on this site are licensed from Wikimedia Commons while the ministry's
              own photography is being gathered. Our thanks to:
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-400">
              {credits.map((credit) => (
                <li key={`${credit.author}-${credit.license}`}>
                  <a
                    href={credit.source}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="hover:text-navy-600 hover:underline"
                  >
                    {credit.author}
                  </a>{" "}
                  · {credit.license}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Container>

      <Lightbox image={lightbox} onClose={() => setLightbox(null)} />
      </Section>
    </>
  );
}

function setAlbum(setSearchParams: ReturnType<typeof useSearchParams>[1], value: string) {
  setSearchParams((current) => {
    const next = new URLSearchParams(current);
    if (value) next.set("album", value);
    else next.delete("album");
    return next;
  });
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
        active ? "bg-navy-700 text-white" : "bg-mist-200 text-ink-600 hover:bg-mist-300",
      )}
    >
      {children}
    </button>
  );
}

function Lightbox({ image, onClose }: { image: GalleryImage | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (image && !dialog.open) dialog.showModal();
    if (!image && dialog.open) dialog.close();
  }, [image]);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="m-auto max-h-[92vh] max-w-4xl rounded-card bg-transparent p-0 backdrop:bg-ink-900/80"
    >
      {image ? (
        <figure className="overflow-hidden rounded-card bg-white">
          <img
            src={image.image_url}
            alt={image.title}
            className="max-h-[70vh] w-full bg-ink-900 object-contain"
          />
          <figcaption className="flex items-start justify-between gap-4 p-5">
            <div>
              <p className="font-semibold text-ink-800">{image.title}</p>
              {image.caption ? <p className="mt-1 text-sm text-ink-500">{image.caption}</p> : null}
              {image.credit ? (
                <p className="mt-2 text-xs text-ink-400">
                  Photo:{" "}
                  <a
                    href={image.credit.source}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="underline"
                  >
                    {image.credit.author}
                  </a>{" "}
                  · {image.credit.license}
                </p>
              ) : null}
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="shrink-0 rounded-md p-2 text-ink-500 hover:bg-mist-200"
            >
              <X className="size-5" aria-hidden />
            </button>
          </figcaption>
        </figure>
      ) : null}
    </dialog>
  );
}
