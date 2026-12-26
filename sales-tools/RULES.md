# RULES.md — Sales Tools Umbrella App

> Single source of truth for scope, stack, and non-negotiables.
> Any AI-generated code that contradicts this file is wrong. Re-prompt, don't patch.

---

## 1. Product in one paragraph

A mobile-web-first umbrella of small, fast, **local-only** JavaScript tools for
sales reps and small business owners in India: UPI QR, WhatsApp links, QR/vCard
generators, lead follow-up tracker, quote & invoice builders, commission
calculator. **No signup, no backend, no accounts.** Every tool is usable on first
load with zero setup. Data lives on the user's device. The app is a PWA that
works fully offline after first load. Growth channel is Google search — every
tool is its own indexable landing page.

---

## 2. Hard constraints (non-negotiable)

1. **NO authentication.** No login, no signup, no OAuth, no "continue with Google".
2. **NO backend.** No server, no API routes, no database, no cloud functions.
   The build must be a static export deployable to Cloudflare Pages / Firebase
   Hosting free tier.
3. **NO paid APIs or keys.** Client-side only. If a feature needs a server, it
   is out of scope — cut it, don't fake it.
4. **NO onboarding gate.** No modal, no "complete your profile", no setup wizard
   on first visit. Every tool renders a working form + output path immediately.
5. **NO required fields beyond what the tool's output genuinely needs.** If a
   field is missing, the tool still generates — omit or leave blank.
6. **NO network calls for core tool functionality.** The tools must work with
   the network off. (Exception: optional future backup/sync, not in v1.)
7. **NO PII leaves the device.** No analytics payloads containing names, phones,
   emails, amounts, or invoice contents. Ever.
8. **Mobile-first, responsive to desktop.** Design at 360px first. Layout must
   work at 360px (phone), 768px (tablet), 1280px+ (desktop). Use a single
   responsive layout — no separate mobile and desktop codebases.
   Touch targets ≥ 44px. Primary action reachable one-handed on mobile.
9. **Budget = ₹0.** Free tier hosting, MIT/Apache libraries only.

---

## 3. Stack (pinned — do not change without updating this file)

- **Build:** Vite + React + TypeScript
- **Styling:** Tailwind CSS (utility-first; no component library heavier than a
  few KB; no MUI/AntD/Chakra)
- **Routing:** React Router (client-side; static export)
- **Local DB:** Dexie (IndexedDB) — schema versioned from day 1
- **Small prefs:** localStorage (theme, favorites, last-used tool only)
- **QR generation:** `qrcode` (MIT, ^1.5.4) + `@types/qrcode` (dev) — installed Day 3.
  Import only inside lazy tool chunks (upi-qr, wa-link, qr-generator, vcard, business-card).
- **PDF:** browser print stylesheet (`@media print`) as primary; `jsPDF` only if
  print-to-PDF fails on iOS Safari — not installed.
- **CSV (stretch):** `papaparse` (MIT) — not installed; hold until needed.
- **Testing:** `vitest` (dev) — unit tests for pure functions only (validators,
  link builders, totals). No UI test runner.
- **PWA:** `vite-plugin-pwa`
- **Hosting:** Cloudflare Workers Builds (free tier, static assets) —
  connected to GitHub repo `qualityCodeDump/sales-kit`.
  - Live URL: `https://sales-kit.rahsut413.workers.dev`
  - Build command: `bun run build`
  - Deploy command: `npx wrangler deploy`
  - Config: `wrangler.json` at repo root:
    `assets.directory = "./dist"`,
    `assets.not_found_handling = "single-page-application"`
    (SPA fallback so `/tool/*` direct loads return `index.html`).
  - Auto-deploy: enabled on push to `main`.
  - Environment var: `NODE_VERSION=20` (Cloudflare build env).
  - Cloudflare Access: OFF (public SEO site).
- **Analytics:** Cloudflare Web Analytics or GA4 with PII explicitly disabled

**Installed runtime deps (5 of 12 max):** react, react-dom, react-router-dom,
dexie, qrcode.
**Installed dev deps:** vite, @vitejs/plugin-react, typescript, @types/react,
@types/react-dom, tailwindcss, @tailwindcss/vite, vite-plugin-pwa,
@types/qrcode, vitest.

**Dependency budget: ≤ 12 runtime packages.** Every new package must be
justified in the commit message. Review `package.json` diff before accepting
any AI output. Hold `jspdf` and `papaparse` until the tool that needs each.

