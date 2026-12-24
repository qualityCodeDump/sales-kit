# TOOLS.md — MVP manifest (9 tools)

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
- [ ] 3. Message Template Manager — next
- [ ] 4. General QR Generator
- [ ] 5. vCard Generator
- [ ] 6. Lead & Follow-up Tracker
- [ ] 7. Quote Builder
- [ ] 8. Invoice Builder
- [ ] 9. Commission Calculator
- [ ] Export/Import JSON shape verification (once leads/quotes exist)
- [ ] SEO pass (Day 13)

## Locked per-tool decisions

### 1. UPI QR (`upi-qr`)
- Blank note omits `&tn=` entirely (no trailing `&`).
- Payee name is required (`pn` mandatory per NPCI UPI link spec).
- Amount serialized with exactly 2 decimals (`10` → `10.00`).
- `captureDefaults` writes only empty fields; never overwrites saved profile.
- Registry `seo.h1` updated to `UPI QR Code Generator`.
- Recent payees: dedupe by VPA, keep last 5; last note in `prefs.upiNote`.
- 8 Vitest tests in `src/tools/upi-qr/upi.test.ts`.
- Device-verified by owner: link opens UPI apps correctly with amount.

### 2. WhatsApp Link (`wa-link`)
- Phone normalization: strips spaces/dashes, prepends `91` when no leading `+`;
  rejects <10 or >15 digits.
- Blank message omits `?text=`; link is `https://wa.me/<digits>`.
- Encoding via `encodeURIComponent` (%20, %26, %23 verified).
- `buildWaLink({ digits, message })` pure function; 7 Vitest tests.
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
