# Handoff: finishing-moment visuals, round 3 (2026-12-19)

From the thread "Draw the finishing moment visuals". Read this first, then handover/app-redesign-record-2026-12-18.md sections 9 onward (the verdicts), and project rules 59 to 67.

## Where things are
- Review page (live): https://claude.ai/artifact/EaEJwRCLRussZmr53UJxJW (slug 6dea8c93-73c4-4443-866e-94ff809e9ecb). Republish with publish_files from a copy under /home/user (files under /tmp are refused).
- Source: app-concepts/finishing-moments/src/ (shell.js harness and pins, scen.js scores, art.js card/beads/number line, c1 to c6 concept files, page.html, build.py). Build: copy src to a work folder, fix the paths at the top of build.py (it expects /tmp/w/src and /tmp/w/out/fonts with Lexend, Encode Sans 600/700, Shantell Sans 500/700 woff2), run `python3 build.py --inline`.
- Avatars: avs.json (from frontend/src/components/avatars/careers.ts, bundled with esbuild).
- Frames are rendered with Playwright (shot.js pattern: window.__noauto=true, then window.__play(id, topic, score), then screenshot .ph at set times).

## Stiano's verdicts so far
- KEEP: 1A thread, 1B voice note, 1C story, 3C forged card, 5B deck complete, plus the score switch (5/5 to 0/5) and the grouping by moment.
- DROPPED (never bring back): 2C, 3A, 4A, 4B, 4C, 5A, template options A/B/C. 2A/2B are parked: don't work on them.
- 3B: inking is kept only as the way a card is displayed, not driven by question marks.

## Next work (agreed with Stiano)
1. Renumber and reorder the page so the numbers follow the page order. Remove the dropped concepts.
2. Use real hard rounds, not single easy examples. Stiano: "we are dealing with rounds and lessons, not questions". Take the real questions from backend/question-generation/pools/*.json: band, stem, parts (a)(b), and per-part `why` keyed by step, plus the step names in concept-brain/gold-lessons or lessons/*.md.
   - Example round, RATIO-8.05 Divide a quantity in a given ratio: q03 "Mary and Peter share KSh 350 in 5 : 2", q06 "KSh 780 in 1 : 5, larger share", q10 "KSh 1,500 among A, B, C in 3 : 5 : 2", and q12 (a)+(b) "Grace and David share 180 kg of maize in 2 : 1; how much more does Grace get". Steps s1 to s4: add the ratio numbers, find one part, multiply for each share, check they add up.
   - Second example, FRAC-8.03, combined operations with brackets: for example q10 (a)(b), the farmer's 8 1/2 hectares.
   - Round rules (roundPlan.ts): round 1 is 5 questions on the lesson; from round 2 it is 3 from the lesson + 1 review + 1 probe. Exam parts are asked together and each part counts.
3. Feed 1A, 1B, 1C, 3C and 5B with these rounds, so the lines name the round's real work (e.g. "You shared KSh 1,500 three ways"). Keep the score switch.
4. 1A: tapping "Start round 2" goes straight into round 2's first question screen (the approved round-5 lesson layout), with no reply bubble.
5. 3C: a better-looking card; the ink reveal as the way the card appears; an add-to-deck motion that continues somewhere (it "goes flat after"). The card should reflect the lesson or round, not one question.
6. Send the plan and renders to the coordinator before Stiano sees them. Phone first, 390 px; body text 14 px or larger; objects fill the screen with depth and light.
