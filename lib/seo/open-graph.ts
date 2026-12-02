import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

/** Default share image (app/opengraph-image.tsx). A page-level `openGraph` replaces the inherited one, so pages must list it. */
export const defaultOgImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: siteConfig.name,
};

/** Per-page Open Graph + Twitter tags using the default share image. */
export function pageSocialMetadata({
  path,
  title,
  description,
}: {
  path: string;
  title: string;
  description: string;
}): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      title,
      description,
      url: `${siteConfig.canonicalUrl}${path}`,
      siteName: siteConfig.name,
      locale: "en_GB",
      type: "website",
      images: [defaultOgImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [defaultOgImage],
    },
  };
}
