# Business Card Generator

- **Status:** ✅ Complete — Day 5/6 (device checks deferred to G7)
- **Slug / route:** `business-card` · `/tool/business-card`
- **Category:** QR & Identity
- **SEO:**
  - keyword: `business card generator with qr code`
  - title: `Business Card Generator with QR Code — Free PNG Download`
  - description: `Create a printable business card with your vCard QR code. Download PNG, works offline, no signup.`
  - h1: `Business Card Generator`

- **Packages used:**
  - none new — reuses `buildVCard` from `src/tools/vcard/vcard.ts`,
    `QRCanvas` / `qrHelpers`, storage wrapper, Toast

- **Inputs:** same 8 fields as vCard Generator:
  - Full name · required
  - Company · optional (used in QR vCard only, not printed on card)
  - Job title · optional (printed next to arrow)
  - Phone · optional (printed as `P. <phone>`)
  - Email · optional (printed as `M. <email>`)
  - Website · optional (used in QR only)
  - Address · optional (printed bottom-right)
  - Note · optional (used in QR only)
  - Validation rules identical to vCard: email basic regex, website
    `https://` prefix + `new URL()`, phone 3–15 digits, name required.
  - **No prefill from `defaults['business']` and no prefill from
    `prefs.lastVcard`.** On normal mount, all fields start empty with example
    placeholders (e.g. Full name `Ram Kapoor`, Company `Your Company`, Job title
    `Sales Manager`, Phone `+91 98765 43210`, Email `name@company.com`, Website
    `example.com`, Address `City, Country`).
  - **Explicit navigation prefill only:** if navigated with
    `location.state.prefillFields` (from vCard Generator's "Create Business Card"
    action), populate all 8 fields (including empty strings), surface normal inline
    errors if a prefilled optional field is invalid, and immediately clear router
    state via `navigate(location.pathname, { replace: true, state: null })`.
  - Do not call `captureDefaults` from this tool.

