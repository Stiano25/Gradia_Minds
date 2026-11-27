// Grade 2 teaching ways, one entry per step (source: the "Grade 2 teaching ways" design doc, 15 Nov 2026). Data only.
// Same shape as waysGrade1.js: three ways per step (A move things, B drawing of the structure, C story or real life), each mapped to a
// template and mode (drag: match|sort|group|build  tap: count|pick|build  draw: ring|line  story: drag|tap). `idea` is the doc text for that way.
// `hard` = knobs that make it harder with the SAME skill. `stepBack` = earlier steps to go to after 3 misses. `wrong` = what each named wrong answer means.
// Not read by the path rules yet. A step only declares `ways` (rules/path.js) once the lesson UI reports the way of every round.

const W = (template, mode, idea) => ({ template, mode, idea });

export const WAYS_GRADE_2 = {
  "2C1": {
    ways: {
      A: W("drag", "build", "Tie loose sticks into bundles of ten. Build 67 as 6 bundles and 7 singles. Ten bundles snap into one hundred crate."),
      B: W("draw", "line", "Rods and cubes on a tens-and-ones mat. Shade 67 cells on a hundred chart, ten cells to a row."),
      C: W("story", "drag", "A pack of 100 straws sold in tens. Ten 10-shilling coins make a 100-shilling note."),
    },
    hard: ["numbers up to exactly 100", "\"use the fewest pieces\"", "a messy pile where the child makes the bundles first", "no counter showing"],
    stepBack: ["1W3", "1C8"],
    wrong: [
      { when: "76 built for 67", means: "tens and ones are swapped" },
      { when: "counting bundles as single items", means: "a ten is not yet seen as one group of ten" },
      { when: "stopping at 99", means: "the hundred is not yet formed" },
    ],
  },
  "2C2": {
    ways: {
      A: W("drag", "build", "A group of objects appears. The child drops digit cards into a tens spot and a ones spot to write the numeral."),
      B: W("draw", "line", "Blocks on a tens-and-ones chart, pick the numeral. The hundred chart with the child tapping the matching cell."),
      C: W("story", "drag", "Bus numbers, page numbers, price tags, a shirt number on a football team."),
    },
    hard: ["close choices (67, 76, 66, 77)", "100 itself", "no objects, only a quantity in words from the text bubble", "larger range of numbers mixed"],
    stepBack: ["1W6", "2C1"],
    wrong: [
      { when: "76 for 67", means: "digit order is reversed" },
      { when: "106 for 16", means: "tens and ones are written one after the other" },
      { when: "reading 100 as \"ten zero\"", means: "the hundred is not yet a unit" },
    ],
  },
  "2W1": {
    ways: {
      A: W("drag", "group", "The app climbs up and down a hill of 100 steps. The child taps the next or previous step."),
      B: W("draw", "line", "Number line and hundred chart with a marker that moves forward or backward."),
      C: W("story", "drag", "Counting up the days of a school term, counting down the days to a holiday."),
    },
    hard: ["start anywhere", "cross the tens in both directions", "\"two numbers after 79\"", "unmarked line with only the ends labelled"],
    stepBack: ["1W1", "1W2"],
    wrong: [
      { when: "79 then 70", means: "the tens bridge is not held" },
      { when: "going the wrong way", means: "before and after are confused" },
      { when: "off by one", means: "a step is skipped or repeated" },
    ],
  },
  "2W2": {
    ways: {
      A: W("drag", "group", "Trade up: ten tens snap into one hundred flat. Trade down: tap a hundred and it breaks into ten tens."),
      B: W("tap", "pick", "Blocks and a hundreds-tens-ones chart. Tap a digit to see its worth."),
      C: W("story", "drag", "Money: notes of 100, coins of 10 and 1. A ream of 100 pages split into packs of 10."),
    },
    hard: ["zeros in the middle (305)", "what the 4 in 349 is worth", "many trades", "trade down more than once", "a distractor with swapped digits"],
    stepBack: ["1W5"],
    wrong: [
      { when: "calling the 4 in 349 \"four\"", means: "digits are read as counting numbers. Forgetting zero as a place holder gives 35 for 305" },
      { when: "mixing up hundreds and tens", means: "the column order is not held" },
    ],
  },
  "2W3": {
    ways: {
      A: W("drag", "build", "Build 346 from blocks, then slide the blocks apart into 300 and 40 and 6."),
      B: W("tap", "pick", "Sliding place-value cards (300, 40, 6) that stack into 346. A chart with expanded and compact forms side by side."),
      C: W("story", "drag", "A bag of 346 beans: 3 sacks of 100, 4 bags of 10, 6 loose. Pay 346 shillings with notes and coins."),
    },
    hard: ["zeros (305)", "parts out of order (6 + 300 + 40)", "a missing part (300 + ? + 6 = 346)", "a stack that is almost right (one wrong part)"],
    stepBack: ["2W2"],
    wrong: [
      { when: "3406 for 300 + 40 + 6", means: "parts are joined as digits instead of added" },
      { when: "364 for 346", means: "tens and ones are swapped" },
      { when: "dropping a zero", means: "the empty place is not held" },
    ],
  },
  "2W4": {
    ways: {
      A: W("drag", "group", "Two towers of blocks. Drag a mouth between them: it opens toward the bigger one. Tap the bigger tower."),
      B: W("draw", "line", "Hundreds, tens, ones chart side by side. The child compares hundreds first, then tens, then ones. Both numbers marked on a number line."),
      C: W("story", "drag", "Two shop prices, who walked further, who saved more."),
    },
    hard: ["same hundreds, same tens (456 and 465)", "different lengths (99 and 101)", "equals sign", "order three numbers", "write the sign"],
    stepBack: ["1W8"],
    wrong: [
      { when: "picking by the ones digit", means: "place order is ignored" },
      { when: "right bigger number but wrong sign direction", means: "the sign shape is not understood (record separately)" },
      { when: "choosing the longer number every time", means: "digit count is used as a rule even when it should not be" },
    ],
  },
  "2W5": {
    ways: {
      A: W("drag", "build", "Drag letter tiles to spell the word under a quantity. Early rounds give only the needed letters."),
      B: W("tap", "pick", "Match cards: numeral, dots, word. Words on a ten frame."),
      C: W("story", "drag", "A recipe card, a market sign, a note from the app."),
    },
    hard: ["spare letters", "tricky words (thirteen, fifteen, eighteen, twelve)", "word to numeral", "close spellings"],
    stepBack: ["1W7", "1W4"],
    wrong: [
      { when: "thirteen and thirty mixed", means: "the endings \"teen\" and \"ty\" are not separated" },
      { when: "fiveteen", means: "the exception is not remembered" },
      { when: "right only with letters supplied", means: "recall is missing" },
    ],
  },
  "2W6": {
    ways: {
      A: W("drag", "match", "A child hops along a path, landing every 2, 5 or 10. Each landing lights up. Real groups: shoes in pairs, fingers in fives, coins of 10."),
      B: W("draw", "line", "Number line with jump arcs. Hundred chart with landing cells highlighted so the pattern shows."),
      C: W("story", "drag", "Counting shoes of a family, fingers on a group of children, 10-shilling coins in a jar."),
    },
    hard: ["start away from zero", "backward", "\"will the hopper land on 17?\"", "the sixth landing", "mix of 2 and 5 patterns"],
    stepBack: ["1W1"],
    wrong: [
      { when: "counting by ones", means: "the jump is not held" },
      { when: "mixing step 5 and step 10", means: "the pattern is not distinguished" },
      { when: "losing the pattern at the tens bridge", means: "counting by tens carries over" },
    ],
  },
  "2W7": {
    ways: {
      A: W("drag", "group", "Stepping stones with a missing stone. Patterns by 1, 2, 5 and 10."),
      B: W("draw", "line", "Hundred chart and number line with gaps and jump arcs."),
      C: W("story", "drag", "House numbers on one side of a street, a missing ticket in a row."),
    },
    hard: ["gap near the start", "two gaps", "backward patterns", "step size must be found", "a gap across the tens bridge"],
    stepBack: ["2W6", "1W9"],
    wrong: [
      { when: "giving the next number only", means: "the step is ignored" },
      { when: "giving the previous number", means: "direction is mixed" },
      { when: "wrong step size", means: "two terms were compared wrongly" },
    ],
  },
  "2F1": {
    ways: {
      A: W("drag", "group", "Draw a cut across a chapati. Only a cut that makes equal parts is kept; an unequal cut wobbles and the app asks the child to try again. Then hand the parts to friends so each gets the same."),
      B: W("tap", "pick", "Shapes already cut into parts: tap the ones where the parts are equal. Strips of paper split in different ways."),
      C: W("story", "drag", "Share a mango, a field or a cake between friends. \"Is it fair?\""),
    },
    hard: ["more parts (2, 3, 4)", "different shapes (circle, rectangle, triangle)", "a diagonal cut that is still equal", "parts that look different but are equal", "parts that look similar but are unequal"],
    stepBack: ["1C9", "1C2"],
    wrong: [
      { when: "judging equal by the number of parts, not their size,", means: "size is not looked at" },
      { when: "always cutting through the middle", means: "other equal cuts are not seen" },
    ],
  },
  "2F2": {
    ways: {
      A: W("drag", "group", "Fold or cut a shape into two equal parts. Shade one. Rotate the shape and ask again."),
      B: W("tap", "pick", "A strip with two parts, one shaded. Tap the shapes where exactly one half is shaded."),
      C: W("story", "drag", "Half a mango, half a bottle of juice, half a chapati to share."),
    },
    hard: ["shape turned sideways", "diagonal halves", "two unequal parts shaded as a trap", "half of a different kind of whole (a line, a circle, a square)"],
    stepBack: ["2F1"],
    wrong: [
      { when: "calling any two parts \"halves\"", means: "equal size is not required in the child's rule" },
      { when: "calling the larger part \"the half\"", means: "whole and part are mixed" },
    ],
  },
  "2F3": {
    ways: {
      A: W("drag", "group", "Fold or cut a shape twice into 4 equal parts. Shade one. Combine two quarters into a half."),
      B: W("tap", "pick", "Strips with 4 parts. Compare a half strip against two quarter strips."),
      C: W("story", "drag", "A watermelon shared among 4 children. A chapati folded twice."),
    },
    hard: ["quarters in different shapes", "\"half of a half\"", "three of four shaded", "rotated shapes", "a trap with 4 unequal parts"],
    stepBack: ["2F2"],
    wrong: [
      { when: "calling any one of four parts a quarter", means: "equal size is dropped" },
      { when: "mixing up half and quarter", means: "the number of parts is not tied to the name" },
    ],
  },
  "2A1": {
    ways: {
      A: W("drag", "group", "A full ten frame with 8 counters and 5 more waiting. Drag 2 across to fill the frame, then see 10 and 3."),
      B: W("draw", "line", "Two ten frames and an arrow for the move. Number line: jump to 10, then the rest."),
      C: W("story", "drag", "An egg tray of 10, a row of 10 seats in a matatu, a shelf of 10 books."),
    },
    hard: ["addends further from 10 (7 + 6)", "the bigger number second", "frame hidden", "the amount to move must be found"],
    stepBack: ["1A1", "1W4"],
    wrong: [
      { when: "counting all one by one", means: "the strategy is not used" },
      { when: "moving the wrong amount", means: "\"how far to ten\" is missing" },
      { when: "forgetting the leftover", means: "the second step is dropped" },
    ],
  },
  "2A2": {
    ways: {
      A: W("drag", "group", "Bundles and singles. Join the extra ones to the loose ones; bundles stay put."),
      B: W("draw", "line", "Column board with tens above tens and ones above ones. Hundred chart jump to the right."),
      C: W("story", "drag", "Coins of 10 and 1 in a wallet, plus a few more 1-shilling coins."),
    },
    hard: ["bigger tens", "the 1-digit number first", "word problem", "no picture", "ones sum up to 9 but never cross 10"],
    stepBack: ["1A6", "2W2"],
    wrong: [
      { when: "34 + 5 = 84", means: "the added number goes to the tens digit" },
      { when: "leaving out the tens", means: "they are forgotten" },
    ],
  },
  "2A3": {
    ways: {
      A: W("drag", "group", "Ten loose ones snap into a new bundle. 38 + 5: join the ones, ten of them become a bundle, count the bundles."),
      B: W("draw", "line", "Number line: 38 to 40 to 43. Column board with the carried ten shown above the tens."),
      C: W("story", "drag", "A child has 38 shillings and gets 5 more. Ten 1-shilling coins can be swapped for one 10-shilling coin."),
    },
    hard: ["the ones make exactly 10 (38 + 2)", "the sum crosses to 100 (93 + 7)", "the 1-digit number comes first", "no picture", "word problem"],
    stepBack: ["2A2", "2A1"],
    wrong: [
      { when: "313 for 38 + 5", means: "both digits of 13 are written" },
      { when: "33", means: "the carried ten is forgotten" },
      { when: "88", means: "the 5 was added to the tens" },
    ],
  },
  "2A4": {
    ways: {
      A: W("drag", "group", "Three groups merge. The child looks for two that make ten first, then adds the third."),
      B: W("draw", "line", "A ten frame in three colours. A number line with three jumps."),
      C: W("story", "drag", "Three baskets of mangoes brought to a stall."),
    },
    hard: ["ten-making pair apart from each other (7 + 5 + 3)", "no picture", "word problem with three numbers", "larger sums up to 20"],
    stepBack: ["1A5", "2A1"],
    wrong: [
      { when: "adding only two numbers", means: "a group is dropped" },
      { when: "giving a partial total", means: "the last add is skipped" },
    ],
  },
  "2A5": {
    ways: {
      A: W("drag", "group", "Two sets of bundles and singles. Bundles join bundles, singles join singles."),
      B: W("draw", "line", "Column board: tens with tens, ones with ones. Hundred chart double jump (jump 20, then 3)."),
      C: W("story", "drag", "Two baskets of eggs, two piles of coins."),
    },
    hard: ["bigger numbers", "sums close to 99", "the second number split into tens and ones", "no picture", "word problem"],
    stepBack: ["2A2", "1A7"],
    wrong: [
      { when: "23 + 14 = 27", means: "only the ones were added" },
      { when: "A sum that lines up the digits wrongly", means: "place value is not used" },
      { when: "joining the numbers (2314)", means: "digits are treated as text" },
    ],
  },
  "2A6": {
    ways: {
      A: W("drag", "group", "The ones overflow past ten: snap ten ones into a bundle and move it across to the tens."),
      B: W("draw", "line", "Column board with a small \"1\" carried above the tens. Number line: jump the tens, then the ones to the next ten."),
      C: W("story", "drag", "Two shops' takings, two stalls' eggs."),
    },
    hard: ["sum exactly 100", "the ones sum 10 to 18", "carried ten makes the tens sum cross 10 as well", "no picture"],
    stepBack: ["2A3", "2A5"],
    wrong: [
      { when: "forgetting the carry (answer 10 less)", means: "the new ten is not added" },
      { when: "writing 13 in the ones place", means: "the carry is not split off" },
    ],
  },
  "2A7": {
    ways: {
      A: W("drag", "build", "Stepping stones with equal jumps and a missing stone. Another form: 24 plus a hidden number equals 37, and the child builds the hidden part."),
      B: W("draw", "line", "Hundred chart with jump arcs. A number line where the jump to find is drawn dotted."),
      C: W("story", "drag", "Saving a fixed amount every week. A plant growing the same amount each day."),
    },
    hard: ["jumps other than 10 (2, 5, 20)", "two gaps", "gap at the start", "the jump size must be found", "the missing part crosses a ten"],
    stepBack: ["2A5", "1A8"],
    wrong: [
      { when: "continuing by 1", means: "the jump size is not seen" },
      { when: "subtracting", means: "the operation is read wrongly" },
      { when: "A wrong carry in the missing part", means: "regrouping is the real gap" },
    ],
  },
  "2S1": {
    ways: {
      A: W("drag", "group", "Bundles and singles. Drag away tens from tens and ones from ones; count what is left."),
      B: W("draw", "line", "Column board with tens above tens and ones above ones. Count back on a hundred chart."),
      C: W("story", "drag", "A child has 47 shillings and spends 23. A crate of 58 mangoes loses 31."),
    },
    hard: ["larger numbers", "a 1-digit number taken from a 2-digit one", "word problem", "no picture", "the ones digit on top never smaller"],
    stepBack: ["1S4", "2W2"],
    wrong: [
      { when: "adding instead (47 + 23)", means: "the sign is read wrongly" },
      { when: "answering with only the ones", means: "the tens are dropped" },
      { when: "taking away tens from the ones", means: "place value is crossed" },
    ],
  },
  "2S2": {
    ways: {
      A: W("drag", "group", "Put 3 bundles into a jar, take 3 out. Back where it started. Then a different amount."),
      B: W("tap", "pick", "A fact triangle with three 2-digit numbers. The child picks the sentences it can make."),
      C: W("story", "drag", "Checking change at a shop: if I paid 100 and got 35 back, I spent 65 because 65 + 35 = 100."),
    },
    hard: ["check a given answer by adding (\"The app says 47 − 20 = 27, is it right?\")", "missing-number forms", "larger numbers", "no picture"],
    stepBack: ["1S5", "2A5"],
    wrong: [
      { when: "repeating the same subtraction to check", means: "the add-back idea is missing" },
      { when: "accepting any answer as right", means: "checking is not understood" },
    ],
  },
  "2S3": {
    ways: {
      A: W("drag", "group", "60 − ? = 35. Start from the 35 pile and add bundles until it reaches 60. The added amount is the answer."),
      B: W("draw", "line", "Number line count-up arcs (35 to 40 to 60). A bar with the missing part hidden."),
      C: W("story", "drag", "Pay with a 100-shilling note for something that costs 65: how much change?"),
    },
    hard: ["crossing tens", "missing first number (? − 24 = 31)", "missing result position varies", "no picture"],
    stepBack: ["2S2", "1S5"],
    wrong: [
      { when: "adding the two numbers given", means: "the hidden part is not seen" },
      { when: "off by one when counting up", means: "the start was counted as a step" },
    ],
  },
  "2S4": {
    ways: {
      A: W("drag", "group", "Stepping stones going down in equal jumps with one missing. Drag the right number."),
      B: W("draw", "line", "Hundred chart moving upward with highlighted cells; number line arcs going back."),
      C: W("story", "drag", "A jar of 100 shillings spent 10 at a time; a candle burning down by the same amount."),
    },
    hard: ["jumps of 2, 5, 20", "gap at the start", "two gaps", "the jump size must be found"],
    stepBack: ["2S1", "1S8"],
    wrong: [
      { when: "going upward", means: "direction is wrong" },
      { when: "using a constant step of 1", means: "the jump is not seen" },
    ],
  },
  "2S5": {
    ways: {
      A: W("drag", "group", "Untie one bundle into ten loose ones, then take away. 42 − 5: break a bundle, take 5, count."),
      B: W("draw", "line", "Number line: 42 back to 40, then 3 more to 37. Column with the tens digit crossed out and a ten added to the ones."),
      C: W("story", "drag", "Breaking a 10-shilling coin into ten 1-shilling coins to pay 5. Opening a tray of eggs to sell 5."),
    },
    hard: ["zero in the ones place (50 − 7)", "regrouping twice in different places", "no picture", "word problem"],
    stepBack: ["2S1", "1S4"],
    wrong: [
      { when: "43 for 42 − 5", means: "the smaller digit is taken from the bigger one in each place" },
      { when: "47", means: "the tens were not reduced after breaking one" },
    ],
  },
  "2M1": {
    ways: {
      A: W("drag", "group", "Drag sweets onto plates so every plate gets the same. the app asks \"Are all the plates the same?\" for a trap round."),
      B: W("tap", "pick", "Pictures of groups in rows. Tap the ones with equal groups."),
      C: W("story", "drag", "Bags of sweets, wheels on bicycles, fingers on hands."),
    },
    hard: ["more groups", "larger groups", "unequal-groups trap", "build \"3 groups of 4\" from a pile"],
    stepBack: ["1C6", "1C9"],
    wrong: [
      { when: "calling groups equal because there are the same number of groups", means: "group size is not checked" },
      { when: "mixing up \"how many groups\" and \"how many in each\"", means: "the two numbers are not separated" },
    ],
  },
  "2M2": {
    ways: {
      A: W("drag", "group", "Groups arrive one at a time with a running total, 4, 8, 12."),
      B: W("draw", "line", "A skip line with arcs, a bar of equal segments."),
      C: W("story", "drag", "Shoes in pairs (2s), fingers on hands (5s), wheels on bicycles (2s)."),
    },
    hard: ["more groups (up to 5)", "group size up to 5", "no picture", "word problem", "missing group (3 groups of 4, one group hidden)"],
    stepBack: ["2M1", "2W6"],
    wrong: [
      { when: "giving one group's count", means: "the total is not formed" },
      { when: "adding only two groups", means: "the third is dropped" },
    ],
  },
  "2M3": {
    ways: {
      A: W("drag", "build", "Drag tiles 4 + 4 + 4 = 12, then watch them fold into 3 × 4 = 12."),
      B: W("tap", "pick", "An array: rows and columns. Read it as \"3 rows of 4\"."),
      C: W("story", "tap", "A story about 3 bags with 4 sweets each; the child picks the sentence."),
    },
    hard: ["array turned on its side", "sentence given and the child builds it", "blank in the sentence", "story only"],
    stepBack: ["2M2"],
    wrong: [
      { when: "3 × 4 = 7", means: "× is read as +" },
      { when: "writing 3 + 4", means: "the repeated part is lost. Swapping the numbers is not wrong in value but is logged because it changes how the child reads \"groups of\"" },
    ],
  },
  "2M4": {
    ways: {
      A: W("drag", "build", "Build arrays with counters. Turn the array to see 3 × 4 and 4 × 3 are the same. Ten-rods for times 10."),
      B: W("draw", "line", "Skip line landing on each multiple. A table row with the multiples highlighted."),
      C: W("story", "drag", "Legs of 4 animals, fingers on 3 hands, packs of 10 pencils."),
    },
    hard: ["mixed facts", "array hidden", "missing factor (3 × ? = 12)", "one fact answered from another (4 × 3 from 3 × 4)", "times 10 patterns"],
    stepBack: ["2M3", "2W6"],
    wrong: [
      { when: "adding the factors", means: "× is read as +" },
      { when: "one step off the skip count", means: "the landing was miscounted" },
      { when: "3 × 10 = 13", means: "the zero pattern is not seen" },
    ],
  },
  "2D1": {
    ways: {
      A: W("drag", "group", "Deal mandazi one at a time onto plates until none are left. the app asks \"Is it fair?\""),
      B: W("tap", "pick", "Plates drawn with part of the dealing shown. The child finishes it or taps the plate that is short."),
      C: W("story", "drag", "Sharing sweets between children, a field between two farmers."),
    },
    hard: ["more plates", "more items", "no picture", "the share per plate must be found before dealing", "word problem"],
    stepBack: ["2M1", "1C2"],
    wrong: [
      { when: "giving everything to one plate", means: "\"equal\" is not held" },
      { when: "answering with the number of plates", means: "the question asked is not read" },
    ],
  },
  "2D2": {
    ways: {
      A: W("drag", "group", "12 counters. Make groups of 3, count the groups. Repeat with groups of 4."),
      B: W("draw", "line", "Ring groups on a drawing. A skip line counting back by the group size."),
      C: W("story", "drag", "12 children and seats for 3 at a time. Eggs packed into trays of 6."),
    },
    hard: ["larger group sizes", "more groups", "mix sharing and grouping questions so the child must decide which it is", "no picture"],
    stepBack: ["2D1", "2M2"],
    wrong: [
      { when: "answering the group size when asked how many groups", means: "the two quantities are swapped" },
    ],
  },
  "2D3": {
    ways: {
      A: W("drag", "build", "Drag tiles 12, ÷, 3, =, 4 under the picture of 12 split into 3 equal groups."),
      B: W("tap", "pick", "A bar split into equal parts with the sentence beside it. Match picture to sentence."),
      C: W("story", "tap", "A short story about sharing; the child picks the sentence."),
    },
    hard: ["blank in the sentence", "sentence given and the child shows it", "mixed sharing and grouping stories", "division and multiplication sentences together"],
    stepBack: ["2D2"],
    wrong: [
      { when: "writing 3 ÷ 12", means: "the start and the divisor are swapped" },
      { when: "using ×", means: "the picture is read as groups to join" },
    ],
  },
  "2D4": {
    ways: {
      A: W("drag", "build", "Deal or group up to 25 objects. Check by building the groups back up."),
      B: W("tap", "pick", "Fact triangle with three numbers (3, 5, 15). An array turned to show 15 ÷ 3 and 15 ÷ 5."),
      C: W("story", "drag", "Boxes of 5 pencils for 25 pencils, 20 seeds in 4 rows."),
    },
    hard: ["larger totals", "a multiplication fact used to divide (3 × ? = 15)", "no picture", "check an answer by multiplying", "mixed divisors"],
    stepBack: ["2D3", "2M4"],
    wrong: [
      { when: "giving the divisor as the answer", means: "the question is mixed with the multiplication fact" },
      { when: "A leftover that should not exist", means: "the fact was not checked" },
    ],
  },
};
