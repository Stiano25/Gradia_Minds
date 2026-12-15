# DEC-8.06 · Write numbers in standard form
Family: Decimals (DEC) · Level 8.06 · Hard prerequisites: DEC-R.01 (multiply and divide by 10, 100, 1000) · Bands 4/5/4 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** standard form is a number from 1 up to (not including) 10, times a power of 10. The famous wrong answers are the wrong sign on the power (small numbers get a negative power) and writing 52 × 10^-4 where the first number is not between 1 and 10. It feeds powers (POW-8.01) and approximation (APPROX-9.02).

**Typing rule:** type the number, then x, then 10^ and the power. Example: 3.2 x 10^4 and 5.2 x 10^-4. Spaces do not matter, and x, × and * are all accepted. In the checked sums below it is written 3.2*10^4.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| DEC-8.06/s1 | Put the point after the first digit that is not zero (a number from 1 up to 10) | DEC-8.05 | You put the point after the first digit that is not zero. |
| DEC-8.06/s2 | Count how many places the point moved | DEC-R.01 | You counted how many places the point moved. |
| DEC-8.06/s3 | Big number (10 or more): power is positive. Small number (below 1): power is negative | stay (DEC-8.06) | You chose the sign of the power from the size of the number. |
| DEC-8.06/s4 | Write the number from step 1, then x 10, then the power | DEC-R.01 | You wrote the number, then times 10, then the power. |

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

## Checked sums
```sums
3.2*10^6 = 3200000
3.2*10^-6 != 3200000
3200000/10^6 = 3.2
0.0000705 = 7.05*10^-5
6.1*10^3 = 6100
0.00052 = 5.2*10^-4
5.2*10^-4 = 0.00052
5.2*10^4 = 52000
5.2*10^4 != 0.00052
5.2*10^-3 = 0.0052
5.2*10^-3 != 0.00052
5.2*10^-5 = 0.000052
5.2*10^-5 != 0.00052
52*10^-4 = 0.0052
52*10^-4 != 0.00052
0.52*10^-3 = 0.00052
5.2/10/10/10/10 = 0.00052
6.4*10^3 = 6400
3.06*10^-2 = 0.0306
72*10^5 = 7200000
7.2*10^6 = 7200000
5*10^3 = 5000
8.4*10^-5 = 0.000084
1.2*10^-4 = 0.00012
5*10^3 = 5000
1.2*10^-4*5*10^3 = 6*10^-1
6*10^-1 = 0.6
```
