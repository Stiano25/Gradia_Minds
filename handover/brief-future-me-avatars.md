# Brief: "Future me" avatars

Approved by Stiano on 2026-12-04 in the profiles page thread. Work in its own thread, on a cheaper model (Sonnet), while the profiles page carries on in the profiles thread.

## Goal
Replace the emoji avatars with our own drawn avatars. Each one is a kid aged 12 to 15 wearing the gear of a career they dream of, drawn in the same style as the first animal set.

## Style base (copy it, don't reinvent it)
- Reference code and look: `handover/mockups/avatars/index.html`, published as "Gradia Avatars" (https://claude.ai/artifact/S1BRHfjZwa9ZGeEumUbrqs). Reuse its `tile()`, `eye()`, `blush()`, `ripples()` helpers and its gradients.
- Tile: 200×200 viewBox, rounded square rx 52, linear gradient ground, white gloss at the top.
- The character peeks in from the bottom and right edges and is cropped by the tile.
- Same big eyes on every character (white with a soft gradient, dark pupil looking slightly up-left, one dot and one sparkle), plus soft pink blush.
- Light comes from the top-left. Each body gets a soft highlight ellipse and a radial gradient.
- Ripples (two faded concentric shapes) sit behind the character.
- Heads are simple and rounded (bean or circle). No realistic faces, no noses beyond a small shape, nothing uncanny.
- Grounds come from the Gradia family: green #05BE55 to deep #038A43, mint #E7F9EE, yellow #FFC81E, ink #14111F. Characters may use natural colours.

## Characters (12, plus parent)
Each has career gear and a Kenyan-flavoured background element behind the character:
1. Engineer: hard hat, with a Nairobi skyline silhouette behind
2. Doctor: stethoscope, with a plus mark behind
3. Pilot: goggles or a cap, with clouds behind
4. Astronaut: helmet with the visor up, with stars behind
5. Coder: headphones, with code brackets behind
6. Scientist: lab glasses, with a flask behind
7. Wildlife ranger: hat, with acacia trees behind
8. Architect: rolled plan behind the ear or a pencil, with a building outline behind
9. Marathon runner: headband, with a finish line or ribbon behind
10. Musician: headphones or a guitar neck, with music notes behind
11. Artist: beret or paint smudge, with a brush behind
12. Marine biologist: snorkel mask on the forehead, with the Mombasa coast or waves behind
13. Parent: a friendly adult with a shield-check badge, ink ground

Variety: mix skin tones (warm browns mainly) and hair (braids, locs, short hair, puffs, one headscarf). No "boy jobs" or "girl jobs"; any child can pick any avatar. No real people's likenesses.

## How it goes into the app
- New files only: `frontend/src/components/avatars/` (one React SVG component per avatar, plus an index with `AVATARS` list and an `<Avatar id size />` component). Each SVG needs unique gradient and clip ids per instance (use React `useId`).
- New avatar ids, e.g. `engineer`, `doctor`, `pilot`... The app stores only the id string in the profile; the backend does not check it, so there is no database or backend change.
- Old ids (lion, cheetah, eagle, owl, dolphin, fox, rocket, star, scholar, genius, spark, explorer) must still render for existing profiles. Use the drawn animal art from the mockup for lion, owl, dolphin, fox, rocket and star; for the rest, show the child's first letter on a brand tile. Old ids are not offered in the picker any more.
- IMPORTANT, Frank's code: `frontend/src/components/auth/AvatarPicker.tsx` (also used by `pages/parent/ParentSettings.tsx`) and `pages/profiles/ProfilePicker.tsx` were committed only by Nzemia (Frank). Do not edit them unless Stiano has given his OK to edit them directly. Without that OK, deliver the wiring as a patch file in handover/ (checked with `git apply --check`, not applied).
- `ProfilePicker.tsx` and `PinPad.tsx` belong to the profiles page thread. Do not touch them.

## Done means
- 13 avatars drawn, reviewed against the style base, and shown together on one review page (an artifact) at 180, 96, 64 and 40 px, and on the green stage.
- The `components/avatars/` files are in, and `npm run build` passes in frontend.
- Branch `feat/future-me-avatars` off `feat/pilot-round-1`, with commits that say what changed, pushed.
- Then update the local servers on Stiano's PC (E:\EduVibe Ke, frontend :5173, backend :3000) so he can see it: restart them, and check they start fresh. No deployment to production.
- Report: the review page link, the branch and last commit, what was left waiting (e.g. the AvatarPicker wiring patch).
