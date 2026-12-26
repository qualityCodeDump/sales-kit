# vCard Generator

- **Status:** ✅ Complete — G3 (closes G3!)
- **Slug / route:** `vcard` · `/tool/vcard`
- **Category:** QR & Identity
- **SEO:**
  - keyword: `vcard qr code generator`
  - title: `vCard QR Code Generator — Free Digital Business Card`
  - description: `Create .vcf files and QR codes for your digital business card. Works offline.`
  - h1: `vCard Generator`

- **Packages used:**
  - none new — reuses `src/shared/QRCanvas.tsx` + `src/shared/qrHelpers.ts`
    + storage wrapper + Toast

- **Inputs:** (all fields start empty on mount with placeholders; no prefill from `defaults` or `prefs.lastVcard` — bugfix)
  - Full name · text · required (placeholder `Ram Kumar`; split into FN and N: `N:<last>;<first>;;;`)
  - Company / Org · text · optional (placeholder `Your Company`)
  - Job title · text · optional (placeholder `Sales Manager`)
  - Phone · tel · optional (placeholder `+91 98765 43210`)
  - Email · email · optional (placeholder `ram@company.in`) · basic format validation if non-empty
  - Website · url · optional (placeholder `example.com`) · prepend `https://` if scheme absent
  - Address · text · optional (placeholder `City, Country`)
  - Note · text · optional (placeholder `Optional note`)

- **Outputs:**
  - `buildVCard(input)` → vCard 3.0 string, exact line order:
  BEGIN:VCARD
VERSION:3.0
FN:<full name>
N:<last>;<first>;;;
ORG:<company>
TITLE:<title>
TEL;TYPE=CELL:<digits>
EMAIL:<email>
URL:<website>
ADR;TYPE=WORK:;;<address>;;;;
NOTE:<note>
END:VCARD

- Empty optional fields omitted entirely (no empty lines).
- Escaping in value fields: `\` → `\\` first, then `,` → `\,`,
  `;` → `\;`, newline → `\n` (literal two chars).
- QR preview via shared `QRCanvas`
- Actions: Download `.vcf` (`text/vcard`, filename `<safe-name>.vcf`) ·
Download PNG (1024px) · Download SVG · Copy vCard text · Share
(Web Share file share if supported, else text share) · Create Business Card
(routes to `/tool/business-card` with all 8 current trimmed fields via router
state `prefillFields`; Business Card Generator populates all 8 fields and
clears router state on mount)

- **Storage keys:**
- `prefs.lastVcard` — removed (no draft reads/writes on mount — bugfix)
- `prefs.vcardRecent` — max 5, dedupe by full vCard string, label = full
  name only; stores structured `fields` snapshot so clicking a recent chip
  fills all 8 fields incl. Full name (with `parseVcardFields` fallback for
  legacy entries). Cleared by Settings → Clear all data. (Do NOT reuse
  `prefs.qrRecent`; keep vCard recents separate.)
- `captureDefaults({ businessName, phone, address })` on submit — writes
  only empty fields (existing helper), never overwrites (not used for mount prefill).

- **Shared deps:**
- `QRCanvas` + `qrHelpers`
- storage wrapper (`captureDefaults`, prefs helpers)
- `Toast`

- **UI / visual rules (RULES.md §5.0):**
- Crisp outline / flat pastel — white cards,
`border-[1.5px] border-slate-900/85`, rounded-2xl, no `backdrop-blur`
- Form on left, output card on right at ≥1024px; single column mobile
- 44px inputs, indigo-600 primary; crisp outline secondary "Create Business Card" button
- No pre-fill or `✎ from last time` hints on mount (placeholders only — bugfix)

- **Out of scope:**
- QR scanning, multiple contacts, profile photo embedding, vCard 4.0-only
features (KIND, GENDER), batch export

- **Acceptance criteria:**
- [x] Required Full name gates submit; other fields optional
- [x] `buildVCard` matches exact line order above; empty optionals omitted (CRLF `\r\n` incl. trailing CRLF)
- [x] Escaping handles `, ; \ \n` with `\` first (unit test)
- [x] Name split: `'Ram Kumar'` → `N:Kumar;Ram;;;` and `FN:Ram Kumar` (`'Ram'` → `N:;Ram;;;`, `'Ram Mohan Kumar'` → `N:Kumar;Ram Mohan;;;`)
- [x] Phone digits normalized like tel: (strip non-digits, 3–15 digits)
- [x] Website: `example.com` → `https://example.com`
- [x] `.vcf` downloads with `.vcf` extension and safe filename
(`'Ram & Sons'` → `ram-sons.vcf`)
- [x] QR renders via shared QRCanvas; PNG/SVG downloads; copy/share wired (file share → text share → copy fallback)
- [x] Bugfix: no `defaults['business']` or `prefs.lastVcard` prefill on mount;
  placeholders on all 8 fields; recent chip fills all 8 fields incl. Full name
  via structured `fields` snapshot (with legacy `parseVcardFields` fallback)
- [x] Any field edit or recent chip click clears generated output until regenerated (recent chip still populates all 8 fields)
- [x] Recent strip: max 5, label = full name only; dedupe by full string
- [ ] Works at 360px and 1280px; 1 col mobile, 2 col desktop *(layout classes verified; physical device check deferred to G7)*
- [x] No new deps; initial JS ≤150KB gzipped (`95.06 KB` gzipped; lazy `vcard` UI chunk `3.58 KB`, shared `vcard` pure chunk `1.44 KB` gzipped)
- [x] Registry only `vcard` entry updated (component + seo.h1 `vCard Generator`)
- [x] Create Business Card action routes to `/tool/business-card` with all 8
  current fields via router state (`prefillFields`, including empty strings);
  Business Card Generator populates all 8 fields (showing inline errors if a
  prefilled optional value is invalid) and clears router state on mount
- [ ] Works offline after first load *(SW precaches chunk; real-device offline reload unverified — defer to G7)*
- [ ] Device-unverified (defer to G7): `.vcf` download on iOS Safari
(may need Share sheet fallback), Web Share, offline reload

- **Regression tests (`src/tools/vcard/vcard.test.ts` — 14 passing):**
- minimal input `{ name: 'Ram' }` → valid `BEGIN:VCARD...END:VCARD` with
`FN:Ram` and no empty optional lines
- `{ name: 'Ram Kumar' }` → `N:Kumar;Ram;;;`
- escaping: `{ name: 'Ram', org: 'Ram & Sons, Pvt; Ltd' }` →
`ORG:Ram & Sons\, Pvt\; Ltd`
- `{ name: 'Ram', website: 'example.com' }` → `URL:https://example.com`
- `{ name: 'Ram', phone: '+91 98765 43210' }` → `TEL;TYPE=CELL:919876543210`
- filename sanitizer: `'Ram & Sons'` → `'ram-sons'`; `'Ram/Sita'` →
`'ram-sita'` (no slashes, no spaces, lowercase)
- `parseVcardFields` legacy fallback parser (escaped characters + malformed input)
- `toVcardPrefillFields` and `fromVcardPrefillFields` (8-field trim, empty clear, invalid guard)
- QR render smoke test for a sample vCard string