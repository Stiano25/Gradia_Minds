# Sample sheet: batch 3, Decimals (12 lessons incl. grade-6 refresher)

Three lessons to read: DEC-8.02 (recurring decimals, notation), DEC-8.06 (standard form), DEC-7.05 (divide by a decimal, word marks). All 12 are in backend/concept-brain/lessons/. Sums checked by script, validator 0 errors.

Please look at: the typing rule for recurring decimals 0.(3) and for standard form 3.2 x 10^4 (is it workable on a phone?), and the mistakes.

---

# DEC-8.02 · Change a fraction to a recurring decimal
Family: Decimals (DEC) · Level 8.02 · Hard prerequisites: DEC-8.01 (fraction to terminating decimal) · Bands 4/5/4 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** some divisions never end. The famous wrong answers are cutting the decimal off (5/6 = 0.83) and putting the wrong digits in the repeat (0.(83)). It feeds recurring decimal to fraction (8.03).

**Notation used in this lesson.** A dot over the repeating digits is typed with brackets: 1/3 = 0.(3), 1/6 = 0.1(6), 3/11 = 0.(27). The brackets hold only the digits that repeat. In sums the exact fraction is used instead (1/3 for 0.(3)).

## Step boxes
| ID | Step the learner types | If this step fails, step down to |
|---|---|---|
| DEC-8.02/s1 | Divide top ÷ bottom as in DEC-8.01 and write down each remainder | DEC-8.01 |
| DEC-8.02/s2 | Stop when a remainder appears that you have seen before: the digits repeat from there | ROOT-long-division |
| DEC-8.02/s3 | Write the answer with brackets round only the repeating digits | stay (DEC-8.02) |
| DEC-8.02/s4 | Check: does the bottom (simplest form) have a prime factor other than 2 or 5? Then it recurs | WHL-7.13 |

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


---

# DEC-8.06 · Write numbers in standard form
Family: Decimals (DEC) · Level 8.06 · Hard prerequisites: DEC-R.01 (multiply and divide by 10, 100, 1000) · Bands 4/5/4 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** standard form is a number from 1 up to (not including) 10, times a power of 10. The famous wrong answers are the wrong sign on the power (small numbers get a negative power) and writing 52 × 10^-4 where the first number is not between 1 and 10. It feeds powers (POW-8.01) and approximation (APPROX-9.02).

**Typing rule:** type the number, then x, then 10^ and the power. Example: 3.2 x 10^4 and 5.2 x 10^-4. Spaces do not matter, and x, × and * are all accepted. In the checked sums below it is written 3.2*10^4.

## Step boxes
| ID | Step the learner types | If this step fails, step down to |
|---|---|---|
| DEC-8.06/s1 | Put the point after the first digit that is not zero (a number from 1 up to 10) | DEC-8.05 |
| DEC-8.06/s2 | Count how many places the point moved | DEC-R.01 |
| DEC-8.06/s3 | Big number (10 or more): power is positive. Small number (below 1): power is negative | stay (DEC-8.06) |
| DEC-8.06/s4 | Write the number from s1, then x 10, then the power | DEC-R.01 |

## I do
**Example A (plain): Write 3200000 in standard form.**
1. First digit that is not zero is 3. Put the point after it: 3.2
2. The point moved 6 places (from the end of 3200000 to after the 3).
3. 3200000 is a big number, so the power is positive: 10^6
4. **3.2 x 10^6**
5. Check: 3.2 x 10^6 means 3.2 multiplied by 1000000, which is 3200000. ✓
6. ~~3.2 x 10^-6~~ (margin note: "A negative power makes the number smaller than 3.2. But 3200000 is a big number, so the power must be positive.")

**Example B (a small number, then back again): Write 0.0000705 in standard form, then write 6.1 x 10^3 as an ordinary number.**
1. First digit that is not zero is 7. Put the point after it: 7.05
2. The point moved 5 places to the right, to get from 0.0000705 to 7.05.
3. 0.0000705 is smaller than 1, so the power is negative: 10^-5
4. **7.05 x 10^-5**
5. Back again: 6.1 x 10^3 = 6.1 x 1000 = **6100**. A positive power moves the point to the right.

