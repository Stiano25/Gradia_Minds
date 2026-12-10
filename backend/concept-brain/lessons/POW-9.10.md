# POW-9.10 · Powers of 10 and common logarithms (log of 10ⁿ)
Family: Powers and roots (POW) · Level 9.10 · Hard prerequisites: POW-9.03 (write repeated multiplication as a power), POW-9.08 (negative indices) · Bands 4/5/4 · Innodems-unchecked · Status: generated draft from POW-9.04-GOLD
**Why this node:** the common logarithm of a power of 10 is its index: log 1000 = 3 because 1000 = 10³. Numbers below 1 give negative logs (log 0.001 = −3). The famous wrong answers are counting digits instead of zeros, and losing the minus sign. The Grade 9 course stops at powers of 10, so there are no log laws or log tables here. Not checked against the KICD design; flagged as Innodems-unchecked.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-9.10/s1 | Write the number as a power of 10 (a number below 1 gives a negative index) | POW-9.08 | You wrote the number as a power of ten first. |
| POW-9.10/s2 | The log is the index: log of 10ⁿ is n (log asks "10 to what power gives this number?") | stay (POW-9.10) | You read the index off as the log, not the number. |
| POW-9.10/s3 | If the question has several logs, find each log first, then add or subtract the answers | INT-9.01 | You found each log first, then added or subtracted them. |

## I do
**Example A (plain): log 1000**
1. Write 1000 as a power of 10: 10 × 10 × 10 = 10³
2. The log is the index: log 1000 = **3**
3. Check: 10³ = 1000. ✓
4. ~~log 1000 = 4~~ (margin note: "1000 has four digits, but 10⁴ = 10 000 is too big. Count the 10s that multiply, not the digits. 1000 has three zeros.")

**Example B (a number below 1): log 0.01**
1. 0.01 = 1/100 = 1/10² = 10⁻²
2. The log is the index: log 0.01 = **−2**

## You do (check) — typed
**Find log 0.001.** Answer: **-3** (0.001 = 1/1000 = 10⁻³). Accept "-3" only. The player gives a minus key.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. log 100 000 (s1, s2) → five zeros, so 100 000 = 10⁵ → **5**
2. log 0.1 (s1) → 0.1 = 1/10 = 10⁻¹ → **-1**
3. Find x if 10ˣ = 0.00001 (s2) → 0.00001 = 1/100 000 = 10⁻⁵, so x is the index → **-5**

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: log 100 (2)
- Standard: log 1 000 000 − log 100 (6 − 2 = 4)
- Exam-style: "(a) Write 0.0001 as a power of 10. [1 mark] (b) Use your answer to (a) to write down log 0.0001. [1 mark] (c) Work out log 1000 + log 0.0001. [1 mark]" (10⁻⁴; −4; 3 + (−4) = −1). [3 marks]

## Re-teach
- **Diagram (for the digit-counting and zero-counting answers): the power-of-10 ladder.** 10³ = 1000, 10² = 100, 10¹ = 10, 10⁰ = 1, 10⁻¹ = 0.1, 10⁻² = 0.01, 10⁻³ = 0.001. Read the log straight off the rung. Template: `powerTenLadder`.
- **Other method (for the lost-minus answers): above 1 or below 1.** A number bigger than 1 has a positive log and a number between 0 and 1 has a negative log. 0.001 is below 1, so its log is below 0.
- **Test by raising back (for all).** If log 0.001 = −3, then 10⁻³ must give 0.001. 10³ gives 1000, so a positive 3 is wrong.

## Mistake map
| ID | Wrong answer (for log 0.001) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-9.10/m1 | 3 | wrote 0.001 as 10³ (lost the minus) | s1 | POW-9.08 | "10³ is 1000. 0.001 is a thousandth, below 1. Which index flips it to 1/1000?" |
| POW-9.10/m2 | -2 | counted the zeros after the point (two) | s1 | DEC-7.01 | "0.001 = 1/1000. How many 10s are in 1000?" |
| POW-9.10/m3 | -4 | counted all four digits of 0.001 (0, 0, 0, 1) | s1 | DEC-7.01 | "10⁻⁴ is 0.0001, one zero too many. Which power gives 0.001?" |
| POW-9.10/m4 | 1/3 | took the reciprocal of the log of 1000 instead of a negative index | s2 | POW-9.08 | "The index of 1/10³ is −3, not 1/3. The log is the index." |

## Wording variations
"Find log 1000", "Find the common logarithm of ...", "Evaluate log 0.01", "Find x if 10ˣ = 100 000", "Write 1000 in the form 10ⁿ and state its log", "Without a calculator, find ...".

## Contexts
Mostly plain numbers. Imagine KSh 1 000 000 in a prize draw: 1 000 000 = 10⁶, so its log is 6. World: scales that jump by powers of 10 (sound, earthquakes) use logs; name only, no numbers. Future: a computer's memory growing by 10 times each year.

## Checked sums
```sums
10*10*10 = 1000
10^3 = 1000
10^4 = 10000
10^4 != 1000
1/100 = 0.01
10^-2 = 0.01
1/1000 = 10^-3
10^-3 = 0.001
10^3 != 0.001
3 != -3
-2 != -3
-4 != -3
1/3 != -3
10^5 = 100000
10^-1 = 0.1
1/100000 = 10^-5
10^-5 = 0.00001
10^2 = 100
10^6 = 1000000
6-2 = 4
10^6/10^2 = 10^4
10^-4 = 0.0001
3+(-4) = -1
10^-3 != 10^3
```
