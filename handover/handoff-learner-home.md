# Handoff: learner home redesign (2026-12-04)

## Goal
Redesign the learner home (/learner, Grades 7 to 9) from scratch, section by section, with Stiano picking. No app code until the whole page is agreed.

## How Stiano wants it
- Fresh concepts with depth (texture, type, icons, motion), never the old template improved.
- One section at a time, shown big in laptop + phone, with live switches; agree each section, then decide how they connect.
- Board: artifact "Learner home concepts" (https://claude.ai/artifact/1z2NxTeQH6PDbMZ8DAKTFM). Source: handover/mockups/home/ (index.html is built by concatenating s1f-head.html, kit.js, ph.js, lu2.js, s1f-top.js, s1f-rest.js). Older rounds: options-v1.html, s1-*, s1c-*, s1d-*.

## Section 1 picks (who I am and getting around)
- Layout: "Open corner": avatar top-left (76px at 40,34 laptop; 56px at 20,18 phone), name + grade beside it, menu free-standing on the right (no capsule, no pill), stars coin, sign-out icon button.
- Background: "Green shelf": band across the top, rounded bottom corners, medium height (390 laptop / 250 phone), giant outlined grade number, panels for sections 2 and 3 overlap its edge. Deep green into brand green, ALWAYS brand (not avatar-matched), with a subtle YELLOW glow (mint was tried and replaced).
- Welcome: one line, "Welcome back." / "Welcome to Gradia."
- Icons: LUCIDE (not Phosphor). Home = house, solid with door cut out; Learn = brain; Badges = badge-check, solid; Sign out = log-out (exit arrow). Stroke 2. Chosen page = yellow line only. Avoid crown, diamond, compass, book.
- Phone menu: "Free, green chip": no bar; every item shows its name under the icon; the chosen page sits in a green chip (band colours). Sign out is the last item, after a thin divider.
- Motion: A, Liquid: the chip stretches to the new item, its back edge catches up, a droplet trails and melts in (SVG goo filter). Laptop yellow line stretches the same way.
- Greeting: B, "Your avatar says hi": a white speech bubble springs from the avatar (tail pointing up at it), typing dots, then "Welcome back, Amani!" types in (first visit: "Hi Amani, welcome to Gradia!"), second line asks about the next lesson ("Ready for Rounding whole numbers?"). Encode Sans 800 48px laptop / 23px phone. This replaces the plain one-line welcome.

SECTION 1 IS AGREED (2026-12-04).

## Section 2 (next lesson): round 1 on the board (2026-12-04), waiting for Stiano's pick
Board index.html is now section 2 (built by concatenating s1f-head.html + s2.css inserted before </head>, then kit.js, lu2.js, lu3.js, s2.js). The agreed section 1 board is kept as s1-final.html (also in the artifact).
Lucide icons for section 2 are in lu3.js (fetched from lucide-static 1.87.0).
Preview states: First visit, Next lesson, Half done (screen 5 of 12), Topic finished, Loading. The greeting's second line changes per state.
- A "Say yes": the lesson is the child's reply to the avatar's question. Yellow reply bubble ("Yes, let's go!") on the child's side of the band, plus "What's it about?" which makes the avatar answer below with one line and a tiny moving picture. Quiet facts line under the band. Yes sends the bubble up, then a green circle opens the lesson.
- B "Step right in": a window that is a small copy of the lesson player (screen bar split Show me / Try it / On my own, the first idea already moving, half done shows the exact screen). Screens stacked behind it. Start grows the window to full screen. Practice sits beside it on laptop.
- C "On the trail": the topic's lessons as stops on a hand-drawn trail (green ticks, big yellow next stop with Caveat "next up!", dashed future stops). Trail draws itself on arrival. Lesson name + Start in a column beside it (below on phone). Finished topic ends at a flag that opens the next topic.
Sample lesson names in the mockup are placeholders (Whole numbers: Place value, Numbers in words, Rounding whole numbers, Even and odd numbers, Squares of numbers).

PICKED (2026-12-04): B "Step right in". Stiano: redesign the card, or keep the current one with new icons for Show me / Try it / On my own; the "One idea at a time..." line is unnecessary (removed everywhere).

## Section 2b: the B card (round 2 on the board, waiting for pick)
Board index.html = card round (build: node build-s2b.js; uses s2.css + s2b.css, kit.js, lu2-4.js, the top of s2.js up to concept A, then s2b-rest.js). Section 2 concepts board kept as s2-concepts.html.
- B1 current card with new step icons, no extra line. B2 the screen is the card (title on a white tab sticking up into the band, frosted bottom bar with screen bar, steps and Start). B3 dark ink side panel with the three steps as a short path (I show you the idea / We do one together / You do one yourself) and a yellow Start, screen on the right. B4 stacked screens (Show me in front, Try it and On my own peeking behind; title, screen bar and Start on the left).
- Step icon picker (applies to all cards), Lucide, current eye/hand/pencil-line left out: Show me = lightbulb, presentation, monitor-play, scan-eye, glasses; Try it = hand-helping, users, handshake, mouse-pointer-click, puzzle; On my own = user-round-check, person-standing, target, footprints, graduation-cap. Look: plain icons or icons in chips.

Stiano (2026-12-04): the next-lesson title must sit on one line, phones included, when it can; step icons and progress bar must be distinctive. Done on all four cards:
- Titles: a fit step shrinks the title until it fits on one line (min 22px laptop, 18px phone), and only wraps below that. On the phone the time moves into the small line above the title, so the title gets the full width.
- Each step has its own colour: Show me yellow, Try it green, On my own ink. The progress bar is 12 thicker segments in 3 coloured groups, one per step. Done segments are solid, the current one is outlined with a small bouncing arrow above it, and later ones are pale. Step icons sit in coloured rounded squares: solid for the current and done steps, pale for later ones. (The plain/chips switch was removed.)

SECTION 2 IS AGREED (2026-12-04): B "Step right in", card B1 (the current card with new icons). Step icons (Lucide): Show me = monitor-play, Try it = mouse-pointer-click, On my own = user-round-check. Titles on one line (fit step), coloured steps (yellow / green / ink) and the grouped coloured progress bar. No "One idea at a time" line. Card source: b1() in s2b-rest.js + s2b.css; laptop card sits at left 40, top 330, width 830 (overlapping the band edge); section 3 is planned beside it on the right (left 905, width ~335) on laptop and below it on the phone.

## Section 3 (practice): round 1 on the board (2026-12-04), waiting for Stiano's pick
Board index.html = section 3 (build: node build-s3.js; s3.css + s3-rest.js on top of s2.js top and s2b-rest.js up to render(); icons lu5.js). The section 2 card board is kept as s2-card.html (file s2b-cards.html). Laptop panel: left 905, top 330, width 335, same height as the B1 card (synced in JS). Phone: below the card, the phone frame now scrolls under the fixed menu. Launches open inside the screen.
A practice round = 5 questions on learned lessons. Nothing labelled review, no schedule shown (agreed rule).
- A "Answer to start": real first question with three answer chips; tapping an answer starts the round (right: green + next question; wrong: "not quite, we'll look at it together", round opens on that question). No Start button.
- B "The round ring": 5-piece ring (done green, now yellow pulsing, later pale, same as the lesson screen bar), number left in the middle, Start lights the pieces then opens.
- C "Deal me five": dark ink panel, five numbered green cards stacked straight (no tilt), hover spreads them, Start flips the front card; half done shows a face-up done pile and Caveat "3 done!". Yellow button (honest note: very loud next to the lesson card).
Switches: "My week" show/hide (days practised vs the proposed 4-day target, not final); practice icon picker (zap, dumbbell, shuffle, dices, gallery-vertical-end). States: first visit (locked: "Practice opens after your first lesson."), next, half (3 of 5 done, Finish round), topic finished (round on all of Whole numbers), loading.

PICKED (2026-12-04): A "Answer to start", icon Mix (Lucide shuffle), my week shown. Stiano: the practice card must not look like the lesson card, and must not be cluttered.

## Section 3b: the A card looks (round 2 on the board, waiting for pick)
Board index.html = look round (build: node build-s3b.js; s3b.css + s3b-rest.js on top of s3-rest.js up to render()). Concepts board kept as s3-concepts.html.
Decluttered for all looks: no time chip, no subline, no 5-piece bar. Only: icon + "Quick round" + "5 questions" (or "3 of 5 done"), the question, three answers, Caveat "tap an answer to start", the week row.
- A1 Exercise book: ruled page, yellow margin line with the icon in it, Caveat title, circled answers, square-ish corners and a page stack below.
- A2 Sunny note: warm yellow panel with grain, ink text, white answers, icon in an ink circle.
- A3 Chalkboard: dark ink board with grain, white question, white outlined answers, yellow handwritten note.

SECTION 3 IS AGREED (2026-12-04): A "Answer to start", look A2 "Sunny note" (warm yellow panel with grain, ink text, white answer buttons, icon in an ink circle), icon Mix (Lucide shuffle), "My week" HIDDEN. Panel holds only: icon + "Quick round" + "5 questions" / "3 of 5 done", the question, three answers, Caveat "tap an answer to start". No time chip, no subline, no progress bar. Locked on first visit ("Practice opens after your first lesson."). Source: cA2() in s3b-rest.js + s3b.css (sun). Board kept as s3-card.html.
Stiano (2026-12-04): no explainer text ("The idea" / "Good to know") on boards any more, he does not read them. Phone menu must be the agreed "Free, green chip" (a bug had hidden the green Home chip in the scrolling phone frame; fixed by giving the menu wrapper the band colour variables).

## Section 4 (how they connect): on the board (2026-12-04), waiting for pick
Board index.html = section 4 (build: node build-s4.js; s4.css + s4-rest.js). Laptop is the same in all: lesson card left, yellow practice card right, same top and height.
- H1 Stacked: phone, practice under the lesson card, page scrolls under the menu.
- H2 Swipe pair: phone, lesson and practice side by side in a swipe row (practice peeks from the right), two dots below.
- H3 Practice strip: phone, a slim yellow "Quick round" strip under the lesson card; tapping it slides the full practice card up in a sheet.
Switch: cards arrive "one after another" (bubble, then lesson card, then practice slides in) or "together".

SECTION 4 IS AGREED (2026-12-04): H3 "Practice strip" (phone: slim yellow "Quick round" strip under the lesson card, tap slides the full practice card up in a sheet; laptop: lesson card left, yellow practice card right, same top and height) and cards arrive ONE AFTER ANOTHER (bubble, then lesson card, then practice). Board kept as s4-connect.html.

## States + welcome bubble: on the board (2026-12-04), waiting for pick
Board index.html (build: node build-s5.js; s5.css + s5-rest.js, icons lu6.js). Stiano asked for the states, loading states, and an option so "Welcome back" is not there the whole time.
- Welcome bubble options: W0 always there; W1 says hi then tucks into the avatar (a yellow dot stays on the avatar, tap the avatar to see it again); W2 says hi then folds away (band shortens, cards slide up ~140px laptop / 110px phone); W3 only on the first visit of the day (later visits start with the short band, no bubble). Hide after ~3.8s.
- States: first visit, next lesson, half done, topic finished, All caught up (no lessons left: party-popper card "All caught up!", practice still open), No internet (wifi-off card "Couldn't load your lesson", Try again -> loading -> next; practice locked "Practice needs the internet too."), loading.
- Loading looks: L1 shimmer, L2 calm pulse (bubble shows only typing dots), L3 yellow line sweeping across the top edge with still grey shapes.

PICKED (2026-12-04): welcome bubble W2 "Folds away", loading look L2 "Calm pulse" (grey shapes breathe slowly, bubble shows only typing dots). Stiano: the welcome was rushed. New timing (agreed direction): bubble pops (0.1s), typing dots until 1.1s, "Welcome back, Amani!" types 1.15 to 2.25s, pause, the second line ("Ready for Rounding whole numbers?") TYPES in 2.85 to 4.35s, hold, then at ~7.4s the bubble fades up, the band shortens (390 to 250 laptop, 270 to 160 phone) and the cards slide up (140px laptop, 110px phone). Tapping the avatar shows the bubble again, then it folds after 4.5s. Source: s5.css (end) + away() in s5-rest.js.
UPDATE (Stiano, 2026-12-04): the second line must NOT show together with the welcome, it comes after it like a conversation. Now: dots (to 1.1s), "Welcome back, Amani!" types (1.15 to 2.25s), holds, fades out at 3.7s, typing dots again (4.0 to 4.7s), then "Ready for Rounding whole numbers?" types into the same bubble (4.7 to 6.1s, Encode Sans 800, 34px laptop / 17px phone), holds, then the bubble folds away at ~8.8s. Both lines share one grid cell so the bubble keeps one size. Source: .gB.conv rules at the end of s5.css, greet5() in s5-rest.js.

## Next: section 3 (practice)
Start a fresh thread from this handoff. Section 3 should get three fresh concepts on a clean board (copy build-s2b.js as the pattern, keep sections 1 and 2 fixed in the frames), connecting with the agreed band and the B1 card. Then decide how the sections connect, then live switches to tune it; then section 3 (practice), then how they connect. Then the build brief for the implementer (update PinPad fly-to-home target to the avatar spot, use the avatar component, log changes to Frank's files).
