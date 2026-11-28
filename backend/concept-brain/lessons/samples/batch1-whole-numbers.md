# Sample sheet: batch 1, Whole numbers and factors (15 lessons)

Three lessons to read: WHL-7.07 (rule node), WHL-7.12 (test node), WHL-7.16 (word problems). All 15 are in backend/concept-brain/lessons/ on branch feat/lessons-batch. Sums checked by script, validator 0 errors.

Please look at: Is the crossed-out margin note useful? Are the wrong answers real learner errors? Is the KJSEA-style item the right difficulty? Say what to change and I apply it to the other lessons of the family.

---

# WHL-7.07 · Prime and composite numbers
Family: Whole numbers and factors (WHL) · Level 7.07 · Hard prerequisites: ROOT-factors-of-a-number (factors of a number) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15
**Why this node:** a prime has exactly two factors, 1 and itself. The famous wrong answers are "9 is prime" and "1 is prime", and "any odd number is prime". It feeds prime factorisation (WHL-7.13) and so GCD and LCM.

## Step boxes
| ID | Step the learner types | If this step fails, step down to |
|---|---|---|
| WHL-7.07/s1 | Rule out the easy ones: an even number bigger than 2 is composite. | WHL-7.06 |
| WHL-7.07/s2 | Test the number with the primes 2, 3, 5, 7 ... one at a time. Stop when the prime times itself is bigger than the number. If one divides exactly, the number is composite. | ROOT-factors-of-a-number |
| WHL-7.07/s3 | If none divides, it is prime. Remember: 1 is neither prime nor composite, and 2 is the only even prime. | stay (WHL-7.07) |
| WHL-7.07/s4 | Check that your answer is on the right side of the number the question gives (bigger than, smaller than, between). | stay (WHL-7.07) |

## I do
**Example A (plain): Is 29 prime or composite?**
1. 29 is odd, so it is not ruled out by 2.
2. Test 3: 29 ÷ 3 leaves 2. Test 5: 29 ÷ 5 leaves 4.
3. Next prime is 7, but 7 × 7 = 49 is bigger than 29, so we can stop.
4. No prime divides 29, so 29 is **prime**.
5. ~~9 is prime because it is odd~~ (margin note: "9 = 3 × 3, so 9 has three factors: 1, 3 and 9. A prime has only two. Odd does not mean prime.")

**Example B (a word question): Imagine Wanjiru has 91 beads and wants to put them in equal rows, with more than 1 bead in a row and more than 1 row. Is that possible?**
1. She can do it only if 91 is composite. Test the primes.
2. 2: 91 is odd, no. 3: 9 + 1 = 10, not in the 3 table, no. 5: ends in 1, no.
3. 7: 7 × 13 = 91. It divides exactly.
4. 91 is **composite**: 7 rows of 13 beads. Yes, it is possible.

## You do (check) — typed
**Write down the smallest prime number that is bigger than 90.** Answer: **97**. Accept "97" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. (s2) Is 57 prime? Digits add to 12, which is in the 3 table, so 3 divides 57: 3 × 19 = 57. Answer: **composite**.
2. (s3) Is 2 prime? Its only factors are 1 and 2. Answer: **prime**, the only even prime.
3. (s2) Is 101 prime? Test 2, 3, 5, 7. All leave a remainder, and 11 × 11 = 121 is bigger than 101, so stop. Answer: **prime**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Is 17 prime or composite? (prime)
- Standard: Write the smallest prime number bigger than 50. (53)
- Exam-style: "(a) List all the factors of 45. [1 mark] (b) Hence write down the prime numbers in your list. [2 marks]" [3 marks] (a) 1, 3, 5, 9, 15, 45 (b) 3 and 5

## Re-teach
- **Diagram (for "odd means prime" answers): factor rainbow.** Write 91 and draw arcs joining factor pairs: 1 and 91, 7 and 13. Any number with an arc besides 1 and itself is composite. Template: `factorRainbow`.
- **Analogy (for "went below 90" answers): a ladder.** Start on the rung 90 and climb up. The first prime you meet going up is the answer.
- **Other method: write the 3, 7 and 11 tables.** Spot multiples of small primes quickly. Fine for numbers below 100.

## Mistake map
| ID | Wrong answer (for the check question) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.07/m1 | 91 | thought 91 looks prime because it is odd and not in the 2, 3 or 5 tables | WHL-7.07/s2 | WHL-7.07, ROOT-factors-of-a-number | "Try 7 × 13. Did you test 7?" |
| WHL-7.07/m2 | 93 | took the next odd number as prime | WHL-7.07/s2 | WHL-7.07, WHL-7.06 | "Add the digits of 93: 12. Is that in the 3 table? Odd does not mean prime." |
| WHL-7.07/m3 | 95 | ruled out 2 and 3 but forgot 5 | WHL-7.07/s2 | WHL-7.07, ROOT-factors-of-a-number | "95 ends in 5. What does that tell you about dividing by 5?" |
| WHL-7.07/m4 | 89 | gave a prime below 90 | WHL-7.07/s4 | WHL-7.07 | "89 is prime, but is it bigger than 90? Read the question again." |

