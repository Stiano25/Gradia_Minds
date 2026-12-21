# Parent home rethink v1 (2026-12-19): today X, it becomes Y, because Z

Context: Stiano kept concept A (Dec 19, 12:28). His point: the child page restyled the weekly dashboard. It doesn't handle longer periods (2 weeks, a month, a term), many subjects, or parents who aren't tech-savvy. It needs the onboarding treatment (rule 45).

CHECKED (code):
- Every answer is stored with a timestamp (learner_node_answers.answered_at), and nothing is deleted or rolled up.
- The report code is fixed to Mon to Sun (parentWeeklyReportLogic.js:20-34), so any period is a backend change. That is non-critical and needs no new data.
- Grade 7 to 9 lessons have topics (families) but no subject field (concept-brain/nodes.json).
- time_ms exists but isn't read.
- No past reports are stored.

RESEARCH:
- Kenyan parents struggle to read the CBC/KJSEA 8-level codes (EE1 to BE2) and add them up like KCPE marks (Standard, 2025: standardmedia.co.ke/.../2001564106; The Star explainer 2025-12-13).
- Talking with the child about learning helps most; checking homework is mixed (Hill and Tyson 2009, from plan-v1).

1. **Period.**
   - Today: one fixed Mon to Sun week, rebuilt on each visit; there is no way to see a month or a term.
   - It becomes: the same page with one switch (This week · This month · This term). It opens on what changed since the last visit.
   - Because: one place and one tap is easier than separate reports, and the data already supports it.
2. **Answer first.**
   - Today: numbers and statuses ("likely gap") for the parent to decode.
   - It becomes: one or two plain sentences that answer "How is Amani doing, and does she need me?", built only from real facts (days practised, lessons learned, what she is working on). Kiswahili too.
   - Because: parents already struggle with school grade codes, so we translate instead of adding a new code.
3. **Subjects without scrolling cards.**
   - Today: up to 3 topic rows, with maths hardcoded. More subjects would stack.
   - It becomes: one line per subject, with lessons learned this period as a short bar. Tap a subject to open its decks, the same decks the child sees ("Ratio 4 of 6"). Cards live only inside a subject.
   - Because: the list grows by one line per subject, and parent and child talk about the same picture.
   - Build: a subject field for Grade 7 to 9.
4. **Before and now.**
   - Today: nothing shows change over time.
   - It becomes: for a month or a term, a then-and-now count per subject ("2 lessons learned in October, 5 in November"). Counts, not percentages.
   - Because: "Is my child improving?" is the real question (Dec 5 research lead).
5. **Listen as well as read (optional).**
   - Today: text only.
   - It becomes: a 30-second voice summary in English or Kiswahili, also on WhatsApp.
   - Because: many parents take in news by voice note. It reuses the approved learner voice-note idea.
   - Build: text-to-speech. Uptake is a GUESS.

Together time (A4) additions Stiano asked for:
- Micro-interactions on picking the day and the time.
- A "why it matters" line, sourced. The draft leans on talking, not checking: "Ask Amani to show you how she works it out. Talking about it helps more than checking answers."
