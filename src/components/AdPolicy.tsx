import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

import { useSubscription } from "@/hooks/useSubscription";
import type { PlanTier } from "@/lib/plans";

/**
 * Ads by plan. No new ad slots and no layout change: the existing AdSense
 * script stays as is, this only pauses or resumes its requests.
 *   Free        ads everywhere, as today
 *   Starter     none on the homepage or tools; only low-interaction reading pages (blog, FAQ, guides, examples)
 *   Job Hunt    no ads
 *   Career Pro  no ads
 */
const STARTER_OK = /^\/(blog|faq|guides|examples)(\/|$)/;

export function adsAllowed(tier: PlanTier, path: string): boolean {
  if (tier === "career_pro") return false;
  if (tier === "job_hunt") return false;
  if (tier === "starter") return STARTER_OK.test(path);
  return true;
}

export const TIER_STORAGE_KEY = "gt_tier";

export function AdPolicy() {
  const { tier, loading } = useSubscription();
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (loading) return;
    try {
      localStorage.setItem(TIER_STORAGE_KEY, tier);
    } catch {
      /* private mode */
    }
    const w = window as unknown as { adsbygoogle?: unknown[] & { pauseAdRequests?: number } };
    w.adsbygoogle = w.adsbygoogle || [];
    const allowed = adsAllowed(tier, path);
    w.adsbygoogle.pauseAdRequests = allowed ? 0 : 1;
    // A plan that just ended (or a page where ads are now allowed) may have skipped loading the AdSense
    // script at page start because the old plan was remembered. Load it now so ads show at once,
    // not on the next full page load.
    const client =
      (import.meta.env["VITE_ADSENSE_CLIENT"] as string | undefined) ||
      (import.meta.env.PROD ? "ca-pub-9570238585409638" : undefined);
    // Load the ad script only once hydration is done. AdSense pushes <ins> and an
    // <iframe> straight into <body>, and if that lands mid-hydration React sees
    // body nodes it did not render and throws a hydration mismatch (error #418)
    // on every page. A short delay keeps the ad and the hydration from racing.
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (allowed && client && !document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) {
      // AdSense appends an <ins> and an <iframe> straight into <body>. React hydrates the
      // document, so if that lands while hydration is still running React sees body nodes
      // it did not render and throws error #418. Wait for the window load event and then
      // an idle slot, so the ad script cannot race the hydration.
      const inject = () => {
        if (document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) return;
        const el = document.createElement("script");
        el.async = true;
        el.crossOrigin = "anonymous";
        el.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
        document.head.appendChild(el);
      };
      // Same rule as DeferredThirdParty: the ad script must not touch <body> until
      // React has hydrated, otherwise its <ins> and <iframe> break hydration.
      const whenHydrated = () => {
        const w = window as unknown as { __gtHydrated?: boolean; requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number };
        if (w.__gtHydrated) {
          if (typeof w.requestIdleCallback === "function") w.requestIdleCallback(inject, { timeout: 2000 });
          else inject();
          return;
        }
        let tries = 0;
        timer = setInterval(() => {
          tries += 1;
          if (w.__gtHydrated || tries > 60) {
            clearInterval(timer);
            inject();
          }
        }, 100) as unknown as ReturnType<typeof setTimeout>;
      };
      whenHydrated();
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [tier, loading, path]);

  return null;
}

