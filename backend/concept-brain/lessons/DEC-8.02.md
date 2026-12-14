# DEC-8.02 · Change a fraction to a recurring decimal
Family: Decimals (DEC) · Level 8.02 · Hard prerequisites: DEC-8.01 (fraction to terminating decimal) · Bands 4/5/4 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** some divisions never end. The famous wrong answers are cutting the decimal off (5/6 = 0.83) and putting the wrong digits in the repeat (0.(83)). It feeds recurring decimal to fraction (8.03).

**Notation used in this lesson.** A dot over the repeating digits is typed with brackets: 1/3 = 0.(3), 1/6 = 0.1(6), 3/11 = 0.(27). The brackets hold only the digits that repeat. In sums the exact fraction is used instead (1/3 for 0.(3)).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| DEC-8.02/s1 | Divide top ÷ bottom as in DEC-8.01 and write down each remainder | DEC-8.01 | You divided top by bottom and wrote down every remainder. |
| DEC-8.02/s2 | Stop when a remainder appears that you have seen before: the digits repeat from there | ROOT-long-division | You stopped when a remainder you had already seen came back. |
| DEC-8.02/s3 | Write the answer with brackets round only the repeating digits | stay (DEC-8.02) | You bracketed only the digits that repeat, not the ones before. |
| DEC-8.02/s4 | Check: does the bottom (simplest form) have a prime factor other than 2 or 5? Then it recurs | WHL-7.13 | You checked the bottom for a prime factor other than 2 or 5. |

## I do
**Example A (plain): Write 2/3 as a decimal.**
1. 2/3 means 2 ÷ 3. Write 2 as 2.000.
2. 20 ÷ 3 = 6 remainder 2.
3. The remainder is 2 again, the same as where we started. So the 6 will repeat for ever.
4. 2/3 = **0.(6)**
5. Check: 3 is a prime factor of the bottom and it is not 2 or 5, so this fraction must recur. ✓
6. ~~0.67~~ (margin note: "0.67 × 3 = 2.01, not 2. It is only a rounded copy. Use the bracket for the exact value.")

**Example B (repeat starts later): Write 7/12 as a decimal.**
1. 7 ÷ 12. Write 7 as 7.000.
2. 70 ÷ 12 = 5 remainder 10. 100 ÷ 12 = 8 remainder 4. 40 ÷ 12 = 3 remainder 4.
3. The remainder 4 has appeared twice. The digit 3 repeats, but 5 and 8 do not.
4. 7/12 = **0.58(3)**
5. Check: 12 = 2² × 3. The 3 makes it recur. The 2² only delays the start of the repeat.
6. Sense check: 7/12 is a little more than a half. 0.58 fits.

## You do (check) — typed
**Write 5/6 as a recurring decimal.** Answer: **0.8(3)**. The code accepts 0.8(3) only (spaces ignored).
- Right with no help → skip to rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. 4/9 (s3) → 40 ÷ 9 = 4 remainder 4, the same remainder again → **0.(4)**.
2. 1/6 (s2, s3) → 10 ÷ 6 = 1 remainder 4; 40 ÷ 6 = 6 remainder 4. The remainder 4 repeats, but the 1 does not → **0.1(6)**.
3. 3/11 (s2) → 30 ÷ 11 = 2 remainder 8; 80 ÷ 11 = 7 remainder 3; 30 ÷ 11 starts again. Two digits repeat → **0.(27)**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Write 1/3 as a recurring decimal (0.(3)).
- Standard: Express 5/12 as a recurring decimal (0.41(6)).
- Exam-style: "(a) Change 1/6 to a recurring decimal. [2 marks] (b) Hence write 5/6 as a recurring decimal. [2 marks]" (0.1(6); 5 × 0.1(6) = 0.8(3)). [4 marks]

## Re-teach
- **Diagram (for "0.83" and "0.(83)" answers): remainder ladder.** Each row of 5.000 ÷ 6 shows digit and remainder. A circle joins the two rows with the same remainder; only the digits between the circles go in the bracket. Template: `remainderLadder`.
- **Analogy (for "0.83" answers): check by multiplying.** 0.83 × 6 = 4.98, not 5. Imagine you pay KSh 4.98 for something that costs KSh 5. The missing bit is the repeat.
- **Other method (for "(83)" answers): split off the first digit.** 0.8(3) = 0.8 + 0.0(3) = 4/5 + 1/30 = 5/6. The 8 is not part of the repeat.

## Mistake map
| ID | Wrong answer (for 5/6) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| DEC-8.02/m1 | 0.83 | stopped dividing and wrote the digits seen (no bracket) | DEC-8.02/s3 | DEC-8.02 | "0.83 × 6 = 4.98, not 5. The 3 goes on for ever. Show that with a bracket." |
| DEC-8.02/m2 | 0.(83) | put both digits in the bracket | DEC-8.02/s2 | DEC-8.02 | "50 ÷ 6 = 8 remainder 2, then 20 ÷ 6 = 3 remainder 2. Which remainder came back? Only the 3 repeats." |
| DEC-8.02/m3 | 0.(3) | saw the repeat and lost the 8 | DEC-8.02/s3 | DEC-8.02 | "0.(3) is 1/3. Is 5/6 as small as 1/3? Write the 8 before the bracket." |
| DEC-8.02/m4 | 0.(8) | bracketed the first digit instead of the repeating one | DEC-8.02/s2 | DEC-8.02 | "Check the remainders. The remainder 2 comes after the 8 and again after the 3, so the 3 is the digit that repeats." |
| DEC-8.02/m5 | 1.2 | divided the bottom by the top (6 ÷ 5) | DEC-8.02/s1 | DEC-8.01 | "5/6 is less than 1. Top ÷ bottom, not bottom ÷ top." |
| DEC-8.02/m6 | 0.56 | put the top and the bottom either side of a point | DEC-8.02/s1 | DEC-7.01 | "5/6 is more than 0.6. Check it is more than 0.5 and do the division." |

## Wording variations
"Write as a recurring decimal", "Express in decimal form, using dot notation", "Convert to a decimal. Show the repeating digits", "Is 7/12 a terminating or a recurring decimal?", "Write 0.(3) as a fraction" (the reverse, a wanted-versus-unwanted pair with 1/3, taught in DEC-8.03).

## Contexts
Kenya-ambitious: Imagine 2 chapatis shared equally among 3 friends; each gets 0.(6) of a chapati. World: Imagine a runner finishes 1/6 of a lap each minute. Future: Imagine a robot repeats a 3-step pattern, so the fraction of time on step 1 is 1/3.

## Checked sums
```sums
round(2/3,4) = 0.6667
0.67*3 = 2.01
mod(20,3) = 2
mod(70,12) = 10
mod(100,12) = 4
mod(40,12) = 4
round(7/12,5) = 0.58333
2^2*3 = 12
round(5/6,4) = 0.8333
4/5+1/30 = 5/6
round(5/6,2) = 0.83
5/6 != 0.83
0.83*6 = 4.98
83/99 != 5/6
1/3 != 5/6
8/9 != 5/6
6/5 = 1.2
6/5 != 5/6
5/6 != 0.56
round(4/9,4) = 0.4444
mod(40,9) = 4
round(1/6,5) = 0.16667
mod(10,6) = 4
mod(40,6) = 4
round(3/11,6) = 0.272727
mod(30,11) = 8
mod(50,6) = 2
mod(20,6) = 2
mod(80,11) = 3
round(1/3,4) = 0.3333
round(5/12,5) = 0.41667
5*(1/6) = 5/6
round(5/6,5) = 0.83333
```
