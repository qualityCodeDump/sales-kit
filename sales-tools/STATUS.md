# STATUS.md — session handoff

**Last updated:** Day 5/6 (7-fix corrective pass)

## Current milestone
G3 ✅ + **Business Card Generator (#10) ✅** + **vCard handoff ✅** + **SEO & AI-accessibility pass ✅** + **8-issue & 7-fix corrective passes ✅**.
Next: **F3 Lead Tracker (Days 6–8 — protect this block)**.

## Live deployment
- URL: https://sales-kit.rahsut413.workers.dev
- Hosting: Cloudflare Workers Builds (auto-deploy on push to `main`)
- Config: `wrangler.json` with `assets.not_found_handling = "single-page-application"`

## Done
- Day 1: App Shell — compact header, search, category pills, Collections grid,
  tool cards, bottom nav, Settings + Dexie v1 + Export/Import/Clear (91.69 KB)
- Day 3: Shared QR engine (`QRCanvas` + `qrHelpers`) + F1 UPI QR (device-tested; 8 tests)
- Day 4: F2 WhatsApp Link Generator (device-tested; 7 tests)
- Day 5: F2 Message Template Manager — 30 bilingual EN/HI built-ins + custom
  templates; shared `templateStore`; picker lazy-loads + EN/हिं toggle (9 tests)
- Day 5: Deployed to Cloudflare Workers
- Day 5: F5 General QR Generator — 5 modes + recent strip (13 tests)
- Day 5: F5 vCard Generator — CRLF vCard 3.0 + QR + .vcf (14 tests incl. prefill helpers)
- Day 5: **vCard bugfix** — Recent chip fills all 8 fields including Full name;
  removed Company/Phone/Address prefill on mount (placeholders only); no
  `defaults` or `prefs.lastVcard` prefill in vCard.
- Day 5/6: **Business Card Generator (#10)** — 1600×1000 PNG with vCard QR,
  shared `computeCardLayout` for SVG preview + canvas export (11 tests).
- Day 5/6: **vCard → Business Card handoff** — "Create Business Card" button
  routes to `/tool/business-card` with all 8 trimmed fields via router state
  (`prefillFields`), cleared immediately on mount.
- Day 5/6: **Home UI fix** — Recently used row now scrolls full-width
  edge-to-edge matching category chips (no inner clipping).
- Day 5/6: **SEO + AI-accessibility pass** (brought Day 13 forward) — zero-dep
  Vite SSR prerender for 13 routes, `SITE_URL` env, canonical/noindex rules,
  150–250w About + How-to + FAQ + `relatedSlugs` + JSON-LD (`SoftwareApplication`
  + `FAQPage`), `sitemap.xml`, `robots.txt` (AI crawlers allowed), `llms.txt`,
  `_headers`, footer anchor links, and `wrangler.json` `drop-trailing-slash`.

- Day 5/6: **8-issue safety & bugfix pass** — stale-output clearing across all 5
  generators (`upi-qr`, `wa-link`, `qr-generator`, `vcard`, `business-card`),
  optional UPI blank amount (`&am=` omitted), strict `normalizeWaPhone` (`+`, `00`,
  trunk `0`, 8–15 digits), non-overwriting JSON import merge (`backupMerge.ts` +
  `bulkAdd`, zero `bulkPut`), explicit Settings clear-all warning, and Business Card
  long-address clamp (`520px`, ≤3 lines, `≥40px` clearance below QR brackets).

- Day 5/6: **7-fix corrective pass** — restored WhatsApp `10–15` digit range with
  `+`/`(0)`/`00`/per-country national length rules (restored original `wa.test.ts`
  calls without `+`), removed Business Card 3-line clamp & ellipsis (shrink-to-fit
  `38px → 14px`, `"Address too long"` overflow gate), restored live reactive QR on
  Business Card (no Generate button; carve-out in RULES.md §5), and updated backup
  merge to restore semantics for `defaults['business']` + `createdAt`/`updatedAt`
  merge for `templates` (zero `bulkPut` in `src/storage/`).

## Current baseline
- Tests: **69/69 passing** (9 upi + 8 wa + 9 templates + 13 qr + 14 vcard + 11 business-card + 5 backupMerge)
- Initial JS: **95.06 KB gzipped** (+0.00 KB vs 95.06 KB; budget ≤150 KB) · CSS: **7.50 KB gzipped** · PWA precache: **32 entries (625.46 KiB)**
- Lazy chunks: toolSeoData 5.64 KB · business-card UI 5.37 KB · card PNG renderer 1.35 KB ·
  vcard UI 3.58 KB · shared vcard pure 1.44 KB · qr-generator 5.16 KB · templates 3.92 KB ·
  wa-link 4.90 KB · upi-qr 3.68 KB · QRCanvas/qrHelpers 11.29 KB · templateStore 6.56 KB ·
  schema/Dexie 33.21 KB · Settings 4.99 KB

## Tools status
- [x] 1. UPI QR Generator
- [x] 2. WhatsApp Link Generator
- [x] 3. Message Template Manager
- [x] 4. General QR Generator
- [x] 5. vCard Generator (+ bugfix + Create Business Card handoff)
- [ ] 6. Lead & Follow-up Tracker — next
- [ ] 7. Quote Builder
- [ ] 8. Invoice Builder
- [ ] 9. Commission Calculator
- [x] 10. Business Card Generator (1600×1000 PNG + vCard QR)

## Next up (in order)
1. **F3 Lead & Follow-up Tracker** (Days 6–8 — protect this block; retention core)
2. F4 Quote Builder (Days 9–10)
3. F4 Invoice Builder + quote→invoice (Day 11)
4. F6 Commission Calculator + verify Export/Import shape (Day 12)
5. Lighthouse + real-device PWA/SEO pass (Day 13)
6. Launch (Day 14)

## Deferred / parked
- Dark mode — defer to Day 12/13 or post-launch (CSS-only, low perf cost, high QA surface)
- Business card PDF export — not in v1; PNG only first
- jsPDF — not installed; use print CSS if PDF ever needed

## Open questions / blockers
- None.

## Unverified device items (verify at G7)
- PNG/SVG/.vcf downloads and Web Share on real iOS Safari / Android Chrome
- Business card PNG download on iOS Safari (after tool #10 ships)
- PWA install, standalone launch, offline reload over HTTPS
- Lighthouse ≥90 on real mid-range 4G hardware
- Physical 360px layout / touch reachability across all tools

## Locked decisions (do not relitigate)
- No auth, no backend, local-only, static export.
- No new deps beyond RULES.md §3 (qrcode + @types/qrcode + vitest only).
- Inline SVG icons only; no icon library.
- No `backdrop-blur` anywhere; crisp outline / flat pastel style.
- Brand: SalesKit.
- Built-in templates live in `src/shared/builtinTemplates.ts` (not seeded to Dexie);
  `templateStore` + `builtinTemplates` imported only by lazy tool chunks.
- vCard uses CRLF `\r\n`; recent entries store structured `fields` snapshot;
  no `defaults`/`lastVcard` prefill on mount for vCard or Business Card tools.
- vCard → Business Card handoff uses explicit router state `{ prefillFields }`
  (all 8 trimmed fields incl. empty strings), cleared immediately on mount;
  no storage writes.
- Business Card Generator: tool #10, own registry entry (`icon: 'contact'`),
  reuse `buildVCard`, single `computeCardLayout` source for SVG preview
  (`viewBox="0 0 1600 1000"`) + 1600×1000 PNG export, QR `260×260` at `x=1216, y=350`,
  company NOT printed on card, lazy `./card` chunk on Download/Share PNG, no PDF in v1.
- Home Recently used strip matches category chips row: full-width edge-to-edge
  horizontal scroll (`-mx-4 flex-nowrap px-4 sm:mx-0 sm:px-0`, no inner clipping).