# POW-9.03 · Write repeated multiplication as a power
Family: Powers and roots (POW) · Level 9.03 · Hard prerequisites: POW-7.01 (square a whole number), POW-9.01 (cubes) · Bands 4/5/4 · KICD-checked · Status: generated draft from POW-9.04-GOLD
**Why this node:** squares and cubes were two special cases. Here the idea is general: the index counts how many times the base is multiplied. The famous wrong answer is 3⁵ = 15 (base times index). It feeds all the index laws (9.04 to 9.06) and the zero, negative and fractional indices after them.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-9.03/s1 | Find the repeated factor: this is the base | ROOT-multiplication-as-repeated-addition | You found the factor that repeats. |
| POW-9.03/s2 | Count how many times it is written: this is the index | POW-7.01 | You counted how many times it is written. |
| POW-9.03/s3 | Write the base with the index as a small raised number (base^index); write each different factor as its own power | POW-9.01 | You wrote the base with the count raised above it. |

## I do
**Example A (plain): Write 2 × 2 × 2 × 2 as a power.**
1. The factor that repeats is 2, so the base is 2.
2. Count the 2s: there are 4, so the index is 4.
3. 2 × 2 × 2 × 2 = **2⁴** (typed 2^4)
4. Check: 2⁴ = 16, and 2 × 2 × 2 × 2 = 16. ✓
5. ~~2 × 2 × 2 × 2 = 2 × 4 = 8~~ (margin note: "2 × 4 is 8, but multiplying four 2s gives 16. Check by working out 2 × 2 = 4, 4 × 2 = 8, 8 × 2 = 16.")

**Example B (two different factors): Write 2 × 2 × 3 × 3 × 3 as powers, then work out the value.**
1. Two bases: 2 appears 2 times, 3 appears 3 times.
2. 2 × 2 × 3 × 3 × 3 = **2² × 3³**
3. Value: 2² = 4 and 3³ = 27, so 4 × 27 = **108**.
4. Check: 2 × 2 = 4, then 4 × 3 = 12, 12 × 3 = 36, 36 × 3 = 108. ✓

## You do (check) — typed
**Write 3 × 3 × 3 × 3 × 3 as a power.** Answer: **3^5**. The player gives a ^ key. Accept "3^5" and "3⁵" only. "35" is not marked wrong: show a gentle nudge "Write the power with ^, like 3^5" and let them retype (35 reads as thirty-five).
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 10 × 10 × 10 × 10 → (s2) count the 10s: there are 4 → **10^4** (= 10 000).
2. m × m × m × n × n → (s1, s3) two bases, m three times and n twice → **m^3 n^2**.
3. 2 × 2 × 2 × 5 × 5 → (s3) two bases, 2 three times and 5 twice → **2^3 × 5^2** (= 8 × 25 = 200).

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: write 4 × 4 × 4 as a power (4^3).
- Standard: write 2 × 2 × 5 × 5 × 5 × 5 as powers and find the value (2^2 × 5^4 = 2500).
- Exam-style: "(a) Write 2 × 2 × 2 × 2 × 2 × 2 as a power of 2. [1 mark] (b) Work out its value. [1 mark] (c) Imagine one bacterium doubles every minute. After 6 minutes there are the number in (b). Write the number after 7 minutes as a power of 2 and work out its value. [2 marks]" (2^6; 64; 2^7 = 128). [4 marks]

## Re-teach
- **Diagram (for 15 and 35): the factor row.** A row of boxes, one 3 in each: 3 | 3 | 3 | 3 | 3. A bracket underneath counts the boxes: 5. Then the power is written once: base 3, index 5. Template: `powerChain`.
- **Analogy (for 5³ and 3⁴): a label with two parts.** The big number says what is being multiplied. The small raised number says how many of them there are. Like a shirt label: the big number is the thing, the small number says how many times it is used.
- **Other method: write it both ways.** Say "3 to the power 5" out loud, then write the five 3s. The two lines must match.

## Mistake map
| ID | Wrong answer (for 3 × 3 × 3 × 3 × 3) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-9.03/m1 | 15 | multiplied the base by how many there are (3 × 5) | s3 | POW-7.01 | "3 × 5 adds five 3s. This is five 3s multiplied together. Count them, then raise the index." |
| POW-9.03/m2 | 5^3 | swapped the base and the index | s3 | POW-9.01 | "The thing repeated is the base. What is written five times, 3 or 5?" |
| POW-9.03/m3 | 3^4 | counted the × signs instead of the 3s | s2 | POW-7.01 | "Count the 3s, not the signs between them. How many 3s?" |
| POW-9.03/m4 | 35 | wrote the base and the count side by side | s3 | POW-9.01 | "Write the 5 small and raised above the 3. 35 would mean thirty-five." |

## Wording variations
"Write as a power", "Write in index form", "Express as a single power", "Write using indices", "Write in the form a^n", "Write 2 × 2 × 3 × 3 × 3 in index form, then evaluate".

## Contexts
Kenya-ambitious: Imagine each mobile-money message is forwarded to 2 people, doubling each round. World: a chess story where each square doubles the grains. Future/imagination: a robot that copies itself every minute (2 × 2 × 2 ...).

## Checked sums
```sums
2*2*2*2 = 16
2^4 = 16
2*4 = 8
8 != 16
2^2 = 4
3^3 = 27
4*27 = 108
2^2*3^3 = 108
2*2*3*3*3 = 108
2*2 = 4
4*3 = 12
12*3 = 36
36*3 = 108
3^5 = 243
3*3*3*3*3 = 243
3*5 = 15
15 != 243
5^3 = 125
5^3 != 243
3^4 = 81
3^4 != 243
35 != 243
10^4 = 10000
2^3*5^2 = 200
8*25 = 200
2*2*2*5*5 = 200
4^3 = 64
5^4 = 625
2^2*5^4 = 2500
2^6 = 64
2^7 = 128
2^6*2 = 128
```
