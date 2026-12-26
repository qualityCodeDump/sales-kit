# App Shell

- **Status:** ✅ Complete (Day 1) — shipped and reviewed
- **Routes:** `/`, `/favorites`, `/settings`, `/tool/:slug` (placeholder modules until each tool is built)
- **SEO keyword:** "sales tools for small business india"
- **Brand:** "SalesKit" with 24px inline SVG lightning mark
- **Visual style:** Crisp outline / flat pastel (see RULES.md §5.0) — white cards, `border-[1.5px] border-slate-900/85`, rounded-2xl, no `backdrop-blur`, no heavy shadows, fixed CSS pastel gradient background layer

## Home screen (`/`)
- **Compact top bar (~56px):** brand SVG mark + "SalesKit" on left; 40px Search & Favorites icon buttons on right
- **SEO `<h1>`:** "Sales tools for small business India" kept in DOM as a compact single line
- **Search input:** 44px rounded-full, white bg, 1.5px slate-900 border, live filters by name/category
- **Category pills:** All · Payments · Messaging · QR & Identity · Leads · Documents · Calculators (horizontal scroll; active = solid indigo-600)
- **Collections grid (`All` view only):** 2-column (mobile) / 3-column (desktop) folder-style cards, `h-[84px]`, 6px internal top color strip (sky, butter, mint, lilac, peach), icon chip + category name + tool count
- **Filtered / Search state:** selecting any category pill or typing in search hides the Collections grid and quick rows; shows `← All collections` back pill + category title/count + only matching tool cards
- **Quick / Recently used row:** full-width edge-to-edge horizontal scroll from `prefs.recent` (max 6), matching the category chips container bleed (`-mx-4 flex-nowrap px-4 sm:mx-0 sm:px-0`, `shrink-0 whitespace-nowrap` chips, hidden scrollbar, no inner clipping container)
- **Tool cards:** flat white, 1.5px slate-900 border, rounded-2xl, p-3.5, 40px pastel icon tile, title, category label, 2-line description, star favorite toggle
- **Responsive grid:** 1 col at 360px · 2 col at 640px · 3 col at 1024px+
- **SEO content below grid:** "About these tools" (180 words) + 4 FAQs (`h2` → `h3`) + footer with real `<a href>` anchors to Home, Favorites, Settings, and all 6 built tools
- **Static prerendering:** all 13 routes prerendered at build time via `scripts/prerender.mjs` (zero new deps) with `SITE_URL`-based canonical/OG/JSON-LD

## Favorites screen (`/favorites`)
- Same grid component as Home, filtered to favorites, with same category chips

## Navigation
- **Phone (360–639px):** fixed 56px bottom dock (Home · Favorites · Settings), solid white, `border-t-[1.5px] border-slate-900`, safe-area padding `pb-[env(safe-area-inset-bottom)]`
- **Tablet/Desktop (≥640px):** top nav (logo + Home / Favorites / Settings + search) replaces bottom nav

## Settings screen (`/settings`)
- Business details form (`defaults['business']`: businessName, phone, vpa, gstin, address — all optional, ✎ edit, no forced setup)
- Export JSON (Dexie defaults + all `prefs.*`)
- Import JSON (validates `DB_VERSION`; no `bulkPut` on multi-row tables; on `id` collision strip `id` and use `bulkAdd` via `backupMerge.ts`; `defaults['business']` restore semantics — non-empty backup replaces local, empty/missing leaves local untouched; `templates` match by `createdAt` keeping newer `updatedAt`; `recentPayees` merge by lowercase `vpa`, keep newer `lastUsedAt`, cap 5)
- Clear all data (typed confirm explicitly listing business details, leads, quotes, invoices, custom message templates, recent payees and numbers, and preferences; cannot be undone)
- "Your data stays on this device" note
- Toast confirmations + 5s delete undo where applicable

## Storage
- `prefs.favorites`, `prefs.recent` in localStorage only
- Dexie v1 schema initialized: `defaults` keyed by `'business'`, plus empty `leads`, `quotes`, `invoices`, `templates`, `recentPayees`
- `DB_VERSION = 1` and `upgrade()` stub in `src/storage/schema.ts`

## Shared deps
- `src/tools/registry.ts` (10 entries; 6 live tools + 4 placeholders rendering "Coming soon")
- `src/icons.tsx` (inline SVG icons + UI icons; no icon library)
- storage wrapper (`src/storage/`)
- `Toast`

## Build & performance baseline
- Zero `backdrop-blur`, zero `dark:`, zero `any`, zero `innerHTML`
- All files ≤ 295 lines
- `tsc --noEmit`, `NODE_ENV=production npm run build`, and `scripts/prerender.mjs` pass
- Initial JS: **95.06 KB gzipped** · CSS: **7.50 KB gzipped** · lazy toolSeoData chunk: 5.64 KB · lazy Settings chunk: 4.99 KB · lazy Dexie schema chunk: 33.21 KB gzipped · 32 PWA precache entries (625.46 KiB)

## Out of scope
- Any tool functionality, auth, onboarding, theme toggle

## Acceptance criteria
- [x] Home renders tool cards from `src/tools/registry.ts`
- [x] Search filters live, no debounce needed at this scale
- [x] Favorite toggle persists across reload
- [x] Recently used updates on route change and scrolls edge-to-edge horizontally without inner clipping (matches category chips row)
- [x] Settings shows empty business-details form with "✎ edit" — no forced setup
- [x] Home grid is 1 col at 360px, 2 col at 640px, 3 col at 1024px
- [x] Bottom nav is phone-only; top nav appears ≥640px
- [x] Shell works at 360px and 1280px
- [x] Selecting a category pill or searching hides Collections grid and quick rows; shows `← All collections` + filtered cards
- [x] Compact 56px mobile header with brand SVG + Search/Favorites icon buttons; SEO h1 kept in DOM
- [x] All surfaces use crisp outline / flat pastel style; zero backdrop-blur
- [ ] One-handed bottom-nav reachability and safe-area inset behavior on physical 360px Android Chrome & iOS Safari — *unverified, needs device (defer to G7)*
- [ ] PWA install prompt, standalone launch, offline reload over HTTPS on real devices — *unverified, needs device (defer to G7)*
- [ ] Lighthouse mobile ≥ 90 on all four categories on real mid-range 4G hardware — *unverified, needs device (defer to G7)*