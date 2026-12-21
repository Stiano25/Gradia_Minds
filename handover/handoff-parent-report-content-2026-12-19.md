# Handoff: decide what the parent sees, before any design (2026-12-19)

## Goal of the new thread
A discussion with Stiano, not a design. Agree on:
1. **What we promised parents.** Collect it from the real places: landing page copy (frontend/src/pages/landing/, handover/handoff-landing-*.md), the launch ads (handover/handoff-launch-ads-parents.md) and parent onboarding. Quote it; don't guess.
2. **What to present first and why.** This is the hierarchy, built from the promise and what parents value.
3. **What makes parents see the value.**

Only after Stiano agrees on these does any drawing start, in a later step.

## Stiano's words (Dec 19, 19:45 Nairobi)
- The work so far rates 5 out of 100. He gives that only for the effort. The reason is that we never agreed what to present first.
- We promise a lot: parents will know the specific areas where their child struggles, and the strengths, maybe through the strands.
- Our screens show every idea at once, with no hierarchy and no choice of which lesson presents itself.
- **Parents want feedback.** Whether the child is performing or not, they're happy if they see feedback and can then see the child improve.

## Earlier corrections, still in force
- Not weekly. The parent's question is "Is my child okay? Good in maths? Which topic is hard?"
- Praise first, but it must be honest.
- No long formats. Two levels deep at most.
- Depth means steps and mistakes, not counts.
- No audio. WhatsApp sends reminders only and asks no questions.
- Wrapped is parked.
- Keep the approved pieces: Who's learning, the avatar row and J, the Together picker with "Set Saturday, 4 pm".
- Rules 69 to 73 in the project instructions.

## Facts checked in code
- **Stored for every answer** (learner_node_answers): the failing step, mistake_id, the typed answer, the attempt number, hint_used, time_ms and answered_at.
- **Every lesson has named steps.** For example, FRAC-8.02 has 4 steps, in concept-brain/lessons/FRAC-8.02.md.
- **Mistakes** have plain wording in question-generation/pools/*.json.
- **The parent report today** returns families, practiceDays and action only.
- **Families map to KICD strands.** concept-brain/families.json has a kicd field, e.g. "FRAC: 8: 1.2".
- **Grade 8 lessons in the app:** INT 4, FRAC 3, DEC 7, POW 2, RATIO 9.

## Research already done (reuse it, don't redo it)
- **Gallup and Learning Heroes 2023:** parents ask "How is my child doing?", and 9 in 10 believe their child is at grade level.
- **HFRP 2010:** start with the positive.
- **Kraft and Rogers 2015:** messages about what to improve had the biggest effect.
- **Borchers et al., Dec 2026, arxiv.org/pdf/2612.14109:**
  - caregivers wanted to see which questions were wrong and where help is needed;
  - a mastery bar was less useful when not tied to a curricular target;
  - six caregivers preferred direct, content-focused suggestions.
- **NN/g:** usability drops beyond 2 disclosure levels.

## Files
- Plans: handover/parent-experience/dashboard-plan-v1.md and dashboard-plan-v2.md.
- Briefs: app-concepts/parent-experience/FIX-3-dashboard.md and FIX-4-three-journeys.md.
- Review page, latest: the three rough journeys, https://claude.ai/artifact/Rdfn9TvGZ451YfgFJxXZQP.
- No app code has changed, and there is no branch.

## Why the last rounds failed (so they don't repeat)
- I designed before agreeing on the message (rule 16).
- I restyled the old home and started from its code.
- I showed several ideas at once, with no hierarchy.
- I treated the screens as the problem when the real problem is the content and its order.
