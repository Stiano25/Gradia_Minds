# WHL-7.02 · Read and write whole numbers in numerals and words
Family: Whole numbers and factors (WHL) · Level 7.02 · Hard prerequisites: WHL-7.01 (place value and total value) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15
**Why this node:** the new part is moving both ways between words and digits for numbers with millions and thousands. The famous wrong answer is writing the small part with no place (twenty-six thousand written as 26) or dropping the zero of an empty place. It feeds rounding and big-number work (7.03, 7.04).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| WHL-7.02/s1 | Split the words at "million" and "thousand": the number is a millions part, a thousands part and a rest part | WHL-7.01 | You split the words at million and thousand. |
| WHL-7.02/s2 | Write each part as a group of three digits. An empty place gets a 0 | WHL-7.01 | You wrote each part as a group of three digits. |
| WHL-7.02/s3 | Join the groups from left to right (millions, thousands, rest) | stay (WHL-7.02) | You joined the groups from left to right. |
| WHL-7.02/s4 | Going the other way (digits to words): name each group, then say its word | WHL-7.01 | You named each group and said its word. |

## I do
**Example A (words to numerals): Write in numerals: three million, two hundred and five thousand, six hundred.**
1. Parts: 3 million, 205 thousand, 600.
2. Millions: 3. Thousands group: 205. Rest group: 600.
3. Join the groups: 3 | 205 | 600 → **3,205,600**
4. Check: it has a millions group, so it must have seven digits. 3,205,600 has seven.
5. ~~3,000,000 + 205 + 600 = 3,000,805~~ (margin note: "205 thousand is 205 × 1,000. If you add plain 205, the number comes out far too small. Check the digit count.")

**Example B (numerals to words, with zeros): Write 40,507,060 in words.**
1. Groups from the right: 060 (rest), 507 (thousands), 40 (millions).
2. 40 million, 507 thousand, 60.
3. Say each group: forty million, five hundred and seven thousand, and sixty.
4. Check by building it back: 40 × 1,000,000 + 507 × 1,000 + 60 = **40,507,060**

## You do (check) — typed
**Write in numerals: four million, twenty-six thousand and eight.** Answer: **4026008** (4 | 026 | 008). Accept "4026008", "4,026,008" or "4 026 008".
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. (aimed at s2) Write nine hundred thousand and forty in numerals. → 900 thousand and 40: thousands group 900, rest group 040 (the 0 holds the hundreds place) → **900040**.
2. (aimed at s3) Write fifty-two million and six in numerals. → 52 | 000 | 006 → **52000006**.
3. (aimed at s4) Read 3,060,500 aloud. What number do you say just before the word "thousand"? → groups 3 | 060 | 500, so: three million, sixty thousand, five hundred → typed **60**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Write five million, three hundred in numerals. (5000300)
- Standard: Write two hundred million, four hundred and eight thousand in numerals. (200408000)
- Exam-style: "(a) Write in numerals: six million, thirty thousand, four hundred and fifty. [2 marks] (b) Hence write, in numerals, the number that is 20,000 more than your answer to (a). [2 marks]" (a) 6,030,450 (b) 6,050,450 (read: six million, fifty thousand, four hundred and fifty).

## Re-teach
- **Diagram (for answers with missing or extra digits): place value chart with three boxes.** Columns for Millions | Thousands | Ones, each box three digits wide. Each part from the words is dropped into its box, empty places filled with 0. Template: `groupBoxes`.
- **Analogy (for "26 written as 26" answers): money in envelopes.** Imagine an envelope marked "thousand". Putting 26 notes in it means 26 thousand, not 26. The word names the envelope.
- **Other method: build it up.** Write 4,000,000 then add 26,000 then add 8, lining up the zeros underneath each other.

## Mistake map
| ID | Wrong answer (for four million, twenty-six thousand and eight) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.02/m1 | 426008 | left out the zero that holds the hundred thousands place | s2 | WHL-7.01 | "Count the digits. A number with millions has seven digits. Is there a hundreds-of-thousands digit?" |
| WHL-7.02/m2 | 4260008 | wrote 26 thousand as 260 thousand | s2 | WHL-7.01 | "Twenty-six thousand is 26 in the thousands group, which is 026. Not 260." |
| WHL-7.02/m3 | 4000034 | added 26 and 8 as plain numbers, ignoring thousand | s1 | WHL-7.02 | "Thousand means times 1,000. Is 26 as big as twenty-six thousand?" |
| WHL-7.02/m4 | 4026080 | put the 8 in the tens place instead of the ones | s3 | WHL-7.02 | "The last group is 008 (eight ones), not 080. Read your number back." |

## Wording variations
"Write in figures", "Write in numerals", "Express in words", "Write the number in words", "Write the number that is read as ...", "Write down the number that is 20,000 more than ...".

## Contexts
Kenya-ambitious: Imagine a county's total budget printed in a news story, or a stadium crowd. World: Imagine the number of people in a big city. Future/imagination: Imagine a space station counter reading the kilometres travelled.

## Checked sums
```sums
3*1000000 + 205*1000 + 600 = 3205600
3000000 + 205 + 600 = 3000805
3000805 != 3205600
40*1000000 + 507*1000 + 60 = 40507060
4*1000000 + 26*1000 + 8 = 4026008
4*100000 + 26008 = 426008
4*1000000 + 260*1000 + 8 = 4260008
4*1000000 + 26 + 8 = 4000034
4*1000000 + 26*1000 + 80 = 4026080
900*1000 + 40 = 900040
52*1000000 + 6 = 52000006
3*1000000 + 60*1000 + 500 = 3060500
5*1000000 + 300 = 5000300
200*1000000 + 408*1000 = 200408000
6*1000000 + 30*1000 + 450 = 6030450
6030450 + 20000 = 6050450
426008 != 4026008
4260008 != 4026008
4000034 != 4026008
4026080 != 4026008
```
