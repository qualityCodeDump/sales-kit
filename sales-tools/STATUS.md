# STATUS.md — session handoff

**Last updated:** Day 4

## Current milestone
G3 in progress: wa-link ✅. Next: F2 Template Manager (Day 4), then F5
General QR + vCard (Day 5).

## Done
- Day 1: Shell (91.69 KB)
- Day 3: Shared QR engine + F1 UPI QR (91.84 KB; 8 tests)
- Day 4: F2 WhatsApp Link (91.90 KB; 15 tests total; device-tested)

## Next up
1. F2 Template Manager per specs/templates.md
2. F5 General QR (reuse QRCanvas)
3. F5 vCard (reuse QRCanvas + .vcf download)
4. F3 Lead Tracker (Days 6–8 — protect this time)

## Note
- `applyTemplateVars` exists in src/tools/wa-link/wa.ts. When building the
  templates tool, decide: import from wa-link, or lift to src/shared/templates.ts.
  Prefer lifting to shared to avoid cross-tool coupling.