# Screen verification table (2026-12-21)

Branch feat/verify-all-screens (pushed, not merged). Every screen rendered at 360, 390, 768 and 1280 wide with Playwright; none had sideways overflow. Learner and admin screens were rendered with mocked or empty API data (no Supabase here), so data-filled states of those are not seen. Parent home, all-subjects, pace, walk-through and plans used the dev sample or mocked plans.

| Screen | Result | Fixed |
|---|---|---|
| Parent home | Differed (old tray, count lines, no pace, no pips, no logo). Rebuilt to the Dec 20 sentence-first prototype: avatars, sentence, pace track, subject tray with mastery pips, green "Sit with X on Y" button | Yes |
| All subjects ("Amani's subjects") | Missing. Built, with colour legend | Yes |
| Pace ("Amani's pace") | Missing. Built; track on home opens it | Yes |
| Subject screen (needs help / on its way / mastered) | No approved prototype found in the files I read. Left as is | No, needs a decision |
| Stuck walk-through | Differed. Rebuilt to 5 steps (fractions drawn stacked, Shantell note with arrow, tap-the-part check), then "With Amani", then "Amani redoes it in the next lesson". Real parents still see 2 steps (no data endpoint) | Yes |
| Subject report (A4 pages) | Renders, white paper pages. Not compared line by line | Not compared |
| Together time (day circles + time wheel) | In the prototype, not built; the home button says "See how to help" instead of "Pick a time together" because there is nothing to open. Needs reminders and storage in the backend | No, needs a decision |
| Parent settings, Plans | Logo was the old white mark: now the colour mark. Plans: pay button sat under the bottom nav, now above it | Yes |
| Parent settings/plans on laptop | Top nav still reads Dashboard / Child performance / Recommendations and does not match the new home | No |
| Profiles, PIN, subscription-required, 404, login, signup, setup | Dark, one PIN design, fine at all sizes | n/a |
| Landing, about, blog, privacy | Light marketing pages, own identity; not compared with the brand files | Not compared |
| Learner home | Differs. App has the Dec 4 green band, "Jane", Home/Lessons/Me. Approved Dec 18: dark, avatar + name, "Up next for you" card, Shantell note, bottom bar Home/Lessons/Cards. Not built | No |
| Lessons list | Differs. Approved is the deck grid and bottom sheet (concept C). Not built | No |
| Cards tab | Not built | No |
| Lesson player (question, feedback, keypad) | Differs. App is the older mint/white player. Approved round 5: dark stage, white question card, answers in a bottom sheet. "Tap your answer" does not exist in the code | No |
| Round done (chat 1A) | Dark chat with the avatar renders | Not compared with 1B/1C |
| Lesson done, Level up, New badge | Old green sunburst with stars. Approved finishing moments differ | No |
| Mastered | Dark card, close to the approved | Not compared |
| Locked row, plan lock, loading, problems, empty states, leave sheet | Locks and plan card sit on light grey; problems, empties, leave sheet are dark | Locks differ, not fixed |
| Admin (15 pages) | Render at all sizes with no overflow; admin was not part of the redesign | n/a |

Backend (read-only): the parent report now carries roundsThisWeek and targetRounds (8) so the pace track uses real rounds. Test added; 28 of 28 pass in those two test files. Not touched: auth, payments, schema.
