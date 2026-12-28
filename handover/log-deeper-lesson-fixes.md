# Deeper lesson-check fixes (branch fix/deeper-lesson-check, not merged)

For the threads that key text to question and mistake ids. No node, question, template, mistake or step id was renamed or removed. One new mistake id: FRAC-8.03/m5.
Full findings: deeper-check-2026-12-22.md.

## Code changed (shared)
| File | What | Why |
|---|---|---|
| frontend/src/pages/learner/player/hint.ts | notes are kept whole or dropped, never rewritten | learners saw "the numbers" nonsense |
| frontend/src/pages/learner/player/marking.ts, useLessonPlayer.ts | reordered products accepted; equal values in another form get a nudge | right answers marked wrong |
| backend/question-generation/lib/answers.js, export-player.js | forms the wording rules out are not accepted; export can take node ids | wrong forms marked right |
| backend/question-generation/templates/, concept-brain/ lessons | questions, screens, worked steps, mistake notes | the findings |

## Questions whose meaning, numbers or wrong answers changed
DEC-7.01 We do 3 (stored answer now 0.05). DEC-7.05 t-exam-drum-cups. DEC-8.01 mixed-number wrong values. DEC-8.02 s-word-laps (b) asks laps. DEC-8.03 x-word-laps new story. DEC-8.04 We do 1. DEC-8.06 x-fund (b).
FRAC-7.01 t-std-bigger, t-std-share-word. FRAC-7.02 t-exam-three-proper. FRAC-7.04 t-easy-mixed-answer, t-std-mixed-number. FRAC-7.05 t-easy-class-word, t-exam-farm-word, t-exam-plot-word. FRAC-7.07 t-exam-rope-word, t-exam-jug-word, t-exam-cloth-word.
FRAC-7.09 t-std-rope-word, t-std-cups-word, t-exam-tailor, t-exam-jerrycan, t-exam-battery, t-exam-pizza. FRAC-7.10 t-std-cancel, t-std-mixed-answer, t-std-bags-word, t-exam-sugar, t-exam-cake, t-exam-rover, t-exam-jug. FRAC-7.11 t-std-mixed-number-answer. FRAC-7.12 t-std-battery-word, t-std-jump-frac. FRAC-8.02 t-std-times-add-mixed. FRAC-8.03 t-std-times-bracket, t-exam-ribbon, t-exam-farmer (part plots now served).
INT-8.03 t-exam-day-temperature (c), t-std-submarine. INT-8.04 t-exam-cancelled-debt. INT-9.04 exam (b)/(c) wrong answers.
POW-7.01 t-exam-estimate-area, t-exam-two-boards. POW-7.05 t-exam-tiles-bed, t-exam-frac-bed, t-std-two-parts, t-exam-carpet. POW-8.02 rounding wording. POW-9.03 t-easy-message-word. POW-9.06 t-exam-tile-word. POW-9.08 t-std-letters.
RATIO-8.06 t-exam-battery. RATIO-8.07 t-exam-maize, t-exam-trader. RATIO-8.09 t-exam-pumps, t-exam-food. RATIO-R.01 We do 2.
WHL-7.03 t-exam-million. WHL-7.04 t-easy-hall. WHL-7.10, 7.14, 7.16 some wrong answers removed or retagged. WHL-7.12 digit wrong answers.

## Lesson screens whose right choice changed
DEC-7.01 s10. RATIO-8.02 s10. WHL-7.01 s12, 7.03 s12, 7.06 s12, 7.07 s9, s10, s11, 7.08 s9, s11.

