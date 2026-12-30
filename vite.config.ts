// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import path from "node:path";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv } from "vite";

// Server-side code (email routes, server functions) needs non-VITE_ env vars
// in process.env. These are NOT exposed to the client bundle.
const serverEnv = loadEnv(process.env.NODE_ENV || "development", process.cwd(), "");
Object.assign(process.env, serverEnv);

// Build-time guard: the browser bundle bakes in VITE_SUPABASE_URL. If it points at
// another Supabase project, say so loudly here instead of shipping a build that
// quietly reads the wrong database.
{
  const expected = "ldoscymmtwhctaokkiaz";
  const url = process.env["VITE_SUPABASE_URL"] ?? "";
  const m = /^https?:\/\/([a-z0-9]{16,32})\.supabase\.(co|in)\b/i.exec(url);
  const ref = m ? m[1].toLowerCase() : null;
  if (ref !== expected) {
    console.warn(
      `[supabase-guard] VITE_SUPABASE_URL points at "${ref ?? "unknown"}", expected "${expected}". The server will refuse to boot.`,
    );
  }
}

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    // Custom client entry: hydrate into #app-root instead of the whole document, so
    // third-party nodes AdSense appends to <body> cannot cause a hydration mismatch.
    client: { entry: "client" },
  },
  // Workers AI binding for the interview voice (preview test). Plan not yet verified, so the app enforces its own hard daily cap (490).
  //
  // vars: the two public Supabase values the worker needs at runtime. They are not secrets
  // (both ship inside the browser bundle already), and putting them here means a git deploy
  // can no longer drop them the way dashboard-only variables did on 2026-12-25, which took
  // out comped plans, data export and profile-name decryption until they were restored.
  nitro: {
    cloudflare: {
      wrangler: {
        ai: { binding: "AI" },
        vars: {
          SUPABASE_URL: "https://ldoscymmtwhctaokkiaz.supabase.co",
          SUPABASE_PUBLISHABLE_KEY: "sb_publishable_OUm0Fb2QF6CvvQR7au7xPg_HPMBvOed",
        },
      },
    },
  },
  vite: {
    plugins: [],
    resolve: {
      alias: {
        // React Email's htmlparser2 path needs entities v4.5.0; pin every import
        // to the hoisted copy so a nested v5+ copy can't break SSR.
        "entities/lib/decode.js": path.resolve(process.cwd(), "node_modules/entities/lib/decode.js"),
        "entities/lib/encode.js": path.resolve(process.cwd(), "node_modules/entities/lib/encode.js"),
        entities: path.resolve(process.cwd(), "node_modules/entities"),
        // pdfjs-dist legacy build optionally imports this browser-only package,
        // whose exports map has no default/worker condition -> breaks SSR build.
        "path2d-polyfill": path.resolve(process.cwd(), "src/lib/path2d-polyfill-stub.ts"),
        canvas: path.resolve(process.cwd(), "src/lib/canvas-stub.ts"),
      },
    },
  },
});
