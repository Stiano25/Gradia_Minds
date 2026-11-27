> **Note (16 Nov):** `DEV_BRIEF.md` at the repo root is now the brief for the developer. This longer document is reference only; where they differ, `DEV_BRIEF.md` wins.

# UI developer brief: apply the Grade 1 colour-sorting pattern to the rest of the lessons

For: the UI developer (works with Claude). Written 14 Nov 2026, scope updated 16 Nov (section A).
Do not change: backend rules engine, skill map, step ids, `step_result` / `mistake` / `step_done` / `finished` events. This is a front-end design and build brief.

## A. Scope update, 16 Nov 2026 (read this first; it overrides the rest where they differ)

### A.1 Who does what

- **Stiano builds Vibe himself in Rive**: Vibe's art, animation, outfits and the Rive state machine. The developer does NOT draw, animate, rig or restyle Vibe, and does not extend the code rig (`frontend/src/engine/vibe/`). Ignore the old sections on new Vibe states, costumes, walk cycle and mini Vibes: they are replaced by A.8.
- **The developer builds everything around Vibe**: seven areas, A.2 to A.8 below. Each has specs and a "done when".
- The old "Vibe:" lines inside the activity groups in section 3 use the old state names. Map them to the Rive state list in A.8 and do not ask Stiano for other states.
- Things the developer must pass to the backend thread, not fix in the UI, are in A.10.

### A.2 Why: the play-test of 15 and 16 Nov

Stiano played the real lessons as a new pupil would. The full report is `E:\EduVibe Ke\playtest-2026-11-16\REPORT.md` on his PC. It could not be read when this section was written, so the findings below are from Stiano's own words in the project thread. Check them against the report. Each is mapped to the area that fixes it. Reminder from Stiano: these are children, not grown-ups.

