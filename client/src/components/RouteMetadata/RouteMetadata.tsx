import { useEffect } from "react";
import { useLocation } from "react-router";

import { SITE_NAME } from "../../data/site";

type RouteMetadataProps = {
  title: string;
  description: string;
  robots?: string;
  type?: "website" | "article";
};

function setMetaContent(
  attribute: "name" | "property",
  key: string,
  content: string,
) {
  const selector = `meta[${attribute}="${key}"]`;
  let meta = document.head.querySelector<HTMLMetaElement>(selector);

  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute(attribute, key);
    document.head.append(meta);
  }

  meta.content = content;
}

export function RouteMetadata({
  title,
  description,
  robots = "index, follow",
  type = "website",
}: RouteMetadataProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    const canonicalUrl = new URL(pathname, window.location.origin).href;

    document.title = title;
    setMetaContent("name", "description", description);
    setMetaContent("name", "robots", robots);
    setMetaContent("property", "og:title", title);
    setMetaContent("property", "og:description", description);
    setMetaContent("property", "og:type", type);
    setMetaContent("property", "og:url", canonicalUrl);
    setMetaContent(
      "property",
      "og:image",
      new URL("/og-image.png", window.location.origin).href,
    );
    setMetaContent(
      "property",
      "og:image:alt",
      `${SITE_NAME}, Frontend Engineer`,
    );
    setMetaContent("property", "og:image:type", "image/png");
    setMetaContent("property", "og:image:width", "1200");
    setMetaContent("property", "og:image:height", "630");
    setMetaContent("name", "twitter:card", "summary_large_image");
    setMetaContent("name", "twitter:title", title);
    setMetaContent("name", "twitter:description", description);
    setMetaContent(
      "name",
      "twitter:image",
      new URL("/og-image.png", window.location.origin).href,
    );
    setMetaContent(
      "name",
      "twitter:image:alt",
      `${SITE_NAME}, Frontend Engineer`,
    );

    let canonical = document.head.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );

    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }

    canonical.href = canonicalUrl;
  }, [description, pathname, robots, title, type]);

  return null;
}
