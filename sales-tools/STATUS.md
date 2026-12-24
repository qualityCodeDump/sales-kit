# STATUS.md — session handoff

**Last updated:** Day 1 (shell complete)

## Current milestone
G1 ✅ Shell shipped. Next: G2 — F1 UPI QR Generator (Day 2–3).

## Done
- Project scaffolded (Vite + React + TS + Tailwind + React Router + Dexie +
  vite-plugin-pwa). 12 deps, no extras.
- App Shell per specs/shell.md: compact header, search, category pills,
  Collections grid (hidden when filtered/searching), tool cards, bottom dock,
  Favorites route, Settings (business defaults + Export/Import/Clear).
- registry.ts with 9 placeholder entries; icons.tsx with 9 inline SVGs.
- Dexie v1 schema + DB_VERSION=1 + upgrade() stub.
- Visual style: crisp outline / flat pastel + fixed CSS pastel gradient.
- Build: tsc clean, production build passes, 91.69KB gzipped initial JS.

## Next up (in order)
1. Build F1 UPI QR per specs/upi-qr.md (read acceptance criteria first).
2. Build F2 WhatsApp Link + Template Manager per specs/wa-link.md, specs/templates.md.
3. F5 General QR + vCard.
4. F3 Lead Tracker.
5. F4 Quote + Invoice.
6. F6 Commission Calculator.
7. F0.9 verify Export/Import shape covers all Dexie tables.
8. Day 13: SEO pass, PWA device tests, Lighthouse.

## Open questions / blockers
- None.

## Unverified device items (defer to G7)
- Safe-area insets / one-handed reachability on 360px Android + iOS.
- PWA install, standalone launch, offline reload over HTTPS.
- Lighthouse ≥90 on real mid-range 4G hardware.

## Locked decisions (do not relitigate)
- No auth, no backend, local-only, static export.
- No new dependencies beyond RULES.md §3 (hold qrcode, jspdf, papaparse
  until the tool that needs each is built).
- Inline SVG icons only; no lucide.
- No backdrop-blur anywhere.
- Brand: SalesKit.