| What happened | Fixed by |
| --- | --- |
| "Match them up" was the first question for a new pupil and it just sat there. After matching the items, "Which has more?" stayed small and static at the top and the child did not know where to go next. There were also choices in the question although the choices are already at the bottom. | A.4: the question moves to the centre by itself, only the question, with "more" highlighted. No choices inside it. |
| Vibe did not react to the answer, or reacted wrongly: he smiled on a wrong answer. Close answers and wrong answers need different behaviour (wrong: shake head, close: anticipation). | A.8 (Stiano's Rive states) and A.2a: the app tells Vibe the result and how close it was; the expression must always follow the result. |
| The correction for a wrong answer was far too long, many words. | A.4: no spoken or written explanation for Grade 1; show it with the finger. |
| "I do" started before the child had even looked at the screen. It was too fast. | A.6: an intro screen with a big Start button; nothing plays before it. |
| "We do" showed the steps but not how to answer the question. | A.3 and A.4: show with the finger, as in the sort animation. |
| Lessons 2 and 3 still showed the "I do" and "we do" steps, after Stiano had asked for them to be removed. | Remove those labels and steps from every Grade 1 screen. Backend check in A.10 (show-me rule, `teachingWay`). |
| Vibe felt static, not like a teacher or tutor who guides the child through everything. | A.7 (the stage and the cues the app sends) and A.8 (Stiano's animation). |
| Compare sets ran for about 5 rounds twice. It was tiresome, with no rise in difficulty. | A.10 (backend decides length and difficulty). UI side: A.6 breaks. |
| Good: matching the row first, then seeing the ones on top, worked. But it did not feel like a lesson. | A.6 intro and A.4 framing. |
| One exercise from start to finish was tiring, then the next lesson began straight away. No time to digest. | A.6 brain break. |
| No proper introduction for lessons or quizzes. | A.6. |
| After sorting, the matching tutorial came back although everything was already right (the BKT model seemed ignored). | A.10, backend. |
| There is a tutorial for the answers A or B but none for "the same". | A.4: add a "the same" picture choice and teach it as its own tutorial. |
| Order by size: the text was bigger than the objects, so the words got the attention. The objects were too small. | A.4 (objects first, words last) and A.8 sizes. |
| Order by size taught nothing first: four oranges at once. Smallest to biggest and biggest to smallest were in the same question. | A.4: teach small and big with two pictures first, then sort 2, then 3, then 4 things. One direction at a time. |
| Too much text came back, and the answer choices ("which one are we supposed to do?"). Stiano stopped playing. | A.4: no answer pills in Grade 1; the objects themselves are the controls. |
| Stiano wants it realistic and interactive: sorting into a fridge or a drawer; fractions as sharing among people instead of "dividing things". | A.5. |

### A.2a What the app tells Vibe about an answer

So Vibe can react in the right way, every answer sends the Rive stage one cue: `result` is `right`, `close` or `wrong`, plus `attempt` (1, 2, 3). "Close" is the engine's own near-miss (for example one off in a count), not a UI guess. If the engine sends no near-miss, send `wrong`. Right = `cheering` (or `proud` after a hard one), close = `anticipation` then `watching`, wrong = `headShake` then `watching`. Never a smile on wrong (a test in A.9).

### A.3 Area 1: the lesson screen system

One shell for every Grade 1 activity (and Grade 2 and 3 in a lighter form). The shell is the biggest fault today (section 3.0): sidebar, search, grade pill, teaching panel, answer pills, Next button.

- Remove for Grade 1: sidebar, search, grade pill, rewards badge, the lesson bar with adult title, the left teaching panel, the headline and bold sentence, the bottom "Now you try" or "Next one" button. `PlayShell` is the base. Check that it really replaces the app frame (`LearnerFrame`); today the tablet view still shows it.
- **Phone-first layout.** The 4:3 stage shrinks to about 390 x 290 on a phone, which is the cause of the tiny targets. Design two stages: landscape 1024 x 768 (tablet) and portrait 390 x 760 (phone, 360 wide minimum). Same scene, rearranged by layout, not scaled.
- Four exercise layouts, each with fixed zones (top rail, question slot, stage, tray, Vibe stage):
  1. **Drag**: things in a tray at the bottom, targets above. Used by sort, match, order, sharing, bundles.
  2. **Tap**: things in the stage, tap to select, tap to count or choose. Used by counting, hundred chart, quick looks, picture choices.
  3. **Draw**: the child draws a line or a hop or a shape (number line hop, join the pair, fair cut). Finger draws, the line eases to the nearest valid target.
  4. **Story**: a 3-panel picture story (before, action, after) then one action. Used by word problems.
- Zones (portrait, 390 x 760): top rail 64 px (close 56 px + star rail); question slot 96 px, empty by default; stage 440 px; tray 160 px; Vibe stage bottom-left 120 x 120 px, `centre` anchor in the question slot.
- Done when: all four layouts play with real engine items at 360 x 640, 390 x 844 and 1024 x 768, nothing under 56 px, no horizontal scroll, and the old shell is gone from Grade 1.

### A.4 Area 2 and 3: interaction feel, and what the child sees first

Interaction (all numbers in one `tokens` file; slow-motion hook `Timeline.speed` stays):

| Thing | Spec |
| --- | --- |
| Touch size | 56 px minimum for every target, 64 px for Grade 1 things. Use a transparent hit-area circle if the art is smaller. |
| Tap response | Visual response in under 100 ms: lift to 1.12x, white ring, shadow drops. |
| Drag | Starts after 8 px; the thing grows 1.15x and follows the finger with a small lag (80 ms); the target under it grows 1.05x. |
| Snap | A target accepts within 1.2x its size; the thing snaps in with a spring (180 ms) and a small squash. Letting go elsewhere eases home (400 ms). |
| Wrong drop | Hop to the rim (320 ms), wobble (420 ms), roll home (650 ms), the right target glows. Never red, never a cross. |
| Success | Sun-coloured glow ring, 600 ms, plus sparkles in the thing's colour (800 ms). |
| Draw | Stroke 8 px, round caps, smooths to the nearest target on release (200 ms); a wrong end retracts like a rubber band (400 ms). |
| Feedback speed | Result shows in 300 ms; the next turn starts 1.0 s later by itself. |
| Reduced motion | If the device asks for it, drop sparkles and wobble, keep the glow and a position change. |

Information flow (what the child sees, in order):

1. The scene and the objects, nothing else. One thing is highlighted (one focus at a time; everything else dims to 35 percent).
2. The question appears **only when needed**, centred, over the stage (not at the top), as one picture-first line of at most 4 words from Grade 2 and as an icon plus a highlight in Grade 1. Example: "which has more?" with "more" lit up, and no choices inside it, because the choices are already on screen.
3. The answers are the objects themselves (the trays, the containers, picture cards). No text pills in Grade 1. No "A, B" lettering.
4. After the answer, show the correction with the finger and the objects (see the sort animation), never with sentences. Maximum one short phrase from Grade 2.
5. Objects before words: the object is at least twice the visual size of any text on screen, and text is never the largest thing.

Specific fixes from the play-test:
- **Compare sets**: after matching, the question moves to the centre and shows "which has more?" only; "more" is lit. Add the answer "the same" as a third picture (equal sign between two equal trays) and teach it with its own demo.
- **Order by size**: first show two pictures labelled by size only with the finger (a small ball and a big ball, tap the small one, tap the big one). Then sort 2 things, then 3, then 4. One direction at a time; the reverse is a different, later activity. Objects at least 120 units tall; no answer pills.
- **The finger**: the same hand and arc motion as in the sort animation (finger taps a thing, then taps the target, 1.6 s slow carry), used by every demo. One reusable `<Finger>` component with `tapAt`, `dragTo`, `drawPath`.

### A.5 Area 4: realistic Kenyan scenes and objects, one style

Build scenes and objects from what the steps need, in the style of the new ball (section 4.8: flat colour, white stripe detail, one highlight, darker outline).

- Step 1 (before any art): make an inventory table for all the steps in the skill map (95 approved, 96 now that PR 18 added step 1C0, the matching step; use the current `docs/skill-map-g1-3-numbers.md` and `backend/engine/skillMap/steps.js`): per step, the objects, containers and scenes the activity needs. Stiano reviews it, and the Things list (section 4.8) is decided from it.
- Scenes (examples, to be fixed by the inventory): market stall (mangoes, tomatoes, a scale), kitchen with a fridge (shelves and a door; sort food by kind or colour), a drawer (spoons and cups), a classroom shelf, the shamba, a table for sharing food (chapati, mandazi) among people.
- Real containers that fit the object (fridge shelf, drawer, basket, bucket, jug, plate, school bag). Sharing and fractions use **people**: the child shares a chapati among 2 or 4 people (mama, baba, children, simple faces in the same style, different skin tones and clothes), instead of dividing a shape.
- Each scene is layered (background, furniture and containers, objects, foreground) in both stages (landscape and portrait). Objects are catalogue Things, so lessons name them by id.
- Done when: the inventory is agreed, and the first three scenes play in two activities each with generated lessons, with no scene art hard-coded in a tool.

### A.6 Area 5: the moments around the lessons

| Moment | Spec |
| --- | --- |
| Intro and Start | Before each lesson or quiz: a clear screen with the topic picture, Vibe `greeting` and one big sun Start button (96 px, pulses after 3 s). Nothing plays and no timer runs until Start is tapped. After a quiz or lesson, the next intro does not start by itself. |
| Brain break | After about 6 to 8 minutes or two activities, whichever comes first (the engine decides the moment; the UI plays it): 20 to 30 seconds, a simple move or game (stretch, wiggle, pop balloons), Vibe `break`, a Continue button the child taps. Never straight into another lesson. |
| Celebrations | Three sizes: a star (each right answer), a step finished (card with badge and Vibe `cheering`), a unit finished (full-screen with confetti and a new outfit unlock moment). No text beyond numerals. |
| "Harder one coming" | Before the engine steps up the difficulty: 1.5 s icon (a gentle slope or a mountain) with Vibe `anticipation`. Tells the child, never scares. Also after a step back: a friendly "let's go back a little" picture, never "failed". |
| Path and home | Icon-first and big: cards of 96 px minimum, the next stop lit and the others calm, no reading required in Grade 1. Chapters stay hidden (units with badges, lessons as stops). Close behaviour matches `PlayShell`. |

### A.7 Area 6: the Vibe stage (where Stiano's Rive file plugs in)

The developer builds the place, Stiano builds the character.

- One component `<VibeStage>` (suggested `frontend/src/engine/vibe/VibeStage.tsx`) that renders a Rive canvas (use `@rive-app/react-canvas`) of 300 x 300 units. Until the `.riv` exists it renders the existing SVG rig behind the same props, so nothing blocks.
- Props: `state`, `outfit`, `anchor`, `result`, `attempt`, `lookAt`, `onStateDone`. Methods on a handle: `moveTo(anchor, ms)`, `pointAt({x, y})`. Vibe does not speak yet, so there is no speech method.
- Anchors (CSS transforms on the canvas, not animation inside Rive, so Rive stays simple): `home` (bottom-left, 120 px phone, 180 px tablet), `centre` (question slot, 160 px phone), `side` (next to a scene, 140 px), `hide` (off-screen). Moves take 600 ms with ease-in-out; Vibe never covers a target (the stage reserves its space).
- Hand anchor: a point exposed from Rive (named bone `hand`) so `<Finger>` can start at Vibe's hand when he demonstrates.
- Size: Vibe is currently too small (Stiano's note). Minimum 120 px on a 360 px phone, 160 px when he is the main focus, and always larger than any text.
- Done when: swapping the placeholder for a `.riv` needs no change in any tool, a state set from the engine plays on the stage, and `onStateDone` fires.

### A.8 Vibe's contract with the app (Stiano's Rive file)

Stiano builds these in Rive. The names below are what the app will send, so the state machine in Rive must match. They are a proposal Stiano can change; the app will follow the file.

State machine name: `Vibe`.

| State (app name) | When the app requests it | Notes |
| --- | --- | --- |
| `idle` | default; waiting | breathing, blinking |
| `greeting` | intro screen, Start | wave, big smile |
| `pointing` | demos and "show me" | points at a target; `<Finger>` takes over for the thing to tap |
| `watching` | child is working | still, attentive, eyes follow `lookX`, `lookY` |
| `thinking` | a question is open | hand on chin |
| `anticipation` | close answer, "harder one coming" | holds breath, leans in |
| `headShake` | wrong answer | only the head turns; calm; never a frown that looks scary |
| `cheering` | right answer | big, happy |
| `proud` | step finished, hard one right | soft smile, chest up, no jump |
| `break` | brain break | stretching, playful |

Inputs the app sets: `state` (number, the order above 0 to 9), `outfit` (number, below), `lookX` and `lookY` (-1 to 1), `intensity` (0 to 1, how big the reaction is), and an event `stateDone` that Rive fires when a one-shot state finishes. Loops (`idle`, `watching`, `thinking`) do not fire it.

Outfits: `default` (0), `suit` (1), `lab coat` (2), `school uniform` (3), `sports kit` (4). The app picks the outfit from the topic or the unlock; the art is Stiano's. Open: whether an outfit unlocks per finished unit or per topic (question 1 in section 6).

Open for Stiano: the old rig also had `encourage` (soft palm after a wrong answer), `goggles`, `crouch`, `slide` and `armsUp` (the Grade 1 ending). They are not in the list above. Decide whether the ending stays or is redrawn.

### A.9 Area 7: a design system for 6-year-olds

Build it once, as `frontend/src/design/` tokens plus a living kit page (`/dev/kit`, hidden from children) showing every component at 360 and 1024 wide.

- Type: Outfit for numerals and headings, Lexend only where the skill is words. Numerals 64 px or larger in Grade 1, 48 px in Grade 2 and 3. No paragraph text for Grade 1.
- Spacing and shape: 8 px grid, 24 px radii, 3 px darker-shade outline on buttons and things (as the ball), 56 px minimum, 64 px primary.
- Colour: purple `#5B3FA8`, sun `#F5A524`, ink `#1E1B2E`, Sky `#3D8BDB`, Mint `#1FA79A`, Berry `#C23A7B`, Coral `#FF7A59`. Meaning tokens: `success` = sun, `try-again` = Sky, `focus` = Mint, `dim` = ink at 35 percent. No red as a meaning, ever. Colour is never the only difference.
- Motion tokens: the numbers in A.4, as named constants.
- Components: `StartButton`, `StarRail`, `ThingCard`, `Container`, `NumberCard`, `PictureChoice`, `Tray`, `QuestionBubble` (centred), `Finger`, `BreakCard`, `CelebrationCard`, `PathStop`, `VibeStage`.
- Test (add to the kit): no smile after a wrong answer; no text node larger than the largest object; every target at 56 px or larger at 360 px wide.
- Done when: the existing colour-sorting game and one reworked tool from each layout use only these components and tokens.

### A.10 Pass to the backend thread (not for the UI developer)

- Compare sets and other tools ran about 5 rounds twice with no rise in difficulty: the engine decides round count and difficulty, and these were too long and flat.
- After sorting, the matching tutorial returned although everything was right: the "teach again" rule and BKT seem to ignore mastery.
- "I do" and "we do" still appear in lessons 2 and 3: check `needsShowMe` and `teachingWay` in `backend/engine/rules/path.js` and what the player does with them.
- A near-miss flag per answer (for A.2a) and an event for the break and for "harder one coming".
- The column board question from the first audit (section 3.0) is still open.

### A.11 Order of work for the developer

1. A.3 shell (nothing else looks right until it is fixed) and A.9 tokens, together.
2. A.4 `Finger` and interaction feel on the existing colour sorting and compare sets, then order by size.
3. A.7 `VibeStage` with the placeholder rig.
4. A.6 intro and Start, brain break, "harder one coming".
5. A.5 inventory table, then scenes.
6. The rest of the groups in section 3, one at a time.

## Status of this brief

Sections 1 and 2 (the pattern, Vibe's states) come from the approved colour-sorting design. Section 3.0 below is NEW and comes from looking: the real Grade 1 player was run on PR 16's branch with the real engine's activities (67 stage activities for all 35 Grade 1 steps, generated by the engine itself, not invented) and screenshotted at 1024 x 768 and 390 x 844. Evidence is in `docs/ui-brief-audit/` (5 contact sheets and `grade1-engine-activities.json`).

What was NOT audited: Grade 2 and 3 tools (fractions, equal groups, arrays, sharing, fact family, skip line, back hops, ordinals, compare fractions, compare place value). Their groups in section 3 (3.8 to 3.11) are still proposals. The audit also only caught each tool's first screen (and the first item, `show` or `try` mode), not the full interaction, so "what happens after a tap" is unchecked. Step 0 for the UI developer: audit those, and for each group get Stiano's score on one reworked activity before building the rest of that group (as was done for colour sorting).

## 3.0 Audit findings (Grade 1, from screenshots)

### The shell around every tool (the biggest issue, bigger than any single tool)

Only colour sorting is in the new full-screen play mode. All 15 other Grade 1 tools still run inside the old lesson shell, which breaks rules 3, 5, 6 and 8 before the tool even starts:

- App chrome stays: sidebar, search box ("Ctrl K"), "GRADE 1" pill, rewards badge. On colour sorting itself, the tablet view still shows the sidebar and top bar around the game (the phone view shows the "Learn" bar). Check whether `PlayShell` is meant to sit inside `LearnerFrame` or replace it; as it stands "no app chrome" is not true on the real page.
- A lesson bar with an adult title cut off ("Let's learn: Pair and match objects one t...", "Let's practise: Show numbers 1 to 50 wit..."), a "Watch" or "Your turn" pill and three progress dots.
- A left "teaching" panel with 5 to 7 sentences ("Matching means pairing one with one. Look at the two sets of things...") on tablet; on phone it is hidden but the card still starts with a headline plus a bold sentence ("Yes. Put one thing with one thing. What is left over has more.").
- A bottom button "Now you try ->" or "Next one ->" on every screen (greyed until done). This is the Next button that rule 6 removes.
- A text answer bar under most tools: pill buttons with words ("Match them up", "Pick the row that looks bigger", "Guess", "The bigger number, 5", "A part (some of it)"). These are 35 to 45 px tall, not 56.

Fix once, in the shell (`EngineLessonBlock.tsx`, `LearnPath.tsx`, `FocusShell.tsx`), before touching the tools: every Grade 1 activity inside `PlayShell`, no teaching panel, no lesson bar, no Next button, auto-advance, Vibe in the corner. The tools then only draw the stage.

### Per tool: what it looks like now and what it needs

| Tool (steps seen) | What the child sees now | Problems against the pattern | Needs |
| --- | --- | --- | --- |
| Compare sets (1C2, 1W8) | Two rows of 4 to 5 tiny icons (about 24 px) labelled "Blocks" and "Apples", three text pills | Text labels and buttons, icons far under 56 px, rows not containers, the method is chosen with words ("Guess" is a button) | Two real trays with large things; match = drag a thing across to the other row and a dashed line appears; "which has more" = tap a tray. Remove the method pills. |
| Order by size (1C3, uses the old `SortingTool`) | Four eggs of growing size, two dashed lines labelled in words ("Smallest to biggest", "Biggest to smallest") | Words are the instruction; no containers, no drag guidance | Shelf with 5 slots, drag or tap to place; reverse = a swap arrow icon. |
| Patterns (1C4) | Row of small icons (block, bead) with the letters A B A B A underneath, two answer pills "bead" and "block" | Letters and words for non-readers; icons about 24 px | Large thing cards (140 units) as answers, drag into the dotted slot; no letters. |
| Quick looks (1C5) | A big dice face (about 160 px) in a frame | The picture is good; instruction text only | Keep the picture; answer by 3 number cards; remove text. |
| Counting (1C6 to 1C9) | "1 . one" in large text; a thin box with 5 flat purple ovals about 16 px wide | Targets 16 px (rule 4: 56 px); the things are plain ovals, not catalogue things; a number word on screen | Catalogue things at 56 px or larger, scattered in a tray; touch lights each and a numeral card flies to the tally. |
| Hundred chart (1C7 stage 1, 1W1, 1W2, 1W9, 1A6, 1A7, 1A8, 1S7, 1S8) | A faint grey 10 x 10 grid, 105 buttons, text hint ("Down is ten more. Up is ten less...") | 105 targets under 56 px on a phone (cells about 20 px) and about 40 px on tablet; text hint | On phones show 10 x 5 pages; hint = Vibe pointing, not words; cells 56 px or larger. |
| Bundles (1W3, 1W5, 1C8 stage 1) | Two cards: "Bundles of ten: 2", "Loose sticks: 0 / none", tiny stick icons | Words everywhere; no drag; sticks are icons | Drag loose sticks into a ribbon band; tie automatically at 10. |
| Number line (1W1, 1W2, 1W9, 1A4, 1A6, 1A7) | A line with ticks and a small jug as the hopper, plus text pills | Hopper is a jug, not Vibe; pills in words; ticks small | Vibe hops; tap the landing tick; zoom icon only. |
| Base ten (1W3, 1W5, 1W8) | Two panels "Tens" and "Ones" with "+ rod", "-", "+ cube" buttons and a legend "cube = 1 one, rod = 1 ten, like a bundle of 10 sticks" | Buttons about 45 px with words; legend is text; no drag | Drag sticks and cubes onto mats; no legend. |
| Ten frame (1W4, 1A5, 1A9) | Two small frames labelled "First frame", "Second frame" in words; in the Show me the picture is clipped on the left ("the frame") | Cells small (about 20 px); label text; clipped | Frames at 56 px cells, drag things in, Vibe fills the first. Fix the clipping. |
| Number words (1W4, 1W6, 1W7) | Three dashed panels "Things", "Numeral", "Word" with "?" and number pills 12 13 20 | Words are the skill here (1W7), but pills are about 28 px and labels are text | Big letter and number tiles; keep text only where the skill is words (1W7). |
| Place value chart (1W6, 1W5 stage 2) | "Tens (T)" and "Ones (O)" columns, big digits, "1 ten = 10" captions | Captions and "(T) (O)" are text; digits are fine | Mats coloured by place, digit cards drag in; drop captions in Grade 1. |
| Number bonds (1A1) | Apples in a strip plus the whole and part circles (a good picture) and pills "The whole (all together)" / "A part (some of it)" | The picture is the best of the set; the pills are text | Keep the diagram; cups as containers per section 3.7; remove pills. |
| Counting tray (1A2, 1A4, 1S1, 1S3) | "2 + 2 = ?" and "First group: 2 jugs." with a nearly empty tray in the Show me frame | Words on screen, the objects were not visible at 2.5 s, "jugs" not the catalogue | Two coloured trays, catalogue things, drag-to-join. |
| Word problem (1A2, 1A3, 1A4, 1A6, 1A7, 1A8, 1S2 to 1S8) | Build/Check icon toolbar, "Make the first group, then add the second group", three numeral boxes "3 + 3 = ?" | Instruction is a sentence, the numeral sentence is shown to a non-reader | Three-panel picture story; numerals from Grade 2. |
| Column board (1A6 stage 2, 1A7 stage 2) | Base ten sticks over a vertical sum "33 + 32" | See question below | Do not rework until the question is answered. |

### Questions this audit raised

1. The skill map says the column board starts at Grade 2 ("Count on stops at 17 in Grade 1; column board starts at Grade 2", steps 1A6 and 1A7), but the engine's Grade 1 steps 1A6 and 1A7 have a stage that plays `column_board` (screenshots 1A6-2, 1A7-2). Which is right? Ask Stiano before anyone reworks the column board for Grade 1.
2. Every first screen was a "Show me" (new step). We did not check what the "try" and "alone" modes add, or whether the engine shows a Why question as a separate screen. Check these when auditing the interaction.
3. Screenshots were taken at 2.5 s after load. The patterns tool was still on its loading spinner on tablet (lazy chunk); check the load time on a real phone.

## 0. Read first, in this order

1. `docs/skill-map-g1-3-numbers.md` (approved, 95 steps): what each step teaches and which engine tool plays it.
2. PR 16 (`claude/project-thread-2p0pji`, not merged when this was written; rebase on it or wait for the merge):
   - `docs/vibe-rig-spec.md`: Vibe's states, costumes, timings, ball-drop behaviour, ending, and the "not ported" list.
   - `frontend/src/engine/vibe/` (`Vibe.tsx`, `rig.ts`, `timings.ts` = `VIBE_T` and `VIBE_PROFILE`, `motion.ts`, `MiniVibe.tsx`).
   - `frontend/src/engine/tools/numberSense/ballSortEngine.ts` and `BallSort.tsx`: the reference implementation of the pattern.
   - `PlayShell` in `frontend/src/components/learner/FocusShell.tsx`: full-screen play mode.
3. `docs/learn-player-frontend-handover.md`: the loop (`/path/next` -> play `activity.items` -> `/path/round`), `systemDriven`, show-me rule. The frontend plays and reports; it never decides what to teach.
4. Design source of truth: `colour-sorting-prototype.html` (playable; all timings in its `T` object; copy in project files `g1-design/`) and the two handoffs `g1-colour-sorting-redesign.md` and `g1-colour-sorting-code.md`.
5. Brand guidelines v1.0 (PDF Stiano uploaded to the design thread; not in the repo). Palette and fonts are repeated in section 1.

Honest note: Claude (this brief's author) read the repo and docs, not the PDF. If a brand detail below disagrees with the PDF, the PDF wins.

## 1. The pattern, in one page

Colour sorting (step 1C1) was rebuilt as the template for Grade 1. Every reworked activity follows these eight rules. Each has a check you can test.

| # | Rule | Concrete spec | Check |
| --- | --- | --- | --- |
| 1 | Objects come from the engine | Pictures come from `things/catalog.ts` + `art.ts` via `thingArtSvg(id, { colour })`. Lessons name a thing by id; never hard-code art in a tool. Add the `colourable` option to more things only when a task needs it. | Change the thing id in a test scene and the whole activity redraws. |
| 2 | Real containers that fit the object | Ball/toy: basket or box. Fruit: basket or bowl. Crayon/pencil: cup or tin. Egg: tray. Coin: purse. Never a jar for a ball. Containers are coloured, never labelled with text. New container art lives next to `BasketArt` in `numberSense/art.tsx` (or the pack's `art.tsx`). Object must fit visibly: 5 balls or more fit in the basket mouth, the top of the ball shows above the front rim (clip-path, as in `BallSort`). | A tester sees the object "sit in" the container, not float over it. |
| 3 | No text for non-readers (Grade 1) | Pictures, objects, numerals on number cards, icons, and Vibe. No sentences, no words in buttons. Numerals are fine (children recognise 1 to 20). Number words only where the skill IS words (1W7). Grade 2 and 3: at most one short line (6 words or fewer), always with a picture. | Turn the screen reader off and mute the sound: a 6-year-old can still tell what to do. |
| 4 | Tap OR drag | Both always work. Tap: tap thing (it lifts, grows 1.12x, white ring, shadow drops), tap target to drop. Drag: 8 px threshold, thing grows 1.15x, target under it grows 1.05x, let go elsewhere = eases home. Keyboard: Enter / Space on thing, then target. | Both paths emit identical events. |
| 5 | Guided first turn: "I do one, you do one, then alone" | 1 demo (Vibe `point`, slow carry along a dashed arc, 1.6 s) + 1 guided turn (everything else dimmed to 35 percent, only the target thing and place work, a hand shows tap-thing, tap-place after 2.5 s idle) + 3 alone. Guided + alone = 4 stars. If the engine sends fewer scored items, keep 1 demo + 1 guided + (n-2) alone and show n stars. | Dimmed things ignore taps. |
| 6 | Auto-advance, no Next button | 1.0 s pause (`nextDelay`) after the reaction, then the next turn starts by itself. A single spotlighted sun button is allowed only when the child must choose to leave (the ending). | No Next button in `PlayShell` activities. |
| 7 | Emotional micro-interactions | Right: arc flight 560 ms, container squash to 0.88 and spring back (450 ms), 9 sparkles (800 ms), star flies up (850 ms) and pops (340 ms), Vibe `joy` (1.3 s). Wrong: thing hops to the rim (320 ms), wobbles (420 ms), rolls home (650 ms) while the right place glows; Vibe `no` then `encourage`. Never red, never a cross, never the word "incorrect". | Every wrong drop still reports one `mistake`. |
| 8 | Full-screen play mode | Grade 1 activities render inside `PlayShell`: no top bar, search, sidebar, grade pill or badges; only the 56 px close button and the progress stars. The stage is a 1024 x 768 SVG scaled to fit. Brand: purple `#5B3FA8`, sun `#F5A524`, ink `#1E1B2E`, Sky `#3D8BDB`, Mint `#1FA79A`, Berry `#C23A7B`, Coral `#FF7A59`; Outfit for headings, Lexend for body. Red and green are never used together as the only difference. | Colour-blind check: every colour pair also differs by place or shape. |

Timings: put every new duration in `VIBE_T` (`timings.ts`), as the existing ones. Slow motion must work for all of them (`Timeline.speed`).

### Grade rules

- Grade 1 (steps 1xx, 35 steps): full pattern, all eight rules.
- Grade 2 (32 steps): children read short words. Keep rules 1, 2, 4, 6, 7, 8 and the guided first turn only on a NEW step (the engine's `showMe`). Text is allowed, short, never required to act.
- Grade 3 (28 steps): same as Grade 2, and Vibe appears smaller (scale 0.4) so tools with dense layouts (column board, place value chart) keep their room. The ending sequence is shortened (see 4.7).

## 2. Vibe (replaced)

Stiano builds Vibe in Rive. The new states and outfits the app will request are in A.8, and the stage the file plugs into is in A.7. The earlier proposals here (new code-rig states, costumes, mini Vibes) are dropped from the developer's scope. The existing SVG rig in `frontend/src/engine/vibe/` stays only as the placeholder behind `VibeStage` until the `.riv` exists.

## 3. Activity groups and what each needs

Group by what the child DOES, not by step id. Where section 3.0 has a row for the tool, 3.0 describes what is there now and the group below is the PROPOSED rework; groups for tools not in 3.0 (3.9, 3.10, 3.11) are untested guesses. For every group: which steps, the current tool(s) (see skill map), the rework, the specs. Step lists are from the skill map.

Common to every group: wrap in `PlayShell` for Grade 1 (rule 8), use the eight rules (section 1), use the stage 1024 x 768, apply the Vibe states in the "Vibe" line, emit the existing events unchanged.

### 3.1 Group A: Sort and order objects (1C1, 1C3)

- Steps: 1C1 sort by one rule (colour, shape, size). 1C3 order objects smallest to biggest and back (no tool yet; today's `SortingTool.tsx` actually does "order by size", it is the closest base).
- Rework: 1C1 is DONE as `BallSort` (colour). Still to do: sort by SHAPE and by SIZE with the same game. Reuse `ballSortEngine.ts` but generalise the item to any catalogue thing and the containers to any container (rule 2). Size sort: two sizes of the same thing (scale 1.0 and 0.6), containers sized to match (big box, small box). Shape sort: round things (orange, ball, tomato) vs flat things (chapati, coin), with a round and a flat container.
- 1C3 (order): 5 things in a row on a shelf; tap or drag to swap places; guided first turn places the smallest; the shelf has 5 slots of 150 x 150 units; correct = thing locks with a soft "click" squash; then Vibe `watch` asks to go back: a swipe arrow icon (no text) and the same things reversed. Tool needs to be built.
- Vibe: `point` for demo, `carry` while demoing, `watch`, `joy` on star, `no` + `encourage` on a wrong drop. New: none required.
- Why question (sort_rule): see 3.12.

### 3.2 Group B: Match, compare and pair sets (1C2, 1W8, 1S6 "how many more")

- Tools: Compare sets (match, count) and Base ten compare.
- Rework: objects from the catalogue; two real trays side by side (not two grey boxes), one thing per slot in a match turn, thin dashed line appears between a matched pair. For "which has more" show two big picture-only buttons (the trays themselves are the buttons, 56 px or larger). No words "more"/"fewer" in Grade 1: use a big up-arrow / down-arrow icon on the tray plus Vibe pointing.
- Guided first turn: Vibe matches one pair by hand (`carry` + dashed arc), the child matches the next, then alone.
- Auto-advance after each tray. The "bigger" answer glows the winning tray (sun ring), never reddens the other.
- Vibe: `watch`, `point`, `peek`, `thumbsUp`, `joy`.
- Stars: 1 guided + 3 alone.

### 3.3 Group C: Patterns and missing items (1C4, 1W9, 1A8, 1S8, 2W7, 3A7)

- Tools: Patterns (three picture kinds), hundred chart (missing).
- Rework: the pattern row is a row of objects from the catalogue (not drawn blobs); the empty slot is a dotted frame at 120 x 120 units. Options come as 3 big thing cards (140 x 140 units, never under 56 px), not "AnswerChoices" text buttons. Drag the card into the slot or tap it then tap the slot.
- Guided: Vibe drops the first missing card in, then the child.
- Wrong: card hops, wobbles, rolls home; the slot shows a soft sun glow; Vibe `no`.
- Vibe: `peek`, `think`, `thumbsUp`.
- The "child makes the rule" step (3A7) needs a build-your-own row: one more tile appears after every correct answer until 8.

### 3.4 Group D: Count and quick looks (1C5, 1C6, 1C7, 1C8, 1C9)

- Tools: Counting (touch each once), Quick looks (flash, dice, ten frame, scatter), counting line.
- Rework:
  - Counting: each touched thing lights and gets its numeral (exists); new: Vibe `count` taps with each touch, minis sit on counted things; counting is auto: after the last touch a number card (96 x 96 units) flies to the answer slot. The child taps the card to confirm (no keyboard).
  - Quick looks: flash 1.5 s (exists). Answer by tapping one of 3 number cards. No sentence "3 and 2 make 5": show the groups with two colours and the numerals.
  - 1C9 "same count however spread": use the same things in two layouts, a slide transition between them (600 ms), same number card.
  - 1C7/1C8 (number names, show numbers with objects): the child builds the number by dropping things into a ten frame or a tray; the tray holds up to 10 (Grade 1) or 30 for 1C8 via bundles of ten.
- Containers: a tray (ten frame) for ones, a bundle band for tens.
- Vibe: `count`, `point`, `thumbsUp`, `joy`. Costume: `hat`.

### 3.5 Group E: Number line and hundred chart (1W1, 1W2, 1W9, 1A4, 1A6, 1A7, 1S3, 1S4, 1S7, 2W1, 2W6, 3W1, 3W7)

- Tools: Number line (levels 0 to 3), hundred chart (find, move, missing), skip line, back hops.
- Rework:
  - Number line: Vibe is the "hopper". He stands on the line, hops one jump per tap with `carry`-free pose (only `point`/`joy`), lands with a squash. The child chooses the hop by tapping the landing tick (tick targets 56 px or more: on Grade 1, zoom the line so ticks are never closer than 56 px; the zoom is the existing `LineZoomButton`, make it an icon only).
  - Hundred chart: a cell is a tap target at 56 px or more, so a 10 x 10 chart on a phone is not allowed; on narrow screens show 10 x 5 and scroll (page snap, not free scroll).
  - Count back / skip back: Vibe hops backwards (`walk` reversed, never a moonwalk), with the arc drawn in Mint.
- Guided first turn: Vibe makes the first hop and the child makes the second, the last two are alone.
- Auto-advance after the landing; the number reached shows on a number card above Vibe.
- Vibe: `point`, `think`, `watch`, `joy`, `walk`.
- Why questions (line_which, hop_size): 3.12.

### 3.6 Group F: Make numbers with bundles, base ten, place value, number words (1W3 to 1W7, 1W4, 2C1, 2C2, 2W2 to 2W5, 3W2 to 3W6, 3C1 ordinals)

- Tools: Bundles, base ten, place value chart, number words, ten frame.
- Rework:
  - Bundles: drag a loose thing to the bundle band, ten of them tie with a ribbon (squash, 300 ms) into one stick. Container: a ribbon band, not a box. When 10 things are in, "tie" is automatic (rule 6).
  - Base ten: sticks and cubes (exists), drag to the tens / ones places. Place value chart: two coloured mats (tens = Sky, ones = Mint, hundreds = Berry in Grade 2), a digit card goes on the mat (cards 80 x 100 units).
  - Number words (1W7, 2W5, 3W6): letters are the lesson, so text is required; make letter tiles big (80 x 80 units, 56 px or larger on phones) and spoken sound off for now (no sound).
  - Ordinals (3C1): runners in a race or a queue, Vibe at the front with a flag; the child taps the nth runner.
- Guided: Vibe makes the first bundle, trade, or digit placement, then the child.
- Vibe: `carry`, `point`, `think`. Costumes: `hat` (bundles), `badge` (whole numbers).
- Why questions: build_teen, trade_when, column_for_digit (3.12).

### 3.7 Group G: Add and subtract with real things (1A1 to 1A4, 1A9, 1S1 to 1S6, 2A1, 3A3)

- Tools: Counting tray, number bonds (whole, missing, all ways), ten frame (make a ten), take away, word problems with pictures.
- Rework:
  - Counting tray: two coloured trays (join), things are dragged into one big tray (A + B) or off it (take away). The take-away piece goes into a basket "off-screen" with a small wave (no deletion, no fade to nothing: keep the thing visible in the basket so the child sees it moved).
  - Bonds: the whole is a big cup, the two parts are two cups; things drop in. "Missing" = one cup is covered with a lid (dotted); the child drops the right number.
  - Ten frame: drag things into the 10 cells, Vibe fills the first, the child fills the rest. "Make a ten" shows the frame fill up and a ribbon tie it at 10.
  - Word problems: story is a picture sequence of 3 panels (before, action, after) with Vibe in the corner; text is the numeral sentence only (3 + 2 = ?) once the child can read it (Grade 2); Grade 1 sees pictures and number cards.
  - "Add three digits" (1A5, no method yet): drop the first two into a make-ten cup first.
- Guided: Vibe does the first join, the child does the next, then alone.
- Vibe: `carry`, `count`, `point`, `thumbsUp`, `joy`.
- Why questions: bond_missing, count_on_start, line_which, hop_size, story_type, make_ten_first (3.12).

### 3.8 Group H: Column board and written methods (2A2 to 2A7, 2S1 to 2S5, 3A1 to 3A6, 3S1 to 3S4)

- Tools: Column board, place value chart, number line.
- Rework (Grade 2 and 3 only, readers):
  - Tap-or-drag digit cards into the columns (cards 80 x 100 units). Carry and untie are shown as a ten stick moving between columns with an arc (560 ms) and a squash, never a hidden number.
  - Keep numerals big (Outfit, 64 px or larger on the stage), and show Vibe at scale 0.4 at the side so the board keeps its room.
  - Wrong: a card hops back, the column glows, Vibe `no` (shortened: 700 ms, 1 head turn) then `encourage`. Do NOT use the full 1.4 s shake in Grade 3.
- No guided "I do one" on every round; only when the engine sends `showMe`.
- Vibe: `think`, `thumbsUp`, `cheerSmall`. Costume: `scarf` (Grade 3).
- Why questions: column_start, carry_when, untie_when, untie_zero, zero_place (3.12).

### 3.9 Group I: Fractions (2F1 to 2F3, 3F1 to 3F4)

- Tools: Fair shares, is it a half, fraction strips, fraction of a group, compare fractions.
- Rework:
  - Fair shares: a real food from the catalogue (chapati, mandazi, watermelon, apple: `cuttable` tag) is cut without any knife: the child taps a cut line (a dashed line with a sun button, 56 px) and the thing splits with a squash and the pieces slide apart.
  - Is it a half: two halves shown as pictures, the child taps the equal pair; unequal pairs wobble and slide back.
  - Strips: tap parts to shade (parts 56 px or larger even for eighths; an 8-part strip needs the stage width, so use two rows on phones).
  - Fraction of a group: Vibe puts things on plates with `carry`, the child fills the rest.
- Wrong: parts wobble, never red; the equal shading glows in sun.
- Vibe: `carry`, `point`, `think`. Costume: `badge` (Fractions = Coral).
- Why questions: fr_which_equal, fs_tap_half, fr_name, fg_groups, fc_tap_bigger (3.12).

### 3.10 Group J: Equal groups, arrays, sharing, skip counting, fact families (2M1 to 2M4, 2D1 to 2D4, 3M1, 3M2, 3D1, 3D2, 2W6)

- Tools: Equal groups, arrays, skip line, sharing plates, share-or-group, fact family, times ten, repeated subtraction.
- Rework:
  - Equal groups: groups are real containers (baskets, plates, boxes) with the same thing in each; "are they equal" is two big pictures: a balanced balance (equal) and a tilted balance (not equal), no words.
  - Sharing plates: a row of plates (2 to 5), the things are dragged one by one onto plates; each plate has a slot count dot; auto-complete when all are shared; Vibe `carry` shares the first.
  - Arrays: rows and columns of things on a mat; turn the array with a rotate button (icon only, 56 px) and Vibe `watch`.
  - Skip line: Vibe hops over jumps (like 3.5); the groups appear under each hop.
  - Fact family: three number cards in a triangle, drag the numerals into the four fact slots; Vibe `think`.
  - Times ten: bundles of ten sticks (exists), tap each to count; mini Vibes sit on the bundles.
- Guided on the first turn of a new step.
- Vibe: `carry`, `count`, `point`, `walk`. Costume: `cape`.
- Why questions: group_equal, share_fair, sg_which, fam_times, back_next (3.12).

### 3.11 Group K: Ordinals (3C1)

Covered in 3.6. Specific spec: a queue of up to 20 things on a road; the road draws as the rainbow slide stripes; the flag marks the front (exists); runners are catalogue animals or children. Auto-advance after each tap.

### 3.12 Group L: "Why" questions and Show me (every step)

- Today: a decision card with text choices and the "Show me" with narration.
- Rework:
  - Why card: Vibe `think` at the side, 2 or 3 picture answers (each a big card 200 x 200 units, 56 px or larger on phones), no sentences in Grade 1. The engine's own question text (`childPrompt`) may be shown from Grade 2; in Grade 1, keep it for the parent view and speak it later with audio (not built).
  - Show me: Vibe is the demonstrator (`point`, `carry`, `count`), the "Watch again" button is a round icon button (56 px) with a replay arrow, no word.
  - Result card ("Well done"): see 4.7.
- Auto-advance 1.0 s after a why answer; answer cards never get a red mark.

## 4. Cross-cutting specs

### 4.1 Tap targets

- Minimum 56 x 56 px on every device, for every tap or drop target. Use `max(56px, size)` after the stage scale, not before.
- PR 16 only guarantees 56 px on tablets: below about 600 px wide the 4:3 stage shrinks the targets under 56 px. Fix: on phones, keep the 4:3 stage, but enlarge targets with a transparent hit-area circle (`r` = 28 px divided by the current scale), not by enlarging the art. Test at 360 x 640 and 390 x 844.
- Drop zones: containers must be 120 px or larger on the shortest screen; things 56 px or larger.
- Close button: 56 px (exists).

### 4.2 Timings and slow motion

- All durations in `VIBE_T`; every new one has a name, `ms`, `name`, `what`.
- Port the prototype's review controls (slow-motion button, jump-to buttons, timings legend) into a dev-only panel `?review=1` (query param, never shown to children). Hook: `Timeline.speed`. Jump buttons: `demo`, `guided`, `alone`, `wrong`, `end`. Slow motion: 1x, 0.5x, 0.25x.

### 4.3 Walk cycle and Rive

Out of the developer's scope: Stiano animates Vibe in Rive (see A.8). The developer only builds `VibeStage` (A.7).

### 4.5 Files to add or change (names are suggestions)

| Change | File |
| --- | --- |
| Vibe stage (placeholder rig until the `.riv` exists) | `frontend/src/engine/vibe/VibeStage.tsx` |
| New timings | `frontend/src/engine/vibe/timings.ts` |
| Review panel | `frontend/src/engine/vibe/ReviewPanel.tsx` |
| Generic container art | `frontend/src/engine/things/containers.ts` (basket, bowl, cup, tin, tray, purse, plate, box) plus `containerArtSvg(id, { colour })` in `catalog.ts` |
| Generic "drop a thing into a container" game | `frontend/src/engine/tools/shared/dropGame.ts` (extract from `ballSortEngine.ts`; keep `ballSortEngine.ts` as the colour-sort wrapper) |
| Per-group tools | the existing tool files listed in section 3, one at a time |

### 4.6 What PR 16 did not port (checklist)

- [ ] Slow-motion and jump-to review controls (4.2).
- [x] Walk cycle: Stiano (Rive).
- [x] Costumes: now Stiano's (outfits in A.8).
- [ ] 56 px touch targets under about 600 px wide (4.1).
- [x] Rive rebuild: Stiano (A.8).
- [ ] Purple fade-in on the page after the wipe (PR 16 notes: the next page is white).
- [ ] Sound and Kiswahili (not in scope of this brief; keep hooks).

### 4.7 The ending

- Grade 1: the full ending from `docs/vibe-rig-spec.md` (card, rainbow slide, goggles, slide with minis, landing, purple wipe). Total about 2.9 s from card-hide.
- Grade 2: skip the slide; keep the card (1.3 s), goggles pop (200 ms), Vibe `walk` to the sun button (1.0 s) with 2 minis following, wipe.
- Grade 3: card (1.0 s), `cheerSmall`, wipe. No minis. Under 2 s.
- Everyone: the sun button is a real button; tap or Enter skips to the wipe. `finished` is sent at the end of the wipe.

### 4.8 Reminder: build more Things, containers first, and restyle the old ones

Stiano's request (14 Nov): the UI developer should build more engine Things (containers such as baskets, buckets and jugs are examples, not the whole list), and redraw the existing Things in the style of the new ball.

**The ball's actual style** (`COLOURABLE_ART.ball` and `THING_COLOURS` in `frontend/src/engine/things/art.ts`, PR 16):
- Drawn in a 100 x 100 box (`viewBox "0 0 100 100"`), not the old 48 x 48.
- One flat base colour, no gradients.
- Two white curved stripes (7 px, 70 percent and 35 percent opacity) that give the round shape.
- One soft white highlight ellipse near the top left (60 percent opacity).
- A 4 px outline in a darker shade of the same colour (`shade`), drawn last.
- Recolourable: the drawing takes `{ fill, shade }`; colours are red, blue, yellow, green in `THING_COLOURS`. Called as `thingArtSvg(id, { colour })`.

**The old Things** (`THING_ART`, 48 x 48) are placeholders: about 2 px outlines in assorted dark tones, a small highlight on some, no shared recipe. Redraw them in the ball's recipe: 100 x 100, flat base, one or two white detail strokes, one highlight, a darker-shade outline. Keep the bottom of each drawing near the ground line so squash and stretch still work, keep `feel` and tags unchanged, and keep "no words inside pictures" (money values excepted).

**Which Things to build is NOT decided yet.** The list will come from research: Stiano will go through the items needed across all 95 Grade 1 to 3 Maths steps in the skill map and decide the final list from that. Do not build a fixed list from this brief. Containers (basket, bucket, jug, bowl, cup, tin, box, tray, plate, purse) are only examples of what is likely to be on it, along with more toys, school things and shapes.

**What to do now, before the list arrives:**
1. Set up the recipe so new Things are cheap: a shared helper that draws the ball's recipe (flat base, stripes, highlight, shade outline) in a 100 x 100 box, and recolour support through `{ fill, shade }`.
2. Make containers drawable with a front rim so a thing can sit inside (rule 2), and give each Thing a `container` tag and a "what fits" note.
3. Restyle the existing Things in the recipe, a category at a time (counters, school, food, animals, money, home), once Stiano confirms the style.
4. When the final list arrives: add each Thing to `catalog.ts` with tags, `feel` and English and Swahili names, and check the sorting pack (`sorting.ts`) and the lesson-generation lists pick it up. Lessons name a Thing by id, so no lesson needs to change.

Done when: every Thing uses the same recipe, anything recolourable shows in all four colours, and the colour-sorting game still looks right with a different container swapped in.

## 5. Suggested order of work

1. Things recipe and restyle (4.8), plus `dropGame` extraction (unlocks groups A, B, C, G, J).
2. `carry`, `thumbsUp`, `think`, `count` states (used by most groups).
3. Group A (shape and size sorts), then B, C, D (the Grade 1 number-concept steps).
4. Review panel and phone touch targets (4.1, 4.2).
5. Group E, F, G (the rest of Grade 1).
6. Grade 2 and 3 groups H, I, J.
7. Swap in Stiano's Rive file when it is ready (A.7).

Keep each PR to one group. Each must pass: lint, type check, and the existing `step_result` / `mistake` event tests; add a Playwright shot at 1024 x 768, 768 x 1024 and 390 x 844.

## 6. Open questions for Stiano

1. Outfit unlock: by finished unit, finished topic, or chosen by the child?
2. Is a knife-free "cut line" acceptable for fractions (3.9)?
3. Grade 2 and 3: how much text is allowed (6 words or fewer is proposed)?
4. Do we want sound before Rive, or after?
