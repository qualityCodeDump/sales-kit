# TOOLS.md — MVP manifest (10 tools)

| # | Name | Slug | Category | Icon | 1-line description | SEO keyword | SEO title | SEO description |
|---|---|---|---|---|---|---|---|---|
| 1 | UPI QR Generator | upi-qr | Payments | qr-pay | Generate a UPI QR with pre-filled amount for instant payment | upi qr code generator with amount | UPI QR Code Generator with Amount — Free & Offline | Create a UPI QR code with a pre-filled amount. Works offline, no signup, no fees. |
| 2 | WhatsApp Link Generator | wa-link | Messaging | whatsapp | Build wa.me click-to-chat links with pre-filled messages | whatsapp link generator | WhatsApp Link Generator — Free Click-to-Chat | Generate wa.me links with pre-filled messages. Works offline, no signup. |
| 3 | Message Template Manager | templates | Messaging | message | Save and reuse WhatsApp message templates with variables | whatsapp message template generator | WhatsApp Message Template Manager — Free | Store and reuse message templates with {name}, {company}, {amount} variables. |
| 4 | General QR Generator | qr-generator | QR & Identity | qr | Create QR codes for URLs, text, Wi-Fi, phone, email | qr code generator free | Free QR Code Generator — URL, Wi-Fi, Text | Generate QR codes for URLs, Wi-Fi, text, phone, email. Download PNG or SVG. |
| 5 | vCard Generator | vcard | QR & Identity | contact | Create vCard files and QR codes for digital business cards | vcard qr code generator | vCard QR Code Generator — Free Digital Business Card | Create .vcf files and QR codes for your digital business card. Works offline. |
| 6 | Lead & Follow-up Tracker | leads | Leads | users | Track leads, follow-ups, and deal stages offline | sales lead tracker offline | Offline Sales Lead Tracker — Free, No Signup | Track leads, follow-up dates, and deal stages. Data stays on your device. |
| 7 | Quote Builder | quote | Documents | file-text | Build and print professional quotes with auto totals | quote generator pdf free | Free Quote Generator — Print to PDF | Build quotes with line items, discounts, tax. Print to PDF. No signup. |
| 8 | Invoice Builder | invoice | Documents | receipt | Create GST-ready invoices with auto numbering and PDF export | invoice generator free gst | Free Invoice Generator — GST Ready, PDF Export | Create GST invoices with auto numbering, totals, and PDF export. |
| 9 | Commission Calculator | commission | Calculators | calculator | Calculate sales commissions with flat, tiered, and split structures | sales commission calculator | Sales Commission Calculator — Flat, Tiered, Split | Calculate sales commissions with flat, tiered, and quota-accelerator structures. |
| 10 | Business Card Generator | business-card | QR & Identity | contact | Downloadable business card with vCard QR code | business card generator with qr code | Business Card Generator with QR Code — Free PNG Download | Create a printable business card with your vCard QR code. Download PNG, works offline, no signup. |

## Infrastructure modules (not tools)
- App Shell — ✅ Day 1
- Shared QR Engine — ✅ Day 3 (`src/shared/QRCanvas.tsx` + `src/shared/qrHelpers.ts`)
- Storage (Dexie + auto-capture + Export/Import) — ✅ Day 1; `captureDefaults`
  implemented Day 3 (writes only empty fields; never overwrites)

## Build status
- [x] Shell (infra) — Day 1
- [x] Shared QR modules — Day 3
- [x] 1. UPI QR Generator — Day 3, device-tested
- [x] 2. WhatsApp Link Generator — Day 4, device-tested
- [x] 3. Message Template Manager — Day 5, verified (30 bilingual built-ins + custom)
- [x] 4. General QR Generator — Day 5, device-verified (5 modes + recent strip)
- [x] 5. vCard Generator — Day 5, device-verified (+ bugfix + Create Business Card action)
- [ ] 6. Lead & Follow-up Tracker — next
- [ ] 7. Quote Builder
- [ ] 8. Invoice Builder
- [ ] 9. Commission Calculator
- [x] 10. Business Card Generator — Day 5/6 (1600×1000 PNG + vCard QR)
- [x] SEO + AI-accessibility pass — Day 5/6 (prerender, JSON-LD, sitemap, robots, llms.txt, relatedSlugs)
- [ ] Export/Import JSON shape verification (once leads/quotes exist)