## Wording variations
"Is ... prime or composite?", "Write down the smallest prime bigger than ...", "State whether the number has exactly two factors", "List the prime numbers between ... and ...", "wanted vs unwanted": "Which number is prime?" and "Which number is not prime?"

## Contexts
- Kenya-ambitious: Imagine a marathon organiser in Eldoret gives runners numbers, and prize numbers are the primes.
- World: prime numbers are used to keep online messages secret.
- Future/imagination: Imagine a lock on a spaceship that opens with the 5th prime number.


---

# WHL-7.12 · Divisibility test for 11 (alternating sum)
Family: Whole numbers and factors (WHL) · Level 7.12 · Hard prerequisites: ROOT-add-and-subtract-whole-numbers (add and subtract whole numbers) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15-GOLD
**Why this node:** the test for 11 is new: the digits take turns being added and subtracted. The famous wrong answer is to add all the digits (the test for 3 and 9). It feeds prime factorisation (7.13), where 11 appears as a prime.

## Step boxes
| ID | Step the learner types | If this step fails, step down to |
|---|---|---|
| WHL-7.12/s1 | Mark the digits as plus, minus, plus, minus ... from the left | stay (WHL-7.12) |
| WHL-7.12/s2 | Add the plus digits. Add the minus digits. | ROOT-add-several-digits |
| WHL-7.12/s3 | Subtract the two totals | ROOT-add-and-subtract-whole-numbers |
| WHL-7.12/s4 | Is the result 0 or a multiple of 11 (11, 22, -11 ...)? State the verdict. | WHL-7.09 |

## I do
**Example A (plain): Is 2,717 divisible by 11?**
1. Mark the digits: 2 (plus), 7 (minus), 1 (plus), 7 (minus)
2. Plus digits: 2 + 1 = 3. Minus digits: 7 + 7 = 14.
3. Subtract: 3 − 14 = −11
4. −11 is a multiple of 11, so **yes, 2,717 is divisible by 11**.
5. Check: 2,717 ÷ 11 = 247, exact.
6. ~~2 + 7 + 1 + 7 = 17, not in the 11 times table, so no~~ (margin note: "Adding every digit is the test for 3 and 9. For 11 the digits take turns: add one, take away the next. 2,717 ÷ 11 = 247.")

**Example B (five digits, and a trap): Which of 80,729 and 52,614 is divisible by 11?**
1. 80,729: plus digits 8 + 7 + 9 = 24, minus digits 0 + 2 = 2. 24 − 2 = 22. 22 is 2 × 11, so **yes** (80,729 ÷ 11 = 7,339).
2. 52,614: plus digits 5 + 6 + 4 = 15, minus digits 2 + 1 = 3. 15 − 3 = 12. 12 is not 0 or a multiple of 11, so **no** (remainder 1).
3. Answer: **80,729 only**.

## You do (check) — typed
**Find the digit d so that the number 7d25 is divisible by 11.** Answer: **4** (plus digits 7 + 2 = 9, minus digits d + 5, so 9 − (d + 5) = 4 − d, which is 0 when d = 4; 7,425 ÷ 11 = 675). Accept "4" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. Is 1,452 divisible by 11? (s1, s2) → plus 1 + 5 = 6, minus 4 + 2 = 6. 6 − 6 = 0. **Yes** (1,452 ÷ 11 = 132).
2. Is 3,425 divisible by 11? (s3, s4) → plus 3 + 2 = 5, minus 4 + 5 = 9. 5 − 9 = −4. −4 is not 0 or a multiple of 11, so **no**.
3. Is 6,193 divisible by 11? (s3) → plus 6 + 9 = 15, minus 1 + 3 = 4. 15 − 4 = 11. **Yes** (6,193 ÷ 11 = 563).

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Is 121 divisible by 11? (yes: 1 + 1 = 2, 2, difference 0)
- Standard: Is 8,052 divisible by 11? (yes: 8 + 5 = 13, 0 + 2 = 2, difference 11)
- Exam-style: "(a) Find the alternating sum of 7,326 (plus, minus, plus, minus from the left). [1 mark] (b) Use (a) to decide whether 7,326 is divisible by 11. [2 marks] (c) Find the digit d so that 51d9 is divisible by 11. [2 marks]" (0; yes, since the sum is 0, and 7,326 ÷ 11 = 666; d = 5, since 5 + d − 10 = d − 5 = 0 and 5,159 ÷ 11 = 469). [5 marks]