## You do (check) — typed
**Write 0.00052 in standard form.** Answer: **5.2 x 10^-4**. The code accepts 5.2 x 10^-4 (and 5.2 × 10^-4 or 5.2*10^-4). It does not accept any other first number or power.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. Write 6400 in standard form (s1, s2) → point after the 6: 6.4. It moved 3 places, number is big → **6.4 x 10^3**.
2. Express 0.0306 as a number in standard form (s3) → 3.06; the point moved 2 places to the right, the number is below 1 → **3.06 x 10^-2**.
3. A learner wrote 72 x 10^5. Rewrite it in standard form (s4) → 72 = 7.2 x 10, so 72 x 10^5 = 7.2 x 10^6 → **7.2 x 10^6**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Write 5000 in standard form (5 x 10^3).
- Standard: Write 0.000084 as a number in standard form (8.4 x 10^-5).
- Exam-style: "Imagine one sheet of paper is 0.00012 m thick. (a) Write 0.00012 in standard form. [1 mark] (b) A stack has 5000 sheets. Write 5000 in standard form. [1 mark] (c) Use (a) and (b) to find the height of the stack in metres. Give the answer in standard form. [2 marks]" [4 marks] (1.2 x 10^-4; 5 x 10^3; 6 x 10^-1)

## Re-teach
- **Diagram (for "wrong power" answers): the sliding point.** Show 0.00052 on a place-value strip with an arrow that slides the point right 4 places to 5.2. Label "slid right, so the number was small: negative power". Template: `pointSlide`.
- **Analogy (for the "first number 52 or 0.52" answers): a ruler with one big tick.** Imagine a shop shelf label that must always show a single digit before the point, like the first digit on a bus-number board. Only the power can change after that.
- **Other method: multiply it back.** Check 5.2 x 10^-4 by dividing 5.2 by 10 four times: 0.52, 0.052, 0.0052, 0.00052. This uses DEC-R.01.

## Mistake map
| ID | Wrong answer (for 0.00052) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| DEC-8.06/m1 | 5.2 x 10^4 | right first number, wrong sign on the power | s3 | DEC-8.06 | "5.2 x 10^4 is 52000. Is 0.00052 that big? A small number needs a negative power." |
| DEC-8.06/m2 | 5.2 x 10^-3 | counted the zeros after the point (3) | s2 | DEC-R.01 | "Count how many places the point moves to get to 5.2, not just the zeros." |
| DEC-8.06/m3 | 5.2 x 10^-5 | counted all the digits after the point (5) | s2 | DEC-R.01 | "Count the places from the point to just after the 5. Digits after the 5 do not count." |
| DEC-8.06/m4 | 52 x 10^-4 | stopped the point after the 2 digits, so the first number is not between 1 and 10 | s1 | DEC-8.06 | "The first number must be from 1 up to 10. 52 is too big. Move the point once more." |
| DEC-8.06/m5 | 0.52 x 10^-3 | stopped the point before the first digit that is not zero | s1 | DEC-8.05 | "0.52 is below 1. The point goes right after the 5." |

## Wording variations
"Write in standard form", "Express as a number in standard form", "Give your answer in the form a x 10^n", "Write as an ordinary number" (the reverse), "Write 6 x 10^3 in full". Wanted and unwanted pair: "ordinary number" (unwanted form is the power) and "standard form" (wanted form has a power).

## Contexts
Kenya-ambitious: Imagine a county has 47 500 000 shillings in a road fund. World: a red blood cell is about 0.000007 m across. Future: Imagine a computer chip has a switch 0.000000005 m wide.


---

# DEC-7.05 · Divide a decimal by a decimal
Family: Decimals (DEC) · Level 7.5 · Hard prerequisites: DEC-7.04 (divide a decimal by a whole number) · Bands 4/5/4 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** make the number you divide by a whole number by multiplying both numbers by 10, 100, ... and then divide as in 7.04. The famous wrong answer is 6 ÷ 0.3 = 0.2, because dividing is expected to make the answer smaller. It feeds combined operations on decimals (8.07) and rates and averages.

## Step boxes
| ID | Step the learner types | If this step fails, step down to |
|---|---|---|
| DEC-7.05/s1 | Decide how many places to move: count the decimal places in the number you divide by | DEC-R.01 |
| DEC-7.05/s2 | Move the point that many places right in both numbers (add zeros if needed) | DEC-7.01 |
| DEC-7.05/s3 | Divide the new numbers as in 7.04 | DEC-7.04 |
| DEC-7.05/s4 | Sense check: dividing by less than 1 makes the answer bigger | stay (DEC-7.05) |

## I do
**Example A: 6 ÷ 0.3**
1. 0.3 has 1 decimal place, so multiply both numbers by 10.
2. 6 × 10 = 60 and 0.3 × 10 = 3.
3. 60 ÷ 3 = **20**
4. Sense check: 0.3 is less than 1, so it fits into 6 more than 6 times. Also 20 × 0.3 = 6. ✓
5. ~~6 ÷ 0.3 = 0.2~~ (margin note: "Dividing by a number less than 1 makes the answer bigger. 0.3 fits into 6 many times, so the answer must be bigger than 6.")

