# INT-8.01 · Identify integers in real situations (debt, temperature below zero, floors below ground)
Family: Integers (INT) · Level 8.01 · Hard prerequisites: ROOT-whole-number-line-and-subtraction (whole-number line and subtraction) · Bands 4/5/4 · KICD-checked · Status: generated draft from INT-9.02-GOLD
**Why this node:** this is where negative numbers first appear, as real things: debt, cold, floors below ground. The famous wrong answer is dropping the sign (writing 4 for "4 below zero"). It feeds the number line (8.02).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| INT-8.01/s1 | Name the zero point of the situation (ground floor, 0 °C, "no money, no debt") | stay (INT-8.01) | You found the zero point of the story first. |
| INT-8.01/s2 | Find the size: how far from zero? (subtract if two amounts are given) | ROOT-whole-number-line-and-subtraction | You found how far the number was from zero. |
| INT-8.01/s3 | Above zero or below zero? Write + (or nothing) for above, − for below | stay (INT-8.01) | You used the side of zero to choose the sign. |

## I do
**Example A (plain): Imagine at dawn in Nakuru it is 4 degrees below zero. Write the temperature as an integer.**
1. Zero point: 0 °C.
2. Size: 4 degrees away from zero.
3. "Below zero" means the number goes under zero, so it needs a minus sign.
4. Temperature = **−4 °C**
5. Check: −4 is less than 0, and the words say "below zero". ✓
6. ~~+4~~ (margin note: "+4 is 4 degrees above zero, a warm day. The words say below, so the number must be less than 0.")

**Example B (a word question): Imagine a lift starts on floor 2 and goes down 5 floors. The ground floor is 0. Which floor does it stop at?**
1. Zero point: the ground floor, 0.
2. Size: the lift passes the ground floor. 2 floors take it down to 0, and 3 more floors go below ground. Size = 5 − 2 = 3.
3. It ends below the ground floor, so the sign is minus.
4. Floor **−3**
5. Check: 2 − 5 gives −3 as well.

## You do (check) — typed
**Imagine Grace has KSh 200 and she owes Daniel KSh 350. Her money position is the money she has minus the money she owes. Write it as an integer.** Answer: **−150** (350 − 200 = 150, and she is below zero). The code accepts "-150" and "−150" (both minus signs), not "150".
- Right with no help → skip to You do rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. A shop cellar is 2 floors below the ground floor. Write its floor as an integer (s1) → zero is the ground floor, size 2, below → **−2**.
2. Imagine Peter has KSh 500 and owes KSh 800. Money position means money he has minus money he owes. Write his money position as an integer (s2) → size is 800 − 500 = 300, and he owes more than he has, so below zero → **−300**.
3. Imagine a kite flies 25 m above the ground. Write its height as an integer (s3) → above zero, so the sign is plus → **+25** (or just 25).

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: "Imagine a diver is 6 m below sea level. Write it as an integer." (−6)
- Standard: "Imagine David has KSh 90 and owes KSh 140. Write his money position as an integer." (−50)
- Exam-style: "Imagine Mary has KSh 120 and owes KSh 200. (a) Write her money position as an integer. [2 marks] (b) Imagine Peter owes KSh 60 and has no money. Write his position as an integer. [1 mark] (c) By how many shillings is Mary's position lower than Peter's? Use (a) and (b). [1 mark]" (−80; −60; 20). [4 marks]

## Re-teach
- **Diagram (for dropped-sign answers): vertical thermometer with a zero line.** Above the line is +, below is −. "4 below zero" goes 4 marks under the line. Template: `verticalNumberLine`.
- **Analogy (for added or ignored-money answers): the wallet.** Imagine a wallet with KSh 200 and a note in it saying "I owe KSh 350". Pay back with the 200 first, and you still owe 150. That is −150.
- **Other method: lift buttons.** Ground is 0, floors under it are −1, −2, −3. Count the buttons from 0.

## Mistake map
| ID | Wrong answer (for the Grace question) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| INT-8.01/m1 | 150 | found the size but left off the minus sign | INT-8.01/s3 | INT-8.01 | "Does Grace have more than she owes, or less? Which side of zero is that?" |
| INT-8.01/m2 | 550 | added the two amounts instead of finding the gap | INT-8.01/s2 | ROOT-whole-number-line-and-subtraction | "Her KSh 200 pays back part of the debt. How much is left to pay?" |
| INT-8.01/m3 | −550 | added the amounts, then put a minus on the total | INT-8.01/s2 | ROOT-whole-number-line-and-subtraction | "Her KSh 200 is not extra debt. It cancels part of it." |
| INT-8.01/m4 | −350 | used only the debt and forgot the money she has | INT-8.01/s2 | INT-8.01 | "She has KSh 200 too. Use both amounts." |
| INT-8.01/m5 | 200 | used only the money she has and forgot the debt | INT-8.01/s1 | INT-8.01 | "Zero means no money and no debt. Where is she compared with that?" |

## Wording variations
"Write as an integer", "Represent using a positive or negative number", "What number shows ...", "below sea level", "overdrawn", "owes", "falls by", "basement floor 3".

## Contexts
- Kenya-ambitious: a hawker owes a supplier more than the day's takings; Mt Kenya is below freezing at night.
- World: a diver 30 m below sea level; Death Valley is below sea level.
- Future/imagination: Imagine a base on the Moon where the night is far below zero.

## Word-question marks
Roles from `word-roles.json`, shown for the check question.
- "Imagine Grace" (Not useful)
- "has KSh 200" (Given amount)
- "owes Daniel KSh 350" (Given amount, with "owes" as Connecting words pointing to below zero)
- "money she has minus the money she owes" (Connecting words)
- "Write it as an integer" (Asked)

## Checked sums
```sums
2-5 = -3
5-2 = 3
200-350 = -150
350-200 = 150
200+350 = 550
-(200+350) = -550
-350 != -150
200 != -150
150 != -150
550 != -150
-550 != -150
500-800 = -300
800-500 = 300
90-140 = -50
140-90 = 50
120-200 = -80
0-60 = -60
80-60 = 20
```
