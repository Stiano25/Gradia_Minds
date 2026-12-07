# Message to Frank: admin Lesson Generator (Grades 7-9)

Hi Frank. Stiano wants to focus on the learner UI, so he is handing the admin Lesson Generator build to you. Everything is already planned and written as step-by-step prompts you can paste into Copilot.

## What you are building and why
An admin page ("Lesson generator", under Content) that drafts playable Grade 7-9 lessons for the nodes that do not have one yet. Today only 6 nodes are playable (the gold ones). The generator uses AI to write the lesson text, the understand-first screens and a question spec. Our own code builds the questions and checks the answers. An admin reviews, approves, and later makes a lesson live for children. Drafts are stored in a database table, because the hosted app cannot write files.

## Read first (in this order)
1. `handover/decision-g9-11-node-generation.md` (the 26 Nov decisions)
2. `handover/player-test/understand-first-storyboard.md`
3. `handover/admin-lesson-generator-plan.md` (the full plan)
4. `handover/vscode-prompts/09-admin-lesson-generator.md` (shared rules), then the parts below

## Branches
- Base: `fix/old-player-off-g7-9`
- Your branch: `feat/admin-lesson-generator`

## Order of work
Do the parts in order, one at a time:
1. `09a-lesson-generator-store-and-checks.md` (store, migration file, checks)
2. `09b-lesson-generator-question-spec.md` (question spec and safe interpreter)
3. `09c-lesson-generator-pipeline.md` (the AI pipeline)
4. **STOP after 09c.** Generate one real lesson and show it to Stiano. Do not start 09d until he has looked at it and said go.
5. `09d-lesson-generator-admin-page.md` (admin page)
6. `09e-lesson-generator-approve-and-live.md` (approve, make live, rollback)

Please open one PR per part for review.

## Rules that stay
- **The 26 Nov generation decisions apply:** separate AI calls, answers checked by code, a second AI from a different provider re-solves every question, distractors come from the mistake map, Stiano samples each batch.
- **Understand-first teaching style:** assume the learner has never seen the idea, one idea per screen, quick checks before moving on, every task screen has a clear instruction.
- **No AI-written code is ever run.** The AI returns data (a JSON spec). Our fixed interpreter builds the questions.
- **SQL needs Stiano's OK before it is run.** Write the migration as a file only. Do not run it on the hosted database until he says yes.
- **The live-site switch stays off by default.** `LESSON_GENERATOR_ENABLED` is off everywhere, production included, until Stiano turns it on. "Approve" never shows a lesson to children; "Make live" is a separate click.
- Do not invent real prices. Use the fact table or mark values as "Imagine". Leave provider token prices as unknown until Stiano confirms them.
- The 6 gold nodes are locked: never regenerate or overwrite them.

## Files you own
You own the menu and route files, so edit them directly: `adminNav.ts` (add "Lesson generator", hide "Step content" and "Engine" with a `hidden: true` flag, nothing deleted), `learner/routes/index.js`, and the new calls in `frontend/src/lib/api.ts`. The prompts say these are "delivered as a patch for Stiano's OK". For you, just make the change in your PR. Files that are Stiano-only (the recommender and Learn-area readers) are in the prompts; if they list a file you are unsure about, ask Stiano before changing it.

## About the prompts
The prompts were written for DeepSeek in VS Code. For you:
- Read "DeepSeek prompt" as "Copilot prompt". Paste each part into Copilot. Do not edit the prompt files.
- The pipeline itself still calls DeepSeek for drafting (the existing `contentProvider.js` default) and Claude or Gemini for the independent solver and reviewer. That is the product design, not a tool choice, so keep it. Keys already exist as env vars.
- Where a prompt says "allowed, only Stiano25 commits", that file is now yours to edit if you need to; just keep the change small and tell Stiano.

If anything conflicts with the decisions above, stop and ask Stiano rather than guessing.