## Locked per-tool decisions

### 1. UPI QR (`upi-qr`)
- Amount is **optional**; Payee name + VPA gate submit. Blank amount omits `&am=`
  (`pa, pn, [am], cu=INR, [tn]`). Non-empty amount must be > 0, max 2 decimals (`10 → "10.00"`).
- Blank note omits `&tn=` entirely (no trailing `&`).
- Payee name is required (`pn` mandatory per NPCI UPI link spec).
- Any input edit or recent payee chip click clears generated output until regenerated.
- `captureDefaults` writes only empty fields; never overwrites saved profile.
- Registry `seo.h1` updated to `UPI QR Code Generator`.
- Recent payees: dedupe by VPA, keep last 5; last note in `prefs.upiNote`.
- 9 Vitest tests in `src/tools/upi-qr/upi.test.ts`.
- Device-verified by owner: link opens UPI apps correctly with amount.

### 2. WhatsApp Link (`wa-link`)
- Phone normalization (`normalizeWaPhone`): starts with `+` → remove `(0)` and
  non-digits (no prefix); starts with `00` → strip `00` and non-digits (no prefix);
  national numbers strip non-digits and leading zeros and prepend selected country
  code only on valid national length (`91`/`1`/`44` = 10, `971` = 8 or 9, `65` = 8,
  `61` = 9); final range **10–15 digits** (`normalizePhone` alias).
- `WaLinkTool` passes `+${phoneCheck.digits}` to `buildWaLink` so no second country
  code is added.
- Any edit to phone, message, country selector, template picker, merge vars,
  recent chip, or prefill clears generated output (and collapses QR) until regenerated.
- Blank message omits `?text=`; link is `https://wa.me/<digits>`.
- Encoding via `encodeURIComponent` (%20, %26, %23 verified).
- `buildWaLink({ digits, message })` pure function; accepts bare normalized digits (no `"+"` required, `'919876543210'` → `https://wa.me/919876543210`); 8 Vitest tests.
- Recent numbers: `prefs.recentWaNumbers`, dedupe by digits, keep last 5.
- Default country code in `prefs.waDefaultCountry` ("91").
- Pre-fill from `defaults['business'].phone` (read-only; never overwrites).
- Template picker: safe Dexie read from `templates` table (empty until
  templates tool ships); `{name}`, `{company}`, `{amount}` merge fields.
- Optional QR preview reuses `QRCanvas`; 1024px PNG download.
- Open WhatsApp anchor: `target="_blank" rel="noopener noreferrer"`.
- Device-verified by owner: link + QR work.
- Note for templates tool: `applyTemplateVars` already exists in
  `src/tools/wa-link/wa.ts` — reuse or lift to shared if templates needs it.


### 3. Message Template Manager (`templates`)
- 30 built-in templates adapted from `specs/source/wa-templates-en.md`,
  normalized to single-brace tokens (`{name}`, `{order_id}`, `{amount}`, etc.),
  Button:/CTA: lines stripped.
- Bilingual: `body_en` + `body_hi` (genuine Devanagari, identical tokens).
  9 categories: Account, Payments, Orders, Shipping, Appointments, Travel,
  Billing, Loyalty, Support.
- Built-ins live statically in `src/shared/builtinTemplates.ts` (NOT seeded
  into Dexie). `src/shared/templateVars.ts` holds dependency-free
  `applyTemplateVars`; `src/shared/templateStore.ts` merges built-ins +
  custom Dexie rows (`getAllTemplates()`), sorts custom by `updatedAt` desc.
