# EduVibe skill map: Grade 1–3 Numbers (draft)

Nov 12, 2026 · @Stiano

## How to read this map

This is the engine's skill map for Grade 1 to 3 Numbers: every step a child climbs, the engine tool that teaches it, what it builds on, and its "why does this work" question. Once you approve it, I code it, and from then on the engine splits any Numbers outcome into these steps by itself.

- **One row = one step.** A step is one small skill. Each curriculum outcome becomes one or more steps. Rows marked **(added)** are building blocks or why-steps the curriculum doesn't name but the child needs.
- **Tools are listed in CPA order.** Concrete first, then pictorial, then abstract, then the word problem. A new step always starts at the first tool listed.
- **Builds on** names the steps that must be finished first. When a child struggles, the rules engine steps back to these.
- **Why question** is what the child is asked once they can do the step, in the engine's own words. Most come from the engine's existing decision points. Ones marked *new* don't exist yet.
- **Rounds** stay as agreed: about 5, adaptive. A step is finished after the last 2 rounds are right with no hints. The first review is due about a day later (sooner if the step had wrong or hinted rounds). After that the engine sets the gap itself, growing with each clean review and shrinking after hinted ones, always between 1 hour and 60 days.
- **Stretch** marks engine skills that go beyond the curriculum for that grade. I kept them because the curriculum is a starting map, not a limit.

Each step also has a `summary`: a separate one-line description, used for the 15 steps whose curriculum `outcome` is empty. `outcome` stays the official curriculum text.

When a child struggles, the engine follows `stepBackTo` where a step has it, instead of the plain "Builds on" list: 2A3, 2A6 and 2S5 go to 2W2 then 2W3; 3A2, 3A5 and 3S2 go to 3W2 then 3W3. Wrong-answer choices are built from named mistakes (`frontend/src/engine/core/mistakes.ts`), so a wrong pick says which mistake it was. If the place value steps are already finished (and not due), the step goes back to the number facts ("Builds on") once per stuck episode; if the child is still wrong after that, the step is parked and shows on the parent screen as needing help, instead of looping through easy steps again. A parked step retries after 1 day; after its second park it is not retried again and waits for a grown-up (the parent screen says "Waiting for a grown-up") until the parent resumes it or it is finished.

Step ids read grade, sub-strand, number: **1A3** is Grade 1, Addition, step 3. Sub-strand letters: C Number Concept, W Whole Numbers, F Fractions, A Addition, S Subtraction, M Multiplication, D Division.

What to check: the order of steps, anything wrong or missing, and the questions at the end.

## Grade 1 Numbers

Grade 1 has 4 sub-strands and 36 steps, 7 of them added and 1 stretch. The engine covers most of it; the gaps are ordering objects, adding three numbers, and 2-digit sums up to 100.

### 1C Number Concept

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 1C0 (added) | Find the one the same (matching). First Grade 1 skill; also the step-back for 1C1, 1C2 and 1C5 | Compare sets: match (no real same/different task yet) | none | *none needed* |
| 1C1 | Sort objects by one rule (colour, shape, size) | Sorting | none | What rule did you use? (sort\_rule) |
| 1C2 | Pair and match objects one to one | Compare sets: match | none | How can you check which has more? (compare\_how\_check) |
| 1C3 | Order objects smallest to biggest and back | Sorting tool, order_size (wired in steps.js) | 1C1 | Why does the order flip when you go back? *new* |
| 1C4 | Make and continue a pattern with objects | Patterns | 1C1 | What comes next, and how do you know? (pattern\_next) |
| 1C5 (added) | See 1 to 6 without counting | Quick looks: dice, ten frame, scatter | none | How did you see it so fast? (subitise) |
| 1C6 (added) | Count objects, touching each once | Counting: in a line, then scattered | 1C2 | Why touch each one only once? (count\_touch\_once) |
| 1C7 | Say number names in order to 50 (tap version: "tap the next number"; needs audio) | Counting line → hundred chart: find | 1C6 | *none needed* |
| 1C8 | Show numbers 1 to 30 with objects | Counting → bundles: build | 1C6 | *none needed* |
| 1C9 | A group has one count, however you move it | Counting: scattered, then moved | 1C6 | Did the number change when we spread them out? *new* |

