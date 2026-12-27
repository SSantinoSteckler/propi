import type { Metadata } from "next";
import { SITE_URL } from "./config";
export function webOrigin() {
  return SITE_URL;
}
/** Imagen para WhatsApp y redes: siempre 1200 × 630, en un formato que aceptan. */
export const SHARE_IMAGE = "/og.png";
export function publicMetadata({
  title,
  description = "",
  path,
  image = SHARE_IMAGE,
  noindex = false,
}: {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  noindex?: boolean;
}): Metadata {
  const url = path ? `${webOrigin()}${path}` : undefined;
  const images = [
    { url: new URL(image, webOrigin()).toString(), width: 1200, height: 630, alt: title },
  ];
  return {
    title,
    description: description.slice(0, 180),
    alternates: url ? { canonical: url } : undefined,
    robots: { index: !noindex, follow: !noindex },
    openGraph: {
      type: "website",
      locale: "es_AR",
      siteName: "Propi",
      title,
      description: description.slice(0, 180),
      url,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description.slice(0, 180),
      images: images.map((i) => i.url),
    },
  };
}
export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
