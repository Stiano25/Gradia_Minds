# DEC-8.03 · Change a recurring decimal to a fraction
Family: Decimals (DEC) · Level 8.03 · Hard prerequisites: DEC-8.02 (fraction to recurring decimal) · Bands 4/5/4 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** the trick is to write two copies of the number so the endless tail cancels when you subtract. The famous wrong answers are putting the digits over 100 (0.(45) = 45/100) and using too few nines. It feeds exact working with fractions later.

**Notation used in this lesson.** Brackets hold the repeating digits: 0.(3) = 0.333..., 0.1(6) = 0.1666..., 0.(45) = 0.4545... In sums the exact fraction is used (1/3 for 0.(3)).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| DEC-8.03/s1 | Write x = the decimal and count the digits in the repeating block | DEC-8.02 | You called the decimal x and counted the digits in the repeat. |
| DEC-8.03/s2 | Multiply x by 10 (one-digit block) or 100 (two-digit block) so the repeats line up. If digits come before the repeat, first multiply so the repeat starts just after the point | DEC-7.01 | You multiplied by 10 or 100 so the repeats lined up. |
| DEC-8.03/s3 | Subtract the smaller line from the bigger line: the endless tail cancels | ROOT-decimals-add-and-subtract | You subtracted the two lines, so the endless tail cancelled out. |
| DEC-8.03/s4 | Solve for x and simplify | LINEQ-7.02 | You solved for x and simplified the fraction. |

## I do
**Example A (plain): Write 0.(7) as a fraction.**
1. Let x = 0.777...  One digit repeats, so multiply by 10.
2. 10x = 7.777...
3. Subtract: 10x − x = 7.777... − 0.777... = 7, so 9x = 7.
4. x = **7/9**
5. Sense check: 7/9 is a little less than 1 and about 0.78. 0.(7) is 0.777..., so it fits.
6. ~~7/10~~ (margin note: "7/10 is exactly 0.7. But 0.(7) keeps going, so it is bigger than 0.7. 7/10 is too small.")

**Example B (repeat starts later): Write 0.1(6) as a fraction.**
1. Let x = 0.1666...  The 1 does not repeat, so first multiply by 10 to start the repeat right after the point.
2. 10x = 1.666...
3. One digit repeats, so multiply that line by 10 again: 100x = 16.666...
4. Subtract: 100x − 10x = 16.666... − 1.666... = 15, so 90x = 15.
5. x = 15/90 = **1/6**
6. Check: 1 ÷ 6 = 0.1(6) from DEC-8.02. ✓

## You do (check) — typed
**Write 0.(45) as a fraction in its simplest form.** Answer: **5/11** (100x = 45.4545..., minus x gives 99x = 45, so x = 45/99 = 5/11). The code accepts 5/11 only. If the learner types 45/99 the code says "right fraction, now simplify".
- Right with no help → skip to rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. 0.(4) as a fraction (s2) → 10x = 4.(4); 10x − x = 4, so 9x = 4 → **4/9**.
2. 0.(63) as a fraction (s2, s4) → two digits repeat, so 100x = 63.(63); 99x = 63; x = 63/99 = **7/11**.
3. 0.8(3) as a fraction (s2) → 10x = 8.(3) and 100x = 83.(3); 100x − 10x = 75, so 90x = 75; x = 75/90 = **5/6**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Write 0.(2) as a fraction (2/9).
- Standard: Express 0.(18) as a fraction in its simplest form (2/11).
- Exam-style: "(a) Write 0.(6) as a fraction in its simplest form. [2 marks] (b) Hence write 0.0(6) as a fraction. [1 mark] (c) Use your answers to (a) and (b) to show that 0.1(6) = 1/6. [1 mark]" (2/3; 1/15; 1/10 + 1/15 = 1/6). [4 marks]

## Re-teach
- **Diagram (for "over 100" and "too few nines" answers): two-line subtraction.** Two aligned columns of digits, x on top and 100x below, with the repeating tails shaded the same colour so the learner sees they cancel. The nines in the bottom come from 100 − 1 = 99. Template: `recurringSubtraction`.
- **Analogy (for "over 100" answers): a pattern that never ends.** 0.45 is exactly 45/100 because it stops. 0.4545... keeps adding 45 hundredths, then 45 ten-thousandths, so it is a bit more than 45/100.
- **Other method (for "unsimplified" answers): the nines shortcut.** A block of n repeating digits goes over n nines: 0.(45) = 45/99 = 5/11. Always simplify at the end.

## Mistake map
| ID | Wrong answer (for 0.(45)) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| DEC-8.03/m1 | 9/20 | treated 0.(45) as 45/100 and simplified | DEC-8.03/s2 | DEC-7.01 | "45/100 is exactly 0.45 and stops. 0.(45) goes on, so it is bigger. Multiply by 100 and subtract." |
| DEC-8.03/m2 | 5 | divided by 9 instead of 99 (one nine for a two-digit block) | DEC-8.03/s2 | DEC-8.03 | "5 is bigger than 1, but 0.(45) is less than 1. Two digits repeat, so multiply by 100, not 10." |
| DEC-8.03/m3 | 5/111 | used three nines (999) for a two-digit block | DEC-8.03/s3 | DEC-8.03 | "100x − x = 99x. How many x are left?" |
| DEC-8.03/m4 | 45/99 | stopped before simplifying | DEC-8.03/s4 | ROOT-fractions-simplify-fractions | "That is the right fraction. Divide the top and bottom by 9." |
| DEC-8.03/m5 | 11/5 | turned the fraction upside down (99 ÷ 45) | DEC-8.03/s4 | LINEQ-7.02 | "11/5 is more than 1. In 99x = 45, x is 45 ÷ 99." |
| DEC-8.03/m6 | 41/90 | thought only the 5 repeats (read the number as 0.4(5)) | DEC-8.03/s1 | DEC-8.02 | "Look at the pattern again: 45, 45, 45. Which digits repeat together?" |

## Wording variations
"Write as a fraction in its simplest form", "Express the recurring decimal as a fraction", "Convert 0.(45) to a fraction", "Show that 0.(3) = 1/3", "Hence, or otherwise, ...", "Change to a fraction. Do not use a calculator" (the reverse of DEC-8.02, a wanted-versus-unwanted pair).

## Contexts
Kenya-ambitious: Imagine Baraka runs the same 45 m stretch again and again, so the fraction of a lap grows 0.45, 0.4545, ...; what fraction is it in the end? World: Imagine a machine fills 0.(3) of a tank every minute. Future: Imagine a computer shows 0.(6) on its screen and you give the exact fraction.

## Checked sums
```sums
10*7/9-7/9 = 7
7/10 != 7/9
round(7/9,4) = 0.7778
100/6-10/6 = 15
15/90 = 1/6
round(1/6,5) = 0.16667
99*5/11 = 45
45/99 = 5/11
45/100 = 9/20
9/20 != 5/11
45/9 = 5
5 != 5/11
45/999 = 5/111
5/111 != 5/11
99/45 = 11/5
11/5 != 5/11
(45-4)/90 = 41/90
41/90 != 5/11
9*(4/9) = 4
63/99 = 7/11
90*(5/6) = 75
75/90 = 5/6
2/9 = 2/9
18/99 = 2/11
6/9 = 2/3
(2/3)/10 = 1/15
1/10+1/15 = 1/6
```
