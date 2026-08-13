import { useEffect } from "react";

const SITE_NAME = "Redemption Hour Faith Ministries";
const SHORT_NAME = "RHFM";

export interface SeoInput {
  title: string;
  description?: string;
  image?: string | null;
  type?: "website" | "article";
}

export function pageMeta({ title, description, image, type = "website" }: SeoInput) {
  const fullTitle = title === SITE_NAME ? title : `${title} · ${SHORT_NAME}`;

  const tags: Array<Record<string, string>> = [
    { title: fullTitle },
    { property: "og:title", content: fullTitle },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:type", content: type },
    { property: "og:locale", content: "en_GH" },
    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
  ];

  if (description) {
    tags.push({ name: "description", content: description });
    tags.push({ property: "og:description", content: description });
  }
  if (image) {
    tags.push({ property: "og:image", content: image });
  }

  return tags;
}

export function useSeo({ title, description, image }: SeoInput, ready = true) {
  useEffect(() => {
    if (!ready || typeof document === "undefined") return;

    const fullTitle = title === SITE_NAME ? title : `${title} · ${SHORT_NAME}`;
    document.title = fullTitle;

    setMeta("name", "description", description);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", description);
    setMeta("property", "og:image", image ?? undefined);
  }, [title, description, image, ready]);
}

function setMeta(attribute: "name" | "property", key: string, content: string | undefined) {
  if (typeof document === "undefined") return;

  const selector = `meta[${attribute}="${key}"]`;
  let tag = document.head.querySelector<HTMLMetaElement>(selector);

  if (!content) {
    tag?.remove();
    return;
  }

  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

export { SITE_NAME, SHORT_NAME };
