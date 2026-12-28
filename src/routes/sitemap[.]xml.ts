import { createFileRoute } from "@tanstack/react-router";

import { countryGuides } from "@/lib/country-guides";
import { coverLetterExamples } from "@/lib/cover-letter-examples";
import { resumeExamples } from "@/lib/resume-examples";
import type {} from "@tanstack/react-start";

const BASE_URL = "https://gotaofferr.com";

/**
 * lastmod policy: pages changed in the current release carry the release date;
 * pages untouched since the content baseline carry the baseline date. A page
 * with no known content change keeps the baseline rather than a fresh date, so
 * the freshness signal stays honest.
 */
const RELEASE_DATE = "2026-12-28";
const CONTENT_BASELINE = "2026-10-03";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
  lastmod?: string;
}

const entries: SitemapEntry[] = [
  { lastmod: RELEASE_DATE, path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/tailor", lastmod: "2026-10-03", changefreq: "weekly", priority: "0.9" },
  { path: "/resume-builder", lastmod: "2026-10-03", changefreq: "weekly", priority: "0.9" },
  { path: "/ats-checker", lastmod: "2026-10-10", changefreq: "weekly", priority: "0.9" },
  { lastmod: CONTENT_BASELINE, path: "/ai-interview", changefreq: "monthly", priority: "0.7" },
  { lastmod: CONTENT_BASELINE, path: "/ai-cover-letter-generator", changefreq: "monthly", priority: "0.9" },
  { lastmod: CONTENT_BASELINE, path: "/pricing", changefreq: "monthly", priority: "0.8" },
  { lastmod: CONTENT_BASELINE, path: "/how-it-works", changefreq: "monthly", priority: "0.7" },
  { lastmod: CONTENT_BASELINE, path: "/jobs", changefreq: "weekly", priority: "0.7" },
  { path: "/faq", lastmod: "2026-10-03", changefreq: "monthly", priority: "0.6" },
  { lastmod: CONTENT_BASELINE, path: "/about", changefreq: "yearly", priority: "0.5" },
  { path: "/contact", lastmod: "2026-10-03", changefreq: "yearly", priority: "0.5" },
  { lastmod: CONTENT_BASELINE, path: "/privacy", changefreq: "yearly", priority: "0.3" },
  { lastmod: CONTENT_BASELINE, path: "/terms", changefreq: "yearly", priority: "0.3" },

  { lastmod: RELEASE_DATE, path: "/blog", changefreq: "weekly", priority: "0.7" },

  { lastmod: CONTENT_BASELINE, path: "/examples/resumes", changefreq: "weekly", priority: "0.8" },
  { path: "/examples/cover-letters", lastmod: "2026-10-03", changefreq: "weekly", priority: "0.8" },
  {
    path: "/blog/can-ai-tailor-my-resume-to-a-job-posting",
    changefreq: "monthly",
    priority: "0.8",
  },
  {
    path: "/blog/how-to-create-a-custom-resume-for-a-job-description",
    changefreq: "monthly",
    priority: "0.8",
  },

  ...resumeExamples.map((example) => ({
    path: `/examples/resumes/${example.slug}`,
    changefreq: "monthly" as const,
    priority: "0.7",
  })),
  ...coverLetterExamples.map((example) => ({
    path: `/examples/cover-letters/${example.slug}`,
    changefreq: "monthly" as const,
    priority: "0.7",
  })),
  ...countryGuides.map((guide) => ({
    path: `/guides/${guide.slug}`,
    changefreq: "monthly" as const,
    priority: "0.8",
  })),
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            `    <lastmod>${e.lastmod ?? CONTENT_BASELINE}</lastmod>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
