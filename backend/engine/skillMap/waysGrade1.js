// Grade 1 teaching ways, one entry per step (source: the "Grade 1 teaching ways" design doc, 15 Nov 2026). Data only.
// Each step has three ways: A move things, B drawing of the structure, C story or real life. The child never sees the way name.
// Every way maps to an exercise template (frontend/src/engine/templates): template 'drag'|'tap'|'draw'|'story' and a mode
//   drag: match | sort | group   tap: count | pick | build   draw: ring | line   story: drag | tap (inside a real-life scene).
// `idea` is what the child does in that way, in one line. `hard` = knobs that make it harder with the SAME skill (never a new skill).
// `stepBack` = earlier steps to go to after 3 misses (the same list the doc gives). `wrong` = what each named wrong answer means.
// The doc gives one "harder" ladder rung per step; easy/core are the normal rounds, so only `hard` is stored.
// Not read by the path rules yet. A step only declares `ways` (rules/path.js) once the lesson UI reports the way of every round.

const W = (template, mode, idea) => ({ template, mode, idea });

export const WAYS_GRADE_1 = {
  "1C1": {
    ways: {
      A: W("drag", "sort", "Drag a mixed pile into 2 to 3 containers; the app shows one sample. Items differ in more than the rule. Rule changes each round."),
      B: W("tap", "pick", "Shelves already sorted; tap the shelf for a new item, tap the odd one out, tap the picture of the rule."),
      C: W("story", "drag", "Tidy-up jobs: books left and pencils right in a school bag, cups with cups, bottles and mandazi on separate shelves."),
    },
    hard: ["2 groups to 3 to 4", "5 items to 12", "sample removed so the rule must be seen", "rule not stated; work it out from two examples", "sort the same pile again by a new rule"],
    stepBack: ["1C0"],
    wrong: [
      { when: "items put by nearness to a container", means: "no rule is held" },
      { when: "right on colour, wrong on size", means: "that attribute is not yet noticed" },
      { when: "containers mixed up right after a rule change", means: "child holds onto the old rule" },
    ],
  },
  "1C2": {
    ways: {
      A: W("drag", "match", "Drag one hen to each nest, one spoon into each cup. Left-overs glow and the app asks who has no partner. Tap-and-string version."),
      B: W("tap", "pick", "Two rows with joining lines, some missing: tap the one without a partner. Two rows of dots on a ten frame show the same pairing."),
      C: W("story", "drag", "One cup for each child, one shoe for each foot, one seat for each friend at a friend's birthday: is there a slice for everyone?"),
    },
    hard: ["sets grow from 3 to 10", "rows scattered, not lined up", "one row spread out so it looks longer but has fewer", "child must say which set has extra, not only pair them"],
    stepBack: ["1C0"],
    wrong: [
      { when: "two items given the same partner", means: "one-to-one is not held" },
      { when: "longer row chosen as more", means: "length is used instead of pairing" },
    ],
  },
  "1C3": {
    ways: {
      A: W("drag", "sort", "Drag 3 to 7 sticks, pencils or cups into a staircase. Each snaps to a shared baseline so only size decides."),
      B: W("tap", "pick", "A bar staircase with one bar missing: drop in the right one. Two ladders, one up and one down: tap the one that matches the spoken words."),
      C: W("story", "drag", "Family queue from shortest to tallest, cups of juice least to most, a child stacking a tower from the widest block up."),
    },
    hard: ["more items", "sizes closer together", "direction swapped between rounds (now biggest first)", "items unaligned or rotated so only the one dimension counts"],
    stepBack: ["1C1"],
    wrong: [
      { when: "whole order reversed", means: "direction words are mixed up" },
      { when: "two neighbours swapped", means: "close sizes are hard to tell" },
      { when: "ordered by colour or position", means: "the size attribute is not yet held" },
    ],
  },
  "1C4": {
    ways: {
      A: W("drag", "build", "Thread beads onto a string: the app starts, child places the next beads (AB, AAB, ABB, ABC). Hopping version: tap where the marker lands next."),
      B: W("tap", "build", "A pattern strip with the repeating part bracketed. Fill a blank at the end, then in the middle, then pick which bracket is the repeating part."),
      C: W("story", "drag", "A fence of posts, a skirt border, a tile floor, a necklace for mama. Patterns of shape and size, not only colour."),
    },
    hard: ["AB to AAB, ABB, ABC", "continue 2 beads to 4", "blank in the middle", "pattern on shape or size", "child invents a pattern from a rule the app names"],
    stepBack: ["1C1", "1C0"],
    wrong: [
      { when: "only the last item repeated", means: "the child sees one step, not the unit" },
      { when: "right colour, wrong place", means: "position in the unit is not held" },
      { when: "pattern broken after a long run", means: "the unit is lost" },
    ],
  },
  "1C5": {
    ways: {
      A: W("tap", "count", "Hens flash in the yard for about 2 seconds, then hide. Tap how many. Scattered layouts, not only dice faces."),
      B: W("tap", "pick", "Dot patterns on a frame, dice faces and domino splits. Match the flashed pattern to the number."),
      C: W("story", "tap", "A child rolls a die and hops that many times. Finger patterns as drawn hands. Sheep leaping a gate three at a time."),
    },
    hard: ["flash shortens from 3 seconds to 1", "scatter replaces dice layouts", "numbers up to 6", "mixed colours so the group must be seen as one"],
    stepBack: ["1C2"],
    wrong: [
      { when: "off by one", means: "child counted in their head too fast" },
      { when: "always the biggest chosen", means: "guessing" },
      { when: "right only for dice layouts", means: "the pattern is learned, not the quantity" },
    ],
  },
  "1C6": {
    ways: {
      A: W("tap", "count", "Tap each mango; it hops into a crate and a counter shows the number. The last number is the answer. Line, scattered, then a ring with no starting end."),
      B: W("draw", "line", "A row of dots with a numeral appearing under each as it is tapped; a ten frame that fills as the child counts; a count line with a hopping marker."),
      C: W("story", "tap", "'Give me 7 oranges' at the market; count the eggs in a tray, the steps to the gate, the children on the swings."),
    },
    hard: ["up to 20 objects", "scattered and overlapping layouts", "a ring with no start", "mixed objects: count only the mangoes", "'give me 7' where the child must stop at 7"],
    stepBack: ["1C2"],
    wrong: [
      { when: "one counted twice", means: "no tagging system" },
      { when: "one skipped", means: "child is not marking what is counted" },
      { when: "'give me 5' ends at 6", means: "the last number is not yet the total" },
    ],
  },
  "1C7": {
    // The app cannot hear the child, so the measurable version is tapping the right next number.
    ways: {
      A: W("tap", "pick", "A frog hops on stones across a river. Each stone lights up as reached; tap the next stone in order."),
      B: W("draw", "line", "The hundred chart, first 50 only, with some cells hidden: tap the hidden number that comes next. A number strip with a blank."),
      C: W("story", "tap", "Hide-and-seek counting: a child counts to 20 with eyes closed and stops: what do I say next? Skipping-rope jumps, steps to the market."),
    },
    hard: ["start from 17 instead of 1", "count across the tens (29 to 30, 39 to 40)", "two missing numbers", "a longer stretch with the next number hidden"],
    stepBack: ["1C6"],
    wrong: [
      { when: "29 then 20", means: "the tens bridge is not held" },
      { when: "13 and 31 swapped", means: "teen numbers are confused" },
      { when: "last number repeated", means: "child is counting objects, not the sequence" },
    ],
  },
  "1C8": {
    ways: {
      A: W("drag", "group", "Drag exactly 17 mangoes into a crate. For larger numbers, tie 10 loose sticks into a bundle, then show the leftover ones."),
      B: W("draw", "ring", "Fill ten frames: 17 is one full frame and 7 in the next. Five-frames for smaller numbers."),
      C: W("story", "drag", "'Give me 17 eggs' at a stall where eggs come in trays of 10; 24 chairs for the party; coins of one shilling."),
    },
    hard: ["numbers up to 30", "the pile has extras to ignore", "bundles or trays only, no loose counting", "no counter display, so the child checks themselves"],
    stepBack: ["1C6"],
    wrong: [
      { when: "one too many or too few", means: "counting slipped" },
      { when: "stopping at 10 for 17", means: "the bundle idea is not yet clear" },
      { when: "building 71 for 17", means: "digit order is confused" },
    ],
  },
  "1C9": {
    ways: {
      A: W("tap", "count", "Count 6 bottle tops. the app spreads them wide, then squeezes them into a ring: how many now? Tap the answer, then check by tapping again."),
      B: W("tap", "pick", "The same count drawn four ways side by side (dice, ten frame, line, ring). Tap the pictures that have the same number as the first."),
      C: W("story", "tap", "the sweets in a jar or on a plate. Hens moving around the yard: still 4 hens."),
    },
    hard: ["more items", "bigger changes in layout", "a trick round where the long row has fewer", "'did anything change?' with a secret add or take-away"],
    stepBack: ["1C6", "1C2"],
    wrong: [
      { when: "answer changes after a spread", means: "child goes by how it looks" },
      { when: "long row chosen as more", means: "length is used instead of count" },
    ],
  },
  "1W1": {
    ways: {
      A: W("tap", "build", "The app climbs a hill of 100 steps. Tap the next step and the number lights up. Every 10 steps a flag marks the stretch."),
      B: W("draw", "line", "A number line with tens marked, then the hundred chart. Tap the next cell or drag the marker forward."),
      C: W("story", "tap", "Cows coming home counted at the gate, days to a birthday on a calendar strip, a long bead string of 100 counted in tens."),
    },
    hard: ["start from any number (47, not 1)", "cross the tens (39 to 40, 99 to 100)", "'count on 3 from 47'", "a line with only the ends labelled"],
    stepBack: ["1C7"],
    wrong: [
      { when: "39 then 50", means: "the tens bridge is not held" },
      { when: "off by one", means: "child is skipping or repeating a step" },
      { when: "13 for 31", means: "teen and ty numbers are mixed" },
    ],
  },
  "1W2": {
    ways: {
      A: W("tap", "build", "A rocket countdown: the rocket launches when the child taps the numbers down in order. Or stepping down a staircase."),
      B: W("draw", "line", "The hundred chart moving up and left; a number line with a marker moving left."),
      C: W("story", "tap", "Hide-and-seek countdown, floors in a lift going down, stock in a crate shrinking by one with each sale."),
    },
    hard: ["start from 73", "cross the tens (40 to 39)", "'what comes just before 60'", "two missing numbers in a row", "no number line to lean on"],
    stepBack: ["1W1", "1C7"],
    wrong: [
      { when: "going forward when asked backward", means: "direction is not held" },
      { when: "40 then 30", means: "child jumps a ten instead of one" },
      { when: "before and after mixed", means: "'before' is not understood" },
    ],
  },
  "1W3": {
    ways: {
      A: W("drag", "group", "Drag 10 loose sticks together to tie a bundle; build 34 as 3 bundles and 4 loose."),
      B: W("draw", "ring", "Base-ten rods (tens) and unit cubes (ones). Add and remove pieces to match the number."),
      C: W("story", "drag", "Eggs in trays of 10; pay with 10-shilling and 1-shilling coins; pencils in boxes of 10."),
    },
    hard: ["bigger numbers", "'use the fewest pieces'", "a messy pile where tens must be found first", "no counter display"],
    stepBack: ["1C8"],
    wrong: [
      { when: "43 for 34", means: "tens and ones are swapped" },
      { when: "a bundle counted as 1", means: "it is not yet seen as ten" },
      { when: "never making a bundle", means: "grouping is not yet the strategy" },
    ],
  },
  "1W4": {
    ways: {
      A: W("drag", "group", "A ten frame is already full. Drag extra counters beside it to make 13. the app says 'Ten and how many more?'"),
      B: W("draw", "ring", "Place-value cards: slide the 3 over the zero of 10 to see 13 appear. A ten frame with the 10 grouped in a loop."),
      C: W("story", "drag", "One full egg tray and 3 loose eggs. Ten fingers and 3 more."),
    },
    hard: ["teens up to 19", "from 'ten and 6' to the numeral and back", "the frame is shown for a moment, then hidden", "thirteen versus thirty side by side"],
    stepBack: ["1W3", "1C8"],
    wrong: [
      { when: "31 for 13", means: "digit order is confused" },
      { when: "answering 3", means: "only the ones are seen" },
      { when: "13 versus 30 mixed", means: "'teen' and 'ty' sounds are not separated" },
    ],
  },
  "1W5": {
    ways: {
      A: W("drag", "group", "Ten loose ones snap into a bundle (trade up). Drag bundles and singles into a tens box and a ones box to build a number."),
      B: W("draw", "ring", "Base-ten blocks and a tens-and-ones chart. Tap a digit and it shows what it is worth."),
      C: W("story", "drag", "Pay for something with 10-shilling and 1-shilling coins. Packs of 10 pencils plus singles."),
    },
    hard: ["numbers to 99", "'how many tens in 47'", "break a ten into ones", "'what is the 4 in 47 worth'", "swapped-digit distractors like 47 and 74"],
    stepBack: ["1W4"],
    wrong: [
      { when: "answering 4 for the 4 in 47", means: "digits are read as counting numbers, not place values" },
      { when: "columns swapped", means: "tens and ones order is confused" },
    ],
  },
  "1W6": {
    ways: {
      A: W("drag", "build", "A group of objects appears; build the numeral from digit cards dropped into a tens spot and a ones spot."),
      B: W("tap", "pick", "Tens-and-ones blocks: pick the matching numeral. Tap the cell on a hundred chart."),
      C: W("story", "tap", "Price tags, bus numbers, house numbers, an age badge: which sign shows a child's age?"),
    },
    hard: ["bigger range", "close choices (23, 32, 22, 33)", "writing on a digit pad", "no objects, only a described quantity"],
    stepBack: ["1W5"],
    wrong: [
      { when: "32 for 23", means: "digit order is reversed" },
      { when: "205 for 25", means: "tens and ones are written one after the other" },
    ],
  },
  "1W7": {
    // Reading is the skill here, so letters are part of the task.
    ways: {
      A: W("drag", "build", "Drag letter tiles to build 'seven' under 7 dots. Early rounds supply only the needed letters; later rounds add spares."),
      B: W("drag", "match", "Memory cards matching numeral, dots and word."),
      C: W("story", "tap", "A market sign ('TWO mandazi'), a note from the app ('I have three hens'), a recipe card."),
    },
    hard: ["all numbers mixed", "spare letters", "close spellings (sevn, seven)", "word to numeral and numeral to word"],
    stepBack: ["1W6"],
    wrong: [
      { when: "six and seven, or four and five, confused", means: "word shapes are not yet separated" },
      { when: "scrambled letters", means: "the spelling is not remembered" },
      { when: "right only when letters are supplied", means: "recall has not happened yet" },
    ],
  },
  "1W8": {
    ways: {
      A: W("drag", "match", "Two crates. Pair the fruit one by one; what is left over tells which has more. Tap the bigger."),
      B: W("draw", "line", "Two bars or ten frames side by side. Numbers placed on a number line: further right is more."),
      C: W("story", "tap", "Who has more sweets, a child or the friend? Which of two shops has more eggs? Prices of two items."),
    },
    hard: ["closer numbers", "both teens", "same tens, different ones", "the bigger number is spread out so it looks smaller", "'which is less'", "order three numbers"],
    stepBack: ["1C9", "1C2"],
    wrong: [
      { when: "the bigger-looking pile is picked", means: "count is judged by looks" },
      { when: "29 picked over 31 because 9 > 1", means: "only the ones digit is read" },
      { when: "always the first one picked", means: "guessing" },
    ],
  },
  "1W9": {
    ways: {
      A: W("drag", "match", "Stepping stones with one missing: drag the right numbered stone. Patterns by 1, then 2, 5 and 10."),
      B: W("draw", "line", "A number line or chart row with gaps. Jump arcs show the step size in skip patterns."),
      C: W("story", "drag", "A missing house number on a gate, a gap in a queue of tickets, a missing calendar day."),
    },
    hard: ["two missing numbers", "the gap near the start", "steps of 2, 5, 10", "backward patterns", "a gap that sits across a tens boundary"],
    stepBack: ["1W1", "1C7"],
    wrong: [
      { when: "the next number only is given", means: "the step size is ignored" },
      { when: "the number before is given", means: "the pattern is read backward" },
      { when: "a step of 2 treated as 1", means: "the pattern is not noticed" },
    ],
  },
  "1A1": {
    ways: {
      A: W("drag", "group", "Split 5 mangoes between two baskets by dragging. Hidden version: some mangoes sit under a cup and the child says how many hide."),
      B: W("draw", "ring", "A bond picture (one whole, two parts) and a two-coloured ten frame. Tap to colour the parts."),
      C: W("story", "drag", "One hand, some fingers up and some down. A child shares 10 sweets between two friends."),
    },
    hard: ["whole goes from 5 to 10", "one part missing", "find every way to split a number", "the whole is unseen", "less thinking time"],
    stepBack: ["1C5", "1C6"],
    wrong: [
      { when: "the whole is given as the answer", means: "the parts idea is missing" },
      { when: "only doubles known (3 and 3 for 6)", means: "facts are patterns, not understood" },
      { when: "parts that do not add to the whole", means: "counting slipped" },
    ],
  },
  "1A2": {
    ways: {
      A: W("drag", "group", "Two groups of hens, each in its own pen. Drag both into one yard and count them all."),
      B: W("draw", "ring", "A part-whole picture: two small boxes join into one big box. Two ten-frame rows combine."),
      C: W("story", "drag", "A child has 2 oranges and gets 3 more. Show the story as a picture strip, then 'how many now?'"),
    },
    hard: ["larger groups, total up to 10", "the first group is hidden after joining", "groups join in the opposite order", "three groups described but only two shown"],
    stepBack: ["1C6"],
    wrong: [
      { when: "answer is one of the groups", means: "only the last or first group was counted" },
      { when: "answer is the bigger group", means: "the join was not added" },
      { when: "total off by one", means: "a count slip" },
    ],
  },
  "1A3": {
    ways: {
      A: W("drag", "build", "Under the join picture, drag tiles 2, +, 3, =, 5 into place to write the sentence."),
      B: W("tap", "pick", "A bar picture with its sentence beside it. Match a sentence to its picture from three options."),
      C: W("story", "tap", "The app tells a short story with a picture; the child picks the sentence that goes with it."),
    },
    hard: ["answer left blank", "the sentence is given and the child makes the picture", "blank in the first place", "order flipped (3 + 2)", "a story with 0"],
    stepBack: ["1A2"],
    wrong: [
      { when: "= placed before +", means: "sign roles are mixed" },
      { when: "2 + 3 = 23", means: "digits are joined, not added" },
      { when: "− used for a join", means: "the picture is read wrongly" },
    ],
  },
  "1A4": {
    ways: {
      A: W("tap", "count", "Count all (put both groups together and count from 1), then count on (the first group sits in a closed box with its number on it; the child counts the added ones)."),
      B: W("draw", "line", "A number line with jumps from the first number. A ten frame with the second group added in."),
      C: W("story", "tap", "A child at the market buys 3 mandazi and then 4 more. A word problem as a picture strip."),
    },
    hard: ["larger sums", "bigger number first and smaller number first", "no objects, plain sums", "a word problem with no picture", "both addends similar (4 + 5)"],
    stepBack: ["1A2", "1A1"],
    wrong: [
      { when: "counting on but including the first number again", means: "one too many" },
      { when: "an addend given as the answer", means: "one group was ignored" },
      { when: "a smaller answer", means: "the child subtracted" },
    ],
  },
  "1A5": {
    ways: {
      A: W("drag", "group", "Three friends bring mangoes. Drag each friend's group into the crate in turn and count the running total."),
      B: W("draw", "ring", "A bar with three colours; a ten frame in three colours; a number line with three jumps."),
      C: W("story", "drag", "Three shelves with some eggs each; three mums each give some seeds."),
    },
    hard: ["order shuffled", "one group hidden", "a zero among the numbers", "'add in a different order, same total'", "the sum goes from 6 up to 10"],
    stepBack: ["1A4", "1A1"],
    wrong: [
      { when: "only two numbers added", means: "a group is dropped" },
      { when: "a partial running total as the final answer", means: "the last add is skipped" },
    ],
  },
  "1A6": {
    ways: {
      A: W("drag", "group", "Bundles of ten plus loose ones. Add the extra ones to the loose ones; the bundles stay."),
      B: W("draw", "line", "Hundred chart: start on 34 and jump 5 to the right. Column board: ones with ones, tens with tens."),
      C: W("story", "drag", "A child has 32 shillings in coins and receives 5 one-shilling coins."),
    },
    hard: ["bigger tens", "the 1-digit number first (5 + 34)", "a word problem", "an unseen starting amount", "the ones sum reaches 9 but never crosses 10"],
    stepBack: ["1A4", "1W5"],
    wrong: [
      { when: "34 + 5 = 84", means: "the tens digit was added to, so place value is missed" },
      { when: "answer 9", means: "the tens were forgotten" },
    ],
  },
  "1A7": {
    ways: {
      A: W("drag", "group", "3 bundles of ten plus 4 bundles of ten make 7 bundles. Bundles join in a crate."),
      B: W("draw", "line", "Hundred chart: jump down the column. Column board with tens only."),
      C: W("story", "drag", "Stacks of 10-shilling coins; boxes of 10 pencils."),
    },
    hard: ["totals up to 100", "a word problem", "a missing tens number", "tens given as numbers only, no bundles"],
    stepBack: ["1W5", "1A4"],
    wrong: [
      { when: "30 + 40 = 7", means: "the ten is dropped" },
      { when: "30 + 40 = 700", means: "zeros are stuck on" },
    ],
  },
  "1A8": {
    ways: {
      A: W("drag", "match", "A child hops along stones in equal jumps. A stone is missing: drag the right number."),
      B: W("draw", "line", "Hundred chart with highlighted cells and arcs showing the jump size. A number line with the same jump repeated."),
      C: W("story", "drag", "A child saves 10 shillings every week: what is in the jar in week 3? A plant grows 2 cm every day."),
    },
    hard: ["jumps other than 10 (2, 5, 20)", "the gap at the start", "two gaps", "the child must find the jump size, not be given it"],
    stepBack: ["1A7", "1W9"],
    wrong: [
      { when: "continuing by 1", means: "the jump size is not noticed" },
      { when: "the previous number given", means: "the pattern is read backward" },
      { when: "a different step", means: "two terms were compared wrongly" },
    ],
  },
  "1A9": {
    ways: {
      A: W("drag", "group", "8 counters sit in a ten frame, 5 more wait. Drag 2 over to fill the frame, then see 10 and 3 left."),
      B: W("draw", "ring", "Two ten frames with an arrow showing the move: 8 + 5 becomes 10 + 3."),
      C: W("story", "drag", "A full egg tray holds 10; 8 eggs are in it and 5 more arrive. Fill the tray first. A matatu row of 10 seats."),
    },
    hard: ["addends further from 10 (7 + 6)", "the child must find the amount to move", "the frame is hidden", "an unfamiliar order"],
    stepBack: ["1A1", "1W4"],
    wrong: [
      { when: "counting one by one to the answer", means: "the make-a-ten strategy is not yet used" },
      { when: "moving the wrong amount (3 instead of 2)", means: "the 'how far to ten' bond is missing" },
      { when: "forgetting the leftover", means: "the second step is dropped" },
    ],
  },
  "1S1": {
    ways: {
      A: W("drag", "group", "Hens in a yard. Drag some out through the gate and count what is left."),
      B: W("draw", "ring", "A row of 5 with 2 crossed out. A ten frame where counters are lifted off."),
      C: W("story", "drag", "A child eats 2 of 5 mandazi. Balloons pop. Birds fly away from a branch."),
    },
    hard: ["start grows toward 10", "the taken group is hidden once it leaves", "a story with no picture", "count what is left without seeing the start again"],
    stepBack: ["1C6"],
    wrong: [
      { when: "answer is the number taken away", means: "the child reports what moved, not what stayed" },
      { when: "answer is the start number", means: "nothing was taken in the child's mind" },
      { when: "counting the removed ones too", means: "one too many or too few" },
    ],
  },
  "1S2": {
    ways: {
      A: W("drag", "build", "Under the take-away picture, drag tiles 5, −, 2, =, 3 into place."),
      B: W("tap", "pick", "Match a picture to its sentence from three options. A bar picture with the sentence beside it."),
      C: W("story", "tap", "The app tells a short story; the child picks the sentence."),
    },
    hard: ["answer blank", "sentence given and the child shows it with objects", "start blank", "a picture where the child must choose + or −"],
    stepBack: ["1S1"],
    wrong: [
      { when: "+ used", means: "the picture is read as a join" },
      { when: "2 − 5", means: "the start and the part taken away are swapped" },
    ],
  },
  "1S3": {
    ways: {
      A: W("drag", "group", "Take counters away one at a time, then count back from the start without the objects (first with objects, then the objects fade)."),
      B: W("draw", "line", "Number line: jump back. Ten frame: lift counters off."),
      C: W("story", "drag", "A child has 9 oranges and gives 4 to a friend."),
    },
    hard: ["start up to 9", "a zero in the question", "larger take-aways (7 − 5)", "no picture", "a word problem"],
    stepBack: ["1S1", "1C7"],
    wrong: [
      { when: "off by one when counting back", means: "the start was counted as a step" },
      { when: "an answer bigger than the start", means: "the child added" },
      { when: "3 − 7 for 7 − 3", means: "the order of numbers is ignored" },
    ],
  },
  "1S4": {
    ways: {
      A: W("drag", "group", "A full ten frame plus 4 counters (14). Take away 6: lift the 4 loose ones first, then 2 from the frame."),
      B: W("draw", "line", "Number line: jump back to 10, then the rest. A fact triangle shows 6 + 8 = 14, so 14 − 6 = 8."),
      C: W("story", "drag", "An egg tray full of 10 and 4 loose eggs. A child sells 6."),
    },
    hard: ["11 to 20", "bigger take-aways", "no picture", "a word problem", "the addition fact shown first, then the subtraction asked"],
    stepBack: ["1S3", "1A1"],
    wrong: [
      { when: "14 − 6 = 12", means: "the smaller digit is taken from the bigger in each place (6 − 4 = 2): place value is the gap, not facts" },
    ],
  },
  "1S5": {
    ways: {
      A: W("drag", "group", "Drop 3 balls into a jar, then take 3 out. Back to the start. Repeat with a different number."),
      B: W("tap", "pick", "A fact triangle with 3 numbers: pick which sentences it makes. A bond picture with two parts and a whole."),
      C: W("story", "tap", "A child puts coins in the jar and takes them out. 'I added 3, so how many must I take to be back where I started?'"),
    },
    hard: ["missing-number form (? + 4 = 9, so 9 − 4 = ?)", "bigger numbers", "choose which sentences belong to one family", "no picture"],
    stepBack: ["1A4", "1S3"],
    wrong: [
      { when: "picking a sentence with a number that does not belong", means: "the 3 numbers of a family are not held together" },
      { when: "the answer changes after 'undo'", means: "add and take away are seen as separate" },
    ],
  },
  "1S6": {
    ways: {
      A: W("drag", "match", "Two lines of oranges. Pair them one by one and count the unpaired ones."),
      B: W("draw", "ring", "Two bars with a bracket on the gap. Two ten frames, one fuller than the other."),
      C: W("story", "tap", "A child has 7 oranges and a friend has 4: how many more does a child have? A race: how far ahead is the runner?"),
    },
    hard: ["bigger numbers", "'how many fewer'", "pairing hidden", "no picture", "a word problem"],
    stepBack: ["1W8", "1C2"],
    wrong: [
      { when: "the bigger number (7) is given", means: "the question is read as 'who has more'" },
      { when: "the total is given", means: "the child added" },
      { when: "a person named instead of a number", means: "the question is read as 'which one', not 'how many more'" },
    ],
  },
  "1S7": {
    ways: {
      A: W("drag", "group", "7 bundles of ten; drag 3 bundles away; count the rest."),
      B: W("draw", "line", "Hundred chart: jump up the column. Column board with tens only."),
      C: W("story", "drag", "Coins of 10 shillings; boxes of 10 pencils sold at a stall."),
    },
    hard: ["starting numbers up to 90", "a word problem", "numbers only, no bundles", "a missing starting amount"],
    stepBack: ["1W5", "1S3"],
    wrong: [
      { when: "70 − 30 = 4", means: "the zeros were dropped and the child solved 7 − 3" },
      { when: "70 − 30 = 100", means: "the child added" },
    ],
  },
  "1S8": {
    ways: {
      A: W("drag", "match", "Stepping stones going down with one stone missing. Drag the right number."),
      B: W("draw", "line", "Hundred chart climbing upward with highlighted cells; a number line with equal jumps back."),
      C: W("story", "drag", "A jar of 100 shillings emptied 10 a week. A candle burning down."),
    },
    hard: ["jumps other than 10 (2, 5, 20)", "a gap at the start", "two gaps", "the jump size must be found"],
    stepBack: ["1S7", "1W2"],
    wrong: [
      { when: "continuing upward", means: "the direction is wrong" },
      { when: "continuing by 1", means: "the jump size is not seen" },
      { when: "the jump size changing mid-pattern", means: "two terms were compared wrongly" },
    ],
  },
};

export const waysForStep = (id) => WAYS_GRADE_1[id] || null;
