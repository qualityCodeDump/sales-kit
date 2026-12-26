# UPI QR Generator

- **Status:** ✅ Complete (G2)
- **Slug / route:** `upi-qr` · `/tool/upi-qr`
- **Category:** Payments
- **SEO:**
  - keyword: `upi qr code generator with amount`
  - title: `UPI QR Code Generator with Amount — Free & Offline`
  - description: `Create a UPI QR code with a pre-filled amount. Works offline, no signup, no fees.`
  - h1: `UPI QR Code Generator`

- **Packages used:**
  - `qrcode` (runtime — already allowed in RULES.md §3; installed)
  - `@types/qrcode` (dev — installed)
  - `vitest` (dev-only test runner for regression tests; zero runtime bundle impact — installed)

- **Inputs:**
  - Payee name · text · **required** (trimmed, non-empty per NPCI spec) · pre-fill from `defaults['business'].businessName`
  - UPI ID (VPA) · text · **required** · regex `^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$` · pre-fill from `defaults['business'].vpa`
  - Amount (₹) · number · **optional** · blank allowed (open amount); if non-empty, > 0 and max 2 decimals; reject 0, negative, >2 decimals; serialized with exactly 2 decimals (`10 → "10.00"`)
  - Note / transaction ref · text · optional · last value remembered in `prefs.upiNote`
  - Recent payees picker: one-tap fill from `recentPayees` (last 5)

- **Outputs:**
  - Payment link (exact param order `pa, pn, [am], cu=INR, [tn]`):
    - With amount & note: `upi://pay?pa={vpa}&pn={name}&am={amount}&cu=INR&tn={note}`
    - Blank amount omits `&am=` completely (payer enters amount)
    - Blank note omits `&tn=` entirely
    - `pn` and `tn` URL-encoded via `encodeURIComponent`; non-empty `am` formatted to 2 decimals
  - QR preview rendered via shared `QRCanvas`
  - Actions: Download PNG (1024px) · Download SVG · Copy link · Share (Web Share API, link text) · Open in UPI app (anchor `href`)
  - Visible disclaimer: *"This app only builds a payment link; it does not process money."*

- **Storage keys:**
  - `defaults['business'].businessName`, `defaults['business'].vpa` — auto-capture **only if currently empty**; never overwrite an existing profile value silently
  - `recentPayees` Dexie table: `{ id, name, vpa, lastUsedAt }` — dedupe by `vpa`, keep last 5
  - `prefs.upiNote` — last note value

- **Shared deps:**
  - **New:** `src/shared/QRCanvas.tsx` (+ `src/shared/qrHelpers.ts`) — props: `text`, `size`, `fg`, `bg`, `format: 'png' | 'svg'`; exposes render + download + copy/share helpers. Built here, reused later by General QR and vCard
  - Existing: storage wrapper (`captureDefaults`), `Toast`, `registry`

- **UI / visual rules (RULES.md §5.0):**
  - Crisp outline / flat pastel — white card, `border-[1.5px] border-slate-900/85`, `rounded-2xl`, no `backdrop-blur`, no heavy shadows
  - Inputs 44px, indigo-600 primary button, full-width on mobile
  - Output card: centered QR on white, action row below (primary = Open in UPI / Download PNG; secondary = Copy, SVG, Share)
  - Subtle "from last time ✎" hint on pre-filled fields; editing clears the hint
  - Responsive: 360px single column → ≥1024px two-column (form left max 480px, sticky QR output right)

- **Out of scope:**
  - Payment processing, payment status checks, QR scanning, split payments, custom UPI app chooser UI beyond anchor link, auth/backend, image-file sharing via Web Share (link share is enough)

- **Acceptance criteria:**
  - [x] Submit disabled until Payee name + VPA valid (amount optional; non-empty amount validates > 0, max 2 decimals); inline errors are human-readable
  - [x] Any edit or recent chip click clears generated output until regenerated
  - [x] Generated link matches `pa, pn, [am], cu=INR, [tn]` order exactly; omits `&am=` when blank and `&tn=` when blank (unit tested)
  - [x] `pn` and `tn` URL-encoded correctly (spaces, `&`, `#`) and `am` formatted to 2 decimals (unit tested)
  - [x] Pre-fill name + VPA from defaults on 2nd visit with subtle hint; edit clears hint
  - [x] First submit captures businessName + vpa into defaults **only if empty**; always writes to `recentPayees`
  - [x] Recent payees picker (max 5) fills name + VPA in one tap
  - [ ] PNG downloads at 1024px + SVG downloads; tested on real iOS Safari & Android Chrome — *unverified, needs device (defer to G7)*
  - [x] Copy link uses Clipboard API with fallback
  - [ ] Open in UPI app works via anchor `href` — *wired; real-phone app handoff unverified, needs device (defer to G7)*
  - [ ] Share sheet via Web Share API — *wired with copy fallback; real-phone share sheet unverified, needs device (defer to G7)*
  - [x] Disclaimer visible near output
  - [x] SEO H1 (`UPI QR Code Generator`) + registry title/description present *(static per-route HTML meta deferred to Day 13 SEO pass)*
  - [x] Works at 360px and 1280px; 1 col mobile, 2 col desktop *(layout classes verified; physical 360px check deferred to G7)*
  - [x] No new runtime dep besides `qrcode`; initial JS ≤ 150KB gzipped (`91.84KB`, +0.15KB vs `91.69KB` baseline; lazy `upi-qr` chunk `14.23KB` gzipped)
  - [ ] Works fully offline after first load — *unverified over HTTPS on real device (defer to G7)*
  - [x] Other 8 registry entries untouched (still placeholders)

- **Regression tests (`src/tools/upi-qr/upi.test.ts` — 9/9 passing):**
  - VPA regex accepts `a@b`, `name.last@bank`; rejects `a@`, `@b`, `a b@c`, empty
  - Amount accepts `10`, `10.5`, `999.99`; rejects `0`, `-1`, `10.555`, empty (`isValidAmount`); `validateUpiForm` allows blank/whitespace amount
  - Payee name rejects empty and whitespace-only
  - Amount serialization pins `10 → "10.00"`, `10.5 → "10.50"`, `999.99 → "999.99"`, `"" → ""`
  - `buildUpiLink({ vpa, name, amount, note })` returns exact param order `pa=&pn=&[am=]&cu=INR&[tn=]`
  - Blank / whitespace amount omits `&am=`; blank / whitespace note omits `&tn=` with no trailing `&`
  - Encoding: name `"Ram & Sons"` → `pn=Ram%20%26%20Sons`, note `"Order #7 & tip"` → `tn=Order%20%237%20%26%20tip`
  - `QRCanvas` smoke test: renders non-empty SVG output for a sample string
