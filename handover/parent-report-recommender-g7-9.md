# Parent report and recommender, now reading the mastery levels

Plain-words summary of Task 7. The recommender's "fix a gap" and "refresh"
rules and the Grade 7-9 parent report now read the mastery levels from the
saved answers, through `getNodeSummaries` (server only). Nothing here is sent to
the learner or parent app except the node the dashboard card should show, and
the family/status/gap/action data the parent screen already knows how to show.

## The four recommender rules (in order, first that fits wins)

1. **Continue** — a started node (level 0) that is NOT stuck.
2. **Fix a gap** — walk stuck nodes (level 0, or in Needs refresh) in school
   order. The first one with a qualifying gap target sends the learner to that
   TARGET node (`reason: 'fix_gap'`). A stuck node with no target falls back to
   the stuck node itself, so the learner is never left with nothing:
   `reason: 'continue'` when it is level 0, `reason: 'refresh'` when it is in
   Needs refresh. Once the target is Learned it stops qualifying as a target, so
   the learner automatically returns to the stuck lesson.
3. **Refresh** — a Needs-refresh node that is not stuck. Most overdue first
   (earliest `nextCheckAt`; no date counts as last), then school order.
4. **Next new** — the first not-yet-Learned node of the learner's grade in school
   order, skipping nodes without a playable lesson. A node in Needs refresh
   still counts as Learned here (its level number is kept).

**Decision (do not change):** everyday review stays inside practice rounds, never
as a separate recommended lesson. Due reviews therefore only decide the ORDER
among Needs-refresh nodes; they never create a new kind of pick. The response
shape and the `reason` values (`continue`, `fix_gap`, `refresh`, `next_new`,
`none`) are unchanged, and no level, estimate, date or schedule is ever in the
response.

## The four `findGapTarget` steps

`findGapTarget(stuckNodeId, { summaries, isPlayable, mistakePrereqs })` is the
one shared function the recommender and the parent report both use, so they
always agree:

1. Look at the stuck node's `recentMistakes` (already most common first). The
   first mistake whose mistake-map entry points to a qualifying node wins.
2. Otherwise walk `stepDownPath(stuckNodeId)` (hard prerequisites, nearest
   first) and take the first qualifying node.
3. A node qualifies when it is a different node, it has a playable lesson, and
   it is not Learned (no summary, or level 0). A node already Learned — even in
   Needs refresh — does not qualify (refresh handles it).
4. Each candidate is looked at once; there is no looping.

Plain-versus-word ("words to equation") is NOT used yet — `is_word_question` is
empty today, so there is no words-to-equation step-down. Do not guess.

## Worked example: stuck, sent down, and back

A Grade 7 learner is stuck on **FRAC-7.02 (Add fractions and mixed numbers)** —
they answered 3 node questions wrong in a row (`stuck`). The recommender runs:

- Continue: FRAC-7.02 is started but stuck, so it is skipped.
- Fix a gap: `findGapTarget(FRAC-7.02)`. The learner's recent mistakes point to
  `FRAC-7.01`, which has no lesson yet (not playable), so it is skipped. The
  hard-prerequisite walk then reaches **WHL-7.15 (LCM by the factor method)**,
  which is playable and not yet Learned — so the card shows WHL-7.15 with
  `reason: 'fix_gap'`.

The learner practises WHL-7.15 and reaches Learned. The next dashboard request:

- WHL-7.15 is now Learned, so it no longer qualifies as a gap target.
- `findGapTarget(FRAC-7.02)` now finds nothing playable and unlearned.
- The stuck node has no target, so it falls back to the stuck node itself at
  level 0 → `reason: 'continue'` on FRAC-7.02. The learner is back on the
  lesson they were stuck on.

## Worked example: Needs refresh

A node reached level 3, then the learner got two review checks wrong in a row →
**Needs refresh** (the level number is kept). If two Needs-refresh nodes are due
and neither is stuck, the recommender returns the one with the earliest
`nextCheckAt` (most overdue first); on a tie, school order. `reason: 'refresh'`.
If a Needs-refresh node is ALSO stuck, the fix-a-gap rule runs first.

## Config

Recommender/mastery numbers stay in `backend/config/mastery.js`. The two new
parent-report numbers live in `backend/config/parentReportMastery.js`:

| Name | Value | Meaning |
|---|---|---|
| `onTrackMinLevel` | 1 | a lesson worked on this week counts as on track from this level up |
| `gapMaxListed` | 3 | most gap lessons named per family |

## Parent screen status rules

Per family the child worked on this week, one of the three words the screen
already shows:

- `likely_gap` — any worked-on node in the family is `stuck` or in Needs refresh.
- `on_track` — otherwise, any worked-on node has `level >= onTrackMinLevel`.
- `not_enough_data` — otherwise (started but not yet Learned).

`gapSkills` names at most `gapMaxListed` gap lessons: the title of the
`findGapTarget` result, or the node's own title when it has no target, with no
duplicates.

## Shapes returned

### Recommender (`recommendNodeTask`)

```js
{
  nodeId: "WHL-7.15",
  title: "LCM by the factor method",
  familyId: "WHL",
  familyName: "Whole numbers and factors",
  grade: 7,
  reason: "fix_gap",           // continue | fix_gap | refresh | next_new
  step: null,
  estimatedMinutes: null,
  href: "/learner/player/WHL-7.15"
}
// or { nodeId: null, reason: "none" }
```

### Parent report (`getNodeParentReport` / `buildNodeParentReport`)

```js
{
  hasData: true,               // false when the child has no counted answers
  practiceDays: 2,             // distinct Nairobi dates this week with any answer
  families: [
    {
      familyId: "FRAC",
      familyName: "Fractions",
      familyNameSw: "Fractions",
      status: "likely_gap",    // likely_gap | on_track | not_enough_data
      gapSkills: ["LCM by the factor method"],
      latestActivityAt: "2026-11-30T12:00:00.000Z"
    }
  ],
  lessons: [                   // for the later "See more" report
    { familyId: "FRAC", nodeId: "FRAC-7.02", title: "Add fractions and mixed numbers", stage: "started" }
  ],
  focus: {                     // the highlighted parent action, or null
    kind: "outcome",
    key: "WHL-7.15",
    name: "LCM by the factor method",
    isGap: true,
    familyId: "WHL",
    familyName: "Whole numbers and factors"
  }
}
```

`stage` is one of `started`, `learned`, `remembering`, `holding`, `strong`,
`mastered`, `needs_refresh` (Needs refresh wins over the level number). No level
number, estimate, answer count, score or schedule date ever appears in either
shape; the only date is `latestActivityAt`.