## Mistake descriptions ("did") that changed
| Id | Before | After |
|---|---|---|
| DEC-7.01/m1 | jumped to the first place after the point instead of counting to the digit | used the wrong column for a digit |
| DEC-7.01/m3 | gave the digit instead of its total value | used the digit itself, not its total value |
| DEC-7.04/m4 | divided the whole part and the part after the point separately | did not carry the remainder on to the next digit |
| DEC-8.02/m4 | put the bracket round a digit that does not repeat | put the bracket round the wrong digits |
| DEC-8.04/m3 | wrote 0 for the 9 that became 10 but forgot to carry the 1 | rounded a nine up but did not carry to the next digit |
| DEC-8.06/m4 | stopped the point too early, so the first number is 10 or more | put the point too far to the right |
| DEC-8.06/m5 | stopped the point before the first digit that is not zero | put the point too far to the left |
| DEC-8.07/m1 | worked left to right instead of multiplying first | did the steps in the wrong order |
| DEC-8.07/m2 | forgot the point in the product | got a place value wrong, often by losing the point |
| DEC-8.07/m3 | counted too few decimal places in the product | put the point or the rounding in the wrong place |
| DEC-R.01/m3 | wrote zeros after the point and kept the same number | kept the same number, so the point did not move |
| FRAC-7.01/m1 | compared the tops and the bottoms (3 is more than 2, 5 is more than 3) without a common bottom | used the tops and bottoms as written, without making the pieces the same size |
| FRAC-7.01/m2 | rewrote both correctly but picked the smaller top | picked the wrong fraction, or put the fractions in the wrong order |
| FRAC-7.01/m3 | worked out how much bigger instead of which is bigger | mixed up which is bigger with how much bigger |
| FRAC-7.01/m4 | cross-multiplied (2 × 5) and typed the product | typed a whole number from the working instead of a fraction |
| FRAC-7.02/m3 | rescaled one fraction but left the other with its old top | rescaled one fraction but left another with its old top |
| FRAC-7.03/m2 | found 12 but did not rescale the tops (5 − 1 = 4) | did not change the tops to match the common bottom |
| FRAC-7.03/m3 | rescaled 5/6 to 10/12 but left 1/4 as 1/12 | changed the top of one fraction but not the other |
| FRAC-7.03/m4 | added the tops instead of subtracting | added instead of subtracting |
| FRAC-7.06/m1 | multiplied the whole parts and left the fractions out | multiplied the whole parts on their own, not together with the fractions |
| FRAC-7.07/m1 | did not flip (wrote the same number) | did not flip (used the same number again) |
| FRAC-7.07/m3 | took 1 minus the fraction (the other part of a whole) | took the fraction away from one (the other part of a whole) |
| FRAC-7.07/m4 | put 1 over the top only instead of swapping both numbers | did not swap both the top and the bottom |
| FRAC-8.01/m1 | flipped only the fraction part 3/5 and dropped the whole | flipped only the fraction part and dropped the whole number |
| FRAC-8.01/m2 | converted to an improper fraction but did not flip | did not flip the number |
| FRAC-8.01/m3 | built the improper fraction as (2 × 3 + 5)/5 | built the improper fraction wrongly: multiplied the whole number by the top, then added the bottom |
| FRAC-8.01/m4 | added the whole to the top, (2 + 3)/5 = 1, then flipped | added the whole number to the top, then flipped |
| FRAC-8.01/m7 | flipped the number being divided (6) instead of the number divided by | flipped the number being divided instead of the number divided by |
| FRAC-8.02/m1 | did the + before the ×: worked left to right, (2/3 + 1/2) × 3/4 | did an add or take away before the times or divide |
| FRAC-8.02/m2 | worked 1/2 × 3/4 correctly, then added 2/3 + 3/8 by adding tops and adding bottoms | added two fractions by adding the tops and adding the bottoms |
| FRAC-8.02/m3 | turned the × into a ÷, or divided the wrong way round: did 3/4 ÷ 1/2 instead of 1/2 × 3/4 | turned a times into a divide, or divided the wrong way round |
| FRAC-8.02/m4 | multiplied 1/2 × 3/4 and stopped, forgetting to add 2/3 | did the times or divide part and stopped |
| FRAC-8.02/m5 | grouped a - b + c as a - (b + c): took away 2 and 1/4 together | took away the last two amounts together |
| FRAC-8.02/m6 | did the ÷ as a ×: forgot to flip the second fraction | did the divide as a times: did not flip the second fraction |
| FRAC-8.02/m7 | found the common bottom 24 but did not rescale the tops: (2 + 3)/24 | found the common bottom but did not change the tops |
| FRAC-8.03/m5 | NEW | did not round down to full plots |
| INT-8.01/m3 | added the amounts, then put a minus on the total | added the two amounts, then put a minus sign on the total |
| INT-8.01/m4 | used only the debt and forgot the money she has | used only one of the two amounts |
| INT-8.01/m5 | used only the money she has and forgot the debt | used only one amount and left out what happens next |
| INT-8.02/m1 | thought −5 is bigger than −2 because 5 is bigger than 2 | thought a number below zero is bigger because its size is bigger |
| INT-8.02/m2 | picked the number with the smallest size, ignoring signs | looked at the sizes and ignored the signs |
| INT-8.02/m3 | read the line from the right and chose the largest | read the line from the wrong end, or moved the wrong way |
| INT-8.02/m4 | dropped the minus sign on −5 and wrote it as 5 | dropped or ignored a minus sign |
| INT-8.02/m5 | combined the sizes the wrong way: added them when both numbers are on the same side of 0, or gave only one of the sizes | added or took away the sizes the wrong way, or gave only one size |
| INT-8.03/m1 | ignored the minus and started at +5 | ignored the minus sign on the first number |
| INT-8.03/m2 | moved left for the 3, so both moves went left | moved the wrong way for the number you add |
| INT-8.03/m3 | found the gap 5 − 3 = 2 and wrote it without the sign | found the size but left off the minus sign |
| INT-8.03/m4 | counted the starting dot as step 1, so moved only 2 steps | counted the starting dot as a step, so moved one step too few |
| INT-8.04/m1 | treated it as 4 − 3, or moved right from −3 | moved the wrong way for the number you take away |
| INT-8.04/m2 | ignored the minus on 3 and worked out 3 − 4 | ignored the minus sign on the first number |
| INT-8.04/m3 | added the sizes 3 + 4 and lost the sign | added the two sizes and lost the sign |
| INT-8.04/m4 | counted the starting dot as step 1, so moved only 3 steps | counted the starting dot as a step, so moved one step too few |
| INT-9.01/m1 | read − (−3) as −3, so 4 − 9 − 3 | read taking away a negative as plain take away |
| INT-9.01/m2 | added all the sizes, 4 + 9 + 3 | added all the sizes and ignored the signs |
| INT-9.01/m3 | swapped 4 − 9 to 9 − 4 = 5, then took away 3 | found the gap between the first two sizes and ignored their signs |
| INT-9.01/m4 | swapped 4 − 9 to 9 − 4 = 5, then added 3 | found the gap between the first two sizes, ignored their signs, then carried on |
| INT-9.03/m1 | two negatives stay negative | got the sign wrong where two signs were the same |
| INT-9.03/m2 | took the sizes away, 56 − 7, instead of dividing | took the sizes away instead of dividing |
| INT-9.03/m4 | worked out (−56) − (−7) by mixing up the signs | subtracted instead of dividing |
| INT-9.04/m1 | wrong order: worked left to right (3 + 2 = 5, then 5 × (−4)), or ignored the brackets | did the steps in the wrong order, or ignored the brackets |
| INT-9.04/m2 | got the sign of the × or ÷ answer wrong: 2 × (−4) came out as +8, so 3 + 8 | used the wrong sign on one number or one part |
| INT-9.04/m3 | got −8, then did 8 − 3 and dropped the sign | dropped the minus sign on the last step |
| INT-9.04/m4 | got −8, then added the sizes, 3 + 8, and kept minus | added the sizes and put a minus sign on the total |
| POW-7.01/m1 | multiplied the number by the index (7 × 2) | multiplied the number by the index |
| POW-7.01/m2 | added the number and the index (7 + 2) | added the number and the index |
| POW-7.01/m4 | used the multiplication fact one row down (7 × 6) | used the multiplication fact one row down |
| POW-7.02/m6 | squared only the whole part of a mixed number | did not turn the whole mixed number into one fraction correctly |
| POW-7.03/m1 | multiplied the number by 2 instead of squaring it | doubled the number instead of squaring it |
| POW-8.01/m1 | squared the table number but multiplied by 10 only | squared the table number but multiplied by ten only |
| POW-8.01/m3 | read row 4.7 and column 3 instead of row 4.3 and column 7 | read the wrong row and column, with two digits swapped |
| POW-8.01/m12 | said 10 times because the side is 10 times longer | said ten times because the side is ten times longer |
| POW-8.02/m3 | pressed x² where the root key was wanted | pressed the square key where the root key was wanted |
| POW-9.01/m1 | multiplied the base by the index (7 × 3) | multiplied the base by the index |
| POW-9.01/m3 | multiplied the square by itself (49 × 49) | multiplied the square by itself |
| POW-9.01/m4 | added the base and the index (7 + 3) | added the base and the index |
| POW-9.01/m7 | cubed the number in front as well, (2x)³ | cubed the number in front as well |
| POW-9.02/m1 | divided the number by 3 | divided the number by three |
| POW-9.02/m2 | kept each prime once and ignored the indices (2 × 3) | kept each prime once and ignored the indices |
| POW-9.02/m3 | halved the indices, as for a square root (2³ × 3) | halved the indices, as for a square root |
| POW-9.02/m4 | worked out 2² and dropped the 3 | left out the last prime |
| POW-9.02/m5 | squared the 2 and the 3 instead of dividing the indices (2² × 3²) | gave each prime the index two |
| POW-9.02/m6 | forgot that 1 litre is 1000 cm³, so the edge is in the wrong unit | did not change the litres into cubic centimetres, so the edge is in the wrong unit |
| POW-9.02/m7 | changed litres to cm³ but stopped before the cube root | changed the litres into cubic centimetres but stopped before the cube root |
| POW-9.02/m11 | multiplied the new edge by 3 instead of cubing it | multiplied the new edge by three instead of cubing it |
| POW-9.03/m1 | multiplied the base by how many there are (3 × 5) | multiplied by how many there are |
| POW-9.03/m2 | swapped the base and the index | put the numbers in the wrong places |
| POW-9.03/m3 | counted the × signs instead of the 3s | counted the × signs instead of the copies |
| POW-9.04/m3 | turned the added index into a coefficient | turned the added index into a number in front |
| POW-9.04/m5 | read a power as base × index | read a power as base times index |
| POW-9.04/m8 | forgot a letter on its own has index 1 | forgot that a letter on its own has index one |
| POW-9.04/m10 | used the total index as the missing one | used only one of the indices as the answer |
| POW-9.05/m3 | subtracted the other way round (3 − 7) | worked the wrong way round |
| POW-9.05/m4 | subtracted correctly but dropped the base | gave a number without the base |
| POW-9.06/m1 | added the indices (2 + 5) | added the indices |
| POW-9.06/m2 | worked out 2⁵ instead of 2 × 5 | raised the inside index to the outside index |
| POW-9.06/m3 | worked out 5² instead of 2 × 5 | raised the outside index to the inside index |
| POW-9.06/m4 | multiplied the indices but wrote the answer as a coefficient | multiplied the indices but did not finish the answer |
| POW-9.07/m1 | took a number to the power 0 as 0 | took something to the power zero as zero |
| POW-9.07/m2 | ignored the 0 index and kept the base (3 × 2 + 4) | ignored the zero index and kept the base |
| POW-9.07/m3 | spread the 0 over 3 × 2, giving (3 × 2)⁰ = 1, and then added 1 | let the power zero cover more than it should |
| POW-9.07/m4 | found 3 × 2⁰ = 3 and dropped the + 4⁰ | left out one part of the sum |
| POW-9.08/m1 | worked out 2⁴ and ignored the minus (no flip) | ignored the minus in the index and did not flip |
| POW-9.08/m3 | worked out 2 × 4 = 8 for the bottom instead of 2⁴ | multiplied the base by the index instead of using copies |
| POW-9.08/m4 | multiplied the base by the negative index (2 × −4) | multiplied by the negative index |
| POW-9.09/m3 | swapped top and bottom: square root first, then cubed | mixed up the top and the bottom of the index |
| POW-9.09/m4 | read the fraction index as "two thirds of" the number | read the fraction index as a fraction of the number |
| POW-9.10/m1 | wrote 0.001 as 10³ (lost the minus) | got the sign of a log wrong |
| POW-9.10/m2 | counted the zeros after the point (two) | counted only the zeros after the decimal point |
| POW-9.10/m4 | took the reciprocal of the log instead of a negative index | wrote one over the index instead of the index |
| RATIO-8.02/m1 | wrote the part over the other part instead of over the whole | mixed up one part out of the whole group with one part compared to the other part |
| RATIO-8.02/m4 | put the whole on top instead of the part | put the whole group where one part belongs |
| RATIO-9.03/m3 | stopped at the share of the job done in one hour and did not flip it | stopped at the share of the job and did not turn it into what was asked |
| RATIO-R.01/m1 | multiplied the amount by the percentage number and never divided by 100 | multiplied the amount by the percentage number and never divided by a hundred |
| RATIO-R.01/m2 | wrote the percentage as 0.0p instead of p/100, so the answer came out ten times too small | wrote the percentage with the decimal point in the wrong place |
| WHL-7.02/m1 | left out the zero that holds the hundred thousands place | missed a zero or a part of the number |
| WHL-7.02/m2 | wrote 26 thousand as 260 thousand | put an extra zero in the number |
| WHL-7.02/m3 | added 26 and 8 as plain numbers, ignoring thousand | lost the value of a group, or used the wrong group |
| WHL-7.02/m4 | put the 8 in the tens place instead of the ones | put digits in the wrong places in the last group |
| WHL-7.03/m1 | cut the number off and never rounded up | did not finish a step, or cut the number off without rounding up |
| WHL-7.03/m2 | rounded to the nearest million, the wrong place | used the wrong place or the wrong number |
| WHL-7.03/m3 | rounded to the nearest ten thousand, the wrong place | used the wrong place value |
| WHL-7.03/m4 | rounded to the nearest thousand, the wrong place | used a place that is too small, or added a wrong amount |
| WHL-7.04/m1 | stopped after the total and never did the last step (here: dividing into bags) | stopped early and did not do the last step |
| WHL-7.04/m2 | left out one of the numbers (here: the 18 days) and divided one day by 90 | left out one of the numbers or one of the steps |
| WHL-7.04/m3 | used the wrong operation: divided 4,500 by 18 (or added) instead of multiplying | used the wrong operation |
| WHL-7.04/m4 | divided by 9 instead of 90, losing a zero | made a mistake with the zeros when dividing |
| WHL-7.04/m5 | multiplied by the size of one bag instead of dividing into bags | multiplied instead of dividing |
| WHL-7.05/m1 | kept adding the first term, 4 | used the first term instead of the gap |
| WHL-7.05/m2 | guessed doubling without testing it | used a rule without testing it, such as doubling |
| WHL-7.05/m3 | let the gap grow each time (8, then 9) | let the gap grow each time |
| WHL-7.05/m4 | jumped a whole gap twice, skipping a term | counted one step too many or too few |
| WHL-7.06/m1 | mixed up the two cases: added 2 to an odd number (or 1 to an even number) | took the wrong step or left one number out |
| WHL-7.06/m2 | went to the even number below, not after | went to the wrong side of the number |
| WHL-7.06/m5 | looked at the first digit, saw it was even, and kept the number | kept a number already given instead of finding a new one |
| WHL-7.06/m6 | used a wrong sum rule, for example odd + odd = odd | used a wrong odd and even rule |
| WHL-7.08/m1 | thought a number divisible by 5 must end in 0, mixing 5 with 10 | mixed up the test for five with the test for ten |
| WHL-7.08/m2 | used the test for 2 when the question asked about 5 or 10 | used the test for two when the question asked about five or ten |
| WHL-7.08/m3 | added 5 to the number instead of moving to the next multiple | added to or took from the number instead of finding the next one that passes |
| WHL-7.09/m1 | used the test for 3 when the question asked about 9 | used the test for three when the question was about nine |
| WHL-7.09/m4 | subtracted the test number from the digit sum instead of building up to the next multiple | took the test number away from the digit sum instead of using the right multiple |
| WHL-7.09/m5 | looked only at the last digit, using the test for 2 or 5 | looked only at the last digit |
| WHL-7.10/m1 | saw the last two digits pass the test for 4 and stopped, so called the number divisible by 8 | saw that the end passed the test for four and stopped there |
| WHL-7.10/m3 | put the digit 4 because the question was about the test for 4 | put in the digit four from the name of a test |
| WHL-7.10/m4 | put the digit 8 because the question was about the test for 8 | put in the digit eight from the name of a test |
| WHL-7.10/m6 | cut off the wrong number of digits, taking two for 8 or three for 4 | cut off the wrong number of digits |
| WHL-7.10/m7 | used the test for 4 when the question was about 8, or the test for 8 when it was about 4 | used the test for four instead of eight, or eight instead of four |
| WHL-7.11/m2 | picked the biggest even digit and never added the digits | checked for an even digit only and did not add the digits |
| WHL-7.11/m3 | thought the last digit must be 6 | thought the number must end in six |
| WHL-7.11/m4 | found the digit for the test for 3 and forgot the even check | used only the test for three |
| WHL-7.11/m5 | took 0 as even and "divisible by everything" without adding the digits | answered zero without checking both tests |
| WHL-7.12/m1 | added all the digits and looked for a multiple of 11 | added all the digits, as in a digit sum test |
| WHL-7.12/m3 | used the test for 3 | used the test for three |
| WHL-7.13/m2 | left the composite 4 unsplit | left a factor that is not a prime |
| WHL-7.13/m3 | dropped the 11 | dropped one of the primes |
| WHL-7.13/m4 | started at 3 and stopped | started at three and stopped |
| WHL-7.14/m1 | took the highest powers, which gives the LCM | took the highest powers, which is for the LCM |
| WHL-7.14/m2 | multiplied the two numbers | multiplied the numbers |
| WHL-7.14/m3 | kept each shared prime once (2 × 3) and ignored the powers | did not use the lowest power of each shared prime |
| WHL-7.16/m1 | found the LCM instead of the GCD | mixed up the GCD and the LCM |
| WHL-7.16/m2 | multiplied the two amounts together | multiplied the two numbers together |
| WHL-7.16/m3 | kept one shared prime and lost another | lost a prime or a power |
| WHL-7.16/m4 | gave the amount in each group, not the number of groups | answered a different question from the one asked |
| WHL-7.16/m5 | added the two amounts | added the two numbers |

