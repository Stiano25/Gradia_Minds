# Downloadable parent report: target, content and order, plan v1 (Dec 20, for the coordinator, then Stiano)

Stiano (Dec 20): "For downloading reports, can we design something like slides with step by step instructions or what the child has been doing etc." He picked "Two things": Wrapped stays the playful in-app story (parked); the download is a separate, plainer step-by-step PDF.
Nothing drawn, no code, no branch. Layout only after Stiano agrees on this.

## Format
Stiano picked a separate, plainer step-by-step PDF. Each page carries one idea, like a slide.
Format pick: A4 portrait, large type. It prints at a cyber or school and still reads when zoomed on a phone or sent on WhatsApp. Alternative: phone-shaped pages (nicer on a phone, poor in print).

## What professionals would add that wasn't asked (researched)
- Teachers use take-home evidence of real work, not scores: student-led conferences show a work sample, name where to improve, and end with a goal; the child teaches the parent a problem (ASCD, "When Students Lead Their Learning").
- Report tools frame the download as something to bring to the teacher: Learning Genie's PDF is "designed to support parent-teacher discussions" and kept "for future meetings or discussions with teachers".
- Parents ask for printable progress "to physically show" it, as a written record (Khan Academy community).
- IXL's most useful parent view is the missed questions with the child's own answer (IXL Family Reports guide; Borchers 2026, already in our research).
- Inferred from these: paper's unique job is the thing a phone screen does badly: sitting together with a pencil. So the PDF should carry a practice page with space to write, which the app can't.

## Target (rule 56)
- Who: the parent first; a teacher second (shown at a meeting); the child third (does the practice page).
- Job: in one sitting, know what the child did this period, the one or two things to work on, how to help step by step, and do one practice page together on paper.
- Why a PDF at all, when the app has the walk-through: it works away from the app (no login, shared phone, printing), it can be handed to a teacher, and it is a record that builds up month by month.
- Success: the parent can say the one sentence ("Amani learned 6 new lessons; order of steps is still hard, and he's getting better"), does the practice page with the child, and a teacher sees in one minute what was covered.

## Content and order (one idea per page, about 6 pages)
1. **The month in one sentence.** Child's name and avatar, the period, and one sentence that says what the month means for the child, built from the parent-home message moments, e.g. "Amani learned 6 new lessons this month. Order of steps is still hard, and it's getting better." No day dots or practice counts (rule 79; Stiano removed the dots).
2. **What Amani has been doing.** Per subject: lessons learned this period by name, grouped Needs help / On its way / Mastered (our levels, never school grades). Subjects with nothing new fold into one line.
3. **What clicked.** One or two wins (Unstuck, Mastered, or a newly learned lesson), each with a real question the child can now do. Honest, never mastery claims we can't back.
4. **The one thing to work on, step by step.** The stuck lesson from the in-app walk-through, condensed to one page: the question large, how the wrong answer comes about (rebuilt from the answer, labelled honestly), why it goes wrong, the right way from the lesson's own worked steps. If a second lesson is stuck, it gets its own page; never more than two (Cowan, 3 to 5 items).
5. **Do this together.** The parent prompt ("Ask Amani: which part do you do first?") plus 2 or 3 practice questions on the same step with space to write; answers at the bottom of the page, upside down. This is the page the child works on.
6. **For the teacher.** What Amani practised on Gradia this month: the lessons covered, with the curriculum strand in words. It stands beside school (rule 18): no "behind", no gaps, nothing that hints at class. Small type is fine; it is the only dense page and is labelled for the teacher.

Left out on purpose: comparisons with classmates, KNEC or CBC grade labels, time-on-task counts with no meaning, Wrapped's playful story, the check schedule (must never reach the apps).

## Tested against parents
- Best case (confident reader): reads all six pages in two minutes, uses page 6 at a school meeting.
- Middle (busy, tired): page 1 gives the sentence; page 5 is the one thing to do.
- Worst case (low literacy, weak English, low numeracy): each page leads with a picture or the question itself, not text; the child can read the pages aloud and do page 5; the parent only needs to ask the one question. Page 6 is for the teacher, so the parent doesn't need to read it.

## Questions for Stiano (our pick first)
1. Format: A4 portrait, one idea per page (our pick), or phone-shaped pages?
2. Period: a month (our pick; a week is too thin to print, a term too long to show steps). Or let the parent choose week / month / term?
3. One PDF per child, all subjects in it (our pick).
4. Button: under the subjects block on the parent home, named "Download Amani's report" (our pick).
5. The practice page (page 5): yes (our pick) or leave it out?
6. The teacher page (page 6): yes, but strand names only once checked against KICD (families.json has codes only); until then, lesson names only.

## Data (checked in earlier threads; to build)
- Have: lesson stages and stuck/needs_refresh (mastery.js), recentMistakes grouped, practiceDays/targetDays, the lesson's worked steps, the walk-through content.
- To build: stuck history and last-practice gap (for Unstuck/Back lines), a period filter on the parent report, extra practice questions on the same step (not yet checked whether the question pools have enough per step), KICD strand names, and the PDF itself (rendered on the server or in the browser: an engineering choice for later).

## Coordinator fixes (Dec 20)
Dropped the question about what "slides" means (already answered on the card). Removed the practice calendar from page 1 (day dots were removed; rule 79). Teacher page reworded to stand beside school (rule 18).

## Stiano's answers (Dec 20, 10:41 to 10:49)
- Picked design B (one page, one big thing). Renders: app-concepts/parent-download-report/ (review page G4qPCCczEZojS1G8JgQ1g9).
- Reports are per subject, not general. Download from that subject's screen.
- The teacher won't know "Learned" or "Mastered": replace them with what the child can do, in plain words, each with one real question.
- It must be detailed, not just 6 pages (what detail is being asked on a card). Also sendable to the parent's WhatsApp (open decision).

## Draft v2 structure, per subject, detailed (our pick "Both", waiting on Stiano's card)
Design B throughout: one idea per page. Example: Amani · Maths · November.
1. The month in Maths in one sentence + contents (pages grouped by topic).
2. Maths by topic: one line per topic (Fractions, Integers, Decimals...) saying what it means for Amani, in words.
3. What clicked: every win this month (Unstuck, Mastered, newly learned), one real question each; several per page if short.
4. For each lesson that needs help (stuck or slipping), its own spread:
   a. Step by step: the question, how the wrong answer comes about, why, the right way (as today's page 4).
   b. Do this together: the ask, listen for, 2 or 3 practice questions on that step with lines, answers upside down.
   Ordered by "blocks the next lesson" first. Slipping (needs refresh) lessons get a shorter half-page: the question and the right way, "Gradia brings it back".
5. Everything covered, by topic: each lesson this month with one real question Amani answered and how it went in plain words.
6. For the teacher: lessons covered with plain descriptions ("Gets these right on their own", "Still right weeks later", "Working on it now") and one real question each; no Gradia level names.
Length grows with the month: about 8 pages for a light month, about 14 for a heavy one. The contents page makes it navigable.
