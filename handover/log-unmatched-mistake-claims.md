# Mistakes are named only for listed answers (23 Dec 2026, branch fix/unmatched-mistake-claims)

| File | What changed | Why |
|---|---|---|
| useLessonPlayer.ts (You do) | Uses only the check question's own listed answers, not every answer in the lesson | A number listed for another question was named as this learner's mistake (17 on (-5) + 3) |
| useLessonPlayer.ts (We do, practise), placeMistake.ts | A value matching a worked line places the step but names no mistake, on screen or in the saved record (`mistake_id` 'unlisted') | These questions have no listed wrong answers |
| noCommonSlip.ts (new), useLessonPlayer.ts | 21 We do questions no longer say "A common slip here" | The step's listed slip cannot happen in that question |

You do now gives one retry after "So close!" (the first miss is still saved). A right retry goes on to the rounds; a second miss goes to "Work through it together" with no "Fix it". A You do miss with no retry no longer says "Do that step again".
