/**
 * Date the current marketing content went live. Used for sitemap lastmod and
 * Article dateModified so freshness signals stay truthful: pages that have not
 * changed keep the baseline instead of claiming a fresh date.
 */
export const CONTENT_BASELINE = "2026-10-03";

/** Absolute URL of the shared social/preview image used across the site. */
export const SITE_IMAGE =
  "https://gotaofferr.com/og-image.png";

/** Publisher block reused in Article JSON-LD. */
export const SITE_PUBLISHER = {
  "@type": "Organization",
  name: "GotaOfferr",
  logo: { "@type": "ImageObject", url: "https://gotaofferr.com/favicon.png" },
} as const;