---

## 4. Architecture rules

1. **One tool = one folder + one registry entry.** Adding a tool must never
   require editing more than: `tools/<slug>/` + one line in `src/tools/registry.ts`.
2. **Registry is the single source of truth** for name, slug, category, icon,
   component, and SEO meta. Home grid, search, favorites, routes, and sitemap
   all read from it.
3. **Shared modules, not copy-paste:** `src/shared/QRCanvas.tsx` (component:
   text, size, fg, bg, format 'png' | 'svg') + `src/shared/qrHelpers.ts`
   (render, 1024px PNG/SVG download, clipboard copy with fallback, Web Share).
   Built Day 3 — reuse for General QR and vCard. Plus `DocumentLayout`
   (quote + invoice share one engine, to be built), `storage` (Dexie wrapper),
   `defaults` (auto-capture + pre-fill), `Toast`, `useProfileDefaults`.
4. **Route-level code splitting.** Each tool lazy-loaded. Home shell must not
   import tool code.
5. **Storage schema is versioned.** Any schema change ships with a Dexie
   migration. Never wipe user data on upgrade.
6. **Files ≤ 300 lines.** If a file grows past that, split it.
7. **TypeScript strict.** No `any` in committed code. No `@ts-ignore` without
   a comment explaining why.
8. **No `innerHTML` / `dangerouslySetInnerHTML` with user-provided text.**
   Escape everything rendered into quote/invoice previews.

---

## 5. UX rules

1. **First load = working tool.** No setup, no tutorial, no empty dashboard.
2. **Auto-capture, don't ask.** On successful submit, persist reusable fields
   (business name, phone, VPA, GSTIN, logo, address, recent clients/payees) to
   the `defaults` store silently. Show a small "Saved on this device" chip only
   after the first capture.
3. **Pre-fill with an out.** Any pre-filled field shows a subtle "from last
   time ✎" affordance and is freely editable.
4. **Inline validation, human error copy.** No alert boxes. No dead ends.
5. **Every tool has:** empty state, loading state (if any), success state,
   download/share action, and a one-line "what this does / privacy" note.
6. **Destructive actions confirm. Deletes offer 5s undo toast.**
7. **Dark mode** via `prefers-color-scheme`; no theme toggle required for v1.
8. **No hover-only affordances.** Everything works on touch.
9. **Stale-output safety (Generate-button tools).** Any edit to an input, mode
   tab, country code selector, export size, template picker, merge variable,
   recent chip, or navigation prefill immediately clears generated output and
   disables output actions until the user clicks Generate again. No
   auto-regenerate. Live-preview tools (Business Card Generator) derive QR
   output reactively from current valid fields with no Generate button; actions
   are enabled whenever Full name is valid , making stale
   output impossible. The rule applies only to tools that show a Generate
   button (UPI QR, WhatsApp Link, General QR, vCard).

---

## 5.0 Visual & layout baseline

**Breakpoints (Tailwind defaults):** sm 640 · md 768 · lg 1024 · xl 1280

**Layout per breakpoint:**
- 360–639px: single column; compact 56px top bar (brand SVG + short title +
  Search/Favorites icon buttons); 44px rounded-full search input below bar;
  category pills row (horizontal scroll); bottom nav dock (Home · Favorites ·
  Settings, 56px, solid white, 1.5px top border). Primary action is a full-width
  button at the bottom of the tool card.
- 640–1023px: top nav replaces bottom dock; max-width 640px centered.
- 1024px+: two-column tool page (form left max 480px, sticky output preview
  right); top nav; home grid 3 columns.

**Visual style (locked — matches shipped shell):**
- Background: fixed CSS pastel gradient layer behind the app
  (`fixed inset-0 -z-10 pointer-events-none`, pale blue → lavender → pink).
  No background images. No `background-attachment: fixed`.
- Surfaces: crisp outline / flat pastel. `bg-white`, `border-[1.5px]
  border-slate-900/85`, `rounded-2xl`, no blur, no large shadows.
