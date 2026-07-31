# VERRDICT — Network Governance

A React + TypeScript single-page prototype for a network governance console:
asset intelligence, change assurance, lifecycle/EOL tracking, and trend
analysis, driven entirely by local mock data.

**Live demo:** https://achyutkhanpara7.github.io/JPMC-Verrdict/

## Getting started

```bash
npm install
npm run dev      # dev server with HMR
```

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Type-check (`tsc -b`) then build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Oxlint |

## Screens

| Screen | Source | Contents |
| --- | --- | --- |
| Overview | `src/pages/overview/` | KPI cards, risk donut, work queue |
| Asset intelligence | `src/pages/assets/` | Inventory, vendor sources, signal ↔ asset map, import flow |
| Change assurance | `src/pages/change/` | Change records, issue stack, verdict drawers |
| Lifecycle | `src/pages/lifecycle/` | EOL status, alert center, milestone matrix, ranking rules, audit ledger |
| Trend analysis | `src/pages/trend/` | Trend charts and drill-down drawer |

## How it's put together

- **No router.** Page and tab state live in React state; `src/lib/url.ts`
  mirrors them into `window.location.search` so deep links stay shareable.
  Params in play: `p` (page), `tab`, `ltab`, `asset`, `affected`, `q`,
  `stype`, `sev`, `vendor`, `loc`.
- **Auth is a stub.** `LoginPage` sets a `vd-auth` flag in `localStorage`;
  there is no backend and no credential check.
- **Data is static.** Everything renders from the fixtures under `src/data/`
  and the per-page `data.ts` modules — no network calls.
- **Styling is plain CSS.** Design tokens in `src/styles/tokens.css`, shared
  component classes in `src/styles/components.css`, with inline styles for
  one-off layout.
- `docs/signal-asset-map-notes.md` records how the signal ↔ asset map figures
  were reconciled against the other screens.

## Deployment

Pushes to `main` build and publish to GitHub Pages via
`.github/workflows/deploy.yml`. Enable it once under **Settings → Pages →
Build and deployment → Source: GitHub Actions**.

The Vite `base` is `'./'`, so one build works from the dev server, a local
`preview`, and the Pages project subpath without further configuration.
