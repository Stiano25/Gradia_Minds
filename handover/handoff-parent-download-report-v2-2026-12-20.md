# Handoff: parent downloadable report, v2 (2026-12-20)

## Goal
A downloadable PDF report for parents, one per subject, detailed, in design B ("one page, one big thing"), plus a page for the teacher.

## Decided by Stiano (Dec 20)
- Two things: Wrapped stays the in-app story (parked). The download is a separate, plainer step-by-step PDF.
- Content and order approved, then: design B is "perfect"; one report per subject, downloaded from that subject's screen; "detailed" = Both (every lesson that needs help gets a step-by-step page and a page to do together; every lesson covered is shown with one real question).
- The teacher page uses plain words, not our level names: Gets it right on own / Still right weeks later / Working on it now / Revising, each defined on the page.
- Paper is white (rule 76 set aside: a dark page wastes toner and smudges on cyber printers). The logo, fonts and colour meanings are kept. Green text is #087A3B; yellow is a highlighter only.

## Where things are
- Current: https://claude.ai/artifact/JtDKv8q5Wpr29LWFZFrhRZ (10-page Maths report, Amani, November). Files: app-concepts/parent-download-report/v2/. Source: app-concepts/parent-download-report/src/b2.py (with common.py; shot.js renders each page with Playwright). Run from a copy under /home/user/rpt.
- The three first concepts: https://claude.ai/artifact/G4qPCCczEZojS1G8JgQ1g9 (src a.py, b.py, c.py).
- Plan: handover/parent-experience/download-report-plan-v1.md.
- Real content used: FRAC-8.02 (m1, worked fix, pool q01-q03), INT-8.04 (m1, (−3) − 4), and easy pool questions of FRAC-7.05, FRAC-7.10, FRAC-8.01, INT-8.01, INT-8.02, INT-8.03, DEC-8.01. The child, dates and results are sample data.

## Open
- Send to the parent's WhatsApp: in decisions-to-answer.md (needs the WhatsApp Business API and consent).
- The logo is the app's (frontend/src/pages/landing/gradia/art/logo-light.svg). Not yet compared with E:\Gradia Minds.
- On a phone, page 9 and 10 text is small (A4 fitted to the width); parents need to zoom.
- To build: per-subject, per-period parent report data (steps, mistakes, stuck history, last-practice gap), practice questions per step, and PDF rendering. No app code changed, no branch.
