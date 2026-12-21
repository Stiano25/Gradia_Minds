# MASTER PROMPT: run the whole Gradia Minds build pack

Paste this one line into DeepSeek (in a tool that can edit files and run commands, such as Cline or Cursor), or attach this file:

> Open handover/deepseek-build-pack/00-MASTER-PROMPT.md in E:\EduVibe Ke and do exactly what it says.

---

You are building Gradia Minds in the repository at `E:\EduVibe Ke` (the folder and code still say EduVibe; do not rename anything). This is a **build, not an audit**: edit files, run commands, and keep going without asking the owner between steps. Nothing is live.

## Setup (once)
1. Be on branch `feat/deepseek-build` (`git switch feat/deepseek-build`; if it does not exist: `git switch main && git pull && git switch -c feat/deepseek-build`). If you cannot run git, say so in your first report and continue editing files.
2. Read in full, in this order: `handover/deepseek-build-pack/00-README.md`, `01-context.md`, `02-decisions.md`. They hold the fixed rules, the one approved design version per screen group (and the older versions you must NOT use), and the open items you must not decide yourself.
3. `mkdir handover/deepseek-output` if missing.

## Run the steps in this order, one after the other
`03-step-lesson-player-decks.md`, then `04-step-learner-moments.md`, then `05-step-onboarding.md`, then `06-step-parent-side.md`, then `07-step-together-time.md`, then `08-step-final-sweep.md`.

For each step:
1. **Resume check:** if `handover/deepseek-output/step-0N-report.md` already exists, the step is done: skip it and go to the next. (This is how a stopped run continues.)
2. Open the step file and do exactly what it says. Open every design image or prototype it lists and look at it yourself before building; the images are the spec. Use only the approved designs named in `02-decisions.md` section A.
3. Where something is open (`02-decisions.md` section C), do not decide: use the stated pick, mark it in code `// OPEN <id>: using our pick, Stiano to confirm`, and list it under "Assumed picks" in the report.
4. Run `cd frontend && npm run build`. Render every screen you touched at 360, 390, 768 and 1280 wide and compare with its approved file (Playwright is installed; mock the API with `page.route`; examples in `handover/render-scripts-2026-12-21/`).
5. Commit on `feat/deepseek-build` with a message that says specifically what changed (never the word "claude").
6. Save the report in the format at the end of the step file to `handover/deepseek-output/step-0N-report.md` (N = 03 to 08; for step 08 also `final-sweep-table.md`). Short: no whole files or long diffs.
7. Go straight to the next step.

## Stop conditions (do not work around; write them in the report and continue with the next step)
Anything that needs a change to auth or login logic, payments, database schema or migrations that a step does not explicitly allow, parent-child links, `vercel.json` or cron config, existing production data. The Together time migration is written but **never run**; `vercel.json` is **never changed**.

## When you finish all steps
Write `handover/deepseek-output/SUMMARY.md`: per step done / partly / not done, every "Assumed pick", every stop, and what needs the real backend on Stiano's PC. Then stop.
