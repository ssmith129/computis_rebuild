# Computis App — working agreements

Crypto tax and accounting workspace for accountants and CPAs. React 18 SPA
(React Router 6) with an integrated Express server, built with Vite 7 and
Tailwind 3 on Radix + shadcn/ui.

## Rebuild in progress

This repository is mid-rebuild against a phased plan. Read the phase plan before
starting work; phases are dependency-ordered and each has a gate that must pass
before the next opens.

## Non-negotiables

1. **Tokens are a constraint, not a suggestion.**
   `client/global.css` is the only token source (129 custom properties). Never
   write a raw Tailwind palette class (`bg-blue-600`, `text-gray-800`) in
   `client/components/**` or `client/pages/**`. `pnpm lint:gate` fails on any
   new one; `eslint-baseline.json` records the pre-existing debt, which only
   goes down.

2. **No status by colour alone.**
   Any status, severity or confidence surface pairs colour with an icon **and**
   a word. Semantic `--success` / `--warning` / `--error` are fills and borders;
   small text uses the `*-text` tier, which is contrast-tuned for white
   backgrounds.

3. **No fabricated domain data.**
   This is an IRS-adjacent system of record. When a field has no real value,
   render an em-dash or a skeleton. Never compute a plausible substitute —
   a wrong number is worse than a blank one here.

4. **Affordances must be honest.**
   Anything that looks interactive must work. A sort control with no handler, a
   theme toggle that writes to nothing, a "coming soon" toast on a primary
   action — each is both an accessibility defect and a trust defect.

5. **Routes live in the manifest.**
   `client/routes/manifest.ts` is the single source for the router and the
   sidebar. Adding a route means adding it there with a `group`; `"hidden"` is
   allowed but requires a `hiddenReason`. `App.tsx` maps every manifest path to
   an element via `Record<RoutePath, ReactElement>`, so a route without a page —
   or a page without a route — is a compile error.

6. **Do not regress the strong baseline.**
   Global `*:focus-visible` ring (`global.css:980`), per-row indexed
   `aria-label`s, 44px touch targets on primary row actions, `aria-valuenow`,
   the `Button` primitive's loading/focus/active states, and the 40px row /
   25-per-page density CPAs rely on. These meet or exceed the bar — protect them.

## Commands

```
pnpm dev                 # Vite dev server + Express middleware, port 8080
pnpm typecheck           # tsc — must pass before every commit
pnpm test                # Vitest (jsdom)
pnpm lint                # report every raw-palette literal
pnpm lint:gate           # fail only on NEW literals vs eslint-baseline.json
pnpm build:client        # production build to dist/spa
pnpm preview             # serve the build on 127.0.0.1:4173

pnpm a11y:baseline       # axe-core across every route -> a11y-baseline.json
pnpm visual:baseline     # capture visual baseline  (needs preview running)
pnpm visual:compare      # diff current render against the baseline
```

## Project structure

```
client/
  routes/manifest.ts     # routing + navigation single source
  pages/                 # one component per route
  components/ui/         # vendored shadcn primitives — lint-exempt
  components/<feature>/  # feature components
  global.css             # design tokens (the only token source)
server/                  # Express API (currently unused by the client)
shared/                  # types shared by client and server
tests/                   # Vitest specs and setup
scripts/                 # a11y, visual and design-capture harnesses
```

## Deployment

The SPA history fallback exists for **both** hosts: `public/_redirects` for
Netlify, `rewrites` in `vercel.json` for Vercel. Security headers are mirrored
in `netlify.toml`. If you add a header to one, add it to the other.
