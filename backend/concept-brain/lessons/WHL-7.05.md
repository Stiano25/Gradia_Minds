# WHL-7.05 · Number sequences with whole numbers
Family: Whole numbers and factors (WHL) · Level 7.05 · Hard prerequisites: WHL-7.04 (operations on large whole numbers) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15
**Why this node:** the new part is finding the rule of a sequence from the gaps between neighbours, then using it to carry on, fill a gap or jump to a later term. The famous wrong answer is guessing a rule from one term (adding the first term, or doubling). It feeds fraction sequences later and the patterns work in Grade 8.

## Step boxes
| ID | Step the learner types | If this step fails, step down to |
|---|---|---|
| WHL-7.05/s1 | Find the gap between each pair of neighbours (subtract the earlier from the later) | ROOT-number-patterns |
| WHL-7.05/s2 | Check the gap is the same for every pair. If not, try dividing | stay (WHL-7.05) |
| WHL-7.05/s3 | Say the rule in words, for example "add 7" | ROOT-number-patterns |
| WHL-7.05/s4 | Use the rule to find the term you want | WHL-7.04 |

## I do
**Example A (plain): Find the next two terms of 5, 9, 13, 17, ...**
1. Gaps: 9 − 5 = 4, 13 − 9 = 4, 17 − 13 = 4.
2. Every gap is 4. The rule is "add 4".
3. Next terms: 17 + 4 = 21 and 21 + 4 = 25. Answer: **21, 25**
4. Check: the terms keep going up, so the next two must be bigger than 17. They are.
5. ~~17 + 5 = 22~~ (margin note: "Adding the first term is a guess. The gap from 13 to 17 was 4, so 22 breaks the pattern.")

**Example B (decreasing, a far term): The sequence 100, 94, 88, 82, ... goes on. Find the 10th term.**
1. Gaps: 100 − 94 = 6, 94 − 88 = 6, 88 − 82 = 6. The rule is "subtract 6".
2. From term 1 to term 10 there are 9 steps of 6: 9 × 6 = 54.
3. 10th term = 100 − 54 = **46**
4. Check by counting on: 82, 76, 70, 64, 58, 52, 46. Term 4 is 82, so 46 is term 10.

## You do (check) — typed
**Write the next two terms of 4, 11, 18, 25, ...** Answer: **32, 39** (the rule is "add 7"). Accept "32, 39" or "32 39".
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. (aimed at s2) Find the next term of 3, 6, 12, 24, ... → gaps 3, 6, 12 are not the same, so try dividing: 6 ÷ 3 = 2, so "multiply by 2": 24 × 2 = **48**.
2. (aimed at s4) Find the missing term in 12, 19, __, 33, 40. → gap 7; 19 + 7 = **26** (check 33 − 7 = 26).
3. (aimed at s3) Imagine Grace saves KSh 50 in week 1, KSh 80 in week 2 and KSh 110 in week 3, and keeps the same pattern. How much does she save in week 8? Type the number only. → add 30 each week, 7 steps from week 1: 50 + 7 × 30 = **260** (KSh 260).

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Write the next term of 2, 4, 6, 8, ... (10)
- Standard: Write the next term of 90, 83, 76, 69, ... (62)
- Exam-style: "The first four terms of a sequence are 8, 15, 22, 29. (a) Write the next two terms. [2 marks] (b) Hence find the 10th term. [2 marks] (c) Is 100 a term of this sequence? Give a reason. [2 marks]" (a) 36, 43 (b) 71 (c) No: 100 − 8 = 92 and 92 is not a multiple of 7.

## Re-teach
- **Diagram (for guessed rules): number line with jumps.** Arrows between the terms, each labelled with its gap. If the labels differ, the learner sees the rule is not "add". Template: `numberLineJumps`.
- **Analogy (for answers that grow faster than the rule): climbing stairs.** Each step up is the same height. You do not suddenly climb two stairs at once.
- **Other method: a term table.** A two-row table of term number and value. The value goes up by the same amount each time the term number goes up by 1.

## Mistake map
| ID | Wrong answer (for 4, 11, 18, 25, ...) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.05/m1 | 29, 33 | used the first term instead of the gap | s1 | ROOT-number-patterns | "Adding the first term again is a guess. Work out the gap between neighbours and check it is the same each time." |
| WHL-7.05/m2 | 50, 100 | used a rule without testing it, such as doubling | s2 | WHL-7.05 | "Test your rule on the first pair of terms. Does it turn the first term into the second?" |
| WHL-7.05/m3 | 33, 42 | let the gap grow each time | s3 | ROOT-number-patterns | "Look at the gaps so far. If they are all the same, why would the next one change?" |
| WHL-7.05/m4 | 39, 46 | counted one step too many or too few | s4 | WHL-7.05 | "The next term is one step after the last term shown. How many steps did you take?" |

## Wording variations
"Write the next two terms", "Find the missing term", "State the rule", "Find the 10th term", "Continue the pattern", "Is ... a term of the sequence?".

## Contexts
Kenya-ambitious: Imagine savings growing by the same amount each week, or seats in each row of a hall. World: Imagine house numbers on one side of a street. Future/imagination: Imagine a rover that travels the same number of kilometres each day.

## Checked sums
```sums
9 - 5 = 4
13 - 9 = 4
17 - 13 = 4
17 + 4 = 21
21 + 4 = 25
17 + 5 = 22
22 != 21
100 - 94 = 6
94 - 88 = 6
88 - 82 = 6
9*6 = 54
100 - 54 = 46
11 - 4 = 7
18 - 11 = 7
25 - 18 = 7
25 + 7 = 32
32 + 7 = 39
6/3 = 2
24*2 = 48
19 + 7 = 26
33 - 7 = 26
50 + 7*30 = 260
8 + 2 = 10
69 - 7 = 62
29 + 7 = 36
36 + 7 = 43
8 + 9*7 = 71
100 - 8 = 92
mod(92,7) = 1
25 + 4 = 29
29 + 4 = 33
25*2 = 50
50*2 = 100
25 + 8 = 33
33 + 9 = 42
25 + 14 = 39
39 + 7 = 46
29 != 32
50 != 32
33 != 32
39 != 32
```
