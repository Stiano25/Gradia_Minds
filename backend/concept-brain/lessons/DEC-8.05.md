# DEC-8.05 · Round to a given number of significant figures
Family: Decimals (DEC) · Level 8.05 · Hard prerequisites: DEC-8.04 (round to decimal places) · Bands 4/5/4 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** the first significant figure is the first digit that is not zero, so zeros at the front of a decimal do not count. The famous wrong answer is rounding 0.0456 to 2 s.f. as 0.04 (cutting off, or counting the zeros). It feeds standard form (8.06) and approximation and error (APPROX-9.02).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| DEC-8.05/s1 | Find the first significant figure: the first digit from the left that is not zero | DEC-7.01 | You found the first digit that is not zero. |
| DEC-8.05/s2 | Count the figures you must keep, starting at that digit (zeros after it do count) | stay (DEC-8.05) | You counted the figures to keep, starting at that digit. |
| DEC-8.05/s3 | Look at the next digit: 5 or more, round up; 4 or less, keep | DEC-8.04 | You let the next digit decide whether to round up. |
| DEC-8.05/s4 | Fill the gap: keep the place values (zeros at the front, zeros at the end of a whole number) | WHL-7.03 | You kept the zeros so the answer stayed the right size. |

## I do
**Example A (plain): Round 0.0456 to 2 significant figures.**
1. The zeros at the front are only place holders. The first significant figure is 4.
2. Keep 2 figures: 4 and 5. That gives 0.045 so far.
3. The next digit is 6. It is 5 or more, so the 5 goes up to 6.
4. **0.046**
5. Sense check: 0.0456 is a little bigger than 0.045, so 0.046 fits. It is still about 0.05.
6. ~~0.04~~ (margin note: "0.04 has only 1 significant figure, and 0.0456 is closer to 0.046 than to 0.04. The zeros at the front do not count.")

**Example B (a carry in a large number): Write 45962 correct to 3 significant figures.**
1. First significant figure is 4. Keep 3 figures: 4, 5 and 9.
2. The next digit is 6, so round up. 9 goes up to 10, so write 0 and carry 1: 459 becomes 460.
3. The number is in the tens of thousands, so fill with zeros: **46000**
4. Check: 46000 is only 38 away from 45962, so it fits. Typing it with a space (46 000) is fine too.

## You do (check) — typed
**Round 0.004068 to 2 significant figures.** Answer: **0.0041** (first significant figure is the 4, keep 4 and 0, next digit 6 rounds the 0 up to 1). The code accepts 0.0041 only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. Round 0.07382 to 2 s.f. (s1) → the first non-zero digit is 7. Keep 7 and 3. Next digit 8, round up → **0.074**.
2. Write 5.0472 correct to 3 significant figures (s2) → the zero in the middle counts. Keep 5, 0 and 4. Next digit 7, round up → **5.05**.
3. Round 2394 to the nearest 100, then say it as 2 s.f. (s4) → keep 2 and 3, next digit 9 rounds the 3 up to 4. Fill with zeros → **2400**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Round 3.862 to 2 significant figures (3.9).
- Standard: Write 0.0070961 correct to 3 s.f. (0.00710). Accept 0.0071 too.
- Exam-style: "Imagine a rectangle with length 4.8736 cm and width 2 cm. (a) Write the length correct to 3 significant figures. [1 mark] (b) Use your answer to (a) to work out the area. [1 mark] (c) Give your answer to (b) correct to 2 significant figures. [1 mark]" [3 marks] (4.87; 9.74; 9.7)

## Re-teach
- **Diagram (for "0.00" and "0.04" answers): the first-digit arrow.** Write 0.004068 on a place-value strip. Grey out the leading zeros, put an arrow on the first non-zero digit, then bracket the figures to keep. Template: `sigFigStrip`.
- **Analogy (for the "cut off" answer): the shop price tag.** Imagine a trader says "about 4.1 thousandths" rather than cutting the number short. Rounding means finding the nearest, not just dropping digits.
- **Other method: decimal places first.** Move the point: 0.004068 has the same figures as 4.068. Round 4.068 to 1 decimal place (4.1), then put back the zeros: 0.0041. This links to DEC-8.04.

## Mistake map
| ID | Wrong answer (for 0.004068, 2 s.f.) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| DEC-8.05/m1 | 0.00 | counted 2 decimal places instead of 2 significant figures | s1 | DEC-8.04 | "That is 2 decimal places. A significant figure starts at the first digit that is not zero." |
| DEC-8.05/m2 | 0.0040 | kept the right two figures but cut off without rounding up | s3 | DEC-8.05 | "Look at the next digit. It is 6. Does the 0 stay?" |
| DEC-8.05/m3 | 0.00407 | kept 3 figures | s2 | DEC-8.05 | "Count again from the 4. You were asked for 2 figures." |
| DEC-8.05/m4 | 0.041 | lost one zero at the front when writing the answer | s4 | DEC-7.01 | "Your answer is 10 times too big. Count the zeros after the point again." |
| DEC-8.05/m5 | 0.004 | kept only 1 figure | s2 | DEC-8.05 | "You must keep 4 and 0. Keep both." |

## Wording variations
"Round to 2 significant figures", "Correct to 3 s.f.", "Give your answer to 1 significant figure", "Round to the nearest 100" (a place, not a count of figures: read which place is asked), "Write to 2 s.f.", "To how many significant figures is 0.040 written?". Wanted and unwanted pair: "round to 2 d.p." (counts after the point) and "round to 2 s.f." (counts from the first non-zero digit).

## Contexts
Kenya-ambitious: Imagine a county reports 4 596 218 shillings spent on roads, quoted to 2 s.f. for a news line. World: a scientist reports the width of a hair as 0.000068 m to 2 s.f. Future: Imagine a probe measures 0.0040568 s for a signal and the screen shows 3 s.f.

## Checked sums
```sums
sf(0.0456,2) = 0.046
sf(0.0456,2) != 0.04
sf(0.0456,1) = 0.05
sf(45962,3) = 46000
459+1 = 460
sf(0.004068,2) = 0.0041
round(0.004068,2) = 0
sf(0.004068,2) != 0.00
sf(0.004068,2) != 0.004
sf(0.004068,3) = 0.00407
sf(0.004068,2) != 0.00407
0.0041*10 = 0.041
sf(0.004068,2) != 0.041
sf(0.004068,1) = 0.004
sf(0.004068,2) != 0.004
sf(0.07382,2) = 0.074
sf(5.0472,3) = 5.05
sf(2394,2) = 2400
sf(3.862,2) = 3.9
sf(0.0070961,3) = 0.0071
sf(4.8736,3) = 4.87
4.87*2 = 9.74
sf(9.74,2) = 9.7
```
