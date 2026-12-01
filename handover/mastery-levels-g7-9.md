# Mastery levels (Grades 7-9), from the saved answers

Plain-words summary of how a learner's level is worked out on each node. The code
lives in `backend/config/mastery.js` (numbers), `backend/learner/services/masteryLogic.js`
(pure logic), `backend/learner/services/masteryService.js` (database read) and
`backend/learner/services/nodeLevelsService.js` (the one read function).

Everything is **computed on read** from `learner_node_answers`. There is no new
table, no SQL, no stored summary and no background job. Nothing here is sent to
the learner or parent app.

## The rules in short

- Each learner has a running **estimate** (0-1) per node: how likely they know it
  (BKT). It starts at `pInit`, goes up with right answers and down with wrong ones.
- A **right answer after a hint counts half** evidence. A right **We do** answer
  counts half (it is guided); a wrong We do answer counts fully.
- A question counts once per **showing**: same session, question, phase, slot and
  round number. The first correct/wrong of a showing is the first try; a later
  correct after a wrong first try counts half, and only once per showing. A later
  record after a right first try changes nothing.
- **I do** taps are multiple choice: they mark a node as "started" but never move
  the estimate.
- A **probe** answer never changes the level and never marks a node started; it is
  only counted in the summary as the background "level check guess".
- A **review** answer is a "check" on the node. Only checks on a Learned node
  (level 1+) count, and a right check only raises the level once it is **due**
  (on or after the hidden `nextCheckAt`). A wrong check counts any time.
- Levels go 0 (started) up to 5:
  - **1 Learned** — passes the lesson in ONE sitting: estimate at least 95%,
    5 practice answers in that sitting, at least 1 right at standard or exam band.
    The 5 answers are counted per sitting (session), so a new sitting starts from
    zero; answers spread over several sittings stay at level 0.
  - **2 Remembering**, **3 Holding**, **4 Strong** — later right checks, spread out.
  - **5 Mastered** — one more right check after about a month. The gap then keeps
    growing (x1.5) up to 120 days.
  - **Needs refresh** — two wrong checks in a row. The level number is kept, but
    the node is flagged. It clears only by passing the lesson again in one sitting
    that starts after the refresh began.
- **Wrong check** drops one level (never below 1) and the next check is in 2 days.
- **Fade** (read time only): for each full 21 days without practice, the estimate
  drops 0.05 (never below `pInit`, and never raising an estimate already below
  `pInit`) and `nextCheckAt` is pulled back to at most 21 days after the last
  answer. Fade never changes the level.
- **Stuck** (for "fix a gap"): true when the last 3 node answers are all wrong
  (`misses_in_a_row`), or 12 counted node answers without reaching Learned
  (`many_answers`).

## The config (starting values to tune from pilot data)

| Name | Value | Meaning |
|---|---|---|
| BKT `pInit` | 0.2 | chance the learner already knows a node before any answer |
| BKT `pLearn` | 0.15 | chance of learning it after each counted answer |
| BKT `pSlip` | 0.1 | knows it but answers wrong |
| BKT `pGuess` | 0.05 | does not know it but answers right (typed answers, so low) |
| `hintedCorrectWeight` | 0.5 | a right answer after a hint counts as half evidence |
| `weDoCorrectWeight` | 0.5 | a right We do answer is guided, so it counts half; a wrong one counts fully |
| `learned.minEstimate` | 0.95 | estimate needed to count as Learned |
| `learned.minPracticeAnswers` | 5 | practice answers needed in one sitting to count as Learned |
| `learned.minHarderBandRight` | 1 | of those, how many must be right at band standard or exam |
| `levels[1]` | checksToRise 1, gapDays 2 | Learned -> Remembering |
| `levels[2]` | checksToRise 2, gapDays 7 | Remembering -> Holding |
| `levels[3]` | checksToRise 2, gapDays 17 | Holding -> Strong |
| `levels[4]` | checksToRise 1, gapDays 30 | Strong -> Mastered |
| `levels[5]` | checksToRise 0, gapDays 60, then x1.5, at most 120 | Mastered (top) |
| `wrongCheckRetryDays` | 2 | next check after a wrong check |
| `wrongChecksForRefresh` | 2 | wrong checks in a row that give "Needs refresh" |
| `stuck.maxNodeAnswers` | 12 | counted node answers without reaching Learned |
| `stuck.missesInARow` | 3 | wrong node answers in a row |
| `fade.afterDays` | 21 | not practised for this long |
| `fade.amount` | 0.05 | estimate drop per 21-day period without practice, never below `pInit` |
| `recentMistakesLimit` | 10 | keep this many wrong first tries for the recentMistakes summary |

## Worked example: Learned to Mastered (dates after Learned = day 0)

- **Day 0** — passes the lesson in one sitting -> **Learned** (level 1). Next check day 2.
- **Day 2** — one review question right -> **Remembering** (level 2). Next check day 9.
- **Day 9** — review right -> 1 of 2 checks toward Holding. Next check day 16.
- **Day 16** — review right -> **Holding** (level 3). Next check day 33.
- **Day 33** — review right -> 1 of 2 checks toward Strong. Next check day 50.
- **Day 50** — review right -> **Strong** (level 4). Next check day 80.
- **Day 80** — review right -> **Mastered** (level 5). Next check day 140 (60 days
  later; the next gap becomes 90, then 120, then stays 120).

So Mastered comes about 80 days or more after Learned.

## Worked example: dropping to Needs refresh

- A node is at level 3 and its check is due.
- **Wrong review check** -> level 2, next check in 2 days.
- **Wrong review check again** -> level 1 (never below 1). Two wrong checks in a
  row -> **Needs refresh**.
- To clear it, the learner passes the lesson again in a new sitting (5 practice
  answers, at least 1 standard/exam right, estimate at least 95%) -> back to
  **Learned** (level 1) with a fresh `learnedAt` and next check.

## Shapes returned

`getNodeLevels(learnerId)` (the safe, public shape):

```js
{
  // one entry per node that has at least one node-slot answer
  "POW-9.04": {
    "level": 3,          // 0 started, 1..5 Learned..Mastered
    "needsRefresh": false,
    "stuck": false
  }
}
```

`getNodeSummaries(learnerId)` (server only — the estimate and schedule are secret,
never send these to the learner or parent app):

```js
{
  "POW-9.04": {
    "level": 3,
    "needsRefresh": false,
    "stuck": false,
    "stuckReason": null,           // 'misses_in_a_row' | 'many_answers' | null
    "estimate": 0.9999,            // BKT, 0-1
    "learnedAt": "2026-12-01T00:00:00.000Z",
    "nextCheckAt": "2026-12-18T00:00:00.000Z",
    "lastSeenAt": "2026-12-16T00:00:00.000Z",
    "nodeAnswers": 5,              // counted node answers
    "checksRight": 3,
    "checksWrong": 0,
    "recentMistakes": [            // last 10 wrong first tries, most common first
      { "mistakeId": "FRAC-7.02", "failingStepId": "step-3", "count": 2 }
    ],
    "plainRight": 4,
    "plainWrong": 1,
    "wordRight": 0,                // is_word_question is null today, so 0
    "wordWrong": 0,
    "probe": { "asked": 1, "firstTryRight": 1 }
  }
}
```

Until the `learner_node_answers` table SQL is run, every learner still shows "no
data" (an empty object), which is correct.