## Drawn parts on RATIO-8.05 screen 5 (shared code)

- `frontend/src/components/learner/lessonplayer/TileParts.tsx`: a line made only of `[A] [B]` markers is now drawn as equal boxes. Before, learners saw the raw text "[A] [A] [B] [B] [B]".
- `frontend/src/components/learner/lessonplayer/tile.css`: styles for those boxes (first letter filled yellow, the rest outlined).
- Every player-data file was searched for similar raw markers; this was the only one a learner could see.

## Display and wording pass (same branch, after the render scan)

Shared code:

| File | What |
|---|---|
| frontend/src/pages/learner/player/mathFraction.ts | new `splitRaised`: powers still written with ^ (a^n, 10^?, 16^(1/2), (a^m)^n) are drawn raised; a fraction keeps a raised bottom (1/5²); bottoms up to 9 digits |
| components/learner/lessonplayer: mathFraction.tsx, handwritten.tsx, tile.css | `Fx`, `fractionNodes`, `Hand` and `splitDigits` use it (`.tl-sup`) |
| ReadAid.tsx (`GlossLine`) | draws stacked fractions and powers; a mixed number or a bracketed power stays one animated word |
| IDoScreens, FeedbackSheet, LessonPlayer, celebrations/RoundMoments | the same helper on the question line, right-answer title, step labels, round-done answers |
| TileParts.tsx, tile.css, IDoScreens.tsx | a fraction written in pieces on the card ("2/" "3", "1" "/" "2", "10" "/15") is drawn stacked with each number still tappable; a note on the bottoms sits underneath; a fraction used as an index is no longer cut off |
| backend/question-generation/lib/answers.js, export-player.js | "as a mixed number" / "a fraction" / "as a decimal" (in the question or its instruction line) make that form required; another equal form gets the existing nudge |

