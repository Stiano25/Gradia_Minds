# DEC-8.04 · Round to a given number of decimal places
Family: Decimals (DEC) · Level 8.04 · Hard prerequisites: DEC-7.01 (place value of decimals), WHL-7.03 (round whole numbers) · Bands 4/5/4 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** the decider digit is the one just after the place you keep. The famous wrong answers are cutting off without rounding (4.69) and forgetting to carry when a 9 rounds up (4.60). It feeds significant figures (8.05), combined operations (8.07) and interest.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| DEC-8.04/s1 | Count the wanted decimal places and mark the last digit you keep | DEC-7.01 | You counted the places you wanted and marked the last digit kept. |
| DEC-8.04/s2 | Look at the next digit only (the decider) | WHL-7.03 | You looked at the next digit only, because it is the decider. |
| DEC-8.04/s3 | Decider 5 or more: add 1 to the kept digit (carry if it is 9). Decider 4 or less: keep it | WHL-7.03 | You rounded the kept digit up when the decider was 5 or more. |
| DEC-8.04/s4 | Drop every digit after it, but keep a zero at the end if the places are asked for (4.70, not 4.7) | stay (DEC-8.04) | You dropped every digit after the last one you kept. |

## I do
**Example A (plain): Round 3.2468 to 2 decimal places.**
1. 2 decimal places: keep 3.24 and mark the 4 (second place).
2. The decider is the next digit, 6.
3. 6 is 5 or more, so round up: 4 becomes 5.
4. Drop what is left: **3.25**
5. Sense check: 3.2468 is 0.0032 below 3.25 but 0.0068 above 3.24. It is closer to 3.25. ✓
6. ~~3.24~~ (margin note: "Cut off without looking at the 6. 3.2468 is closer to 3.25, so the cut-off answer is further away.")

**Example B (two ways to ask): Imagine a solar panel makes 7.0961 kWh in a day. Give the amount (i) to 1 decimal place, (ii) to the nearest hundredth.**
1. (i) 1 d.p.: keep 7.0, the decider is 9. 9 is 5 or more, so 0 becomes 1: **7.1**
2. (ii) Nearest hundredth is 2 d.p.: keep 7.09, the decider is 6. Round up: 9 becomes 10, so write 0 and carry 1 to the next place: **7.10**
3. Keep the zero. 7.10 shows the answer is to 2 d.p.
4. Sense check: 7.0961 is just below 7.1, so both answers are close to 7.1. ✓

## You do (check) — typed
**Round 4.6973 to 2 decimal places.** Answer: **4.70** (decider 7, so round 6|9 up; 9 becomes 10, carry 1 to the 6). The code accepts 4.70 only. If the learner types 4.7 the code says "right value, but write the zero for 2 d.p." and counts it as a failed step s4.
- Right with no help → skip to rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. Round 47.86 (a) to the nearest 10, (b) to 1 d.p. (s1) → (a) the tens place is 4, the decider is 7, round up: **50**. (b) the tenths place is 8, the decider is 6, round up: **47.9**.
2. Round 0.0996 to 2 d.p. (s3) → keep 0.09, decider 9, so 9 becomes 10, carry: **0.10**.
3. Round 3.9996 to 3 d.p. (s4) → keep 3.999, decider 6, round up: 3.999 becomes 4.000. Write **4.000** to show 3 places.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Round 6.38 to 1 d.p. (6.4).
- Standard: Round 12.0549 to 2 d.p. (12.05; the decider is 4, so only the next digit counts).
- Exam-style: "(a) Round 18.4572 to 2 decimal places. [1 mark] (b) Imagine a shop sells rice at KSh 18.4572 per kg. Use your answer to (a) to estimate the cost of 3 kg. [2 marks] (c) Write your answer to (b) to the nearest 10 shillings. [1 mark]" (18.46; 3 × 18.46 = 55.38; 60). [4 marks]

## Re-teach
- **Diagram (for "4.69" and "4.60" answers): rounding number line.** A line from 4.69 to 4.70 with the midpoint 4.695 marked. 4.6973 sits to the right of the midpoint, so it is nearer 4.70. Template: `roundingLine`.
- **Analogy (for "4.7" and "5" answers): money to the nearest cent.** Imagine KSh 4.6973 has to be paid in whole cents. Two decimal places is cents, so write both digits (KSh 4.70), not KSh 4.7.
- **Other method (for "4.697" answers): underline the kept place, then circle the decider.** Say the place name aloud: "tenths, hundredths." Two d.p. is the hundredths place.

## Mistake map
| ID | Wrong answer (for 4.6973 to 2 d.p.) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| DEC-8.04/m1 | 4.69 | cut off after 2 places without rounding | DEC-8.04/s3 | DEC-8.04 | "Look at the next digit, 7. Is it 5 or more? Then the 9 goes up." |
| DEC-8.04/m2 | 4.7 | rounded to 1 d.p. or dropped the final zero | DEC-8.04/s4 | DEC-8.04 | "4.7 has 1 place. Two decimal places needs two digits after the point." |
| DEC-8.04/m3 | 4.60 | wrote 0 for the 9 that became 10 but forgot to carry the 1 | DEC-8.04/s3 | DEC-7.01 | "9 + 1 = 10. Write 0 and add the 1 to the 6 next to it." |
| DEC-8.04/m4 | 4.697 | kept 3 places (counted one place too many) | DEC-8.04/s1 | DEC-7.01 | "Count the places you want: 2. Which digit is second after the point?" |
| DEC-8.04/m5 | 5 | rounded to the nearest whole number | DEC-8.04/s1 | WHL-7.03 | "The question asks for 2 decimal places, not whole numbers. How many digits after the point?" |

## Wording variations
"Round to 2 decimal places", "Give your answer correct to 2 d.p.", "Round to the nearest hundredth", "Round to the nearest cent" (2 d.p. for money), "Round to 1 d.p." versus "Round to the nearest 10" (decimal place versus place value pair), "Round 0.0996 to 1 d.p. and to 2 d.p." (wanted versus unwanted).

## Contexts
Kenya-ambitious: Imagine a till adds up a bill to KSh 253.4651 and prints it to the nearest cent. World: a sprinter's time on a stopwatch is rounded to 2 d.p. Future: Imagine a space probe reports its distance to 1 d.p.

## Checked sums
```sums
round(3.2468,2) = 3.25
3.25-3.2468 = 0.0032
3.2468-3.24 = 0.0068
round(3.2468,2) != 3.24
round(7.0961,1) = 7.1
round(7.0961,2) = 7.1
round(4.6973,2) = 4.7
round(4.6973,2) != 4.69
round(4.6973,1) = 4.7
round(4.6973,2) != 4.6
round(4.6973,3) = 4.697
round(4.6973,2) != 4.697
round(4.6973,0) = 5
round(4.6973,2) != 5
(4.69+4.7)/2 = 4.695
round(47.86,-1) = 50
round(47.86,1) = 47.9
round(0.0996,2) = 0.1
round(3.9996,3) = 4
round(6.38,1) = 6.4
round(12.0549,2) = 12.05
round(18.4572,2) = 18.46
3*18.46 = 55.38
round(55.38,-1) = 60
```
