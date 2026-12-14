# Grade 9 average-learner test, 14 Dec 2026

Played on localhost at phone size (390x844) in headless Edge, using the existing "Test Learner G9". No new account was created. A script picked the answers: roughly half right, the rest typical slips (sign, decimal, off by one, rounding) and wrong guesses.

Lessons: INT-9.01, POW-9.01, POW-9.08, RATIO-9.01. Then the parent area on phone and laptop. Screenshots: `handover/test-shots-g9-average/`.

The decimal-slip fix and sound removal were merged into main during the test, so most of it ran on the newer code.

## Changes made
- `frontend/src/pages/learner/Dashboard.tsx`: removed the "how do you like to learn" sheet (UI only; component, API and data column left in place).
- Committed the pending parent-screen fixes. Both commits are on `origin/main`.

## Feedback and question bugs (worst first)
| # | Problem | Seen | Scope | Screenshot |
|---|---|---|---|---|
| 1 | Part (b) or (c) of an exam question is asked alone, with earlier parts shown only as "(a) Answer: -9". Part (c) "how many degrees warmer noon is than midnight" came as Question 1 and cannot be answered. | INT-9.01 round | 2,355 of 14,236 pool questions carry "(x) Answer:" text | 21 |
| 2 | Hint reads "Did you different signs: take the smaller size away from the bigger size?" and "Did you for each changing quantity ask: ... ??". The code puts "Did you" in front of the step title (`firstMissLead.ts:158,195`). | INT-9.01, RATIO-9.01 | Any step title that does not start with a verb | 2x-int901-typical, 41 |
| 3 | Counters screen says "You have 1 group. The first number says 5." The first number is -2 (`Counters.tsx:116`). | INT-9.01 screen 5 | Any counters screen that checks a total | 15 |
| 4 | "Check the sign" picture always shows -8, 0, 8, whatever the numbers are (`FeedbackSheet.tsx`, NumberLine). The rounding picture is also fixed (3.4, 3.45, 3.5). | INT-9.01, POW, RATIO | Every sign slip | 2x-int901-sign, 32 |
| 5 | A wrong guess often gets only "Read the question again, slowly." or "Does your answer follow it?". | All lessons | Unmatched wrong answers | 2x-int901-guess |
| 6 | "Why" lines are confusing: "You took nothing away: no size was subtracted from another, so the sizes only stack." and "The bigger size was 54" (54 never appears on screen). | INT-9.01 | Not counted | none |
| 7 | The keypad shows an "m" key on questions about metres (the unit is read as an algebra letter). | POW-9.01 | Seen on metres only; `promptLetters` in `Keypad.tsx` picks up any lone letter | none |
| 8 | Question text is wrapped in quotation marks. | RATIO-9.01 check | RATIO-9.01, 9.02, 9.03, WHL-7.16 | none |

## Learner UI
- The answer box shows only the verdict icon; what the learner typed is not visible in it (wrong and close).
- Internal lesson codes ("INT-9.01") show at the top of every lesson.
- After a weak round the learner gets "Let us go back a step", then "Let's look again". Two stop screens in a row.
- The parent PIN screen on a phone says "Use your keyboard".

## What the parent sees
| # | Problem | Screenshot |
|---|---|---|
| 1 | Integers and Ratio say "Not started" although both were played and both appear under Recent scores. Home says Ratio is "On track". | 61-laptop, 60-phone |
| 2 | Recent scores bars have no numbers or scale, and the colours are not explained. | 63, 61-laptop |
| 3 | Lesson names under the bars are cut ("Add fractio..."). | 63 |
| 4 | Recommendations lists "Multiply a decimal by a decimal" twice (Pick up again, Worth another go). | 62-laptop |
| 5 | Home names "Multiply a decimal by a whole number" as the gap, the other tabs name "Multiply a decimal by a decimal". | 60-phone, 62 |

## Not covered
Fractional indices, logarithms and the other ratio lessons; finishing a lesson to mastery or a badge; real phones; Kiswahili; printing.