Lessons: claims reworded (FRAC-7.05 s4, FRAC-7.08 s12, FRAC-7.09 s4); questions made answerable (WHL-7.16 s9-s11); lines that gave the answer away removed (INT-8.01 s16, INT-8.02 s11, INT-9.01 s12); DEC-8.01/m5 hint; lesson .md mistake tables now use the new "did" wording.

One new mistake id: POW-7.05/m17 "gave one side instead of the distance round" (replaces m9 on the distance-round parts of t-std-two-parts and t-exam-carpet). No id renamed or removed.

After checking the changed screens in the player, `frontend/src/components/learner/lessonplayer/tile.css` was adjusted: more room under a stacked fraction for its handwritten note, raised numbers set a little lower, and the raised index keeps its small size on practice questions (16^(1/2) was drawing full size over the words above it).

## Four drawing and wording faults (shared code)

- `mathFraction.ts`, `mathRuns.ts`, `ReadAid.tsx`: a number written with a space or comma (100 000, 1,000) stays one number under a fraction bar. POW-9.10 screen 10 had drawn 1/100 000 as 1/100 followed by 000.
- `mathFraction.ts`, `mathFraction.tsx`, `handwritten.tsx`, `TileParts.tsx`, `tile.css`: brackets round one stacked fraction are as tall as the fraction.
- `tile.css`: more room over a fraction index on practice questions, and handwritten notes now sit below a tappable stacked fraction.
- `INT-9.01.screens.json` (re-exported): the rule on screen 12 is now "Adding two negatives: the answer stays negative. Multiplying two negatives: the answer is positive."

## Two feedback lines

- `INT-9.01.screens.json` (re-exported): screen 12 feedback now says "Multiplying two negatives gives a positive answer."
- `mathFraction.ts`, `mathRuns.ts` (shared): a fraction with a power on the top or bottom (3²/5², 1/aⁿ, 1/2⁴) is drawn stacked and whole.