- Accent pastels: sky (#BFE3FF), butter (#FFF0B3), mint (#CDEFD8),
  lilac (#E2D6FF), peach (#FFD9CC).
- Accent color: indigo-600 for active pills/icons/primary buttons.
- Typography: system font stack. Headings slate-900 semibold/bold.
  Subtext slate-500/600.
- Icons: inline SVG only (`src/icons.tsx`), no icon library.
- Brand mark: 24px inline SVG lightning glyph + short title "SalesKit".
- No illustrations, no onboarding animations, no hero sections.
- Dark mode: not in v1.

**Tool page skeleton:** compact top bar → title + SEO line → form → output
area → action buttons. Same card/border language as home.

---

## 6. Data & privacy rules

1. **Data is per-device.** Communicate this plainly in Settings and on the home
   screen: "Your data stays on this device."
2. **Export/Import JSON is a MUST** (F0.9) — it is the only backup story until
   signup exists. Unmissable button in Settings; soft nudge after ~20 records.
3. **Clear-all-data** requires typed confirmation and explicitly lists every
   deleted category (business details, leads, quotes, invoices, custom message
   templates, recent payees and numbers, and preferences; cannot be undone).
4. **Honest copy:** warn that clearing browser data, private mode, or switching
   devices loses data. Do not hide this.
5. **Payment tools show a disclaimer:** the app only builds payment intent
   links (`upi://pay?...`); it does not process, hold, or verify money.
6. **Non-overwriting JSON import merge:** `src/storage/backup.ts` uses pure
   planners (`src/storage/backupMerge.ts`) and never overwrites existing rows
   by `id` — on collision it strips `id` and uses `bulkAdd` (new auto-id) or
   dedupes by natural key, never `bulkPut` on multi-row tables.
   `defaults['business']` uses restore semantics (non-empty backup values
   replace local; empty/missing leave local untouched; single-row `put`);
   `templates` match by `createdAt` and keep the newer `updatedAt` (unmatched
   rows added via `bulkAdd`); `recentPayees` merge by lowercase `vpa` (keep
   newer `lastUsedAt`, cap 5).

---

## 7. Performance & PWA rules

1. **Initial JS ≤ 150 KB gzipped.** LCP < 2.5s on 4G mid-range Android.
   Current baseline (Day 5/6 SEO pass): **95.06 KB gzipped** initial JS.
2. **PWA installable**, service worker precaches the shell (32 entries, 625.46 KiB); all tools work
   offline after first load. Offline indicator visible when disconnected.
3. **QR generation and PDF/print off the critical path** (lazy, on demand).
   All tool routes must be lazy-loaded; never import tool code into the shell.
4. **Lighthouse mobile ≥ 90** on Performance, Accessibility, Best Practices, SEO
   before launch.
5. **No-blur rule:** `backdrop-blur` is not used anywhere in the app. Cards use
   flat `bg-white` + 1.5px dark border. If a floating layer ever needs
   separation, use a solid white bg + 1.5px border instead.
6. **Animation rule:** animate only `transform` and `opacity`. Never animate
   `box-shadow`, `filter`, or `backdrop-filter`. No external fonts, no icon
   libraries, no image assets — inline SVG only.
7. **Bundle budget check:** run `npm run build` after each module; initial JS
   must stay ≤150KB gzipped. Current chunks (7-fix corrective pass): initial JS 95.06 KB ·
   CSS 7.50 KB · lazy toolSeoData 5.64 KB · business-card UI 5.37 KB ·
   card PNG renderer 1.35 KB · vcard UI 3.58 KB · shared vcard pure 1.44 KB ·
   qr-generator 5.16 KB · templates 3.92 KB · wa-link 4.90 KB · upi-qr 3.68 KB ·
   QRCanvas/qrHelpers 11.29 KB · templateStore 6.56 KB ·
   schema/Dexie 33.21 KB · Settings 4.99 KB. Tests: **69/69 passing (7 files)**.
   PWA precache: **32 entries (625.46 KiB)**. Build runs zero-dep Vite SSR
   prerender (`scripts/prerender.mjs`) for 13 routes + `sitemap.xml` +
   `robots.txt` + `llms.txt` using configurable `SITE_URL` env (default
   `https://sales-kit.rahsut413.workers.dev`). Every push to `main` auto-deploys
   to Cloudflare Workers; verify direct loads of `/tool/<slug>` on prod URL after each deploy.
8. **Shared data locality:** static reference data (e.g. built-in templates)
   lives in src/shared/ and may only be imported by lazy tool chunks. Tools
   that use it optionally (wa-link picker) must dynamic-import it on demand.
   Verify after each build that initial JS is unchanged and report new lazy
   chunk sizes.


---

## 8. SEO rules (growth channel — treat as functional)

1. **Static HTML per tool route** — ✅ implemented via `scripts/prerender.mjs`
   (13 routes: `/`, `/favorites`, `/settings`, 6 built tools, 4 placeholder tools).
2. **One keyword per page** — ✅ unique `<title>`, `<meta description>` (home ≤155 chars),
   `<h1>`, 150–250 word About copy, How-to steps, and 4 FAQs per indexable route.
3. **JSON-LD** `SoftwareApplication` + `FAQPage` on home and all 6 built tools — ✅.
4. **`sitemap.xml` + `robots.txt` + `llms.txt`** generated from the registry — ✅
   (indexable routes only in sitemap; AI crawlers explicitly allowed in `robots.txt`).
5. **Internal links** (`relatedSlugs` across all 10 tools + nav/footer `<a href>`) — ✅.
6. **Canonical + noindex rules** via configurable `SITE_URL` env — ✅
   (`/` + 6 built tools indexable with canonical; `/favorites`, `/settings`, and 4
   placeholder tools `noindex, follow` without canonical).
7. **OG/Twitter social metadata** using existing `/pwa-512x512.png` — ✅
   (per-tool custom OG images remain future optional polish).
8. **No client-only rendering of the H1/meta** — ✅ all H1/meta/intro/FAQ/links
   are present in static prerendered HTML and synced on SPA navigation.

---

## 9. Accessibility rules

Semantic HTML, labeled inputs, visible focus states, 4.5:1 contrast,
`aria-label` on icon buttons, `prefers-reduced-motion` respected. Every tool
usable by keyboard.

---

## 10. Scope — v1 (2-week MVP)

**Build (in order):**
1. Shell + registry + storage + auto-capture — ✅ Day 1
2. QR engine (`src/shared/QRCanvas.tsx` + `qrHelpers.ts`) — ✅ Day 3
3. F1 UPI QR (with amount) — ✅ Day 3, device-tested by owner (G2)
4. F2 WhatsApp link — ✅ Day 4, device-tested
   F2 Template manager (30 EN/HI built-ins + custom) — ✅ Day 5, verified
   Deployment live (Cloudflare Workers) — ✅ Day 5
5. F5 General QR — ✅ Day 5, device-verified
   F5 vCard — ✅ Day 5, device-verified (+ bugfix & "Create Business Card" router-state handoff)
6. F5b Business Card Generator (tool #10, 1600×1000 PNG with vCard QR) — ✅ Day 5/6
   (accepts explicit vCard → Business Card router-state handoff; cleared on mount)
7. F3 Lead/Follow-up Tracker (Today view, cadence, quick actions) — next (Days 6–8)
8. F4 Quote Builder (print-to-PDF)
9. F4 Invoice Builder + quote→invoice
10. F6 Commission calculator
11. F0.9 Export/Import JSON (Settings UI exists; verify full Dexie shape once
    leads/quotes exist)
12. SEO pass + PWA + real-device test

**Stretch (only if on track Day 12):** discount/margin calc, CSV lead import,
receipt PDF, UTM builder, order-share message.

**Cut (do not build in v1):** QR scanner (camera), currency converter, email
sequences, pipeline drag-drop, any sync/backup account.

---

## 11. Cut order if behind schedule

1. Stretch items
2. Invoice (ship Quote-only — still closes deals)
3. Lead stats strip
4. Template manager (ship WhatsApp link without templates)

**Never cut:** UPI QR, WhatsApp link, Lead Tracker, Export/Import, SEO meta,
real-device testing on iOS Safari + Android Chrome.

---

## 12. Definition of Done (every tool, every time)

A tool is done only when ALL are true:

- [ ] Works fully offline on a 360px phone
- [ ] Zero setup required on first load; auto-captures reusable fields
- [ ] Inline validation with human-readable errors
- [ ] Empty state present
- [ ] Download/share works on **real** iOS Safari and Android Chrome (not just DevTools)
- [ ] Unique SEO title/description/H1 + FAQ + JSON-LD
- [ ] One analytics event on open, one on download/share (no PII)
- [ ] Keyboard accessible, 4.5:1 contrast
- [ ] File ≤ 300 lines; no `any`; no `innerHTML` with user text
- [ ] Live on the deployed URL (not just localhost)
- [ ] Pure logic has Vitest unit tests (validators, link builders, totals);
      UI/device behavior stays manual
- [ ] Spec file updated: status + only verified acceptance boxes ticked;
      device items left unchecked until G7

---

