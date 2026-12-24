# Message Template Manager

- **Status:** ✅ Complete — G3 (Day 4–5)
- **Slug / route:** `templates` · `/tool/templates`
- **Category:** Messaging
- **SEO:**
  - keyword: `whatsapp message template generator`
  - title: `WhatsApp Message Template Manager — Free`
  - description: `30 ready-made WhatsApp templates in English & Hindi, plus your own custom templates with {name}, {company}, {amount} variables.`
  - h1: `Message Template Manager`

- **Packages used:**
  - none new — reuses storage wrapper, Toast, registry.

- **Built-in templates (read-only, bundled):**
  - 30 sample templates adapted from the provided reference file
    ("30 WhatsApp text message templates").
  - Every template is **bilingual**: `body_en` + `body_hi` (Hindi Devanagari
    translation of the English body, same variables).
  - Normalize variable syntax from `{{First_name}}` → single-brace `{name}`;
    similarly `{order_id}`, `{order_date}`, `{amount}`, `{currency}`,
    `{tracking_id}`, `{delivery_date}`, `{booking_id}`, `{appointment_date}`,
    `{appointment_time}`, `{company}`, `{invoice_id}`, `{due_date}`, etc.
    Keep the token names consistent across en/hi.
  - Categories (filter chips): Account · Payments · Orders · Shipping ·
    Appointments · Travel · Billing · Loyalty · Support.
    Map the 30 templates to these 9 categories.
  - Built-in IDs: `builtin-01` … `builtin-30`.
  - Stored as a static TS module `src/shared/builtinTemplates.ts` (typed array
    `{ id, name, category, body_en, body_hi }`). NOT in Dexie.
  - Must not be imported by the shell or registry — lazy chunks only.

- **Custom templates (user-created, Dexie):**
  - Stored in existing Dexie `templates` table: `{ id, name, body, createdAt, updatedAt }`.
  - `id` auto-increment (`++id`), so it never collides with `builtin-*`.
  - Custom templates are single-language (whatever the user writes).

- **Shared template access:**
  - `src/shared/templateStore.ts` exports:
    - `getAllTemplates(): Promise<Array<BuiltinTemplate | CustomTemplate>>`
      → merges built-in (static) + custom (Dexie), sorted: built-in by id,
      custom by updatedAt desc.
    - `applyTemplateVars(body, vars)` — replaces any `{token}` present in
      `vars`; missing tokens left literal.
  - Lift `applyTemplateVars` from `src/tools/wa-link/wa.ts` to
    `src/shared/templateStore.ts` (keep re-export in wa.ts if needed).
  - **Update `src/tools/wa-link/WaTemplatePicker.tsx`** to use
    `getAllTemplates()` so built-in templates appear in the wa-link picker.
    Add a small EN / हिं toggle in the picker (default English). Picking a
    built-in uses the body in the chosen language.

- **Inputs (custom template form):**
  - Template name · text · required · max 60 chars
  - Template body · textarea · required · supports `{name}`, `{company}`,
    `{amount}` and any other `{token}`; hint row lists common variables
  - "Insert variable" buttons (optional if <30 lines)
  - Edit / delete existing custom templates

- **Search & filter (list):**
  - Search by name/body (case-insensitive)
  - Category chips (All + 9 categories)
  - Language toggle: `English` / `हिंदी` (affects built-in body display;
    custom always shows as typed)

- **Outputs:**
  - List cards: name, category badge, 1-line body preview (current language),
    variable count
  - Per built-in: Copy body · Use in WhatsApp · (no edit/delete — read-only)
  - Per custom: Edit · Delete (5s undo) · Copy body · Use in WhatsApp
  - "Use in WhatsApp" navigates to `/tool/wa-link` with the selected body
    pre-filled (router state or shared store — pick simplest offline-safe)
  - Empty state for custom section: "No custom templates yet"

- **Storage keys:**
  - Built-in: static module (not persisted)
  - Custom: Dexie `templates` table
  - `prefs.templatesLang` — last selected language (`en` | `hi`), default `en`
  - No localStorage writes beyond the pref

- **Shared deps:**
  - storage wrapper (`src/storage/`)
  - `Toast`
  - `src/shared/templateStore.ts`
  - `src/shared/builtinTemplates.ts`

- **UI / visual rules (RULES.md §5.0):**
  - Crisp outline / flat pastel — white cards, `border-[1.5px] border-slate-900/85`,
    rounded-2xl, no `backdrop-blur`, no heavy shadows
  - Form on left, list on right at ≥1024px; single column mobile
  - 44px inputs, indigo-600 primary button
  - Empty states with short copy + CTA

- **Out of scope:**
  - Sending messages (wa-link handles that), rich text formatting, media
    attachments, template import/export, user-created Hindi fields for custom
    templates, template sharing

- **Acceptance criteria:**
  - [x] Built-in list shows all 30 templates, each with English + Hindi body
  - [x] Hindi toggle swaps displayed body to Devanagari for built-ins
  - [x] Category chips filter list; search filters by name/body
  - [x] Create custom template with name + body; persists across reload
  - [x] Edit updates `updatedAt` and re-sorts custom list
  - [x] Delete removes from Dexie; 5s undo toast restores it
  - [x] Empty state for custom section when none exist
  - [x] `applyTemplateVars('Hi {name}, from {company}', { name: 'Ram', company: 'Ram & Sons' })` → `'Hi Ram, from Ram & Sons'` (unit test)
  - [x] Missing variable → left as literal `{token}` (unit test)
  - [x] Built-in with `{order_id}` and `{name}` replaces provided ones, leaves missing literal
  - [x] "Use in WhatsApp" navigates to `/tool/wa-link` with body pre-filled;
    wa-link picker shows built-in + custom templates
  - [x] wa-link picker has EN / हिं toggle and picks correct body
  - [x] Built-in data is not imported by shell or registry; initial JS stays
    ≤150KB gzipped (91.98KB gzipped, +0.08KB vs 91.90KB baseline); shared
    `templateStore` chunk 6.53KB gzipped; lazy `templates` tool chunk 3.90KB
    gzipped; `wa-link` chunk 4.71KB gzipped (+0.60KB)
  - [ ] Works at 360px and 1280px; 1 col mobile, 2 col desktop (unverified — needs device/visual check)
  - [ ] Works fully offline after first load (unverified — needs device/SW offline check)
  - [x] Registry: only templates entry updated (component + seo.h1 = "Message Template Manager")
  - [x] Device-unverified: 360px/1280px visual verification, clipboard API, offline SW reload deferred to real device / G7

- **Regression tests (`src/shared/templateStore.test.ts`):**
  - `applyTemplateVars('Hi {name}', { name: 'Ram' })` → `'Hi Ram'`
  - `applyTemplateVars('Hi {name}', {})` → `'Hi {name}'`
  - `applyTemplateVars('{amount} total', { amount: '100.00' })` → `'100.00 total'`
  - `applyTemplateVars('No vars', { name: 'x' })` → `'No vars'`
  - `BUILTIN_TEMPLATES.length === 30`
  - Every builtin has non-empty `name`, `category`, `body_en`, `body_hi`
  - Every builtin category is one of the 9 allowed strings
  - Custom storage round trip: create → read → update → delete