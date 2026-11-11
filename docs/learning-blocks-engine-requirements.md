# Learning Blocks Engine: requirements (draft)

Date: 10 Nov 2026
Status: draft for discussion. Nothing here is built yet.
Working name: "Learning Blocks Engine" (the ABC model). Rename it if you like.

---

## 1. The idea in one page

Store every piece **once**. Let the engine **combine** pieces for each need.

| Block | What it is | Stored once, used many times | Example |
|---|---|---|---|
| **A. Things** | Pictures of real objects | One mango drawing → 1, 12 or 100 mangoes | mango, hen, KSh 10 coin, bottle top |
| **B. Tools** | Learning tools the child can work with | One number line → every jump question | number line, ten-frame, abacus, clock, place-value chart |
| **C. Moves** | Actions a child (or the engine) does on a tool | One "jump" move → all number-line work | count, drag, group into tens, jump back, cut in half, turn the clock hand |
| **D. Methods** | A short list of moves that solves one kind of question | One "jump back to a ten" method → hundreds of subtraction questions | count on, make ten, column add with regrouping, share equally |

**A lesson item = a Method + numbers + a Tool + a Thing.**

The same item plays in four modes:

| Mode | Teaching name | What happens |
|---|---|---|
| **Show** | I do | The engine does every move and shows each step. The child taps "Next". |
| **Together** | We do | The child does each move. The engine checks every step and helps at once. Support fades. |
| **Alone** | You do | The child does it all and gives the answer. This is today's quiz. |
| **Fix** | After a miss | The engine replays the child's moves next to the right moves, then teaches the step they missed. |

Example: 34 − 8, number line, frog.
- Show: frog at 34 jumps back 4 to 30, then 4 more to 26.
- Together: "Jump back to the nearest ten." The child drags the frog. If it lands on 31, the engine shows that 31 is not a ten and lets the child try again.
- Alone: the child does both jumps and types 26.
- Fix: the child's wrong jump (to 24) is drawn in red next to the right jumps in green. Then the engine teaches the "back to a ten" step again.

Why this is better than today:
- The AI only chooses **method, numbers and story**. The **engine** draws, animates, checks and explains. No wrong pictures, no AI maths mistakes, and no 16-word explanations.
- Teaching (Show, Together) and testing (Alone) come from **the same stored method**, so they always match.
- "Help after 2 misses" becomes real teaching, not just an easier question.

---

## 2. What the research says

Each point is marked **Checked** (I read the source or the code), **Reported** (from a secondary source or snippet) or **Unknown**.

### 2.1 How young children learn maths

- **Reported:** The Concrete → Pictorial → Abstract (CPA) path is widely used. Children start with objects, move to pictures, then use symbols. Sources warn against moving to symbols too early with the youngest children. This fits the engine: a **Tool** is the "concrete" part on a screen, a **Thing** picture is "pictorial", and the numbers are "abstract". The engine can move a child along this path on purpose.
- **Reported:** The UK Education Endowment Foundation (EEF) guidance for ages 3–7 lists "use manipulatives and representations" as one of its 5 recommendations. Its main points:
  - use the same tools consistently across the school;
  - let children get familiar with a tool through play first;
  - use tools to get children talking about maths;
  - digital and physical tools used together help children see that "five is five, even when it looks different".
- **Reported:** Reviews of **virtual (on-screen) manipulatives** find overall **moderate positive** effects compared with other teaching. Results depend on the topic and on how well they are used. So the tool alone is not enough: the method and the order of steps matter as much.
- **Unknown:** I found no study of on-screen manipulatives with Kenyan Grade 1–3 children specifically.

### 2.2 Kenya and CBC

- **Reported:** The Grade 3 Mathematics Activities design (rationalized) has 3 strands and 150 lessons:
  - **Numbers (101 lessons):** number activities (ordering, position); whole numbers (counting, place value, patterns); addition up to 3 digits with regrouping; subtraction up to 3 digits with regrouping and missing numbers; multiplication (repeated addition, single digit, ×10); division (repeated subtraction, no remainder); fractions (½, ¼, ⅛ of a whole and of a group).
  - **Measurement (40):** length (m), mass (kg), capacity (l), time (minutes, clocks), money (KSh up to 1000).
  - **Geometry (9):** position and direction (left and right turns); shapes (combined shapes).
  - **To check:** confirm this against the current official KICD PDF. The official link I tried returned 404.