### 1W Whole Numbers

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 1W1 | Count forward to 100 | Number line (levels 0 to 3) → hundred chart: move | 1C7 | *none needed* |
| 1W2 | Count backward from 100 | Number line → hundred chart: move | 1W1 | *none needed* |
| 1W3 | Show numbers 1 to 50 with objects | Bundles: build → base ten | 1C8 | *none needed* |
| 1W4 (added) | Teen numbers are ten and some more | Ten frame → number words: build teen | 1W3 | Why is 14 one ten and four? (build\_teen) |
| 1W5 | Tens and ones place value | Bundles: trade up → base ten → place value chart: build, read | 1W4 | When do we make a ten? (trade\_when) · Which column does this digit go in? (column\_for\_digit) |
| 1W6 | Read and write 1 to 50 in figures | Place value chart: read → number words: word to numeral | 1W5 | *none needed* |
| 1W7 | Write 1 to 10 in words | Number words | 1W6 | Which words are tricky to spell? (word\_tricky) |
| 1W8 (added) | Compare two numbers | Compare sets: count → base ten: compare | 1W5 | Which is bigger, and how do you know? (compare\_bigger) |
| 1W9 | Missing numbers in patterns to 20 | Number line → hundred chart: missing | 1W1 | *none needed* |

### 1A Addition

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 1A1 (added) | Number bonds to 5, then to 10 | Number bonds: whole, missing, all ways | 1C5, 1C6 | What number is missing to make 10? (bond\_missing) |
| 1A2 | Adding is putting groups together | Count them all (counting tray) | 1C6 | *none needed* |
| 1A3 | Use + and = in a sentence | Word problems, joining, levels 0 to 1 | 1A2 | Is this a joining story? (story\_type) |
| 1A4 | Add two single digits, sum up to 10 | Count all → count on (number line) | 1A2, 1A1 | Why start from the bigger number? (count\_on\_start) · Which line do we use? (line\_which) |
| 1A5 | Add three single digits, sum up to 10 | add_three method (wired in steps.js) | 1A4, 1A1 | Which two make 10 first? *new* |
| 1A6 | Add a 2-digit and a 1-digit number, no regrouping, sum up to 100 | Count on → hundred chart: add by moving. **Count on stops at 17 in Grade 1; column board starts at Grade 2** | 1A4, 1W5 | Why only the ones change? *new* |
| 1A7 | Add multiples of 10 up to 100, vertically | Skip count by 10 → hundred chart. **Vertical form needs column board, Grade 2 only** | 1W5 | Why do only the tens change? *new* |
| 1A8 | Missing numbers in addition patterns to 100 | Skip count → hundred chart: missing | 1A6 | *none needed* |
| 1A9 (stretch) | Make a ten to add, sum 11 to 18 | Ten frame: make a ten | 1A1, 1W4 | Why fill the ten first? (make\_ten\_first) |

### 1S Subtraction

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 1S1 | Subtracting is taking away | Take away (counting tray) | 1C6 | *none needed* |
| 1S2 | Use − and = in a sentence | Word problems, taking away, levels 0 to 1 | 1S1 | Is this a take-away story? (story\_type) |
| 1S3 | Subtract single digits | Take away → count back (number line) | 1S1 | How big is each hop? (hop\_size) |
| 1S4 | Take a 1-digit from a 2-digit number using facts | Count back → jump back to a ten (11 to 19) | 1S3, 1A1 | Why stop at the ten first? *new* |
| 1S5 | Adding and subtracting undo each other | Count up to find the missing number | 1A4, 1S3 | Why can adding find a take-away answer? *new* |
| 1S6 (added) | Comparing: how many more? | Word problems, comparing | 1S5, 1W8 | Is this a comparing story? (story\_type) |
| 1S7 | Subtract multiples of 10 up to 90 | Skip count back by 10 → hundred chart: subtract | 1W5 | *none needed* |
| 1S8 | Missing numbers in subtraction patterns to 100 | Hundred chart: missing | 1S7 | *none needed* |

## Grade 2 Numbers

Grade 2 has 7 sub-strands and 32 steps, 4 added and 1 stretch. Every step builds on a finished Grade 1 step, so a child who struggles drops back into Grade 1 steps, not just earlier Grade 2 ones. The one gap is adding three numbers.

### 2C Number Concept

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 2C1 | Show numbers 1 to 100 with objects around them | Bundles: build → base ten | 1W3 | *none needed* |
| 2C2 | Read numbers 1 to 100 in figures | Hundred chart: find → place value chart: read | 1W6, 2C1 | Which row is it in? (chart\_row) |

### 2W Whole Numbers

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 2W1 | Count forward and back to 100 from any number | Number line → hundred chart: move | 1W1, 1W2 | Which way do we move? (chart\_move) |
| 2W2 | Place value up to hundreds | Bundles: trade up and down → base ten → place value chart | 1W5 | When do we make a hundred? (trade\_when) · When do we break one? (trade\_down\_when) |
| 2W3 (added) | Write a number as hundreds + tens + ones | Place value chart: expanded | 2W2 | *none needed* |
| 2W4 (added) | Compare numbers using place value, with < and > | Base ten: compare → place value chart: compare | 1W8, 2W2 | Which place do we look at first? (compare\_place) · Which way does the sign point? (compare\_symbol) |
| 2W5 | Read and write 1 to 20 in words | Number words: build teen, word to numeral | 1W7, 1W4 | Which words are tricky? (word\_tricky) |
| 2W6 | Skip on the number line by 2, 5 and 10 | Skip line → skip counting (number line) | 1W1 | *none needed* |
| 2W7 | Missing numbers in patterns to 100 | Hundred chart: missing → skip counting | 2W6, 1W9 | Why does the tens digit go up each row? (chart\_tens\_first) |

