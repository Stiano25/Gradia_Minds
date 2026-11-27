// Grade 3 teaching ways, one entry per step (source: the "Grade 3 teaching ways" design doc, 15 Nov 2026). Data only.
// Same shape as waysGrade1.js: three ways per step (A move things, B drawing of the structure, C story or real life), each mapped to a
// template and mode (drag: match|sort|group|build  tap: count|pick|build  draw: ring|line  story: drag|tap). `idea` is the doc text for that way.
// `hard` = knobs that make it harder with the SAME skill. `stepBack` = earlier steps to go to after 3 misses. `wrong` = what each named wrong answer means.
// Not read by the path rules yet. A step only declares `ways` (rules/path.js) once the lesson UI reports the way of every round.

const W = (template, mode, idea) => ({ template, mode, idea });

export const WAYS_GRADE_3 = {
  "3C1": {
    ways: {
      A: W("drag", "sort", "A queue at a bus stop. Drag a child to stand 4th. Tap the 3rd hen in a race. Items differ in look so position is the only clue."),
      B: W("tap", "pick", "A row of boxes with the first and last marked. Tap the box in a given position. A strip showing \"between\" positions."),
      C: W("story", "drag", "Finishing places in a race, floors of a building, seats in a matatu, the line at school assembly."),
    },
    hard: ["up to 20", "\"second from the end\"", "the line faces the other way", "\"how many\" mixed with \"which one\" in one set of questions", "distractors that look similar"],
    stepBack: ["1W1", "1C6"],
    wrong: [
      { when: "giving a count where a position was asked (4th", means: "4 children) means ordinal and cardinal are confused" },
      { when: "counting from the wrong end", means: "direction is not noticed" },
      { when: "off by one", means: "the start was counted twice" },
    ],
  },
  "3W1": {
    ways: {
      A: W("drag", "group", "A child walks a long trail. Counting jumps by hundreds, then tens, then ones near the target, so a long count never takes forever."),
      B: W("draw", "line", "A number line that zooms from hundreds to tens to ones. The hundred chart extended across several pages."),
      C: W("story", "drag", "Counting beans in sacks of 100, a bus fare meter, pages of a thick book."),
    },
    hard: ["cross 99 to 100, 199 to 200 and 999 to 1,000", "count back", "start from a 3-digit number", "\"what is 10 more\""],
    stepBack: ["2W1"],
    wrong: [
      { when: "109 then 200", means: "the ten-to-hundred bridge is not held" },
      { when: "199 then 1,100", means: "the hundreds digit is increased wrongly" },
      { when: "mixing digits (190 for 109)", means: "the zero's place is not held" },
    ],
  },
  "3W2": {
    ways: {
      A: W("drag", "group", "Ten hundred-flats trade up into one thousand cube; tap a thousand to break it back into hundreds."),
      B: W("tap", "pick", "Blocks and a place value chart with a thousands column. Tap a digit to see its worth."),
      C: W("story", "drag", "A 1,000-shilling note, 100-shilling notes, 10-shilling coins. Packs of 100 pages in a box of 1,000."),
    },
    hard: ["zero in the middle (3,052)", "what the 3 in 3,052 is worth", "trade down twice", "swapped digits as distractors"],
    stepBack: ["2W2"],
    wrong: [
      { when: "naming the digit instead of its worth", means: "place is not held" },
      { when: "dropping a zero (352 for 3,052)", means: "the empty place is skipped" },
    ],
  },
  "3W3": {
    ways: {
      A: W("drag", "build", "Build 305 with blocks. The empty tens spot stays empty and shows a zero. Without the zero the number collapses to 35."),
      B: W("tap", "pick", "Place value chart with the empty column highlighted. 35 and 305 side by side."),
      C: W("story", "drag", "A price of 305 vs 35 shillings. A house number such as 102."),
    },
    hard: ["zero in the ones place (350)", "zero in two places (3,005)", "decide where a zero belongs", "\"which number has no tens\""],
    stepBack: ["3W2", "2W2"],
    wrong: [
      { when: "writing 35 for 305", means: "the empty place is dropped" },
      { when: "writing 3005", means: "an extra zero is added to mark the gap" },
    ],
  },
  "3W4": {
    ways: {
      A: W("drag", "build", "Blocks appear and the child builds the numeral with digit cards in hundreds, tens and ones boxes."),
      B: W("tap", "pick", "Expanded cards (300 + 50 + 6) that stack into 356. A chart with the numeral shown beside its blocks."),
      C: W("story", "drag", "Bus numbers, distance signs, prices, a score count."),
    },
    hard: ["zeros in the middle", "lookalike choices (356, 365, 563)", "1,000", "expanded form to numeral"],
    stepBack: ["3W3", "2C2"],
    wrong: [
      { when: "reversal (365 for 356)", means: "digit order is not held" },
      { when: "reading digits one by one (\"three five six\")", means: "the number is not read as one value" },
      { when: "56 for 506", means: "the zero is skipped" },
    ],
  },
  "3W5": {
    ways: {
      A: W("drag", "group", "Two stacks of blocks. Compare hundreds first, then tens, then ones. Tap the bigger stack and drag the mouth sign."),
      B: W("draw", "line", "Two place value charts side by side with columns lighting up one at a time. Both numbers on a number line."),
      C: W("story", "drag", "Distances to two towns, prices of two items, scores of two teams."),
    },
    hard: ["same hundreds, same tens", "numbers with the same digits in a different order", "order three numbers", "99 compared with 101"],
    stepBack: ["2W4"],
    wrong: [
      { when: "comparing only the ones digit", means: "place order is ignored" },
      { when: "choosing the longer-looking number always", means: "digit count is used as a rule even where it should not be" },
    ],
  },
  "3W6": {
    ways: {
      A: W("drag", "build", "Drag word tiles to build \"forty-seven\" from \"forty\" and \"seven\". Then build from letters."),
      B: W("tap", "pick", "A chart of tens words (twenty to ninety) and ones words. Match numeral, blocks and word."),
      C: W("story", "drag", "A receipt, a recipe, a sign, a note from the app."),
    },
    hard: ["tricky spellings (forty, fifty)", "fourteen against forty", "seventeen against seventy", "word to numeral and numeral to word"],
    stepBack: ["2W5"],
    wrong: [
      { when: "\"Fourty\"", means: "the spelling exception is not remembered" },
      { when: "mixing fourteen and forty", means: "the endings are not separated" },
    ],
  },
  "3W7": {
    ways: {
      A: W("drag", "build", "A child leaps from hundred-stone to hundred-stone. Each landing lights up and the digit that changes glows."),
      B: W("draw", "line", "A zoomed-out number line to 1,000. Jump arcs of 100 on the extended chart."),
      C: W("story", "drag", "Sacks of 100, stickers in bundles of 100."),
    },
    hard: ["start from a non-zero number (237, 337, 437)", "backward jumps", "mix jumps of 10 and 100 in one pattern", "pass 900 to 1,000"],
    stepBack: ["2W6"],
    wrong: [
      { when: "237 then 247", means: "the tens digit changes instead of the hundreds digit" },
      { when: "counting by 10", means: "the jump size is not read" },
      { when: "failing at 900 to 1,000", means: "the thousand is not formed" },
    ],
  },
  "3W8": {
    ways: {
      A: W("drag", "group", "Stepping stones with equal jumps and one missing."),
      B: W("draw", "line", "Number line and extended chart with a gap and jump arcs."),
      C: W("story", "drag", "House numbers on a long street, a missing ticket number."),
    },
    hard: ["jumps of 2, 5, 10, 50, 100", "gap across a hundred boundary", "two gaps", "step size must be found"],
    stepBack: ["3W7", "2W7"],
    wrong: [
      { when: "giving the next number only", means: "the step is ignored" },
      { when: "A jump that changes the wrong digit", means: "place value is the real gap" },
    ],
  },
  "3F1": {
    ways: {
      A: W("drag", "group", "Fold a paper shape three times into 8 equal parts. Shade one. Put two eighths together to make a quarter."),
      B: W("tap", "pick", "Fraction strips lined up under each other: 1 whole, halves, quarters, eighths. Tap the strip piece that matches."),
      C: W("story", "drag", "A bar of chocolate with 8 pieces, a pizza cut into 8, a watermelon in wedges."),
    },
    hard: ["shape turned", "\"3 of 8 shaded\"", "one eighth against one quarter", "a trap with 8 unequal parts", "eighth of a different kind of whole"],
    stepBack: ["2F3"],
    wrong: [
      { when: "thinking 1/8 is bigger than 1/4 because 8 is bigger", means: "more parts is read as a bigger piece" },
      { when: "not checking the parts are equal", means: "equal size is dropped" },
    ],
  },
  "3F2": {
    ways: {
      A: W("drag", "group", "8 mangoes. Drag them into two equal groups. One group is half."),
      B: W("draw", "ring", "A bar of 8 cells with 4 shaded. A two-row picture where one row is half."),
      C: W("story", "drag", "Half of the children in a class, half of the eggs in a tray, half the sweets shared with a friend."),
    },
    hard: ["groups of 6, 10, 12, 14, 20", "a half of a group whose items look different (half the group, not half the colours)", "find the whole when half is known (\"half is 5, how many in all?\")", "no picture"],
    stepBack: ["2F2", "2D1"],
    wrong: [
      { when: "answering 2 for half of 8", means: "\"half\" is read as 2" },
      { when: "taking one item away", means: "half is read as subtract one" },
    ],
  },
  "3F3": {
    ways: {
      A: W("drag", "group", "Deal 12 counters into 4 equal groups. One group is a quarter. Then 16 counters into 8 groups."),
      B: W("draw", "ring", "Bars of 12 and 16 cells with the right number shaded. Compare a half against a quarter of the same group."),
      C: W("story", "drag", "A quarter of the sweets, an eighth of the class, a quarter of the money."),
    },
    hard: ["larger groups", "quarter of 20, eighth of 24", "find the whole from a quarter", "no picture", "word problem"],
    stepBack: ["3F2", "2D4"],
    wrong: [
      { when: "answering 4 for a quarter of 12", means: "the number of groups is given instead of the group size" },
      { when: "dividing by 2 for a quarter", means: "half is used for every fraction" },
    ],
  },
  "3F4": {
    ways: {
      A: W("drag", "group", "Stack strips of halves, quarters and eighths over each other. Tap the longer piece."),
      B: W("tap", "pick", "Fraction strips side by side with the same whole. Order three pieces from smallest to biggest."),
      C: W("story", "drag", "A child gets a quarter of a cake and a friend gets an eighth. Who has more?"),
    },
    hard: ["three pieces to order", "fractions of different shaped wholes drawn the same size", "one piece against two smaller pieces (1/4 against two 1/8)"],
    stepBack: ["3F1"],
    wrong: [
      { when: "choosing the larger denominator as the larger piece", means: "the cut size is not seen" },
      { when: "comparing only the top numbers", means: "the whole is ignored" },
    ],
  },
  "3A1": {
    ways: {
      A: W("drag", "group", "Hundred flats, ten rods and cubes. Add the loose rods and cubes to the pile; flats stay."),
      B: W("draw", "line", "Column board with hundreds, tens and ones. Jump on a number line from 342 by 25."),
      C: W("story", "drag", "Money in notes and coins, a crate of 342 mangoes plus 25."),
    },
    hard: ["3-digit plus 2-digit and plus 1-digit", "the small number first", "sum up to 1,000", "no picture", "word problem"],
    stepBack: ["2A5", "3W2"],
    wrong: [
      { when: "342 + 25 = 592", means: "the 2-digit number is added to the hundreds" },
      { when: "misaligned digits (342 + 5 = 392)", means: "place alignment is not held" },
    ],
  },
  "3A2": {
    ways: {
      A: W("drag", "group", "Ten tens snap into a hundred flat. 370 + 50: the tens overflow, a new flat appears."),
      B: W("draw", "line", "Column board with the carry written above. Number line: jump to the next hundred, then the rest."),
      C: W("story", "drag", "Two shopkeepers' savings. A school fund counted in tens."),
    },
    hard: ["carry from ones to tens", "carry from tens to hundreds", "zero in the middle", "sum exactly 1,000", "no picture"],
    stepBack: ["3A1", "2A6"],
    wrong: [
      { when: "forgetting the carry (answer 100 short)", means: "the new unit is dropped" },
      { when: "writing 12 in the tens column", means: "the carry is not split off" },
    ],
  },
  "3A3": {
    ways: {
      A: W("drag", "group", "Three groups. The child drags two that make ten together first, then adds the third."),
      B: W("draw", "line", "Ten frames in three colours. A number line with three jumps through ten and twenty."),
      C: W("story", "drag", "Three stalls each with a basket of mangoes."),
    },
    hard: ["larger digits (9 + 8 + 7)", "doubles hidden in the set", "shuffled order so a ten-making pair sits apart", "no picture"],
    stepBack: ["2A4"],
    wrong: [
      { when: "adding only two numbers", means: "a group is dropped" },
      { when: "A total ten too high or low", means: "the ten was lost on the way through" },
    ],
  },
  "3A4": {
    ways: {
      A: W("drag", "group", "Two piles of flats, rods and cubes. Hundreds with hundreds, tens with tens, ones with ones."),
      B: W("tap", "pick", "Column board. Expanded form: 300 + 40 + 2 and 100 + 20 + 5."),
      C: W("story", "drag", "Two stalls' takings; two trips' distances."),
    },
    hard: ["larger hundreds", "sum up to 999", "no picture", "word problem", "one number written in expanded form"],
    stepBack: ["3A1", "2A5"],
    wrong: [
      { when: "misaligned columns, adding only the ones, or joining the numbers as text", means: "place value is not used" },
    ],
  },
  "3A5": {
    ways: {
      A: W("drag", "group", "The ones overflow into a ten, or the tens into a hundred. Snap and move across."),
      B: W("draw", "line", "Column board with the carry marked. Number line: add the hundreds first, then the tens and ones."),
      C: W("story", "drag", "Two shops' monthly takings."),
    },
    hard: ["carry in the tens", "carry in the ones", "zero in the middle", "sum exactly 1,000", "no picture"],
    stepBack: ["3A2", "3A4"],
    wrong: [
      { when: "forgetting the carry or carrying to the wrong column", means: "regrouping, not facts, is the gap" },
    ],
  },
  "3A6": {
    ways: {
      A: W("drag", "build", "Stepping stones with a missing stone. Or: 480 plus a hidden amount equals 750; the child builds the hidden amount from flats and rods."),
      B: W("draw", "line", "Number line count-up arcs. A bar with the missing part hidden."),
      C: W("story", "drag", "Saving: need 750, have 480, how much more?"),
    },
    hard: ["missing first addend", "crossing a hundred", "bigger totals", "no picture", "word problem"],
    stepBack: ["3A4", "2A7"],
    wrong: [
      { when: "adding the two numbers given", means: "the hidden part is not seen" },
      { when: "A result off by a hundred", means: "the hundreds step is mis-counted" },
    ],
  },
  "3A7": {
    ways: {
      A: W("drag", "group", "A child sets a rule (start 100, add 50). The child extends it on stepping stones. Later the child picks the start and the jump."),
      B: W("draw", "line", "A table of terms and a number line. The child fills in and checks it against the rule."),
      C: W("story", "drag", "A saving plan: start with 100, add 50 each week. Rows of bricks growing by the same amount."),
    },
    hard: ["land exactly on a target", "pick the rule from a pattern given", "jumps of two digits", "patterns with a constant crossing a hundred"],
    stepBack: ["3A6", "3W7"],
    wrong: [
      { when: "A changing jump", means: "the rule is not held" },
      { when: "A pattern that does not match its rule", means: "rule and sequence are not linked" },
    ],
  },
  "3S1": {
    ways: {
      A: W("drag", "group", "Hundred flats, ten rods, cubes. Drag away hundreds from hundreds, tens from tens, ones from ones."),
      B: W("draw", "line", "Column board. Count back on a number line in hundreds, then tens, then ones."),
      C: W("story", "drag", "A crate of 586 mangoes loses 234. A bus with 452 seats-worth of tickets sells 120."),
    },
    hard: ["taking a 1- or 2-digit number from a 3-digit one", "larger numbers", "no picture", "word problem"],
    stepBack: ["2S1", "3W2"],
    wrong: [
      { when: "taking away from the wrong column (586 − 34 = 252)", means: "place alignment is not held" },
      { when: "adding", means: "the sign is misread" },
    ],
  },
  "3S2": {
    ways: {
      A: W("drag", "group", "Untie one hundred into ten tens, or a ten into ten ones, then take away. A zero in the middle needs two unties (302 − 15)."),
      B: W("draw", "line", "Column with the hundreds crossed out and a ten added to the tens. Number line: jump back to the ten, then the hundred."),
      C: W("story", "drag", "Breaking a 100-shilling note into ten 10-shilling coins to pay."),
    },
    hard: ["A zero in the tens place", "two regroupings in one sum", "no picture", "word problem"],
    stepBack: ["3S1", "2S5"],
    wrong: [
      { when: "taking the smaller digit from the bigger in each place", means: "the borrow idea is missing" },
      { when: "forgetting to reduce the hundreds after breaking one", means: "the second step is dropped" },
      { when: "A zero in the middle that gives a wrong answer", means: "breaking through zero is the gap" },
    ],
  },
  "3S3": {
    ways: {
      A: W("drag", "match", "Build the whole from blocks; part of it is covered. The child builds the same amount to match what is visible and counts the rest."),
      B: W("draw", "line", "A bar with one part hidden. Count up on a number line from the known part to the whole."),
      C: W("story", "drag", "Pay with a 500-shilling note for something that costs 380: how much change?"),
    },
    hard: ["missing first number (? − 124 = 305)", "crossing a hundred", "bigger totals", "no picture"],
    stepBack: ["3S1", "2S3"],
    wrong: [
      { when: "adding the two numbers", means: "the hidden part is not seen" },
      { when: "off by one hundred", means: "the hundreds step in counting up is lost" },
    ],
  },
  "3S4": {
    ways: {
      A: W("drag", "group", "Stepping stones going down with a missing stone."),
      B: W("draw", "line", "Extended chart and number line with jump arcs going back."),
      C: W("story", "drag", "A tank of 1,000 litres losing the same amount each day."),
    },
    hard: ["jumps of 10, 50, 100", "gap across a hundred boundary", "two gaps", "step size must be found"],
    stepBack: ["3S1", "2S4"],
    wrong: [
      { when: "going upward", means: "direction is wrong" },
      { when: "A jump that changes the wrong digit", means: "place value, not the pattern, is the gap" },
    ],
  },
  "3M1": {
    ways: {
      A: W("drag", "build", "Build arrays of 6 by 7 and split them: 6 × 5 plus 6 × 2. Rows of counters in trays of 6, 7, 8 and 9."),
      B: W("draw", "line", "Skip line with landings. A times-table grid with the row lighting up. Strategy cards: \"times 6 is times 5 plus one more group\"."),
      C: W("story", "drag", "Egg cartons of 6, days in 7 weeks, legs on 8 spiders, boxes of 10 pencils."),
    },
    hard: ["mixed tables", "missing factor (6 × ? = 42)", "a hard fact worked out from an easy one", "no picture", "fewer clues"],
    stepBack: ["2M4"],
    wrong: [
      { when: "one group off in a skip count", means: "the landing is miscounted" },
      { when: "adding the factors", means: "× is read as +" },
      { when: "A hard fact answered with its neighbour (6 × 7 = 48)", means: "the build-up from known facts is not used" },
    ],
  },
  "3M2": {
    ways: {
      A: W("drag", "build", "The app tells a story and the child builds it: 7 plates of 4 sweets, dragging groups into place, then counts all."),
      B: W("tap", "pick", "A bar of equal parts and an array drawn from the story. Tap the sentence that matches."),
      C: W("story", "drag", "Days in 4 weeks, wheels on 6 bikes, 5 shelves of 8 books."),
    },
    hard: ["A story with extra numbers that are not needed", "a mix of join and multiply stories where the child chooses", "no picture", "two numbers in the wrong order in the text"],
    stepBack: ["3M1", "2M3"],
    wrong: [
      { when: "adding the story numbers", means: "the operation is not chosen from the situation" },
      { when: "multiplying the wrong pair", means: "the extra number is not ignored" },
    ],
  },
  "3D1": {
    ways: {
      A: W("drag", "group", "12 counters. Take 3 away, again, again. Count how many times until none are left."),
      B: W("draw", "line", "A skip line counting back by 3 to 0. A bar cut into equal pieces."),
      C: W("story", "drag", "Giving 3 sweets to each child from 12; filling baskets of 4 from 20 mangoes."),
    },
    hard: ["larger group sizes", "up to 5 takes", "no picture", "the group size to take must be found", "word problem"],
    stepBack: ["2D2", "2S1"],
    wrong: [
      { when: "stopping early or answering the leftover", means: "the count of takes is lost" },
      { when: "taking a different size each time", means: "the group size is not held" },
    ],
  },
  "3D2": {
    ways: {
      A: W("drag", "build", "Build an array of 6 by 9, then split it back into 6 equal rows to see 54 ÷ 6 = 9."),
      B: W("tap", "pick", "Fact family triangle with three numbers. The child picks the sentences that belong."),
      C: W("story", "drag", "54 mangoes in crates of 6: how many crates? Check by multiplying."),
    },
    hard: ["totals up to 90", "missing factor (6 × ? = 54)", "check a division by multiplying", "mixed divisors", "no picture"],
    stepBack: ["3D1", "3M1"],
    wrong: [
      { when: "answering with the divisor", means: "the question is mixed with the multiplication" },
      { when: "using the wrong fact from the family", means: "the three numbers are not held together" },
    ],
  },
};