- **Reported:** Kenyan teaching guides use **locally available counters** such as bottle tops, sticks and stones. One Grade 3 rubric asks teachers to prepare counters from bottle tops, cardboard or cartons.
- **Reported:** A Kenyatta University study (Kiambu County) links low numeracy in lower primary to a shortage of teaching materials. An on-screen tool library could fill part of this gap for children who have the app.
- **Reported:** Lower primary also covers English, Kiswahili, Environmental Activities and others, each with its own design and suggested learning experiences. I did not extract their activity lists. **To do** before building non-maths tools.

### 2.3 What EduVibe already has (Checked, in the code)

- **Things:** 14 SVG objects stored once and drawn many times: ball, banana, apple, orange, mango, bead, block, counter, spoon, pencil, crayon, hen, shell, star (`frontend/src/components/learner/diagrams/objectIcons.tsx`, `backend/utils/objectKinds.js`).
- **Pictures (diagrams):** object_quantity, number_line, place_value, comparison, labeled_boxes, coordinate_plane, plus template types such as bar_model, fraction_bars and counting_circles.
- **Ways to answer:** multiple_choice, numeric_entry, drag_to_target, matching_pairs, odd_one_out.
- **Interactive?** The number line is **only a picture**: nothing on it can be tapped or dragged (`LiveDiagram.tsx`). Drag-to-target is the only "moving" interaction.
- **Teaching after a miss:** after 3 misses in a row, a card shows the question, the answer and one explanation of at most 16 words. There is no step-by-step teaching.
- **Column addition:** `AdditionWorkedExample.tsx` already shows column addition steps. It is the closest thing to a "method" today.

**Conclusion:** the idea is not new to EduVibe, but today the engine only does **pictures**. It has no **tools you can use**, no **moves**, and no **methods**. Those three are the new work.

---

## 3. Requirements

Numbering lets us talk about each item ("let's drop T14", "M3 first").

### A. Things (the picture library)

**A1. One source per thing.** Each thing is stored once as a vector drawing (SVG). It is never a photo or AI image made per question.

**A2. Engine draws any amount.** The engine draws a thing 1 to 1000 times, in rows, groups, piles, scattered, or inside a tool (in a ten-frame, on a plate, in a bundle).

**A3. Kenyan catalogue first.** Start with things a Kenyan child sees daily. Suggested starting list (about 60):
- **Food:** mango, banana, orange, avocado, pawpaw, pineapple, sugarcane piece, maize cob, egg, mandazi, chapati, cup of tea.
- **Animals:** hen, chick, goat, cow, sheep, dog, cat, fish, bird, butterfly.
- **School:** pencil, crayon, exercise book, ruler, eraser, chalk, school bag.
- **Counters:** bottle top, stick, stone, bead, seed, shell, block, counter.
- **Money (real KSh designs, drawn simply):** coins 1, 5, 10, 20; notes 50, 100, 200, 500, 1000.
- **Measuring:** jug, cup, bottle, 1-litre container, basin, bucket, weighing balance, kg mass, metre rule, tape measure.
- **Home and around:** chair, cup, plate, spoon, tree, flower, ball, matatu, bicycle, house.
- **Shapes:** square, rectangle, triangle, circle, oval, and solid shapes (cube, cuboid, cylinder, sphere, cone).

**A4. States.** A thing can have states where it makes sense: whole, cut in halves, quarters or eighths (for fractions); full, half full or empty (containers); open or closed; facing left or right (for direction).

**A5. Variants without new files.** Colour and size change by settings, not by new drawings. One mango, three sizes.

**A6. Names.** Every thing has a singular and plural name in English and Kiswahili (mango/mangoes, embe/maembe), so the engine writes correct sentences.

**A7. Facts the engine can use.** Each thing has tags: countable, can be cut, can be poured, has a value (money), has a mass, typical size. The engine then never asks to "pour a goat" or "cut a coin".