### 2F Fractions

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 2F1 (added) | Equal shares are fair shares | Fair shares: cut and shade | 1C9 | Are these parts the same size? (fr\_which\_equal) |
| 2F2 | A half is one of 2 equal parts of a whole | Fair shares: halves → is it a half? → fraction strips | 2F1 | Is this really a half? (fs\_tap\_half) |
| 2F3 | A quarter is one of 4 equal parts of a whole | Fair shares: quarters → is it a quarter? → fraction strips: quarters | 2F2 | What do we call this part? (fr\_name) |

### 2A Addition

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 2A1 | Make a ten to add, sum 11 to 18 | Ten frame: make a ten | 1A1, 1W4 | Why fill the ten first? (make\_ten\_first) |
| 2A2 | Add a 2-digit and a 1-digit number, no regrouping | Count on → column board: no carry | 1A6, 2W2 | Which column do we start with? (column\_start) |
| 2A3 | Add a 2-digit and a 1-digit number, with regrouping | Jump to the next ten → column board: carry once | 2A1, 2A2 | When do we carry? (carry\_when) |
| 2A4 | Add three single digits, sum up to 20 | add_three method (wired in steps.js) | 1A5, 2A1 | Which two make 10 first? *new* |
| 2A5 | Add two 2-digit numbers, no regrouping | Add the tens, then the ones → column board | 2A2 | Why add tens with tens? *new* |
| 2A6 | Add two 2-digit numbers, with regrouping, sum up to 100 | Add tens then ones → column board: carry once | 2A3, 2A5 | When do we carry? (carry\_when) |
| 2A7 | Missing numbers in addition patterns to 100 | Count up to find the missing number → hundred chart | 2A5, 1A8 | *none needed* |

### 2S Subtraction

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 2S1 | Subtract up to 2-digit numbers, no regrouping | Count back → take away tens, then ones → column board: no untie | 1S4, 2W2 | Which column do we start with? (column\_start) |
| 2S2 | Adding and subtracting undo each other, to 100 | Count up to find the missing number | 1S5, 2A5 | Why can adding check a take-away? *new* |
| 2S3 | Missing numbers in 2-digit subtraction | Count up to find the missing number | 2S2 | *none needed* |
| 2S4 | Missing numbers in subtraction patterns to 100 | Hundred chart: missing → skip count back | 2S1, 1S8 | *none needed* |
| 2S5 (stretch) | Subtract with regrouping | Jump back to a ten → column board: untie a ten | 2S1 | When do we untie a ten? (untie\_when) |

### 2M Multiplication

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 2M1 (added) | Equal groups | Equal groups: are they equal? make them | 1C6 | Are all the groups the same? (group\_equal) |
| 2M2 | Multiplication is repeated addition, numbers 1 to 5, up to 5 times | Equal groups: count → skip line | 2M1, 2W6 | *none needed* |
| 2M3 | Write repeated addition with × | Equal groups → arrays: read; word problems, equal groups | 2M2 | Is this an equal groups story? (story\_type) |
| 2M4 | Multiply single digits by 1, 2, 3, 4, 5 and 10 | Arrays: read, turn → skip line: times → times ten | 2M3 | Why is 3 × 4 the same as 4 × 3? *new* |

### 2D Division

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 2D1 | Division is sharing equally | Sharing plates: one each | 2M1 | Is it fair? (share\_fair) |
| 2D2 | Division is making equal groups | Sharing plates: groups → share or group? | 2D1, 2M2 | Are we sharing or grouping? (sg\_which) |
| 2D3 | Write division with ÷ | Word problems, sharing; divide\_ways tool | 2D2 | Is this a sharing story? (story\_type) |
| 2D4 | Divide up to 25 by 2, 3, 4 and 5, no remainder | Sharing plates → fact family | 2D3, 2M4 | Which times fact helps? (fam\_times) |

## Grade 3 Numbers

Grade 3 has 7 sub-strands and 28 steps, 2 added and 1 stretch. Gaps: bundles and the column board do not yet reach the thousand (the base ten and place value chart do).

### 3C Number Concept

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 3C1 | Ordinal numbers for position, 1st to 20th | Ordinals | 1W1 | Who is in this position? (ordinal\_who) |

