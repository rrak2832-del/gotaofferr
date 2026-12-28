import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { RouteError } from "@/components/RouteError";
import { RouteNotFound } from "@/components/RouteNotFound";
import { Button } from "@/components/ui/button";
import { SITE_IMAGE } from "@/lib/seo";

const TITLE = "Resume and Job Search Guides | GotaOfferr";
const DESCRIPTION =
  "Practical guides on tailoring a resume to a job posting, writing a custom resume, and getting past applicant tracking systems without inventing experience.";
const CANONICAL = "https://gotaofferr.com/blog";

const POSTS = [
  {
    to: "/blog/can-ai-tailor-my-resume-to-a-job-posting" as const,
    slug: "can-ai-tailor-my-resume-to-a-job-posting",
    title: "Can AI tailor my resume to a job posting?",
    description:
      "How AI matches your resume to a job posting: keyword mapping, ATS parsing, rewritten bullets, and why it beats editing by hand for every application.",
  },
  {
    to: "/blog/how-to-create-a-custom-resume-for-a-job-description" as const,
    slug: "how-to-create-a-custom-resume-for-a-job-description",
    title: "How to write a custom resume for a job description",
    description:
      "A step-by-step method for writing a custom resume to a job description: requirement mapping, keyword optimisation, and an ATS-safe layout that scores.",
  },
];

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: CANONICAL },
      { property: "og:image", content: SITE_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: SITE_IMAGE },
    ],
    links: [{ rel: "canonical", href: CANONICAL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: TITLE,
          description: DESCRIPTION,
          url: CANONICAL,
          hasPart: POSTS.map((post) => ({
            "@type": "Article",
            headline: post.title,
            description: post.description,
            url: `https://gotaofferr.com/blog/${post.slug}`,
          })),
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://gotaofferr.com/" },
            { "@type": "ListItem", position: 2, name: "Guides", item: CANONICAL },
          ],
        }),
      },
    ],
  }),
  component: BlogIndex,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function BlogIndex() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16 sm:py-24">
      <h1 className="font-display text-4xl font-bold text-foreground sm:text-5xl">
        Resume and job search guides
      </h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Short, specific guides on tailoring a resume to a posting, writing a custom resume, and
        getting read correctly by applicant tracking systems. No filler, no invented experience.
      </p>

      <ul className="mt-12 space-y-4">
        {POSTS.map((post) => (
          <li key={post.slug}>
            <Link
              to={post.to}
              className="block rounded-xl border border-border bg-card p-6 transition-colors hover:border-foreground/30"
            >
              <h2 className="font-display text-xl font-semibold text-card-foreground">
                {post.title}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">{post.description}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                Read the guide <ArrowRight className="size-4" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-16 rounded-xl border border-border bg-card p-8 text-center">
        <h2 className="font-display text-2xl font-semibold text-card-foreground">
          Put the guide to work
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
          Paste a job description and your resume. GotaOfferr rebuilds it for that posting in a
          single-column, ATS-safe format, and writes the matching cover letter.
        </p>
        <Button asChild size="lg" className="mt-6">
          <Link to="/tailor">
            Tailor my resume <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </main>
  );
}
