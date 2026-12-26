# WhatsApp Link Generator

- **Status:** ✅ Complete (G3)
- **Slug / route:** `wa-link` · `/tool/wa-link`
- **Category:** Messaging
- **SEO:**
  - keyword: `whatsapp link generator`
  - title: `WhatsApp Link Generator — Free Click-to-Chat`
  - description: `Generate wa.me links with pre-filled messages. Works offline, no signup.`
  - h1: `WhatsApp Link Generator`

- **Packages used:**
  - none new — reuses `QRCanvas` (shared), storage wrapper, Toast, registry

- **Inputs:**
  - Phone number · text · required · `normalizeWaPhone(raw, selectedCountryDigits)`: strip spaces, dashes, dots, and parentheses; strip `(0)` on `+` numbers; starts with `+` → international, no selector prepend; starts with `00` → strip leading `00`, international, no selector prepend; else national → strip leading zeros and prepend selected country code only when remaining length matches (`91`/`1`/`44` = 10, `971` = 8 or 9, `65` = 8, `61` = 9); final result must be **10–15 digits** (reject `<10` or `>15`)
  - Country code selector · optional small dropdown (default +91); or infer from a leading `+`
  - Pre-filled message · textarea · optional · if blank, link is `https://wa.me/<phone>` without `?text=`
  - "Pick template" button — opens inline picker of saved templates from Dexie `templates` table (if any exist); selecting one fills the message textarea and replaces `{name}`, `{company}`, `{amount}` with values from a small "merge fields" row (optional inputs)
  - Recent numbers picker — from `prefs.recentWaNumbers` (max 5), one-tap fill

- **Outputs:**
  - Link: `https://wa.me/<phoneDigits>?text=<encodeURIComponent(message)>`
    - No `?text=` when message is blank
    - Digits only in `<phoneDigits>`; country code included (default 91)
  - QR preview via shared `QRCanvas` (optional, collapsible — "Show QR" button)
  - Actions: Open WhatsApp (anchor, `rel="noopener noreferrer"`, `target="_blank"`) · Copy link · Share (Web Share API) · Download QR PNG (if QR shown)

- **Storage keys:**
  - `prefs.recentWaNumbers` — array of `{ label?, digits, lastUsedAt }`, dedupe by digits, keep last 5
  - `prefs.waDefaultCountry` — default `"91"`
  - No writes to `defaults['business']` except reading `phone` as prefill if present (do not overwrite)

- **Shared deps:**
  - `QRCanvas` (from F1)
  - storage wrapper (`storage/` — Dexie + prefs)
  - `Toast`

- **UI / visual rules (RULES.md §5.0):**
  - Crisp outline / flat pastel — white cards, `border-[1.5px] border-slate-900/85`, rounded-2xl
  - No `backdrop-blur`, no heavy shadows
  - Form on left, output card on right at ≥1024px; single column mobile
  - 44px inputs, indigo-600 primary button

- **Out of scope:**
  - Sending messages server-side, WhatsApp Business API, message scheduling, contact import from phone, QR scanning, template editor (that's F2 templates tool)

- **Acceptance criteria:**
  - [x] Phone normalization (`normalizeWaPhone`): `+` removes `(0)` & non-digits, `00` strips leading `00` & non-digits, national numbers strip leading zeros and prepend selected code only on valid national length, rejects <10 or >15 digits with inline error
  - [x] Any change to phone, message, country selector, template selection, merge vars, recent chip, or prefill clears generated output (and collapses QR) until regenerated
  - [x] `?text=` omitted when message is blank; URL ends with digits otherwise
  - [x] `encodeURIComponent` applied to message; `%20` for spaces, `%26` for `&`
  - [x] `buildWaLink({ digits, message })` exported as pure function with unit tests; takes bare normalized digits (no `"+"` required), e.g. `'919876543210'` → `https://wa.me/919876543210`
  - [x] Open WhatsApp button is an anchor to the generated link with `target="_blank"` and `rel="noopener noreferrer"`
  - [x] Copy link uses Clipboard API with fallback
  - [x] Recent numbers picker (max 5) prefills in one tap
  - [x] Pre-fill from `defaults['business'].phone` if present (do not overwrite)
  - [x] Optional QR preview works using shared `QRCanvas`
  - [x] Works at 360px and 1280px; 1 col mobile, 2 col desktop *(layout classes verified; physical 360px check deferred to G7)*
  - [x] No new runtime deps; initial JS stays ≤150KB gzipped (`91.90KB`, +0.06KB vs `91.84KB` baseline)
  - [ ] Works fully offline after first load — *unverified over HTTPS on real device (defer to G7)*
  - [x] Other registry entries untouched; only wa-link entry updated (component + seo.h1 = "WhatsApp Link Generator")
  - [ ] Device-unverified items listed for G7: Open WhatsApp handoff on real iOS / Android, Share sheet, Clipboard fallback behavior on iOS Safari — *unverified, needs device (defer to G7)*

- **Regression tests (`src/tools/wa-link/wa.test.ts` — 8/8 passing):**
  - `normalizeWaPhone('9876543210', '91')` & `normalizeWaPhone('919876543210', '91')` → `'919876543210'`
  - `normalizeWaPhone('09876543210', '91')` & `'00919876543210'` → `'919876543210'`
  - `normalizeWaPhone('0501234567', '971')` → `'971501234567'`; `'12345678'` (`971`) → `'97112345678'`
  - `normalizeWaPhone('91234567', '65')` / `'12345678'` (`65`) → `'6591234567'` / `'6512345678'`
  - `normalizeWaPhone('0412345678', '61')` → `'61412345678'`
  - `normalizeWaPhone('07911123456', '44')` & `normalizeWaPhone('+44 (0)7911 123456', '44')` → `'447911123456'`
  - `normalizeWaPhone('+65 9123 4567', '91')` → `'6591234567'` (`https://wa.me/6591234567` in final link)
  - `normalizeWaPhone('+44 (0) 20 7946 0958', '91')` → `'442079460958'`
  - `normalizeWaPhone('0065 1234 5678', '91')` → `'6512345678'`
  - Empty / whitespace / `<10` / `>15` digits → `null`
  - `buildWaLink({ digits: '9876543210', message: '' })` → `https://wa.me/919876543210`
  - `buildWaLink({ digits: '919876543210', message: 'Hi' })` → `https://wa.me/919876543210?text=Hi`
  - Encoding: message `"Hello & hi #1"` → `text=Hello%20%26%20hi%20%231`
  - Blank message → no `?text=` substring