**A8. No words inside pictures.** A picture never contains written labels, so the same picture works in any language.

**A9. Works everywhere.** Readable on small cheap phones, in light and dark mode, and still clear when drawn small (for example 30 mangoes on one screen).

**A10. Small and fast.** Each drawing stays small (a few KB), so a lesson with 100 objects still loads fast on slow data.

**A11. Review and add.** Admins can preview every thing in every state, and add a new thing with automatic checks (size, no text, has names, has tags).

### B. Tools (the learning tools)

#### B-general: rules every tool follows

**B0.1 Built from settings.** A tool is drawn only from settings (range, step, which things, what is shown). The same settings always draw the same tool.

**B0.2 Three control levels.**
- Show: the engine moves the tool and the child watches.
- Together: the child moves the tool and each step is checked.
- Free: the child explores with no checking. This is for play, so children get to know the tool.

**B0.3 Tap and drag.** Every action works by tap or by drag. Touch targets are at least 48 px. Nothing needs precise finger control; for example, the frog snaps to the nearest mark.

**B0.4 Undo and reset.** The child can undo the last move and reset the tool.

**B0.5 Records every move.** The tool records each move: what, where, when, right or wrong. This feeds checking (G) and the learner model (BKT).

**B0.6 Saves its state.** The state can be saved and restored, so a lesson survives a refresh or the idle pause.

**B0.7 Very few words.** Instructions are short and backed by pictures and arrows, so a Grade 1 child who reads slowly can still use the tool.

**B0.8 Same look across the app.** The same tool looks and works the same everywhere, in every lesson and grade. This follows the EEF advice on consistency.

**B0.9 Low-end phones.** A tool runs smoothly on a cheap Android phone and still works on a weak connection once loaded.

**B0.10 Accessible.** Keyboard use, visible focus, readable contrast, and no information shown by colour alone (right and wrong also get a shape or icon).

#### B-list: the tools

For each tool: what it teaches (CBC area), what the child can do, and its main settings.

