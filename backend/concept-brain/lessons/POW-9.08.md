# POW-9.08 · Negative indices (a⁻ⁿ = 1/aⁿ)
Family: Powers and roots (POW) · Level 9.08 · Hard prerequisites: FRAC-8.01 (reciprocals), POW-9.05 (divide same base, subtract indices) · Bands 4/5/4 · Innodems-unchecked · Status: generated draft from POW-9.04-GOLD
**Why this node:** a negative index means "flip": a⁻ⁿ = 1/aⁿ. It comes from the divide law when the top index is smaller than the bottom one (2² ÷ 2⁵ = 2⁻³). The famous wrong answer is a negative number (2⁻³ = −8). It feeds powers of 10 and logarithms (9.10). Not checked against the KICD design; flagged as Innodems-unchecked.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-9.08/s1 | Find the base the negative index belongs to (only the part directly before it) | stay (POW-9.08) | You found the base the minus index belonged to. |
| POW-9.08/s2 | Flip it: write 1 over the base and make the index positive (a⁻ⁿ = 1/aⁿ) | FRAC-8.01 | You flipped it to 1 over the base and made the index positive. |
| POW-9.08/s3 | Work out the power on the bottom (aⁿ means n copies of a, not a × n) | POW-9.03 | You worked out the power on the bottom by multiplying copies. |
| POW-9.08/s4 | Multiply any number in front by the fraction, then simplify | FRAC-7.04 | You multiplied the number in front by the fraction, then simplified. |

## I do
**Example A (plain): 2⁻³**
1. Start from a divide sum with a smaller top index: 2² ÷ 2⁵ = 4 ÷ 32 = 1/8
2. The divide law gives the same sum as 2^(2 − 5) = 2⁻³
3. So 2⁻³ = 1/2³ = **1/8**
4. Check: 2⁻³ × 2³ = 1/8 × 8 = 1 = 2⁰. ✓
5. ~~2⁻³ = −8~~ (margin note: "The minus is on the index, not on the answer. 2⁻³ is 1 shared into 8 parts, a small positive number.")

**Example B (a number in front): 3 × 2⁻²**
1. Flip the power: 2⁻² = 1/2² = 1/4
2. Multiply: 3 × 1/4 = **3/4**

## You do (check) — typed
**Work out 2⁻⁴.** Answer: **1/16**. Accept "1/16" and "0.0625". The player gives a / key and a ^ key.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 5⁻² (s2, s3) → 1/5², and 5² = 25 → **1/25**
2. 6 × 3⁻² (s2, s4) → 6 × 1/9 = 6/9, simplified → **2/3**
3. (1/2)⁻³ (s2) → flip: 1 over (1/2)³, and (1/2)³ = 1/8, so 1 ÷ 1/8 → **8**

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 3⁻² (1/9)
- Standard: 5 × 2⁻³ (5/8)
- Exam-style: "(a) Write 10⁻³ as a fraction and as a decimal. [2 marks] (b) Use your answer to (a) to work out 4500 × 10⁻³. [1 mark]" (1/1000 and 0.001; 4500 × 0.001 = 4.5). [3 marks]

## Re-teach
- **Diagram (for the minus-sign answers): the shrinking row.** 2³ = 8, 2² = 4, 2¹ = 2, 2⁰ = 1, then 2⁻¹ = 1/2, 2⁻² = 1/4. The row keeps halving and never goes below 0. Template: `indexStaircase`.
- **Other method (for the 16, flip-forgotten answers): cancel and count.** 2⁰ ÷ 2⁴ is 1 ÷ 16, because 2⁰ = 1. The divide law says 2^(0 − 4) = 2⁻⁴. So 2⁻⁴ = 1/16.
- **Test by multiplying back (for all).** 2⁻⁴ × 2⁴ must give 2⁰ = 1. Only 1/16 × 16 does that. Template: `powerChain`.

## Mistake map
| ID | Wrong answer (for 2⁻⁴) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-9.08/m1 | 16 | worked out 2⁴ and ignored the minus (no flip) | s2 | FRAC-8.01 | "Multiply your answer by 2⁴. Do you get 1? A negative index means flip." |
| POW-9.08/m2 | -16 | put the minus on the answer | s2 | POW-9.08 | "The minus belongs to the index, and it says flip. Is 2⁻⁴ below zero, or a small share of 1?" |
| POW-9.08/m3 | 1/8 | worked out 2 × 4 = 8 for the bottom instead of 2⁴ | s3 | POW-9.03 | "2⁴ means four 2s multiplied: 2 × 2 × 2 × 2." |
| POW-9.08/m4 | -8 | multiplied the base by the negative index (2 × −4) | s3 | POW-9.03 | "The index counts copies of 2. It is not a number to multiply by." |
| POW-9.08/m5 | -1/16 | flipped, but kept the minus on the fraction | s2 | POW-9.08 | "After the flip, the index is positive and so is the fraction. 1/16 is above 0." |

## Wording variations
"Evaluate", "Work out the value of", "Write with a positive index", "Express as a fraction", "Write 1/9 as a power of 3", "Write as a decimal", "Simplify" (for a⁻³ × a⁵ and a⁻² with letters).

## Contexts
Mostly plain algebra and numbers. Measures give small numbers: Imagine a millimetre as 10⁻³ of a metre, a thousandth. Powers of 10 below 1 lead into logarithms (9.10).

## Checked sums
```sums
2^2 = 4
2^5 = 32
4/32 = 1/8
2-5 = -3
2^-3 = 1/8
2^3 = 8
2^-3 != -8
2^-3*2^3 = 1
1/8*8 = 1
2^0 = 1
2^-2 = 1/4
3*2^-2 = 3/4
2^4 = 16
2^-4 = 1/16
2^-4 != 16
2^-4 != -16
2*4 = 8
1/8 != 1/16
2*(-4) = -8
2^-4 != -8
2^-4 != -1/16
2^-4*2^4 = 1
5^2 = 25
5^-2 = 1/25
3^2 = 9
6*3^-2 = 2/3
6/9 = 2/3
(1/2)^3 = 1/8
(1/2)^-3 = 8
3^-2 = 1/9
5*2^-3 = 5/8
10^-3 = 1/1000
1/1000 = 0.001
4500*10^-3 = 4.5
4500*0.001 = 4.5
```
