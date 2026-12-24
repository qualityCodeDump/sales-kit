# UPI QR Generator

- **Status:** ⏳ Next — G2 (Day 2–3)
- **Slug / route:** `upi-qr` · `/tool/upi-qr`
- **Category:** Payments
- **SEO:**
  - keyword: `upi qr code generator with amount`
  - title: `UPI QR Code Generator with Amount — Free & Offline`
  - description: `Create a UPI QR code with a pre-filled amount. Works offline, no signup, no fees.`
  - h1: `UPI QR Code Generator`

- **Packages used:**
  - `qrcode` (runtime — already allowed in RULES.md §3; install now)
  - `@types/qrcode` (dev)
  - `vitest` (dev-only test runner for regression tests; zero runtime bundle impact)

- **Inputs:**
  - Payee name · text · required · pre-fill from `defaults['business'].businessName`
  - UPI ID (VPA) · text · required · regex `^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$` · pre-fill from `defaults['business'].vpa`
  - Amount (₹) · number · required · > 0, max 2 decimals; reject empty, 0, negative, >2 decimals
  - Note / transaction ref · text · optional · last value remembered in `prefs.upiNote`
  - Recent payees picker: one-tap fill from `recentPayees` (last 5)

- **Outputs:**
  - Payment link: `upi://pay?pa={vpa}&pn={name}&am={amount}&cu=INR&tn={note}`
    (exact param order; `pn` and `tn` URL-encoded via `encodeURIComponent`)
  - QR preview rendered via shared `QRCanvas`
  - Actions: Download PNG (1024px) · Download SVG · Copy link · Share (Web Share API, link text) · Open in UPI app (anchor `href`)
  - Visible disclaimer: *"This app only builds a payment link; it does not process money."*

- **Storage keys:**
  - `defaults['business'].businessName`, `defaults['business'].vpa` — auto-capture **only if currently empty**; never overwrite an existing profile value silently
  - `recentPayees` Dexie table: `{ id, name, vpa, lastUsedAt }` — dedupe by `vpa`, keep last 5
  - `prefs.upiNote` — last note value

- **Shared deps:**
  - **New:** `src/shared/QRCanvas.tsx` — props: `text`, `size`, `fg`, `bg`, `format: 'png' | 'svg'`; exposes render + download + copy/share helpers. Built here, reused later by General QR and vCard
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
  - [ ] Submit disabled until VPA + amount valid; inline errors are human-readable
  - [ ] Generated link matches `upi://pay?pa=&pn=&am=&cu=INR&tn=` order exactly (unit test)
  - [ ] `pn` and `tn` URL-encoded correctly (spaces, `&`, `#`)
  - [ ] Pre-fill name + VPA from defaults on 2nd visit with subtle hint; edit clears hint
  - [ ] First submit captures businessName + vpa into defaults **only if empty**; always writes to `recentPayees`
  - [ ] Recent payees picker (max 5) fills name + VPA in one tap
  - [ ] PNG downloads at 1024px + SVG downloads; tested on real iOS Safari & Android Chrome — *unverified if no device, defer to G7*
  - [ ] Copy link uses Clipboard API with fallback
  - [ ] Open in UPI app works via anchor `href`
  - [ ] Disclaimer visible near output
  - [ ] SEO H1/title/description present
  - [ ] Works at 360px and 1280px; 1 col mobile, 2 col desktop
  - [ ] No new runtime dep besides `qrcode`; initial JS ≤ 150KB gzipped (report delta vs 91.69KB baseline)
  - [ ] Works fully offline after first load
  - [ ] Other 8 registry entries untouched (still placeholders)

- **Regression tests (`src/tools/upi-qr/upi.test.ts`):**
  - VPA regex accepts `a@b`, `name.last@bank`; rejects `a@`, `@b`, `a b@c`, empty
  - Amount accepts `10`, `10.5`, `999.99`; rejects `0`, `-1`, `10.555`, empty
  - `buildUpiLink({ vpa, name, amount, note })` returns exact param order `pa=&pn=&am=&cu=INR&tn=`
  - Encoding: name `"Ram & Sons"` → `pn=Ram%20%26%20Sons`
  - `QRCanvas` smoke test: renders non-empty canvas/svg for a sample string
