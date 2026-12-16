# RATIO-8.01 · Express a ratio in simplest form
Family: Ratio, rates, proportion, percentages (RATIO) · Level 8.1 · Hard prerequisites: WHL-7.14 (GCD by the factor method) · Bands 4/5/4 · KICD-checked · Status: generated draft from RATIO-8.05-GOLD
**Why this node:** a ratio is simplified exactly like a fraction: divide both parts by their GCD. The new things are putting both parts in the same unit first, and dividing (never subtracting). The famous wrong answers are 600 : 2 left in mixed units and stopping before the ratio is fully simplified. It feeds fraction and ratio conversion (8.2), comparing ratios (8.3) and rates (8.4).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| RATIO-8.01/s1 | Write both quantities in the same unit (skip if they already are) | ROOT-grams-and-kilograms | You put both amounts in the same unit before comparing them. |
| RATIO-8.01/s2 | Find the GCD of the two numbers | WHL-7.14 | You found the biggest number that divides both amounts exactly. |
| RATIO-8.01/s3 | Divide both numbers by the GCD, keeping the order of the question | ROOT-whole-numbers-divide | You divided both parts by the GCD, so the ratio kept its value. |
| RATIO-8.01/s4 | Check that the two new numbers share no common factor | stay (RATIO-8.01) | You checked the two new numbers shared no factor except 1. |

## I do
**Example A (plain): Write 12 : 18 in simplest form.**
1. The units are already the same, so there is nothing to convert.
2. GCD of 12 and 18 is 6.
3. 12 ÷ 6 = 2 and 18 ÷ 6 = 3, so **2 : 3**.
4. Check: 2 and 3 share no factor except 1. Multiply back: 2 × 6 = 12 and 3 × 6 = 18.
5. ~~12 − 6 : 18 − 6 = 6 : 12~~ (margin note: "6 : 12 simplifies to 1 : 2, but 12 : 18 is 2 : 3. Multiply 2 : 3 back by 6 and you get 12 : 18. Ratios are divided, not subtracted.")

**Example B (different units): Grace's garden is 3 m long and 250 cm wide. Write length : width in simplest form.**
1. Same unit: 3 m = 300 cm, so 300 : 250.
2. GCD of 300 and 250 is 50.
3. 300 ÷ 50 = 6 and 250 ÷ 50 = 5, so **6 : 5**.
4. Check: gcd of 6 and 5 is 1. And 6 : 5 means the length is a bit more than the width, as the picture shows.

## You do (check) — typed
**Write 600 g : 2 kg as a ratio in simplest form. Type the two numbers in order, with a comma between them.** Answer: **3 and 10** (2 kg = 2000 g, 600 : 2000, GCD 200). Accept the two numbers in that order.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. Simplify 8 : 20 (s2, s3) → GCD 4 → 2 : 5 → **2 and 5**.
2. Simplify 15 : 20 : 35 (s2, s3) → three parts, GCD 5 → 3 : 4 : 7 → **3 and 4 and 7**.
3. Write 45 minutes : 2 hours in simplest form (s1) → 2 hours = 120 minutes, 45 : 120, GCD 15 → 3 : 8 → **3 and 8**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: simplify 10 : 25 (2 : 5).
- Standard: simplify 72 : 90 (4 : 5).
- Exam-style: "Imagine a jug holds 2 litres of juice and 500 ml of water. (a) Write 2 litres in millilitres. [1 mark] (b) Write juice : water in simplest form. [2 marks] (c) A second jug has juice : water in the ratio 4 : 1. Is it the same mix as the first jug? Give a reason. [1 mark]" (2000 ml; 4 : 1; yes, both are 4 : 1). [4 marks]

## Re-teach
- **Diagram (for the 300 : 1 and 30 : 1 answers): ratio table with units.** Two rows, grams and kilograms, converted into one row of grams before any dividing. Template: `ratioTable`.
- **Analogy (for the stopped-early answers): packing bags.** Imagine 600 g of beans and 2000 g of rice packed into identical bags. Keep splitting into more bags until no more equal bags are possible. Template: `barModel`.
- **Other method: divide step by step.** Halve both while both are even, then divide by 5, and so on. Slower than the GCD but always works.

## Mistake map
| ID | Wrong answer (for 600 g : 2 kg) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| RATIO-8.01/m1 | 300 and 1 | divided 600 and 2 by 2 without changing the units | s1 | ROOT-grams-and-kilograms | "One part is grams and one is kilograms. Write 2 kg in grams first." |
| RATIO-8.01/m2 | 30 and 1 | changed 2 kg to 20 g instead of 2000 g | s1 | ROOT-grams-and-kilograms | "1 kg is 1000 g. So how many grams is 2 kg?" |
| RATIO-8.01/m3 | 6 and 20 | divided both by 100, missing that they share a bigger factor | s2 | WHL-7.14 | "6 and 20 both divide by 2. Look for the GCD of 600 and 2000, not just any common factor." |
| RATIO-8.01/m4 | 300 and 1000 | divided both by 2 once and stopped | s4 | WHL-7.14 | "300 and 1000 still share factors. Check the two numbers again." |
| RATIO-8.01/m5 | 10 and 3 | wrote the parts in the wrong order | s3 | RATIO-8.01 | "The question says grams first. Which number goes first?" |

## Wording variations
"Write in simplest form", "Express as a ratio in its lowest terms", "Simplify the ratio", "Reduce the ratio ...", "Write the ratio of A to B in the form 1 : n" (later), "ratio of the length to the width", ratio written as 3:10, 3 to 10, or "for every 3 ... there are 10 ...".

## Contexts
Kenya-ambitious (garden plots, a classroom of boys and girls, mixing juice), world (recipe amounts, paint), future/imagination (Imagine a spaceship crew of 12 adults and 18 children). Prices and measures are written as "Imagine".

## Checked sums
```sums
gcd(12,18) = 6
12/6 = 2
18/6 = 3
2*6 = 12
3*6 = 18
12-6 = 6
18-6 = 12
gcd(6,12) = 6
6/6 = 1
12/6 = 2
3*100 = 300
gcd(300,250) = 50
300/50 = 6
250/50 = 5
gcd(6,5) = 1
2*1000 = 2000
gcd(600,2000) = 200
600/200 = 3
2000/200 = 10
gcd(3,10) = 1
600/2 = 300
2/2 = 1
2*10 = 20
600/20 = 30
gcd(600,2000) != 100
600/100 = 6
2000/100 = 20
gcd(6,20) = 2
gcd(600,2000) != 2
600/2 = 300
2000/2 = 1000
gcd(300,1000) = 100
gcd(300,1000) != 1
gcd(8,20) = 4
8/4 = 2
20/4 = 5
gcd(gcd(15,20),35) = 5
15/5 = 3
20/5 = 4
35/5 = 7
2*60 = 120
gcd(45,120) = 15
45/15 = 3
120/15 = 8
gcd(10,25) = 5
10/5 = 2
25/5 = 5
gcd(72,90) = 18
72/18 = 4
90/18 = 5
gcd(2000,500) = 500
2000/500 = 4
500/500 = 1
```