- **Outputs:**
  - Live QR preview derived reactively from current valid fields (no "Generate
    Business Card" button); Download PNG / Copy vCard / Share PNG enabled when
    Full name is valid (and address fits), disabled otherwise.
  - vCard string = exact same output as `buildVCard(fields)`; QR encodes that
    byte-identical vCard 3.0 string (CRLF).
  - Downloadable PNG business card at **1600×1000** (16:10 landscape).
  - **Single layout source of truth:** `computeCardLayout(fields, 1600, 1000)` in
    `src/tools/business-card/cardLayout.ts` drives both the live preview
    (`<svg viewBox="0 0 1600 1000">` using `renderQrSvg`) and the 1600×1000 PNG
    canvas export (zero drift).
  - Card layout matching reference (locked values on 1600×1000):
    - White background with 14 subtle light-gray topographic contour paths
      (`CARD_CONTOUR_PATHS`, shared by SVG preview and `Path2D` canvas export).
    - Top-left: Full name in very large bold uppercase (`x=120, y=120`, max width
      `880`, font shrinks `152px → 76px`), stacked on up to 2 lines with trailing
      period on last line (no ellipsis truncation).
    - Below name: right arrow `→` (`130 → 238`) + Job title (`x=264`, font
      `48px → 30px`, `y = max(460, nameBottomY + 64)`; omitted if blank).
    - Right-middle: vCard QR code, black on white, **`260×260` at `x=1216, y=350`**
      inside rounded L-shaped corner brackets (`pad=24`, bracket `308×308`,
      right edge `x=1500`).
    - Bottom-right, right-aligned at **`x=1500`, `bottomY=910`** (`maxWidth=520px`,
      right margin `100px`, font shrinks `38px → 14px` to fit naturally with no
      fixed line cap and no ellipsis; contact block rect never intersects QR
      rect; `contact.rect.y >= qr.bracketY + qr.bracketSize + 40`;
      if it still overflows at `14px`, shows `"Address too long"` and disables actions):
      `P. <phone>` / `M. <email>` / `<address>` — omit any blank line.
    - Company name is not printed on the card (matches reference); it still
      goes into the QR's vCard data.
    - Minimal black-on-white design, no color accents, no heavy shadows.
  - Actions: Download PNG (1600×1000) · Copy vCard · Share (PNG via Web Share
    if supported, else text share). No PDF in this session.

- **Storage keys:**
  - None required for v1 (no draft, no recent, no defaults read/write).
  - If a recent strip is added later, it must use its own key and must not
    prefill on mount; for now keep storage empty to avoid PII surprises.

- **Shared deps:**
  - `buildVCard` from `src/tools/vcard/vcard.ts` (do not duplicate logic)
  - `QRCanvas` + `qrHelpers` for QR rendering
  - `Toast`

- **UI / visual rules (RULES.md §5.0):**
  - Form + preview chrome uses crisp outline / flat pastel style:
    white cards, `border-[1.5px] border-slate-900/85`, rounded-2xl,
    no `backdrop-blur`, no heavy shadows.
  - Responsive: 360px single column; ≥1024px two-column (form left, live card
    preview right). Preview is scaled down and does not re-render at 1600×1000
    until download.
  - Lazy-load card renderer: `await import('./card')` only on
    "Download PNG" / "Share PNG" action — never on mount, never from shell.

- **Out of scope:**
  - PDF export, html2canvas, jsPDF, logo upload, color themes, multiple card
    templates, QR scanning, batch generation, recent/draft storage.

- **Acceptance criteria:**
  - [x] Form validation identical to vCard; Full name gates submit.
  - [x] All fields start empty with placeholders; no defaults/lastVcard prefill.
  - [x] Accepts explicit `location.state.prefillFields` handoff from vCard Generator
    (all 8 fields incl. empty strings, inline errors on invalid optionals) and
    immediately clears router state on mount.
  - [x] QR payload is byte-identical to `buildVCard(fields)` output.
  - [x] Preview (`<svg viewBox="0 0 1600 1000">` + `renderQrSvg`) and 1600×1000 PNG
    export share `computeCardLayout`: contours, stacked 2-line uppercase name with
    period, `→` + job title, `260×260` QR (`x=1216, y=350`), bottom-right `P.` /
    `M.` / address with blanks omitted, no company printed.
  - [x] Live reactive QR preview derived via `useMemo` from valid form fields (no Generate button); actions enabled whenever Full name/fields are valid and address fits; placeholder shown when invalid or overflowing.
  - [x] Font shrink to fit (`38px → 14px`), no ellipsis, no fixed line cap; overlap prevented by rect math (`contact.rect.y >= qr.bracketY + qr.bracketSize + 40`, right margin `100px`); shows `"Address too long"` with Download/Copy/Share disabled if overflowing at `14px`.
  - [x] Card renderer (`./card`) is dynamically imported only on Download/Share PNG.
  - [x] Initial JS stays ≤150KB gzipped (`95.06 KB` gzipped; `business-card` UI chunk `5.37 KB`, lazy `card` chunk `1.35 KB` gzipped).
  - [x] No new dependencies; `package.json` unchanged.
  - [x] Registry only adds `business-card` entry (lazy import + `seo.h1`
    `Business Card Generator`, existing `contact` icon key); other entries untouched.
  - [ ] Works at 360px and 1280px; 1 col mobile, 2 col desktop *(layout classes verified; physical device check deferred to G7)*
  - [ ] Works fully offline after first load *(SW precaches 32 entries; real-device offline reload deferred to G7)*
  - [ ] Device-unverified (defer to G7): PNG download on iOS Safari, Web Share
    PNG support, QR scannability, physical 360px layout, offline reload.

- **Regression tests (`src/tools/business-card/card.test.ts` — 11 passing):**
  - name line splitter: `'Ram Kapoor'` → lines `['RAM', 'KAPOOR']` (uppercase, max 2 lines, no ellipsis)
  - bottom-right lines builder omits blank phone/email/address
  - `formatCardContactLines({ phone, email, address })` produces
    `P. …`, `M. …`, address lines
  - QR payload equals `buildVCard(sampleFields)` exactly
  - card filename sanitizer: `'Ram Kapoor'` → `ram-kapoor-card.png`
  - `computeCardLayout` bounds checks: QR `240–300px` inside bounds with ≥80px margin,
    contact lines inside bounds with right margin `100px`, no ellipsis, company excluded, empty title returns `null`
  - 200+ char address shrinks font (smaller than short address, `≥14px`) without ellipsis, `≥40px` clearance below QR brackets, zero rect intersection
  - huge address flags `overflows: true` at `fontSize === 14` without truncation