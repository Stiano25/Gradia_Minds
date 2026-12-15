# Changes: G7-9 wording and design consistency fixes (15 Dec 2026)

Content and shared-code changes, one line each (file, what changed, why).

## Money (KES to KSh, display text only; no answer/accepted fields touched)
- frontend/public/player-data/RATIO-8.05.json: "KES " to "KSh " (10 strings: example, options, prompts). Same currency wording as the rest of the app.
- frontend/public/player-data/DEC-7.03.json: "KES 12.50" and "so KES 5" to "KSh". Same reason.
- backend/concept-brain/gold-lessons/RATIO-8.05.screens.json: "KES " to "KSh " (source of the player copy).
- backend/concept-brain/gold-lessons/DEC-7.03.screens.json: "KES " to "KSh " (source of the player copy).
- backend/concept-brain/gold-lessons/RATIO-8.05.md (builder notes line 17): KES removed when the builder note was rewritten (see below).
- Not changed: backend/concept-brain/mistake-seeds.json (internal wrong-answer descriptions), gold-lessons/*.md prose, backend/question-generation/export-player.js (strips a leading "KES" from typed answers; left so old answers still parse).

## Incomplete question
- backend/concept-brain/lessons/WHL-7.03.screens.json:88 and frontend/public/player-data/WHL-7.03.json:271: "Imagine 74,596 people. To the nearest ten thousand?" to "... What is that to the nearest ten thousand?". No other "Imagine N things. To the nearest ..." form exists.

## Builder notes shown to learners (rewritten as plain text; drawing instructions for circles/underlines dropped)
- WHL-7.16.json:40, RATIO-8.04.json:40, RATIO-8.05.json:40 (player-data): "Marks one at a time: ... circled (Asked) ..." to a plain "What is asked / what we know" sentence. Matching builder sources: concept-brain/lessons/WHL-7.16.md:15, RATIO-8.04.md:15, gold-lessons/RATIO-8.05.md:17.
- RATIO-8.01.json:40 and lessons/RATIO-8.01.md:15: "Same unit already, so skip s1." to "The units are already the same, so there is nothing to convert."
- POW-9.06.json:38 and lessons/POW-9.06.md:15: "(9.04 law)" removed.
- DEC-8.06.json label "from s1" to "from step 1" (and lessons/DEC-8.06.md:13).
- DEC-8.02: nothing builder-only found in the learner JSON.

## a / an
- backend/question-generation/lib/whlkit.js: new `aAn(n)` helper (an before 8, 80-89, 8,000..., 11, 18, 11,000...).
- templates/WHL-7.16.js (ribbon stem) and templates/RATIO-8.04.js (trip stem): use `aAn`.
- Existing text fixed "a 81 km" to "an 81 km" etc. (15 places) in player-data and pools.

## Fractions feedback
- templates/FRAC-7.01.js (step 3 why): "7/8 and 1/4 = 2/8. 7 is the bigger top." to "1/4 is the same as 2/8. 7 eighths is more than 2 eighths." (new helpers sameAs, unitsTxt).
- pools/FRAC-7.01.json and player-data/FRAC-7.01.json: 133 stored s3 strings rewritten to match; one "1/4 and 3/4" string hand-fixed. validate.js passes (0 errors).

## Frontend
- player.css .tl-enter, .tl-yes-next, .tl-cknext: green main-action colour and green edge shadow (was yellow).
- FeedbackSheet.tsx: `withCommas` adds thousands commas to whole numbers of 5+ digits in the "Yes, it's ..." headline and the handwritten line (display only).
- pages/legal/Privacy.tsx: indigo/slate classes swapped for gradia tokens.
- pages/landing/LoginParent.tsx: "New to Gradia?" to "New to Gradia Minds?".
- pages/NotFound.tsx: "We can't find that page". pages/learner/player/LessonPlayerPage.tsx: lesson not-found now uses the same GreenStage page.