- Custom templates in existing `db.templates` (`{ id, name, body, createdAt,
  updatedAt }`); `TemplateRecord` gained optional `name?`, `body?` (TS-only,
  DB_VERSION stays 1, no migration).
- Language pref `prefs.templatesLang` (`'en' | 'hi'`, default `'en'`) shared
  between templates tool and wa-link picker.
- `WaTemplatePicker.tsx` dynamically imports `templateStore` on open (no
  static import; keeps wa-link chunk lean) and adds EN/हिं toggle.
  `WaLinkTool.tsx` reads `location.state?.templateBody` on mount, prefills,
  clears state with `replace: true`.
- Built-ins are never imported by shell, registry, Home, Favorites, Settings.

### 4. General QR (`qr-generator`)
- 5 modes: Text, URL, Wi-Fi, Phone, Email — pure builders in `qr.ts`.
- Wi-Fi escaping order: `\` first, then `;`, `,`, `:`, `"`.
  Security None → `WIFI:T:nopass;S:<ssid>;;` (no `P:`);
  blank password omits `P:`; `H:true` only when Hidden checked.
- URL: keeps `http://`/`https://` as-is; else prepends `https://`; rejects
  whitespace-only. No auto-detect for `mailto:`/`tel:` (dedicated modes).
- Tel: strips all non-digits (incl. `+`), no 91 default; 3–15 digits.
  `+91 98765 43210` → `tel:919876543210`.
- Mailto: `to` unencoded (`@` literal); `subject`/`body` via
  `encodeURIComponent`; empty params omitted.
- Text: preserved as typed (no internal trim); rejects whitespace-only.
- Size selector 256/512/1024 controls export only (default 1024); preview
  responsive (~240px mobile, up to ~320px desktop), does not re-render.
- `prefs.qrRecent`: max 5 total, dedupe by full payload. Stores full payload
  locally (incl. Wi-Fi password) so reload works offline; label = SSID only
  for Wi-Fi, never renders the password in the chip. Cleared by Settings →
  Clear all data.
- Any mode, field, export size, or recent chip change clears generated output until regenerated (recent chip parses payload back into form fields).
- Phone mode reads `defaults['business'].phone` read-only (no write).
- 13 Vitest tests in `src/tools/qr-generator/qr.test.ts`.

### 5. vCard (`vcard`)
- RFC 2426 vCard 3.0 with CRLF (`\r\n`) endings and trailing CRLF; byte-identical
  string for .vcf, QR payload, and Copy.
- Escaping `\` first, then `\n`, `,`, `;`. `splitName`: last word family,
  preceding words given (`Ram Mohan Kumar` → `N:Kumar;Ram Mohan;;;`).
- Local `normalizeTel` (strip non-digits, 3–15 digits); `normalizeWebsite`
  adds `https://`; basic email regex; `sanitizeFilename` lowercase hyphenated.
- Prefill: NO prefill from `defaults['business']` or `prefs.lastVcard` on mount;
  all 8 fields start empty with example placeholders (bugfix).
- Recent: `prefs.vcardRecent` max 5, dedupe by full vCard string, label = full
  name only; entries store structured `fields` snapshot so clicking a recent
  chip fills all 8 fields including Full name (with `parseVcardFields` fallback).
- Cross-tool action: "Create Business Card" button (same `hasErrors` gating as
  submit) routes to `/tool/business-card` with router state `{ prefillFields }`
  (all 8 trimmed fields incl. empty strings); Business Card clears state on mount;
  no storage/defaults prefill.
- Any field edit or recent chip click clears generated output until regenerated (recent chip still populates all 8 fields).
- 14 Vitest tests in `src/tools/vcard/vcard.test.ts` (incl. prefill helpers).

