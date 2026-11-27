# DEV_BRIEF.md: instructions for the developer's Claude

You are Claude, working in this repo for the front-end developer. Stiano, the founder, wrote this. Load this file first. It tells you what to build, why, in what order, and what not to do. Where this file disagrees with older docs, **this file wins**. Where it disagrees with Stiano's latest message to the developer, ask.

**Rule zero: read the sources in section 2 before touching code. If something you want to do goes against them, stop and ask the developer to ask Stiano. Do not decide it yourself.**

## 1. Minimum context

- Users are children aged 6 to 8 (Grades 1 to 3 maths first). Most Grade 1 children cannot read. Everything you build must work for a child who reads nothing.
- Stiano is a developer too, but on this project Stiano is the product manager. The developer decides how to build; Stiano decides what the child sees and learns. If it is a teaching or design choice, it is Stiano's.
- The product name is **Gradia Minds** (renamed from EduVibe). It may still be shortened to **Gradia**. Do not hard-code it (section 3).
- The mascot is Vibe. Stiano is building Vibe in Rive personally. **You do not draw, animate or restyle Vibe.** You build the stage Stiano plugs the Rive file into (section 8).
- The engine (backend rules, skill map, ways, BKT) decides what is taught, how hard it is and whether a step is done. The front end plays what it is given and reports results. It never decides what to teach.

## 2. Source of truth (read in this order, before coding)