## Re-teach
- **Diagram (for "added all the digits" answers): plus/minus digit strip.** The digits sit in boxes coloured green, red, green, red. Greens are added, reds are added, then the two totals are subtracted. Template: `altSumStrip`.
- **Analogy (for "stopped at one total" answers): the tug of war.** Plus digits pull one way, minus digits pull the other. You only know who wins, or if it is a draw, after comparing both sides.
- **Other method: subtract multiples of 11.** Take 11, 22, 33 ... away from the number and see if you land on 0. Fine for 3-digit numbers (121 − 110 = 11), slow for 80,729.

## Mistake map
| ID | Wrong answer (for 7d25) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.12/m1 | 8 | added all the digits and looked for 22 (7 + 8 + 2 + 5 = 22) | s1 | WHL-7.09 | "That is the digit sum test. For 11 the digits take turns: 7 − d + 2 − 5." |
| WHL-7.12/m2 | 0 | paired the digits as 7 + d = 2 + 5 | s1 | WHL-7.12 | "Alternate: the first and third digits go together, the second and fourth go together." |
| WHL-7.12/m3 | 1 | used the test for 3 (7 + 1 + 2 + 5 = 15) | s4 | WHL-7.09 | "15 is for the 3 times table. For 11, subtract the two totals." |
| WHL-7.12/m4 | 9 | stopped after adding the plus digits (7 + 2 = 9) | s3 | ROOT-add-and-subtract-whole-numbers | "9 is only one total. Subtract the minus digits, d + 5." |

## Wording variations
"Is it divisible by 11?", "Is it a multiple of 11?", "Use the alternating sum to test ...", "Find the missing digit so that ... is divisible by 11", "Show that 2,717 is a multiple of 11", "Write down the alternating sum".

## Contexts
Kenya-ambitious: Imagine a bank clerk checks whether KSh 2,717 notes split exactly among 11 savings group members. World: some barcodes use alternating digit sums as a check. Future: Imagine a drone counts parcels in 11 equal stacks.


---

# WHL-7.16 · Apply GCD and LCM to word problems
Family: Whole numbers and factors (WHL) · Level 7.16 · Hard prerequisites: WHL-7.14 (GCD), WHL-7.15 (LCM) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15-GOLD
**Why this node:** the maths is already known; the new skill is reading the story and deciding GCD or LCM. The famous wrong answer is choosing LCM when the story needs GCD (and the reverse). It closes the family and feeds fractions and ratio work.

## Step boxes
| ID | Step the learner types | If this step fails, step down to |
|---|---|---|
| WHL-7.16/s1 | Circle what is asked and underline the key words | stay (WHL-7.16) |
| WHL-7.16/s2 | Decide: splitting or cutting into equal parts = GCD; "together again" = LCM. Say why. | WHL-7.14 |
| WHL-7.16/s3 | Work it out with prime factors | WHL-7.15 |
| WHL-7.16/s4 | Answer in words with the unit, and check it fits the story | stay (WHL-7.16) |

## I do
**Example A (GCD story): "Imagine Wanjiru has 48 mangoes and 60 oranges. She packs them into identical bags with no fruit left over. She wants as many bags as possible. How many bags can she make?"**
- Marks one at a time: "How many bags" circled (Asked), "48 mangoes" and "60 oranges" boxed (Given amount), "identical bags" and "no fruit left over" dotted underline (Condition), "as many bags as possible" wavy underline (Connecting words: it points to GCD), "Wanjiru" greyed (Not useful).
1. The fruit is shared into equal bags with none left: this is **GCD**. (Splitting into equal groups.)
2. 48 = 2⁴ × 3 and 60 = 2² × 3 × 5
3. Shared primes: 2 and 3. Lowest powers: 2² and 3. GCD = 4 × 3 = **12**
4. Answer: **12 bags**. Each bag has 48 ÷ 12 = 4 mangoes and 60 ÷ 12 = 5 oranges.
5. Check: 12 × 4 = 48 and 12 × 5 = 60 ✓
6. ~~LCM = 240 bags~~ (margin note: "240 bags would need at least 240 mangoes, and there are only 48. The answer for 'equal groups' can never be bigger than the smaller amount.")

**Example B (LCM story, answer is a time): "Imagine matatu A leaves the stage every 15 minutes and matatu B every 20 minutes. Both leave together at 6:00 am. When do they next leave together?"**
1. "Next leave together" means a time both gaps fit into: **LCM**.
2. 15 = 3 × 5 and 20 = 2² × 5. Highest powers: 2², 3, 5. LCM = 4 × 3 × 5 = **60** minutes.
3. 60 minutes after 6:00 am is **7:00 am**.
4. Check: 60 ÷ 15 = 4 and 60 ÷ 20 = 3, both exact, and no smaller number works.