### 10. Business Card Generator (`business-card`)
- 1600×1000 (16:10) PNG export using `buildVCard(fields)` for byte-identical QR payload.
- **Live reactive QR** derived via `useMemo` from valid form fields (no Generate
  button; carve-out in RULES.md §5). Actions enabled whenever valid and address fits;
  placeholder shown when Full name empty/invalid or address overflows.
- Single `computeCardLayout` source of truth in `src/tools/business-card/cardLayout.ts`
  (contact shrink-to-fit in `cardContact.ts`) for both live preview
  (`<svg viewBox="0 0 1600 1000">` using `renderQrSvg`) and canvas PNG export (no drift).
- Layout: subtle light-gray topographic contours via shared `CARD_CONTOUR_PATHS`;
  stacked uppercase 2-line name with trailing period (no ellipsis); `→` + job title
  (omitted if blank); QR box `260×260` mid-right (`x=1216, y=350`, bracket right
  edge `x=1500`) with rounded L-corner brackets; bottom-right `P.` / `M.` / address
  right-aligned at `x=1500` (100px margin), `bottomY=910`, `maxWidth=520px`, font
  shrinks `38px → 14px` with no line cap and no ellipsis, guaranteed `≥40px` clearance
  below QR brackets (`"Address too long"` + disabled actions if still overflowing at `14px`);
  company NOT printed on card (still encoded in vCard QR).
- Accepts explicit navigation prefill only (`location.state.prefillFields`), populates
  all 8 fields (live QR updates automatically), and clears router state on mount.
  Zero prefill from `defaults['business']` or `prefs.lastVcard`; no storage writes.
- Lazy `./card` chunk (`1.35 KB` gzipped) dynamically imported only on Download/Share PNG.
- 11 Vitest tests in `src/tools/business-card/card.test.ts`; 69/69 total pass (incl. 5 `backupMerge` tests).

### Backup merge (`src/storage/backupMerge.ts`)
- `defaults['business']`: restore semantics (non-empty backup replaces local; empty/missing leaves local untouched).
- `templates`: match by `createdAt`, keep newer `updatedAt`, add unmatched rows via `bulkAdd` (no `name+body` dedupe).
- `recentPayees`: dedupe by lowercase `vpa`, keep newer `lastUsedAt`, cap 5.
- Never overwrite existing rows by `id` (strip `id` on collision and use `bulkAdd`); zero `bulkPut` calls anywhere in `src/storage/`.

## SEO & Indexability
- Built tools (**indexable** with canonical, `sitemap.xml`, JSON-LD, About/How-to/FAQ):
  `upi-qr`, `wa-link`, `templates`, `qr-generator`, `vcard`, `business-card`.
- Upcoming placeholder tools (**`noindex, follow`**, excluded from `sitemap.xml`,
  listed as `(coming soon)` in `llms.txt` until built): `leads`, `quote`, `invoice`, `commission`.
- Populated `relatedSlugs` for all 10 tools in `src/tools/registry.ts`:
  - `upi-qr` → `qr-generator`, `invoice`
  - `qr-generator` → `upi-qr`, `vcard`, `business-card`
  - `wa-link` → `templates`, `leads`
  - `templates` → `wa-link`, `leads`
  - `vcard` → `business-card`, `qr-generator`
  - `business-card` → `vcard`, `qr-generator`
  - `leads` → `wa-link`, `quote`, `templates`
  - `quote` → `invoice`, `leads`
  - `invoice` → `quote`, `upi-qr`
  - `commission` → `quote`, `invoice`

## Deployment
- Live URL: https://sales-kit.rahsut413.workers.dev (configurable via `SITE_URL` env)
- Hosting: Cloudflare Workers Builds (auto-deploy on push to `main`)
- Config: `wrangler.json` (`assets.directory = "./dist"`, `html_handling = "drop-trailing-slash"`, `not_found_handling = "single-page-application"`)