| # | Read | Where | Why |
| --- | --- | --- | --- |
| 1 | `decisions/PRODUCT_DECISIONS.md` | this repo (copy of Stiano's master as of 16 Nov) | Every product decision. Includes "Rejected" and "How Stiano works". |
| 2 | `decisions/GRADE1-FIXES.md` | this repo | What Stiano found when testing, what is decided, fix list. |
| 3 | `docs/handoffs/templates-thread-handoff.md` | this repo | State of the exercise templates (the thing you extend). |
| 4 | Branch `claude/project-thread-9fkxyy` | git | The templates work: `frontend/src/engine/templates/` (`ExerciseShell`, `DragTemplate`, `TapTemplate`, `DrawTemplate`, `StoryTemplate`, `BrainBreak`). Built on PR 20. No PR yet. |
| 5 | PR 20 (`claude/lesson-do-it-together`) | github | Replaced the video-style "Watch" with a do-it-together turn; `shortLine.ts`. |
| 6 | PR 21 and PR 22 | github | Grade 1, and Grade 2 and 3, teaching ways in the skill map: `backend/engine/skillMap/waysGrade1.js`, `waysGrade2.js`, `waysGrade3.js`. |
| 7 | PR 23 (`claude/project-thread-sefl1b`) | github | Play-test logic fixes (Show me once, stars, end messages, why card). Based on the templates branch. |
| 8 | `docs/handoffs/teaching-ways-g1-3-done-2026-11-15.md`, `teaching-ways-build-handoff-2026-11-15-part2.md`, `lesson-ui-slice2.md` | this repo | What the teaching-ways and guided-path threads did and left open. |
| 9 | `docs/skill-map-g1-3-numbers.md` and `backend/engine/skillMap/steps.js` | this repo | The steps: 96 now (PR 18 added 1C0, the matching step). |
| 10 | `docs/ui-developer-brief-vibe-lessons.md` | this repo | Older, longer reference. Its Grade 1 tool audit (section 3.0) and the eight-rule pattern are still useful. Its Vibe sections are replaced by section 8 below. |
| 11 | Brand guidelines v1.0 and the three "teaching ways" Claude Docs (Grades 1, 2, 3) | Stiano's project (not in the repo) | Ask the developer to get them from Stiano. Palette and fonts are in section 9. |

Note: `decisions/DECISIONS.md` (already in the repo) is a short engineering log of 15 Nov decisions; read it too, it is a different file from `PRODUCT_DECISIONS.md`.

**Branches.** PR 20, 21, 22 and 23 are open and unmerged; the templates branch is stacked on PR 20 and PR 23 on the templates branch. Stiano will merge all of them personally when finished with them, so do not merge them and do not wait for it. Start from `claude/project-thread-9fkxyy` (never from `main`, so you do not rebuild what exists) and open your PRs against it. Do not rebase or merge other people's branches. Once Stiano has merged them, rebase your work onto `main`.

## 3. Brand name: one config place

- Create `frontend/src/config/brand.ts` exporting the product name, mascot name, tagline and logo paths (`/brand/...`).
- All **new** code and every file you touch reads the name from there. About 37 places in `frontend/src` say "EduVibe" today (find with `git grep -n "EduVibe" frontend/src frontend/index.html`). Move the ones in files you edit; do not do a repo-wide rename.
- For `frontend/index.html`, use Vite's `%VITE_BRAND_NAME%` replacement.
- **Do not rename**: the repo, package names, storage keys, CSS class prefixes, API paths, database names, file names. Only user-visible text and logo paths.
- Never put the name inside images or SVG art you draw.
- Copy rules from `PRODUCT_DECISIONS.md` still apply: no Kiswahili terms mixed into brand or UI copy, no Nairobi or Jacaranda framing.

## 4. What Stiano rejected: do not build any of these

The old ways. If you see them in the code, replace them, do not extend them.

- A video-style "Watch" or auto-playing demo, "I do" and "We do" labels or steps, "Watch again", "Now you try".
- Replaying a tutorial after the child succeeded. Show me runs only for a new concept or after failure, never again after a success.
- A static quiz card: the question sitting small at the top while the child has to find where to go next.
- Answer buttons or text pills where tap or drag on the objects works. No A or B letters.
- Long text: teaching panels, narration paragraphs, correction lines with many words. Grade 1 shows no sentences; Vibe's bubble is at most 5 words (Grades 2 and 3: 8). Correct a wrong answer by showing it with the finger and the objects.
- Choices in the question when the choices are already on screen.
- Celebrating before the engine says the step is done (no Well done, stars, splash or wipe first).
- Fixed 3 near-identical rounds; answers guessable by position or by being the right answer plus or minus 1 or 2; the tool answering for the child after misses.
- Red for wrong. Any "Incorrect". "Not X, it is Y" wording. A smile on a wrong answer.
- Text bigger than the objects.
- Read-aloud and audio (only when Stiano brings it up).
- AI or code choosing a visual that does not fit the numbers. Objects come from the catalogue by id; lessons name them, never hard-code art in a tool.
- Changing backend rules (`backend/engine/rules/*`, mastery, BKT, difficulty, parking). Report what you need to the developer; the backend thread owns it.
- Drawing or animating Vibe.

## 5. What to build, in order

Each step is one small PR (title: what changed, no ticket numbers). Stop and show Stiano after the first conversion in each template type before doing the rest of that type.

### Step 1: Harden the templates (the base for everything)

Open gaps from `templates-thread-handoff.md` and PR 23 are yours:
1. **Phone layout.** The board is a scaled 1000-unit stage, so targets fall under 64 px on a 375 px phone. Make a portrait layout for phones (around 390 x 760) and keep landscape (1024 x 768) for tablets. Same scene, rearranged, not just scaled. Minimum target 56 px everywhere, 64 px for Grade 1 things. If the art is smaller, add a transparent hit area.
2. **Matched pairs overlap** in `DragTemplate` placement (PR 23 left it to you).
3. **Compare sets**: "Which has *more*?" must be the centred question with the answer being the trays themselves, plus a third picture for "the same" (with its own do-together demo). No answer buttons.
4. Counting game: add the intro and Start.
5. Wire `BrainBreak` into the lesson player (the engine decides when; you play it).
6. Replace the temporary Vibe hacks (close = crouch, wrong = no) with the stage contract in section 8.
7. Remove remaining Grade 1 chrome: sidebar, search, grade pill, lesson bar with adult title, teaching panel, bottom Next button. Confirm `PlayShell` really replaces `LearnerFrame` for Grade 1.

Done when: it renders at 360 x 640, 390 x 844 and 1024 x 768 with nothing under 56 px and no horizontal scroll, using real engine items, and you have screenshots.

### Step 2: Convert the remaining lessons onto the templates

By template type, each driven by the step's Way A, B, C in the `ways` files (A: move things, B: drawing, C: real life or story):
- **Drag**: sorting, matching, order by size, bundles, sharing.
- **Tap**: counting, quick looks, picture choices, hundred chart.
- **Draw**: number line hops, joining pairs, fair cuts.
- **Story**: word problems as a three-panel picture story, then one action.

Specific rules from Stiano's play-test:
- **Order by size**: first teach what small and big look like with two pictures and the finger. Then sort 2 things, then 3, then 4. One direction at a time; "biggest to smallest" is a later, separate activity. Objects at least 120 units tall, no answer pills.
- The finger is one reusable `Finger` component (`tapAt`, `dragTo`, `drawPath`), same hand and arc motion as the colour-sort demo. Every demo uses it. A demo shows how to answer, not a list of steps.
- The shell already supports intro and Start, a centred highlighted question, Vibe reactions (`ctx.react('right' | 'close' | 'wrong')`), a "harder one coming" warning and brain break. Use them; do not rebuild them.

Done when, per converted lesson (the checklist):
1. Objects come from the catalogue by id; no art hard-coded in the tool.
2. Real containers that fit the object (a ball goes in a basket or box, never a jar).
3. No text for non-readers (numerals are fine). Question only when needed, centred.
4. Tap and drag both work, with identical events. Wrong drop wobbles and rolls home (about 420 ms and 650 ms), never red. Success is a sun glow (600 ms).
5. First turn is do-it-together with the finger, then the child alone. Auto-advance about 1 s after the reaction; no Next button.
6. Same events as before (`step_result`, `mistake`, `step_done`, `finished`). The engine decides done.
7. Screenshots at the three sizes, and an honest note on what you did not see in a browser.

### Step 3: Scenes and objects

Stiano wants realistic, interactive scenes: sort food into a fridge or a drawer, share a chapati among people for fractions. **Before drawing anything:**
1. Make an inventory table: for each of the 96 steps, the objects, containers and scenes its three ways need. Stiano reviews it. The Things list is decided from it.
2. `PRODUCT_DECISIONS.md` says Stiano designs the objects personally, and Stiano's 16 Nov message gives scenes and objects to the developer. **Ask which parts Stiano draws and which you build** before drawing.

Style when you do build: the ball's recipe in `frontend/src/engine/things/art.ts` (100 x 100 box, flat base, two white stripes, one highlight, darker outline). Containers recolourable via `{ fill, shade }`, with a front rim so things sit inside. People for sharing: simple faces in the same style, different skin tones. Not photos or video (light lessons first).

### Step 4: The moments around lessons

- Intro with one big Start button (96 px). Nothing plays and no timer runs before it. Never starts the next lesson by itself.
- Brain break after about 6 to 8 minutes or two activities (engine decides): 20 to 30 s, then a Continue button. Never straight into another lesson.
- Celebrations in three sizes (star, step, unit), only after the engine says done. Stars follow the 9 Nov effort rule.
- "Harder one coming": a 1.5 s icon with Vibe `anticipation`. After a step back: a friendly picture, never "failed".
- Path and home screens: icon first, cards at least 96 px, next stop lit, no reading in Grade 1. Grades 1 to 3 follow one guided path (no menu).
- A sitting is about 10 questions at most, then it ends. A step not mastered is marked so and returns later; never shown as failing.

### Step 5: Design system

`frontend/src/design/` tokens plus a hidden kit page (`/dev/kit`). Components: `StartButton`, `StarRail`, `ThingCard`, `Container`, `NumberCard`, `PictureChoice`, `Tray`, `QuestionBubble`, `Finger`, `BreakCard`, `CelebrationCard`, `PathStop`, `VibeStage`. Tokens in section 9. Add checks: no smile after a wrong answer, no text larger than the largest object, every target at least 56 px at 360 px wide.

## 6. Interaction feel (numbers to use)

| Thing | Spec |
| --- | --- |
| Touch size | 56 px minimum, 64 px for Grade 1 things |
| Tap response | under 100 ms: lift 1.12x, white ring, shadow drops |
| Drag | starts after 8 px; thing grows 1.15x; target under it 1.05x |
| Snap | target accepts within 1.2x its size; spring 180 ms; letting go elsewhere eases home 400 ms |
| Wrong drop | hop to rim 320 ms, wobble 420 ms, roll home 650 ms, right target glows |
| Success | sun glow ring 600 ms, sparkles in the thing's colour 800 ms |
| Draw | 8 px stroke, round caps, eases to nearest target 200 ms; wrong end retracts 400 ms |
| Next turn | result in 300 ms; next turn starts 1.0 s later by itself |
| Reduced motion | if the device asks, drop sparkles and wobble; keep the glow |

Keep every duration as a named constant in one tokens file. The existing colour-sorting game (`ballSortEngine.ts`, `BallSort.tsx`, `frontend/src/engine/vibe/timings.ts`) is the reference for feel.

## 7. Information flow (what the child sees, in order)

1. The scene and objects only. One thing highlighted; everything else dims to 35 percent.
2. The question appears only when needed, centred over the stage, as an icon plus a highlighted word (Grade 1) or at most 4 words (Grades 2 and 3). Example: "Which has *more*?" with no choices inside it.
3. The answers are the objects. No text pills in Grade 1.
4. After an answer, show the correction with the finger. Never sentences.
5. Objects come before words: the object is at least twice the visual size of any text.

## 8. The Vibe stage (Stiano's Rive file plugs in here)

Build `VibeStage` (suggested `frontend/src/engine/vibe/VibeStage.tsx`) with `@rive-app/react-canvas`, a 300 x 300 unit canvas. Until the `.riv` exists, render the existing SVG rig (`frontend/src/engine/vibe/`) behind the same props so nothing blocks.

- Props: `state`, `outfit`, `anchor`, `result` (`right | close | wrong`), `attempt`, `lookAt`, `onStateDone`. Handle: `moveTo(anchor, ms)`, `pointAt({x, y})`.
- Anchors (CSS transforms on the canvas, not Rive animation): `home` (bottom-left), `centre` (the question slot), `side`, `hide`. Moves take 600 ms ease-in-out. Vibe never covers a target. Minimum 120 px on a 360 px phone, 160 px when Vibe is the main focus, always larger than any text.
- A named bone `hand` is exposed so `Finger` can start at Vibe's hand.

**States the app will request** (Stiano's Rive state machine is named `Vibe` and must match; Stiano may rename them, then you follow the file): `idle`, `greeting`, `pointing`, `watching`, `thinking`, `anticipation`, `headShake`, `cheering`, `proud`, `break`.
Mapping: right gives `cheering` (`proud` after a hard one or a finished step), close gives `anticipation` then `watching`, wrong gives `headShake` then `watching`. Never a smile on wrong. "Close" is the engine's near-miss flag (one off); if the engine sends none, treat as wrong.

**Rive inputs the app sets**: `state` (number 0 to 9 in the order above), `outfit` (number), `lookX` and `lookY` (-1 to 1), `intensity` (0 to 1). Rive fires an event `stateDone` when a one-shot state ends.

**Outfits**: `default` 0, `suit` 1, `lab coat` 2, `school uniform` 3, `sports kit` 4. You pick the outfit from the topic or unlock; Stiano draws them. How they unlock is not decided: ask.

The old rig's `encourage`, `goggles`, `crouch`, `slide` and `armsUp` (the Grade 1 ending) are not in the new list. Ask Stiano before removing the ending.

## 9. Design tokens (for 6-year-olds)

- Fonts: Outfit (numerals, headings), Lexend (only where the skill is words). Numerals 64 px or larger in Grade 1, 48 px in Grades 2 and 3. No paragraph text in Grade 1.
- Colour: purple `#5B3FA8`, sun `#F5A524`, ink `#1E1B2E`, Sky `#3D8BDB`, Mint `#1FA79A`, Berry `#C23A7B`, Coral `#FF7A59`. Meaning tokens: `success` = sun, `try-again` = Sky, `focus` = Mint, `dim` = ink at 35 percent. No red as a meaning. Colour is never the only difference. Tone: calm and warm.
- Shape: 8 px grid, 24 px radii, 3 px darker outline on buttons and things.

## 10. Tell the developer, not for you to fix

Report these to her so she raises them with Stiano and the backend thread:
- Round count and difficulty were too long and flat (about 5 rounds twice on compare sets). Tutorials came back after mastery. "I do" and "we do" still appeared on lessons 2 and 3 (check `needsShowMe` and `teachingWay` in `backend/engine/rules/path.js` and the player).
- A near-miss flag per answer, a break event and a "harder one coming" event are needed from the engine.
- Open: 1C0 and 1C2 are still one activity (needs a real same or different task). Does the column board belong in Grade 1 (the skill map says Grade 2 only, but steps 1A6 and 1A7 play it)?
- Column board and bundles stop at 999.

## 11. How to work

- Small PRs, one concern each. Base branch as agreed in section 2. Describe what changed and what you did not see in a browser, honestly.
- Run frontend `tsc --noEmit` and the backend tests (`npm test` in `backend`) before pushing. Screenshots: Playwright against vite with mocked `/api/learner/path/*` (see `docs/ui-brief-audit/` for the approach).
- Keep decisions in the PR description; do not edit `decisions/*.md` (Stiano's). Never revert something Stiano decided; ask first.
- Ask Stiano (through the developer) about anything that is a teaching or look-and-feel choice. Do not ask about things already decided in the sources.
