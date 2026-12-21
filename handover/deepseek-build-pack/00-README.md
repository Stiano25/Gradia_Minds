# Gradia Minds: DeepSeek build pack (21 Dec 2026)

Purpose: finish every screen that was drawn and agreed but is not built, while Stiano's Claude usage is out (back on Thursday). DeepSeek has none of the earlier context, so everything it needs is in this folder and the files it points to. Nothing here is live: Gradia Minds is still being built.

## Stiano confirms (answer in one go; the pack uses the pick until you do)
1. **Error colour**: red `#FF6B73` (build log) or yellow (older notes)? Pick: red for errors, yellow for warnings.
2. **Pace track on the parent home**: two older notes say removed, the latest prototype and build have it. Pick: keep as drawn (`app-concepts/parent-home-sentence-v2/home0-390.png`).
3. **Rounds in the parent sentences** ("About 8 rounds a week keeps Grade 7 Maths on time."): allowed? Pick: yes, as the prototype.
4. **Parent subject screen**: no prototype exists. Pick: build the guided flow from the Dec 20 intent, then you review it.
5. **Walk-through and report with no real data yet**: hide those sections instead of showing dashed placeholder boxes. Pick: hide.
6. **Together time**: OK to add the table `parent_together_times` (schema change; the migration is written, not run) and to run the WhatsApp job every 15 minutes (a deploy change, daily today)? Pick: yes after you read it.
7. **First card screen** (after the child's PIN): build without the "Forgot ID goes to WhatsApp" sentence (WhatsApp is parked). Pick: yes.
8. **Grade shown in Settings when a child has none**: show nothing and ask. Pick: yes.
9. **Learner My progress and Recommendations**: keep, restyled only (not folded into Home). Pick: keep.
10. **Parent paper step card (B)** as the visual direction for the parent flow. Pick: B.
11. **First-login security gap** (anyone who knows an unset Gradia ID can claim the first PIN): needs your auth decision; reported only.

Already decided, so not asked: parent login is email and password; child sets own PIN and avatar; Cards tab dropped (bottom bar Home and Lessons); decks C + sheet A2; Lesson done / Level up / New badge removed, Learned and Deck complete used instead; "Try again" on the same question; Who's learning stays first after parent login; no parent bottom bar. Sources are in `02-decisions.md`.

## Files in this folder
| File | What it is |
|---|---|
| `01-context.md` | the product, stack, fixed constants, design rules in plain form, forbidden areas, git rules. Read first |
| `02-decisions.md` | A: the one approved design version per screen group and the old versions NOT to use. B: agreed decisions. C: open items. D: where records conflict. E: answers to the parent-audit questions |
| `03-step-lesson-player-decks.md` | merge and verify the built lesson player, Lessons decks, Learned and Deck complete |
| `04-step-learner-moments.md` | round done, go back a step, Mastered, no next lesson, learner home check, first card, We do lines |
| `05-step-onboarding.md` | parent onboarding v2 |
| `06-step-parent-side.md` | parent side fixes (old tabs, banner, copy, subject screen, walk-through, report, settings, plans) |
| `07-step-together-time.md` | Together time |
| `08-step-final-sweep.md` | render every screen at four widths and report |
| `99-review-checklist.md` | what Stiano and Claude check on Thursday |

## Easiest way
Attach `00-MASTER-PROMPT.md` and it runs every step below in order and saves a report after each.

## Order to run
1. Set up once (below).
2. Step 03, then 04, then 05 (onboarding needs the new player), then 06, then 07, then 08. One step per DeepSeek session; do not start the next before the report of the previous one is saved.
3. Send back to Stiano after every step: the report (format at the end of each step file), saved as `handover/deepseek-output/step-0N-report.md`.

## Set up once
- Work in the repo folder `E:\EduVibe Ke`, on branch `feat/deepseek-build` (created from `main`). Use a DeepSeek tool that can read and write the repo files (an IDE agent such as Cline or Cursor). If it can only chat, attach the files the step names and paste its output into the files yourself. If it cannot run git, it leaves the files changed and the next Claude session commits.
- The backend needs Supabase keys that DeepSeek does not have: everything is checked with mocked API responses; the real-backend checks wait for Thursday.

## What to paste for each step
Replace N and the file name with the step you are running:

> You are building Gradia Minds, working in the repository at E:\EduVibe Ke on branch feat/deepseek-build. Do not rename anything that says EduVibe. First read, in full: handover/deepseek-build-pack/01-context.md and handover/deepseek-build-pack/02-decisions.md. Then do exactly what handover/deepseek-build-pack/0N-step-....md says, opening every design file it lists and looking at each image yourself before building. Use only the approved designs named in 02-decisions.md section A; never the superseded ones. Where something is listed as open (section C) do not decide it: use the stated pick and say so. If a step touches auth, payments, the database schema or parent-child links beyond what the step allows, stop and report. When done, run npm run build, render every screen you touched at 360, 390, 768 and 1280 wide, compare with the approved file, and finish with the report in the format at the end of the step file. Keep replies short; do not paste whole files.

## What to send back
After each step: the report (saved to `handover/deepseek-output/`), the branch name and last commit, and anything it stopped on. After step 08: `handover/deepseek-output/final-sweep-table.md`. Bring all of it on Thursday (`99-review-checklist.md`).
