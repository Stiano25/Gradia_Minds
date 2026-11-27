# Kai v4 animation: handoff (2026-11-21)

## Goal
Give Kai (the mascot) real emotion: states with 2-3 acted variations each, smooth transitions, and a rig where every body part is its own piece. Stiano said refinement comes later; the project now moves on to lessons and testing.

## Decisions
- Kai only. Remy is dropped. Locked look: a short, sturdy girl with a coral hoodie, jeans, white sneakers with green soles and an afro. No headphones and no cheek creases.
- Built in code: SVG plus GSAP 3.12.5 from cdnjs. No Rive.
- Animators' words we use: a **state** is a feeling, a **variation** is one clip of that state (picked at random, never the same twice in a row), a **transition** blends from the current pose, and the **state machine** picks which one plays.
- Acting rules: the face leads the body by about 0.1s, poses are pushed and asymmetric, the body squashes and stretches, the hood, hem and drawstrings follow through on springs, and effects are sparse. Confetti plays only on lesson complete.
- **Hair rigging removed** at Stiano's request. The afro is locked to the head and has no spring. The hair-back and hair-front groups still exist, so movement can be added later.
- Feet stay planted using leg IK, except during jumps and hops.

## Files (project files, vibe-rebrand/)
- `kai-states-v4.html`: the current build. It has a button for each state (random) and for each variation (A/B/C), plus Slow motion and a Show rig toggle that draws pivot dots. URL params: `?s=correct&v=0&seek=0.6` gives a still, and `?clean=1` hides the UI.
- `kai-v4-preview.mp4`: the correct answer and lesson complete clips, with hair locked.
- `kai-v4-all-states.mp4`: all 21 variations of the other 7 states.
- `kai-v4-keyframes.png`, `kai-v4-all-states-keyframes.png`, `kai-v4-rig.png`: contact sheets and the rig view.
- v3 (`kai-states-v3.html`) is untouched. It is where the approved motion timing came from.

## Rig parts (SVG group ids, each with its own pivot)
`kai-root` > `shadow`, `body` (squash origin at mid-feet) > `hips` > `thigh-L/R` > `shin-L/R` > `foot-L/R`; `torso` > `hoodie-body`, `hoodie-hem`, `hood`, `hood-front`, `drawstring-L/R`, `neck` > `head` > `ear-L/R`, `hair-back`, `hair-front`, `face`, `cheek-L/R`, `nose`, `mouth`, `brow-L/R`, `eye-L/R` (each holds `eyeball`, `iris`, `lid-top`, `lid-bottom` and `sparkle`); `upperarm-L/R` > `forearm-L/R` > `hand-L/R`.
The mouth and lid paths are reshaped each frame. The group structure never changes.

## States (variations)
- **Idle:** look around, little stretch, hum and head bob. These fall back into procedural breathing, blinks and weight shifts.
- **Greeting:** big wave, two-hand hello hop, peek-in "hi!".
- **Thinking (hold):** chin tap, hand on hip with lip purse, "hmm" with eyes darting.
- **Correct answer (about 2s):** "Yes!" fist pump, cheeky thumbs up, happy giggle with claps.
- **Wrong answer (calm, never sad):** shrug and try again, "Oh!" then rolls up a sleeve, head shake with a cheeky grin.
- **Encouraging:** "Go on!" fist and nod, wink and point, two claps and lean in.
- **Lesson complete (3-4s):** star jump, victory dance, "No way!" then V arms. All three have confetti.
- **Proud, unit done (hold):** chest out and chin up, closed-eye smile and nod, brush off the shoulder.
- **Sleepy/away (hold):** yawn and nod off, stretch and droop, slow sway with closed eyes. The first two show a small "z".

## Known rough spots (for later refinement)
- The thumbs up reads small, the clap hands look claw-like, and the pointing finger is crude. In "wink and point" she points up, not at the viewer.
- Idle A and C and the proud variations look similar. The greeting smiles are small and the sleepy sway is faint.
- The sleeve roll is only a hand shuffle. Confetti can fall across her face.
- Hold poses are a bit static between beats. The brows top out at about 15px of lift because they merge into the hairline.

## Next steps (not started)
- Port to a React component that replaces `frontend/src/engine/vibe`, and map the states to app moments.
- Update `docs/ui-developer-brief-vibe-lessons.md` and DEV_BRIEF.md (Vibe centre-then-corner still applies).
- Refinement pass on the rough spots above, one change at a time.
