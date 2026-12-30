import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { StartClient } from "@tanstack/react-start/client";

/**
 * Document-level hydration, explicit rather than implicit.
 *
 * The server renders the app div and then its scripts; the client renders the
 * app div only. Hydrating the document is what the framework does by default,
 * and this entry keeps it that way on purpose so the app div exists exactly once.
 */
startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <StartClient />
    </StrictMode>,
  );
});