| # | Tool | Teaches (CBC area) | Child can | Main settings |
|---|---|---|---|---|
| T1 | **Counting tray** | counting, more/less, sharing | add, remove, tap to count, move things | thing, starting amount, max |
| T2 | **Five-frame / ten-frame** | numbers to 10/20, make ten, addition facts | fill and empty cells, see "how many more to 10" | 1 or 2 frames, thing |
| T3 | **Number line** | counting on/back, add, subtract, missing numbers, patterns, ×/÷ as jumps | place a marker, jump forward/back, mark a number, fill a gap | start, end, step, marked or empty line, jumper (frog, matatu) |
| T4 | **Hundred square / number chart** | counting to 1000 in blocks, patterns, skip counting | tap numbers, colour a pattern, find the missing number | 1–100, 101–200 …, hide some cells |
| T5 | **Abacus / bead string** | place value, counting, add/subtract | slide beads, read the number | rods (ones/tens/hundreds), beads per rod |
| T6 | **Bundles of sticks / base-ten blocks** | place value, regrouping | bundle 10 sticks into a ten, unbundle a ten | ones/tens/hundreds, sticks or blocks |
| T7 | **Place-value chart** | reading and writing numbers, expanded form | drop digits or bundles into H/T/O columns | 2 or 3 columns |
| T8 | **Column board** | 3-digit addition/subtraction with regrouping | write digits, carry, borrow (move a ten across) | operation, digits, show carry row |
| T9 | **Groups and arrays board** | multiplication as repeated addition, arrays, ×10 | make equal groups, build rows × columns | group size, number of groups, thing |
| T10 | **Sharing plates** | division as sharing, repeated subtraction | deal things one by one to plates, take away groups | number of plates, total, thing |
| T11 | **Fraction tool** | ½, ¼, ⅛ of a whole and of a group | cut a whole into equal parts, colour parts, split a group | whole (chapati, orange, rectangle), parts |
| T12 | **Part-whole / bar model** | missing numbers, word problems | split a bar, label parts, find the missing part | total, parts, unknown |
| T13 | **Ruler / metre rule** | length in m and cm | lay the ruler, read a length, compare | units, object to measure |
| T14 | **Balance scale** | mass in kg, heavier/lighter, equal | put things or kg masses on each side, watch it tip | masses available |
| T15 | **Jug and cups** | capacity in litres | pour, count cups to fill, compare | container sizes |
| T16 | **Clock** | time: hours, minutes, reading clocks | move the hands, read the time, show a time | 12-hour, minute step (5 or 1), hide numbers |
| T17 | **Money tray** | KSh up to 1000, totals, change | drag coins and notes in, make an amount, give change | coins/notes available, price |
| T18 | **Grid and path** | position and direction, left/right turns | move a character forward, turn left or right | grid size, start, target |
| T19 | **Shape builder** | identify and combine shapes | drag, turn and join shapes into a picture | shapes available, target outline |
| T20 | **Pattern strip** | number and shape patterns | continue a pattern, find the missing piece | rule, length, things or numbers |
| T21 | **Tally and picture graph** | sorting and counting into a chart (to check if it's in the design) | add tally marks, build a picture graph | categories |

Non-maths tools (to confirm against the English, Kiswahili and Environmental designs before building):

| # | Tool | For | Child can |
|---|---|---|---|
| T22 | **Syllable builder** | Kiswahili reading (silabi: ba be bi bo bu) | join syllable cards into words (ba + ba = baba) |
| T23 | **Letter tiles** | English phonics and spelling | drag letters to build a word under a picture |
| T24 | **Sentence builder** | English/Kiswahili grammar | drag words into the right order |
| T25 | **Sorting board** | Environmental (living/non-living, clean/dirty, types of food) | drag things into groups |
| T26 | **Sequence board** | Hygiene, daily routines, story order | put picture cards in order (steps of handwashing) |
| T27 | **Label a picture** | body parts, parts of a plant | drag labels or tap parts |

### C. Moves (actions on tools)

**C0. What every move has.**
- Name and settings.
- Which tools it works on.
- How the engine **checks** it.
- How the engine **animates** it in Show mode.
- A short **instruction** template for Together mode, in English and Kiswahili.
- A list of **common mistakes** it can detect.

Move list (first version):

| # | Move | Example | Mistakes it can detect |
|---|---|---|---|
| M1 | **Count** (tap each) | tap each mango once | counted one twice, skipped one, said the wrong final number |
| M2 | **Place / add** | put 3 bottle tops in the tray | too many, too few |
| M3 | **Remove / take away** | take away 5 | removed the wrong amount |
| M4 | **Group / bundle** | bundle 10 sticks into a ten | bundled 9 or 11 |
| M5 | **Break / unbundle** | break a ten into 10 ones (to borrow) | did not break when needed |
| M6 | **Jump forward / back** | jump back 4 on the number line | jumped the wrong way, wrong size, counted the start as 1 |
| M7 | **Mark / point** | mark 30 on the line | wrong spot |
| M8 | **Set a value** | set the minute hand to 15 | hour and minute hands swapped |
| M9 | **Compare** | which side is heavier? which is more? | picked the bigger picture, not the bigger number |
| M10 | **Order** | put 340, 304, 430 in order | ordered by first digit only |
| M11 | **Match** | match 3 tens + 4 ones to 34 | reversed tens and ones |
| M12 | **Fill a gap** | 900, 850, __, 750 | used the wrong step |
| M13 | **Share / deal** | deal 12 mangoes to 3 plates | unequal shares |
| M14 | **Cut into equal parts** | cut the chapati into 4 | unequal parts called "quarters" |
| M15 | **Pour / fill** | fill the jug with cups | stopped early |
| M16 | **Weigh** | put masses on until it balances | read the wrong side |
| M17 | **Turn / move** | turn right, move 2 forward | left/right mix-up |
| M18 | **Join / combine shapes** | two triangles make a square | gap or overlap |
| M19 | **Carry / regroup** | carry 1 ten to the tens column | forgot to carry, carried to the wrong column |
| M20 | **Write the answer** | type 26 | right method, wrong digit |
| M21 | **Choose** | pick one option | (for checks the tools cannot do) |

**C1. Mistakes are named.** Each detected mistake gets a tag, for example `counted_start_as_one` or `forgot_to_carry`. Tags feed the learner model and decide what the Fix mode teaches. This replaces today's free-text "misconception" written by the AI.

### D. Methods (ways to solve)

**D0. What every method has.**
- The skill it teaches, linked to the CBC learning outcome.
- The tool or tools it uses.
- Its steps: a list of moves, with numbers worked out from the question.
- A number range per grade (for example Grade 1 within 20, Grade 3 within 1000).
- A short instruction per step (English and Kiswahili).
- The mistakes it expects.
- Other methods that teach the same skill another way (this powers "another way after 2 misses").

**D0.1 Numbers checked before use.** The engine refuses numbers that break the method, for example a "make ten" method with numbers that need no ten.

**D0.2 Engine computes every answer.** The engine works out the answer itself and never trusts an AI-written answer.

Method list per CBC area (first version; teachers should review it):

| # | Method | Tool | Area |
|---|---|---|---|
| D1 | Count all | T1 | counting |
| D2 | Count on from the bigger number | T3 / T1 | addition |
| D3 | Count back | T3 | subtraction |
| D4 | Make ten (8 + 5 = 8 + 2 + 3) | T2 / T3 | addition |
| D5 | Jump back to a ten, then the rest | T3 | subtraction |
| D6 | Add tens, then ones | T6 / T3 | 2–3 digit addition |
| D7 | Column add with carrying | T8 + T6 | addition up to 3 digits |
| D8 | Column subtract with borrowing (break a ten) | T8 + T6 | subtraction up to 3 digits |
| D9 | Find the missing number by counting up | T3 / T12 | missing numbers |
| D10 | Read and build a number (H, T, O) | T7 / T5 / T6 | place value |
| D11 | Skip count | T4 / T3 | patterns, multiplication |
| D12 | Repeated addition | T9 | multiplication |
| D13 | Build an array (rows × columns) | T9 | multiplication |
| D14 | Multiply by 10 (each one becomes a ten) | T6 | ×10 |
| D15 | Share one by one | T10 | division |
| D16 | Repeated subtraction | T10 / T3 | division |
| D17 | Half / quarter / eighth of a whole by cutting | T11 | fractions |
| D18 | Fraction of a group by sharing into equal groups | T11 + T10 | fractions |
| D19 | Measure by laying the ruler from 0 | T13 | length |
| D20 | Balance to find mass | T14 | mass |
| D21 | Count cups to fill | T15 | capacity |
| D22 | Read the time: hour hand, then minutes by 5s | T16 | time |
| D23 | Make an amount with coins and notes | T17 | money |
| D24 | Give change by counting up | T17 / T3 | money |
| D25 | Follow turns on a path | T18 | position and direction |
| D26 | Build a shape from smaller shapes | T19 | shapes |
| D27 | Find the rule, then continue the pattern | T20 | patterns |

### E. Play modes (I do, We do, You do, Fix)

**E1. Show (I do).** The engine performs each move with a clear animation and a short line of text, then waits for "Next". The child controls the pace, with no autoplay race.

**E2. Together (We do).** The child does each move.
- Right move: the next step appears.
- Wrong move: the tool shows why on the tool itself (the frog lands on 31 and the line shows 30 is the ten), then the child tries again.
- After 2 wrong tries on one step, the engine does that step for the child and moves on.

**E3. Fading.** Support fades:
1. First Together item: every step has an instruction.
2. Next item: only the first step has one.
3. Then: no instructions.
4. Then: Alone mode.

**E4. Alone (You do).** The child does everything, with the tool available or hidden depending on level (see E7).

**E5. Fix (after a miss).**
1. The engine replays the child's moves next to the right moves.
2. It names the step that went wrong, using the mistake tag.
3. It teaches that step in Together mode with new numbers.

This replaces today's "easier question with no direction".

**E6. Ladder after misses.** This replaces today's rule.
- Miss 1: Fix mode on that step.
- Miss 2: another method or tool for the same skill (D0, "other methods").
- Miss 3: Show mode on that exact question, then stop that skill for the day. This is today's stop rule, but it now actually teaches.

**E7. Concrete → Pictorial → Abstract per child.** The engine can show the same question at three levels:
- with the tool you can use (concrete);
- with a still picture (pictorial);
- with numbers only (abstract).

A child moves up a level when they succeed and back down when they struggle. This follows the CPA path from the research.

**E8. Free play.** Each new tool first appears in Free mode for a short play, so the child learns how it works before being tested on it (EEF advice).

### F. Composer (how items are made)

**F1. The AI writes a plan only.** The AI writes a small plan (method id, numbers, thing, a one-line story with Kenyan names and places), never pictures, answers or explanations.

**F2. The engine validates the plan.**
- The numbers are in the grade range.
- The method fits the numbers (D0.1).
- The thing fits the story (A7).
- The engine computes the answer.

Invalid plans are rejected and regenerated.

**F3. Text from templates.** Instructions and explanations come from method templates, filled with the numbers and the thing's names (A6). This keeps sentences short, correct and in both languages.

**F4. Same plan, every mode.** One plan produces the Show, Together, Alone and Fix versions. No second AI call is needed.

**F5. Variety without new content.** The engine can make many versions of a plan by changing numbers or things, the same way today's templates and "twins" work.

**F6. Works with today's lessons.** Old questions keep working. New items sit alongside them. We move skills over one at a time.

### G. Checking and data

**G1. Step-level results.** Every move is checked by the engine (not by matching an option index), so the system knows **which step** went wrong, not just "wrong".

**G2. Feeds the learner model.** Step results and mistake tags feed BKT (p(Know)), so "knows the skill" means "can do the method", not "picked the right option".

**G3. Records support used.** The engine records how much help was used (Show, Together, Alone; hints; Fix), so reports can say "can do it alone" or "can do it with help".

**G4. Parent and teacher reports.** Reports can use plain lines built from tags, for example "Adds 3-digit numbers but forgets to carry the ten."

### H. Admin and authoring

**H1. Library browser.** Admins can browse things, tools, moves and methods, each with a live preview.

**H2. Playground.** Pick a method, numbers, tool and thing, then watch all four modes play. This is how you review and test before children see it.

**H3. Plan review.** In lesson review, an admin sees the AI's plan and the engine's result side by side, and can change the numbers or the thing.

**H4. Versions.** Changing a method or tool creates a new version. Old learner data still points to the version they used.

### I. Technical requirements

**I1. Data shapes.** Each block is stored as JSON with a type, id, version, settings and names. Sketch:

```json
{ "type": "thing", "id": "mango", "names": { "en": ["mango", "mangoes"], "sw": ["embe", "maembe"] },
  "tags": ["countable", "cuttable", "food"], "states": ["whole", "half", "quarter"], "svg": "mango.svg" }

{ "type": "method", "id": "sub_jump_to_ten", "skill": "subtract_within_100", "tool": "number_line",
  "valid": "a % 10 != 0 && b > a % 10",
  "steps": [
    { "move": "mark", "at": "a" },
    { "move": "jump_back", "size": "a % 10", "say": { "en": "Jump back to {a - a % 10}." } },
    { "move": "jump_back", "size": "b - a % 10" },
    { "move": "write_answer", "value": "a - b" }
  ],
  "otherWays": ["sub_count_back", "sub_column_borrow"] }

{ "type": "item", "method": "sub_jump_to_ten", "numbers": { "a": 34, "b": 8 }, "thing": "frog",
  "story": { "en": "A frog is on 34. It jumps back 8." } }
```

**I2. One renderer per tool.** Each tool is a React component that draws from settings and plays moves. Tools never contain lesson content.

**I3. Safe expressions.** Formulas in methods (like `a % 10`) are run by a small safe calculator, never `eval`.

**I4. Performance.** Up to 1000 things on screen without lag on a low-end phone. Pictures are drawn once and reused.

**I5. Offline-friendly.** Things, tools and methods are cached on the device after first load, because they are shared by all lessons.

**I6. Tests.** Every method has automatic tests: valid numbers give the right answer and steps; invalid numbers are rejected; every mistake tag can be triggered.

**I7. Moving over from today.**
- The 14 current objects become the first Things.
- number_line, place_value and object_quantity become the first Tools.
- numeric_entry and drag_to_target become Moves.
- AdditionWorkedExample becomes Method D7.

### J. Quality rules (to pass before any child sees an item)

- **J1. Right answer.** The engine-computed answer matches every step.
- **J2. Picture matches story.** 12 mangoes in the story means 12 mangoes drawn.
- **J3. Doable by hand.** Every step can be done by tap or drag on a small phone.
- **J4. Short text.** Instructions are 12 words or fewer for Grade 1–3. No LaTeX shown to children.
- **J5. Grade range.** Numbers stay inside the grade's range.
- **J6. Full ladder.** Show, Together, Alone and Fix all work for the item.
- **J7. Both languages.** English and Kiswahili text exist (when the lesson language needs it).

---

## 4. Suggested build order

Numbers is 101 of the 150 Grade 3 maths lessons (Reported), and addition plus subtraction alone is 45. Start where most lessons are.

1. **Phase 1, the core and 3 tools.**
   - The engine core: data shapes, composer, checker, and the 4 modes.
   - T1 counting tray, T3 number line, T6 bundles of sticks.
   - Methods D1–D6 and D9.
   - Covers counting, addition and subtraction up to 100.
   - Test with real children before going further.
2. **Phase 2.** T7 place-value chart and T8 column board, with methods D7, D8 and D10 (3-digit work with regrouping).
3. **Phase 3.** T9, T10 and T11, with methods D11–D18 (multiplication, division, fractions).
4. **Phase 4.** Measurement tools T13–T17, with methods D19–D24.
5. **Phase 5.** Geometry (T18–T20) and the non-maths tools (T22–T27), after reading their CBC designs.

**Not first:** non-maths subjects, Free play polish, and admin authoring of new methods (start with methods written by hand in code).

---

## 5. Still open (your decisions)

1. Is "ABC" this building-blocks model, or something else I should match?
2. Phase 1 scope: Grade 1–3 maths, starting with counting, addition and subtraction. Agree?
3. Kiswahili text from day one, or English first?
4. Should the tool stay visible in Alone mode (child can still use it), or be hidden at higher levels (E7)?
5. Who reviews the method list (D1–D27)? A Grade 1–3 teacher's check would catch methods Kenyan classrooms teach differently.

---

## Sources

- KICD Grade 1–3 design documents (official PDFs; the Grade 3 maths link returned 404 when checked): https://kicd.ac.ke/wp-content/uploads/2024/02/GRADE.3.MATHEMATICS.ACTIVITIES.pdf
- Grade 3 rationalized Mathematics Activities design summary (strands, sub-strands, lessons): https://mwalimufocus.co.ke/curriculum-designs/7005/grade-3-rationalized-mathematics-activities-curriculum-design
- KICD Environmental Activities Grade 1–3: https://kicd.ac.ke/wp-content/uploads/2024/03/Environmental-activities-for-Grade-1.pdf
- Grade 3 Mathematical Activities scoring rubric (bottle-top counters): https://educationnewshub.co.ke/wp-content/uploads/2026/10/Grade_3_Mathematical_Activities_Scoring_Rubrics.pdf
- Kiambu County numeracy study, Kenyatta University: https://ir-library.ku.ac.ke/handle/123456789/21941
- Tayari pre-primary maths evaluation (RTI): https://ger.mercy.edu/index.php/ger/article/view/434
- EEF, use manipulatives and representations: https://educationendowmentfoundation.org.uk/early-years/maths/use-manipulatives-and-representations-to-develop-understanding
- EEF Maths Early Years and KS1 guidance report: https://dera.ioe.ac.uk//35027/1/EEF_Maths_EY_KS1_Guidance_Report.pdf
- Moyer-Packenham & Westenskow, virtual manipulatives meta-analysis: https://blogs.sd38.bc.ca/sd38mathandscience/wp-content/uploads/sites/14/2020/06/VMMetaAnalysisPaper.MoyerPackenhamWestenskow.pdf
- Revisiting the effects of virtual manipulatives: https://digitalcommons.usu.edu/teal_facpub/2399
- CPA approach overview (Maths — No Problem!): https://mathsnoproblem.com/en/approach/concrete-pictorial-abstract
