# Handoff: parent stuck-lesson walk-through (2026-12-20)

## Goal
Build the 5-step walk-through for parents that replaces the stuck-lesson card, per parent-experience/stuck-lesson-walkthrough-plan-v1.md (Stiano OK'd the plan and both picks, Dec 20 9:50: working rebuilt from the answer with an honest label; "Do it now" = parent asks aloud, redo shows in the child's next lesson on their own login).

## Where things are
- Prototype: https://claude.ai/artifact/1NegXg5zbbjgHQVJvbHKbY (slug 0305d75b-744f-42ae-b720-6a1a4284205b, version 1797749129-ddea). Source: app-concepts/parent-home-sentence-v2/ (tpl.html + avs.json, which build index.html by replacing __AVS__; shot.js and shot2.js are the Playwright checks). Publish from a copy under /home/user. The walk-through replaces guide() in tpl.html; the work() screen already has the real question and the fix.
- Home decisions this thread (Stiano OK'd): the pace track and rounds are removed; the home talks to the parent in moments (parent-experience/parent-home-lines-v1.md, coordinator-fixed); subjects sit in one raised tray with what's wrong in each; the button names the lesson; Together time is an hour : 15-minute : am/pm wheel. The pace screen code is still in tpl.html, unused.

## Open
- Stiano: what "download the whole report" covers (our guess: one PDF per child, all subjects, period week/month/term, button under the subjects block). Unanswered.
- Signals to build: rounds/last-practice gap, stuck history (for the Back and Unstuck moments).