### 3W Whole Numbers

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 3W1 | Count forward and back from 1 to 1,000 | Number line → hundred chart: pages | 2W1 | Which page is it on? (chart\_page) |
| 3W2 | Place value up to thousands | Bundles → base ten (with a thousand piece, 1000 to 4999) → place value chart. Bundles and the column board do not know the thousand yet; the column board stops at 999 | 2W2 | When do we make a thousand? (trade\_when) |
| 3W3 (added) | Zero holds a place | Place value chart: build, read | 3W2 | Why do we need the zero in 305? (zero\_place) |
| 3W4 | Read numbers 1 to 1,000 in figures | Place value chart: read, expanded | 3W3, 2W3 | *none needed* |
| 3W5 (added) | Compare numbers up to 1,000 | Base ten: compare → place value chart: compare | 2W4, 3W2 | Which place do we look at first? (compare\_place) |
| 3W6 | Read and write 1 to 100 in words | Number words | 2W5 | Which words are tricky? (word\_tricky) |
| 3W7 | Skip on the number line, including by 100 | Skip line → skip counting | 2W6 | *none needed* |
| 3W8 | Missing numbers in patterns to 1,000 | Hundred chart: missing → skip counting | 3W7, 2W7 | *none needed* |

### 3F Fractions

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 3F1 | An eighth is one of 8 equal parts of a whole | Fair shares: eighths → fraction strips: eighths | 2F3 | What do we call this part? (fr\_name) |
| 3F2 | A half of a group | Fraction of a group: half | 2F2, 2D1 | How many groups do we make? (fg\_groups) |
| 3F3 | A quarter and an eighth of a group | Fraction of a group: quarter, eighth | 3F2, 2D4 | How many groups do we make? (fg\_groups) |
| 3F4 (stretch) | Compare unit fractions | Compare fractions | 3F1 | Which piece is bigger, and why? (fc\_tap\_bigger) |

### 3A Addition

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 3A1 | Add a 3-digit and up to a 2-digit number, no regrouping | Count on → add tens, then ones → column board | 2A5, 3W2 | Which column do we start with? (column\_start) |
| 3A2 | The same, with one regrouping, sum up to 1,000 | Jump to the next ten → column board: carry once | 3A1, 2A6 | When do we carry? (carry\_when) |
| 3A3 | Add three single digits, sum up to 27 | add_three method (wired in steps.js) | 2A4 | Which two make 10 first? *new* |
| 3A4 | Add two 3-digit numbers, no regrouping | Column board. **The number line method only adds a 2-digit second number** | 3A1 | Why add hundreds with hundreds? *new* |
| 3A5 | Add two 3-digit numbers, one regrouping, sum up to 1,000 | Column board: carry once | 3A2, 3A4 | When do we carry? (carry\_when) |
| 3A6 | Missing numbers in addition patterns to 1,000 | Count up to find the missing number | 3A4, 2A7 | *none needed* |
| 3A7 | Create addition patterns to 1,000 | Patterns → skip counting; the child makes the rule | 3A6, 3W7 | What is your rule? (pattern\_next) |

### 3S Subtraction

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 3S1 | Subtract up to 3-digit numbers, no regrouping | Count back → take away tens, then ones → column board | 2S1, 3W2 | Which column do we start with? (column\_start) |
| 3S2 | Subtract with one regrouping | Jump back to a ten → column board: untie a ten | 3S1, 2S5 | When do we untie? (untie\_when) · What if there's a zero? (untie\_zero) |
| 3S3 | Missing numbers in subtraction | Count up to find the missing number (up to 1,000) | 3S1, 2S3 | Why can adding find the gap? *new* |
| 3S4 | Missing numbers in subtraction patterns to 1,000 | Hundred chart → skip count back | 3S1, 2S4 | *none needed* |

### 3M Multiplication

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 3M1 | Multiply by 6 to 10 | Skip line: 6 to 10 → arrays → times ten | 2M4 | Why does turning the array give the same answer? *new* |
| 3M2 | Multiply single digits by 1 to 10 in stories | Word problems, equal groups | 3M1 | Is this an equal groups story? (story\_type) |

### 3D Division

| Step | Child learns | Tools (C → P → A → word) | Builds on | Why question |
| --- | --- | --- | --- | --- |
| 3D1 | Division as repeated subtraction, up to 5 times | Repeated subtraction | 2D2, 2S1 | What do we take away next? (back\_next) |
| 3D2 | Multiplication and division undo each other, up to 9 × 10 | Fact family | 3D1, 3M1 | Which times fact helps? (fam\_times) |

## Approved answers (Stiano, 13 Nov 2026)

1. Keep the 3 stretch steps (1A9, 2S5, 3F4). They open only after every other step in that sub-strand is finished cleanly (last rounds right, no hints) and never count against the child.
2. Build the new "add three numbers" method (find two that make 10, then add the third). Built after the lesson player works.
3. Order as drafted. Addition and subtraction run side by side. A step opens when its "Builds on" steps are finished; among open steps, row order wins.
