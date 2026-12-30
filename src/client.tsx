import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { StartClient } from "@tanstack/react-start/client";

/**
 * Hydrate into the app container rather than the whole document.
 *
 * React hydrates whatever root it is given. With `document` as the root, any
 * node a third-party script appends to <body> (AdSense adds an <ins> and an
 * <iframe>) is a body child React did not render, which throws hydration error
 * #418 on every page. Mounting the app inside #app-root keeps those siblings
 * outside the hydration tree, where they are ignored.
 */
const container = document.getElementById("app-root");

if (container) {
  startTransition(() => {
    hydrateRoot(
      container,
      <StrictMode>
        <StartClient />
      </StrictMode>,
    );
  });
} else {
  // The shell always renders #app-root; if it is missing, fall back to the
  // document so the app still boots instead of leaving a blank page.
  startTransition(() => {
    hydrateRoot(
      document,
      <StrictMode>
        <StartClient />
      </StrictMode>,
    );
  });
}
