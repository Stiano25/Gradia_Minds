# Lesson content errors found while labelling (22 Dec 2026)

Checked against the screen text in the lesson files. Nothing has been changed.
Screen numbers count from 1 in each lesson's `.screens.json`.

| Lesson, screen | Current text | What is wrong | Suggested fix |
|---|---|---|---|
| RATIO-8.03, 14 | Right choice "4, 7, 3, 4, 5, 6"; spoken line "4, 7, 3, 4, 5, 6 is smallest first." Wrong choices are written the same way. | Real. With no colons or "and", three ratios read as six loose numbers. (The typed question uses this format on purpose; a choice button does not need to.) | "4 : 7, 3 : 4, 5 : 6", and the other choices in the same form. |
| RATIO-8.03, 15 | "4, 6 and 7 share no common factor." | True for the three together, so not an error. It is a weak reason for 84, because 4 and 6 share 2. | Optional: "4, 6 and 7 all go into 84." |
| RATIO-9.01, 10 | "Which job has MORE of both quantities and gets more of the answer?" Choice: "80 chairs: 4 workers in 5 days to 6 workers in 10 days" | Real. The question and choices can't be followed. | "In which job does the answer go up when each number goes up?" Choice: "Chairs made: workers go from 4 to 6, days from 5 to 10". Rewrite the other two the same way. |
| WHL-7.12, 4 | "Why is digit sum 17 no use for the 11 test?" Right choice: "17 is the test for 3 and 9" | Real. The digit sum is the test for 3 and 9, not the number 17. | "The digit sum is the test for 3 and 9" |
| WHL-7.12, 8 | "no: 12 is not 0 or 22" | Real. It leaves out 11, the most common passing result. | "no: 12 is not 0, 11 or 22" |
| DEC-8.06, 7 | Last button "Back again": "6.1 x 10^3 = 6100" | Real. The example is 0.0000705; this line uses another number. | "7.05 x 10^-5 = 0.0000705" |
| DEC-7.02, 4 | "345 × 6 = 2070. So where does the point go?" | Real. The screen never says the sum is 3.45 × 6; only the answer explanations mention 3.45. | "3.45 × 6: we know 345 × 6 = 2070. Where does the point go?" |
| FRAC-7.12, 9 | Right choice "3/2" | Real but small. Step 4 of this lesson says to turn improper fractions into mixed numbers. | Choices "1 1/2", "2 1/6", "1 2/3". |
| WHL-7.11, 11 | "Ben thinks the last digit must be 6. What does he answer?" | Real. The question states the answer it asks for. (The mistake box stays hidden until the learner answers.) | "Ben says d must be 6, because it is in the 6 table. Is 746 divisible by 6?" with choices "No" and "Yes". |
| WHL-7.16, 1 | After the taps: "this is a GCD story." | Real. Screen 2 then asks "GCD or LCM?". | "Equal bracelets, none left." and drop the GCD note and spoken line. |
| WHL-7.16, 12 | "Mary 40 s a lap, Ali 50 s. How many laps?" | Real. It doesn't say whose laps or up to when. The answer assumes Mary, when they first meet at the start. | "They start together. Mary takes 40 s a lap, Ali 50 s. How many laps has Mary run when they next meet at the start?" |

## Found while building the breakdowns (22 Dec), not changed
| Where | Problem |
|---|---|
| INT-8.03 mistake m4, `did` text | "counted the starting dot as step 1, so moved only 2 steps" is only true when 3 is added. Round done shows it for every question (seen with + 10). Suggested: "counted the starting dot as step 1, so moved one step too few" |
| RATIO-8.05 t-easy-for-every | "A garden where for every 3 maize plants there are 2 bean plants." is not a full sentence |
| FRAC-8.03 t-exam-farmer (b), after the full-plots fix | `fullPlots` tags its wrong answers with mistake m5, but the lesson has only m1 to m4. The generator silently drops every version with a part plot, so all 7 served versions divide exactly and the rounding down is never practised. Suggested: add mistake m5 (step s5), then rebuild the questions and the breakdowns; the breakdown for a part plot is ready |

The farmer (m5) and INT-8.03 m4 rows are fixed on fix/deeper-lesson-check, which is merged into feat/show-me-breakdown.

## Found while building the FRAC-7.01 to 7.07 breakdowns (23 Dec), not changed
| Where | Problem |
|---|---|
| FRAC-7.01 ordering questions (t-std-ascending, t-std-descending, t-exam-order-three) | The question says "Type them with a comma between each", but the stored answer is shown as "2/5 and 1/2 and 3/4". Commas are accepted; only the shown answer disagrees. The breakdown's answer line has to show the stored string |
| FRAC-7.03 t-easy-cloth-word | "has 5/6 metres of cloth and uses 1/6 metres" reads wrongly. Suggested: "5/6 of a metre ... 1/6 of a metre" |

## Found while building the FRAC-7.08 to 8.02 breakdowns (23 Dec), not changed
| Where | Problem |
|---|---|
| FRAC-7.08 t-std-method-word | "Work out 1/3 ÷ 4 that way and type the answer." The words "and type the answer" are a typing instruction that is not removed |
| FRAC-7.10 t-easy-same-unit | Can ask "How many 1/3 fit into 1/3?", which needs no dividing. Suggested: keep the first fraction bigger than the piece |
| FRAC-8.02 expression questions | The take-away sign is a hyphen ("3 1/4 - 3/4"), not a minus sign (−) |
| FRAC-8.02 t-std-three-operations | Some versions go below 0 on the way when worked left to right (3 1/4 − 15/4). The breakdown adds first instead |

## Breakdowns not built
FRAC-7.12: two question types, t-exam-two-more-terms (b) and t-exam-diff-then-next (b), do not carry the sequence in their own words. A breakdown's text must be the question's own words plus "The answer to (a) is ...", so the numbers have nowhere to come from. The player shows part (a) above part (b). Suggested: let the checker accept the stored part (a) question, word for word, in front of the text, with a test that a changed copy fails.