## You do (check) — typed
**"Imagine Odhiambo has 72 red beads and 108 blue beads. He makes identical bracelets with no beads left over, and he wants as many bracelets as possible. How many bracelets can he make?"** Answer: **36** (72 = 2³ × 3², 108 = 2² × 3³; GCD = 2² × 3² = 36). Accept "36" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. "Imagine a school has 40 boys and 56 girls. They form teams of the same size, boys only or girls only. What is the biggest team size?" (s2) → equal teams, biggest size: GCD of 40 and 56 = 8. **8 learners per team** (5 boys' teams and 7 girls' teams).
2. "Imagine two bells ring every 9 minutes and every 12 minutes. Both ring at noon. When do they next ring together?" (s3) → LCM of 9 and 12 = 36. **36 minutes later, at 12:36 pm.**
3. "Imagine Chebet runs round a track in 40 seconds and Ali in 50 seconds. They start together. After how many laps by Chebet do they next meet at the start line?" (s4, the Asked is laps, not seconds) → LCM of 40 and 50 = 200 seconds. 200 ÷ 40 = **5 laps** (Ali does 200 ÷ 50 = 4).

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: "Imagine a 12 m ribbon and an 18 m ribbon are cut into equal pieces, as long as possible, none left over. How long is each piece?" (6 m)
- Standard: "Imagine two buses leave a stage every 18 minutes and every 24 minutes. They leave together at 7:00 am. After how many minutes do they next leave together?" (72 minutes)
- Exam-style: "Imagine a trader has 90 bananas and 150 oranges. She packs them into identical packs with no fruit left over. (a) Write 90 and 150 as products of prime factors. [2 marks] (b) Find the greatest number of packs she can make. [1 mark] (c) How many bananas and how many oranges are in each pack? [2 marks]" (90 = 2 × 3² × 5, 150 = 2 × 3 × 5²; 30 packs; 90 ÷ 30 = 3 bananas and 150 ÷ 30 = 5 oranges). [5 marks]

## Re-teach
- **Diagram (for LCM or product answers): bar model for the beads.** One bar of 72 red beads and one of 108 blue beads, both cut into the same number of equal blocks. Try 36 blocks: red blocks of 2, blue blocks of 3. Template: `barModel`.
- **Analogy (for "answered the wrong quantity" answers): the question word.** "How many bracelets" asks for the number of groups. "How many beads in each" asks for the size of a group. Circle the question word before you answer.
- **Other method: key-word table.** Equal groups, split, cut, largest size, greatest number = GCD. Together again, next time, repeat, smallest number = LCM.

## Mistake map
| ID | Wrong answer (for 72 red and 108 blue beads) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.16/m1 | 216 | found the LCM instead of the GCD | s2 | WHL-7.15 | "216 bracelets would need 216 red beads. He has 72. Is this a splitting story?" |
| WHL-7.16/m2 | 7776 | multiplied 72 × 108 | s3 | WHL-7.15 | "Far more bracelets than beads is impossible. Use shared prime factors." |
| WHL-7.16/m3 | 12 | kept 2² × 3 and lost a shared 3 | s3 | WHL-7.14 | "72 and 108 both divide by 3 twice. Check: can 12 bracelets use all 72 red beads?" |
| WHL-7.16/m4 | 2 | gave the red beads in each bracelet, not the number of bracelets | s4 | WHL-7.16 | "2 is beads in one bracelet. Re-read: how many bracelets?" |
| WHL-7.16/m5 | 180 | added 72 + 108 | s2 | WHL-7.04 | "Adding gives the total beads, not the number of equal groups." |

## Wording variations
"greatest number of", "largest possible size", "as many ... as possible", "no ... left over", "equal groups", "at the same time again", "next together", "smallest number that", "least number of". Wanted vs unwanted pair: "How many bracelets?" (GCD) against "After how many days will they next meet?" (LCM).

## Contexts
Kenya-ambitious: Imagine packing fruit for a market, matatu stage timetables, cutting fencing wire for a school garden. World: tiling a floor, lights on a stage flashing in patterns. Future: Imagine two satellites that pass over the same point every 15 and 20 minutes.

## Word-question marks
Example A in I do: Asked = "How many bags". Given amount = "48 mangoes", "60 oranges". Condition = "identical bags", "no fruit left over". Connecting words = "as many bags as possible" (points to GCD). Not useful = "Wanjiru". Example B: Asked = "When do they next leave together". Rate = "every 15 minutes", "every 20 minutes". Given amount = "6:00 am". Connecting words = "next ... together" (points to LCM). Not useful = "matatu A", "matatu B" as names. Check question: Asked = "How many bracelets". Given amount = "72 red beads", "108 blue beads". Condition = "identical bracelets", "no beads left over". Connecting words = "as many bracelets as possible". Not useful = "Odhiambo".