**Example B (word): "Imagine a jug holds 4.5 litres. A cup holds 0.15 litres. How many cups can be filled from the jug?"**
- Marks, one at a time: "How many cups" circled (Asked), "4.5 litres" solid underline (Given amount), "0.15 litres" per cup double underline (Rate), "can be filled from" shaded (Connecting words).
- Equation: 4.5 ÷ 0.15
- 0.15 has 2 places, so multiply both by 100: 450 ÷ 15.
- 450 ÷ 15 = **30 cups**
- Sense check: 0.15 is about 0.2, and 4.5 ÷ 0.2 is about 22 to 25. 30 is a bit more, which fits because 0.15 is less than 0.2.

## You do (check) — typed
**7.2 ÷ 0.06** Answer: **120**. The code accepts any equal value (120.0 too).
- Right with no help → skip to rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. 8 ÷ 0.4 (s1) → 1 place, multiply both by 10: 80 ÷ 4 = **20**
2. 0.9 ÷ 0.03 (s2) → 2 places, multiply both by 100: 90 ÷ 3 = **30**
3. 1.5 ÷ 0.6 (s3) → multiply both by 10: 15 ÷ 6 = **2.5**

## You do — rounds of 5 (illustration)
- Easy: 4 ÷ 0.2 (20), 0.6 ÷ 0.3 (2)
- Standard: 3.6 ÷ 0.09 (40), 2.45 ÷ 0.7 (3.5)
- Exam-style: "Imagine a drum holds 7.5 litres of water. (a) Cups that hold 0.25 litres are filled from the drum. How many cups are filled? [2 marks] (b) Each cup is sold for KSh 8. How much money is that for all the cups in (a)? [1 mark] (c) Cups that hold 0.5 litres are used instead. Use your answer to (a) to find how many are filled. [1 mark]" [4 marks] (30 cups; KSh 240; 15 cups)

## Re-teach
- **Diagram (for "moved only one number" and "moved the wrong way" answers): shift arrows on both numbers.** Draw 7.2 and 0.06 side by side with an arrow on each point moving the same number of places right. Template: `decimalShiftBoth`.
- **Analogy (for "multiplied instead of divided" and "got a smaller answer" answers): how many fit.** Imagine how many 0.3 m pieces fit into a 6 m rope. Pieces are shorter than 1 m, so lots fit. Same as how many 3 m pieces fit into 60 m.
- **Other method: write it as a fraction.** 6 ÷ 0.3 = 6/0.3 = 60/3 (multiply top and bottom by 10) = 20.

## Mistake map
| ID | Wrong answer (for 7.2 ÷ 0.06) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| DEC-7.05/m1 | 1.2 | moved the point in 0.06 only, then divided 7.2 ÷ 6 | s2 | DEC-7.01 | "Move the point in both numbers by the same number of places." |
| DEC-7.05/m2 | 12 | moved the point 2 places in 0.06 but only 1 place in 7.2 (72 ÷ 6) | s2 | DEC-7.01 | "Both numbers move 2 places: 7.2 becomes 720." |
| DEC-7.05/m3 | 0.12 | moved the point left instead of right (0.72 ÷ 6) | s2 | DEC-7.01 | "Moving right makes a number bigger. 7.2 must become 720." |
| DEC-7.05/m4 | 0.432 | multiplied instead of dividing (7.2 × 0.06) | s1 | DEC-7.03 | "The question says divide. 0.06 is tiny, so many fit into 7.2." |

## Wording variations
"Divide", "Work out", "How many 0.06 are in 7.2", "How many cups of 0.25 litres can be filled from 7.5 litres", "Find the number of pieces of length 0.3 m cut from 6 m", "Evaluate".

## Contexts
Kenya-ambitious (packets of 0.25 kg of tea from a sack, 0.5 litre bottles from a drum), world (how many 0.2 m tiles fit along a wall), future/imagination (how many 0.06 s time steps in a 7.2 s simulation).

## Word-question marks
Example B: "Imagine a jug holds 4.5 litres. A cup holds 0.15 litres. How many cups can be filled from the jug?"
- "How many cups": Asked (circle).
- "4.5 litres": Given amount (solid underline).
- "0.15 litres" (per cup): Rate (double underline).
- "can be filled from": Connecting words (shaded).

