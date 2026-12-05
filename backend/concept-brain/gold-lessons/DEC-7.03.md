# DEC-7.03 · Multiply a decimal by a decimal

Family: Decimals (DEC) · Level 7.03 · Hard prerequisite: DEC-7.02 (multiply a decimal by a whole number) · Bands 4/5/4 · KICD-checked · Status: gold draft

**Why this node:** the decimal-point rule has a common wrong answer (0.4 × 0.3 = 1.2), it has a strong visual (the hundredths grid) and a built-in sense check, and it brings the first word-question colour marks (rate and given amount). Division (7.05) and combined operations (8.07) build on it.

## Step boxes
| ID | Step | If it fails, step down to | Why line (shown when right) |
|---|---|---|---|
| DEC-7.03/s1 | Ignore the points; multiply as whole numbers | ROOT-multiplication-facts | You multiplied the digits as whole numbers. |
| DEC-7.03/s2 | Count the decimal places in **both** numbers and add them | DEC-7.01 | You counted the decimal places in both numbers. |
| DEC-7.03/s3 | Put that many decimal places in the answer | DEC-7.02 | You put the decimal point in the right place. |
| DEC-7.03/s4 | Sense check by rounding | stay (DEC-7.03) | You checked the answer by rounding. |

## I do
**Example A: 0.4 × 0.3**
1. 4 × 3 = 12
2. 0.4 has 1 decimal place, 0.3 has 1. Total 2.
3. Two places in the answer: **0.12**
4. Sense check: 0.4 is less than 1, so the answer is less than 0.3. 0.12 fits.
5. ~~1.2~~ (margin note: "Too big. A part of 0.3 can't be bigger than 0.3.")

**Example B (word, colour marks): "Ribbon costs KES 12.50 per metre. Wanjiku buys 0.4 m. Find the cost."**
- Marks, one at a time: "cost" circled (Asked), "KES 12.50 per metre" double underline (Rate), "0.4 m" solid underline (Given amount), "Wanjiku" and "Ribbon" greyed (Not useful).
- Equation: 12.5 × 0.4
- 125 × 4 = 500. Places: 1 + 1 = 2 → 5.00 = **KES 5**
- Sense check: 12.5 × 0.4 is a bit less than half of 12.5, about 5. ✓

## You do (check) — typed
**0.6 × 0.07** Answer: **0.042**. Accept 0.042 only (0.0420 also accepted).
- Right → skip to rounds. Wrong → show which step.

## We do
1. 0.5 × 0.2 → 5 × 2 = 10; places 2 → 0.10 = **0.1** (keep or drop the zero)
2. 1.2 × 0.03 → 12 × 3 = 36; places 1 + 2 = 3 → **0.036**
3. 4.5 × 2.4 → 45 × 24 = 1080; places 2 → 10.80 = **10.8**

## You do — rounds of 5 (illustration)
- Easy: 0.2 × 0.3 (0.06)
- Standard: 1.4 × 0.06 (0.084)
- Exam-style: "(a) Work out 0.45 × 0.12. (b) Hence, write down the value of 4.5 × 1.2. [3 marks]" (0.054; 5.4). Also 3.6 × 0.25 (0.9), 0.06 × 0.15 (0.009)

## Re-teach
- **Diagram: hundredths grid.** Shade 4 tenth-columns across and 3 tenth-rows down on a 10 × 10 grid. The overlap is 12 of 100 squares = 0.12. Template: `decimalGrid`.
- **Other method: fractions.** 0.4 × 0.3 = 4/10 × 3/10 = 12/100 = 0.12 (uses FRAC-7.05).
- **Estimate first.** Round to easy numbers (2.5 × 0.16 ≈ 2.5 × 0.2 = 0.5), then choose the answer with the point in the right place (0.4).

## Mistake map (shift of the digits "42" for 0.6 × 0.07)
| Wrong answer | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|
| 0.42 | counted the longer number's places only (2) | s2 | DEC-7.01 | "Add the places from both numbers." |
| 4.2 | counted too few places | s2/s3 | DEC-7.02 | "Is 0.6 of 0.07 bigger than 0.07?" |
| 0.0042 | counted too many places | s3 | DEC-7.01 | "Count: 1 + 2 = 3." |
| 42 | forgot the point | s3 | DEC-7.02 | sense check |
| digits wrong (e.g. 0.036) | times-table slip | s1 | ROOT-multiplication-facts | "Recheck 6 × 7." |

## Wording variations
"Work out", "Calculate", "Find the product", "What is 0.6 of 0.07", "Give the answer to 2 d.p." (rounding appears from DEC-8.04).

## Contexts
Kenya-ambitious (price per metre, per kg, per litre), world (currency rates in decimals), future (a drone covers 0.35 km per charge minute). Real prices from a checked fact table or marked "imagine".

## For the generator
- **Copy to DEC nodes:** one plain and one word example with colour marks, the sense check as an explicit step, a diagram.
- Word examples must use the seven colour roles from word-roles.json; Rate and Given amount here.
- DEC-7.05 (divide by a decimal): "multiply both by 10" replaces s2; crossed-out mistake is 6 ÷ 0.3 = 0.2.

## Stiano check
- Is trailing-zero handling (0.10 vs 0.1) taught at the right place?
- Does the hundredths grid work at phone width? (Likely yes; small squares, tap to shade.)
