# Route — last-mile dispatch prototype

A front-end concept of a last-mile delivery dispatch tool, for a fictional Lagos operator called
**Iwalewa Logistics**. Mobile-first and map-centric: it is designed to be held in one hand by a
dispatcher and glanced at on a phone mount by a driver.

**Live:** <https://sonnyagent30-beep.github.io/route-demo/>

> PROTOTYPE — a front-end concept of the dispatch tool. No vehicles, no drivers, no database. Every
> route, stop and delivery is invented.

---

## What it demonstrates

Five screens, no more:

| Route | Screen |
|---|---|
| `/` | **Board** — today's dispatch: routes running, deliveries done against plan, drivers on the road, exceptions needing a decision, and a fixed-clock activity feed. |
| `/routes` | **Routes** — every run sheet with stops delivered, current position, status, and a client-side status filter. |
| `/routes/[id]` | **Route detail** — a hand-drawn schematic map with numbered stops, the stop list with recipient, window, proof-of-delivery state and cash, plus any mid-route handover. |
| `/drivers` | **Drivers** — vehicle, plate, phone, route today, completions and cash held. |
| `/about` | **About** — what the demo is, and what is deliberately absent. |

The operational story it follows: a Toyota HiAce on `R-03` stops at Ikorodu roundabout with a blown head
gasket at 12:40. Its three open stops are handed to another driver on `R-05` at 13:40, and reappear on
that route as `H1–H3` while staying visible on the original sheet for the record. One failed delivery
attempt and one ₦12,000 cash-on-delivery shortfall round out the day's exceptions.

## Stack

- **Next.js 16.2.10** with `output: "export"` (static HTML, no server)
- **React 19.2.4**, **TypeScript** strict
- **Two Google fonts** via `next/font/google`: Archivo (UI) and IBM Plex Mono (numbers, plates, ids)
- **Hand-written CSS** in `src/app/globals.css` — no Tailwind, no CSS framework
- No map library, no tiles, no API keys, no external requests at runtime

## Run it locally

```bash
npm install
npm run dev          # http://localhost:3000/route-demo/
npx tsc --noEmit     # typecheck
npm run build        # static export to out/
```

To preview the built export with the correct base path, serve a directory that *contains* a folder named
`route-demo`:

```bash
mkdir -p preview/route-demo
cp -r out/. preview/route-demo/
python3 -m http.server 8099 --directory preview
# open http://localhost:8099/route-demo/
```

## The one rule: figures are derived, never typed

No page holds a count. Every total, percentage, progress bar, driver state and summary sentence is computed
from the arrays in `src/data/dispatch.ts` by the selectors in `src/lib/metrics.ts`:

- 43 stops across 6 routes; each route's stop list is filtered from the single `stops` array.
- Board headline, progress bar and completion percentage come from `countStops(stops)`.
- "Routes in progress", "drivers on the road" and "exceptions to clear" are filters over the route and
  driver arrays, not written numbers.
- Cash collected, outstanding and shortfall come from each stop's `codDue` / `codCollected` fields.
- The handover is data: `handoverTo` on three stops; `R-05` receives them via `handedTo(route)` and they are
  counted once in every total.

Change a status in the data file and rebuild — the board, route list, route detail and driver cards all move
together. The demo clock is a single constant (`demoNow`: **Fri 20 Nov 2026, 14:05 WAT**), so delivery
times, positions and "13 min ago" labels cannot contradict each other.

## What is deliberately absent

- **No database.** Records are typed constants; nothing is persisted or editable.
- **No real map or geocoding.** The map is a schematic drawn by hand: numbered stops on a line. No tiles,
  no provider, no GPS, no API key.
- **No driver app.** Nothing is sent to a phone; phone numbers are plain text, not dialable.
- **No real proof-of-delivery capture.** "Photo + signature" is a label on invented data. No camera, no
  stored image, no signature.
- **No SMS or WhatsApp.** No notification of any kind is sent.
- **No live tracking.** The clock is frozen at 14:05; the page does not tick.
- **No courier API integration.** No imports, webhooks, quotes or real-world performance metrics.
- **No authentication or roles.** No accounts, no audit trail.
- **No editing or back end.** The only interaction is navigation and one client-side filter.

## Verify

`scripts/verify.py` loads every route at **390px** and **1440px** with Playwright using the local Chrome
binary, and asserts:

- HTTP 200, no `pageerror`, no console error, no 4xx/5xx response
- `documentElement.scrollWidth - clientWidth === 0` (no horizontal overflow)
- the page is actually styled: computed body background, stylesheet count, Archivo applied, prototype
  banner present, `noindex` and the favicon path correct
- every internal link resolves 200

```bash
# with the export served at http://localhost:8099/route-demo/
python scripts/verify.py

# or against the live deployment:
BASE_URL=https://sonnyagent30-beep.github.io/route-demo python scripts/verify.py
```

(`scripts/verify.py` needs Playwright with a Chromium-family binary; it launches
`/usr/bin/google-chrome-stable` with `--no-sandbox`.)

## Deploy

- Source lives on `main`; the built `out/` directory (plus `.nojekyll`) is force-pushed to `gh-pages`, and
  GitHub Pages serves `gh-pages / /`.
- **`basePath` in `next.config.mjs` must equal the repository name, character for character**
  (`/route-demo`). `output: "export"` bakes it into every asset URL, so renaming the repo or changing the
  base path requires a rebuild — not just a redeploy. A mismatch returns HTTP 200 with a 404 stylesheet.
- The favicon is referenced as the absolute `/route-demo/favicon.svg`, because `basePath` is not applied to
  icon paths in `metadata.icons`.
- `.nojekyll` must be committed to `gh-pages`, or Jekyll deletes every `_next/` asset.
- `metadata.robots` is `{ index: false, follow: false }`: this is a design artefact, not a product, and a
  fictional company should not rank in search results.

## Honesty note

**Iwalewa Logistics is fictional.** Every route, stop, driver, recipient, phone number, plate, amount and
time in this repository is invented for demonstration. Nothing is connected to a real courier, a real map
or a real payment system, and no figure here should be read as a claim about any real company.
