# Handoff: profiles page revamp (2026-12-04)

## Goal
Revamp the parent/child profile picker (/profiles) to the Gradia brand, section by section, with Stiano choosing each part.

## Decisions (Stiano's picks)
- Stage: green to deep radial gradient, with the "T2 grain and glow" texture (grain.png overlay, yellow glow top-left, mint glow bottom-right). The rotated squares were rejected.
- Logo: white mark only, top-left, 72px desktop / 36px mobile. Sign out top-right, bigger (22px / 18px).
- Profiles: straight (not tilted) avatar tiles, the parent set apart by a thin line, a dashed "Add child" tile, an ink lock badge, a "Manage profiles" outline pill, and lift with a white frame on hover.
- Empty state: "Welcome! Add your first learner." with an "Add your first child" tile. New children default to the neutral mint avatar.
- PIN: "Code boxes" (full-screen, 4 boxes, hidden numeric input, no on-screen keypad). Wrong PIN: red shake.
- Loading: "L1 shimmer tiles". Success: "S1b fly to home" (boxes turn yellow, avatar flies to the top-left, white fade, then navigate).
- Avatars: "Future me" career kids with male and female versions (separate thread, branch feat/future-me-avatars).
- Frank's code may be changed if each change is logged (handover/changes-to-frank-code-profiles.md).

## Branch
fix/profiles-page (on top of feat/future-me-avatars). Last commit 20b2dbb, pushed. Not merged.

## Files
- frontend/src/pages/profiles/ProfilePicker.tsx, frontend/src/components/auth/PinPad.tsx, frontend/src/components/profiles/ProfilesStage.tsx
- Spec: handover/spec-profiles-page-final.md (the PIN, texture, loading and success parts are described in the mockups below)
- Mockups (artifacts): handover/mockups/profiles, /pin (option C), /states (T2, L1), /success (S1b), /avatars

## What Stiano liked
- Seeing real visuals early (mockups he can click), not text plans.
- Choosing section by section: a board of three genuinely different options per section, a Pick button, and a "copy my picks" bar he pastes back.
- Live switches inside the chosen design to tune the details (colour, logo, separator, button style, lock colour), shown in laptop AND phone frames side by side.
- Being able to test states himself: an empty family, no avatars picked yet, wrong and right PIN (type 1234), and Replay buttons for animations.
- Our own drawn avatars in a peeking-tile app-icon style (character cropped by the tile, big shiny eyes, soft light, ripples), then "Future me" career kids with male and female versions.
- Honest notes inside the options (e.g. white text on brand green fails contrast), so he can choose with the trade-off in view.
- Picks so far: green-to-deep stage, grain and glow texture, logo icon only (top-left, smaller on phones), parent set apart with a thin line, outline "Manage profiles", ink lock badge, lift and white frame hover, code-box PIN, shimmer loading, fly-to-home success.

## What Stiano did not like
- Generic "template" pages: white page, centred heading, a row of items in cards, header links. Rearranging or re-skinning that template (circles, icons, name lists, grade lanes) is NOT a new idea.
- Removing things he did not ask to remove (e.g. the avatars and icons once disappeared in a redesign).
- Emojis instead of icons. The old logo with the "Minds" wordmark competing with the heading. Everything boxed in cards.
- Tilted avatar tiles. The rotated logo squares in the background ("get rid of that idea").
- The old white keypad pop-up for the PIN ("you are using the existing idea").
- Common, overused avatar subjects (generic animals, stars, rockets, trophies) as the final set.

## What helped us get the result
1. Break the page into sections, offer three genuinely different directions per section, let him pick, then join the picks into one page.
2. Show laptop and phone frames together for every decision.
3. Make everything live (hover, tap, type, replay), and include the empty, loading, error and success states.
4. When he rejects an idea, rethink the concept rather than restyling the same one.
5. Keep his approved elements, and ask before removing anything.
6. Send slow side work (the avatar set) to a cheaper model in its own thread, while design continues here.
7. Review the helpers' diffs and run the build before committing, and log every change to Frank's files.

## Next step: the learner home page, and what the transition expects
The profiles page ends with "S1b Fly to home". After the right PIN, the four boxes turn yellow one by one. The text fades. The child's avatar shrinks and flies to the TOP-LEFT corner (currently left 40px, top 34px, 76px). A white layer fades in, and after about 1.7s the app navigates to /learner (parents go to /parent).
For this to feel like one continuous move, the home page must be designed to receive it:
- Put the child's avatar in the top-left of the home page, at the same spot and size (about 76px, 40px from the left and 34px from the top on desktop; pick and match a phone spot too). Then the flown avatar "lands" there, and FlyToHome's target in PinPad.tsx should be updated to the real position.
- Start the home page on a white (or very light) background, with no flash of the green stage, so the white fade carries straight into it.
- Greet the child by name next to the avatar ("Welcome back, Amani"), with the next action right below it. The mockup used a mint "Continue where you left off" card with a green Continue button (see handover/mockups/success, option S1b).
- Use the same avatar component (components/avatars) and the same brand: Encode Sans headings, Lexend body, green/ink/yellow, lucide icons, no emojis, no tilted shapes.
- Do the same for the parent landing page (/parent), or give parents their own matching landing.
- Design the home page the same way: sections first, three options each, laptop and phone frames, live states (first visit, returning, nothing to continue, loading), then join the picks.
- Before redesigning, read the current learner home (LearnerFrame.tsx and the /learner page). Stiano's past rules: no bell or discussion features for kids, child wording short and plain, understand-first teaching.

## Open
- Stiano will check http://localhost:5173/profiles himself. No one has clicked through it in a browser yet.
- The privacy notice link from the old footer will be added back LATER (Stiano: not needed for now). The /privacy page still exists.
- The fly-to-home target is a default top-left spot, because the learner home and parent pages show no avatar there yet.
- Merging fix/profiles-page and feat/future-me-avatars into the main line needs Stiano's OK.
