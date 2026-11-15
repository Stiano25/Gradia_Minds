# Vibe rig and Grade 1 colour-sorting: spec for the UI developer

Vibe is the purple buddy (three-road hair ending in the sun). He is built in code as a React SVG component with a spring rig,
so the UI developer can restyle, add costumes and add states without touching the games. This is the brief for a later Rive
rebuild too: the rig below is the motion reference. Ported from the agreed prototype (`colour-sorting-prototype.html`, v6).

## Where things are

| What | File |
| --- | --- |
| Component (props, ref) | `frontend/src/engine/vibe/Vibe.tsx` |
| Rig: SVG markup, springs, states | `frontend/src/engine/vibe/rig.ts` |
| Three mini Vibes (ending) | `frontend/src/engine/vibe/MiniVibe.tsx` |
| Every timing, one object (`VIBE_T`) and the mood springs (`VIBE_PROFILE`) | `frontend/src/engine/vibe/timings.ts` |
| Tween helpers (`Timeline`, `ease`) | `frontend/src/engine/vibe/motion.ts` |
| The ball game (the moments) | `frontend/src/engine/tools/numberSense/ballSortEngine.ts`, `BallSort.tsx` |
| Basket drawing | `BasketArt` in `frontend/src/engine/tools/numberSense/art.tsx` |
| Recolourable ball in the thing catalogue | `COLOURABLE_ART` in `frontend/src/engine/things/art.ts`, `thingArtSvg(id, { colour })` in `catalog.ts` |
| Full-screen play mode | `PlayShell` in `frontend/src/components/learner/FocusShell.tsx` |

## Using Vibe

```tsx
<svg viewBox="0 0 1024 768">
  <defs><VibeDefs /></defs>          {/* the contact-shadow gradient, once per svg */}
  <Vibe state="watch" costume="none" x={20} y={586} scale={0.55} timeline={tl} onStateDone={(s) => ...} ref={vibeRef} />
</svg>
```

Props: `state`, `costume`, `x`, `y` (top-left of his 300 x 300 box, parent SVG units), `scale`, `timeline` (share one `Timeline` with the scene so
slow motion and a restart stop him too), `onStateDone` (fires when a state with a sequence has finished).

The ref (`VibeHandle`) is for things that change every frame or need a promise: `setState(s)` (resolves true when the sequence has played,
false if replaced), `setPos`, `getPos`, `setTilt`, `setStream` (slide speed in px/s: hair and sun stream back), `squash`, `lean`, `happy`,
`lookAt({x,y} | 'front' | null)`, `jump(h, ms, shimmy)`, `hopTo(x, y)`, `pose(p)` (a static pose, no sequence), `reset()`.

## States

Each state also picks a spring mood (stiffness k, damping d). Joy is the only fast, bouncy mood; everything else is slower and heavier.

| State | What he does | Mood spring |
| --- | --- | --- |
| `idle` | Standing, breathing, blinking, eyes drift. Feet planted. | idle [60, 14] |
| `watch` | Still, attentive, pupils follow the ball, a hand to the chin. | watch [60, 15] |
| `point` | Arm draws back and he leans away (260 ms), then points; a finger shows. | point [80, 15] |
| `joy` | Deep crouch, big stretchy jump, happy shimmy on landing; happy closed eyes, open smile. Shadow shrinks in the air. Plays about 1.3 s. | cheer [260, 11] |
| `no` (oops) | Brows and frown (350 ms), head droops (250), eyes close (180), three slow head turns left/right/left (1.4 s, small-big-small), eyes reopen (600). Only the head turns; face, shading and a small late counter-sway on the torso follow. Torso, arms and feet stay put. Never red. | oops [45, 16] |
| `encourage` | Head lifts with a soft tilt, open palm, warm smile. | encourage [70, 14] |
| `goggles` | Black goggles pop onto the head (200 ms, overshoot; strap behind the head, lenses turn with the face) and one confident nod. They then stay on through crouch, slide and armsUp. | (keeps current) |
| `crouch` | Sits low, leans back (anticipation for the slide), 220 ms. | (keeps current) |
| `slide` | Cheer arms up, body tilted to the slope (set with `setTilt`), hair and sun stream back (set with `setStream`). The scene moves him with `setPos`. | cheer |
| `armsUp` | Lands with a squash and throws his arms up, looks at the child. | cheer |

The rig, so the motion carries over to Rive: separate head on a neck (pivot at the neck), planted feet with a contact shadow, torso
that breathes from the feet and sways a hair, two-bone arms, three hair strands and the sun that lag last (follow-through), pupils
that track a point, random blinks every 2.5 to 5 s (sometimes double), one-band toon shading with a highlight that slides with head
yaw and body lean. Head leads, body follows about 120 ms late and at most 20% of the head turn, hair and sun settle last.

## Costumes

`costume` is `'none' | 'goggles'`. `goggles` draws them permanently (the `goggles` state pops them on and keeps them until the next
`idle`, `watch`, `point`, `encourage` or `no`). To add a costume: add a value to `VibeCostume` in `rig.ts`, add its SVG inside the
`hf2` (head) or `uFil` (body) group of `vibeMarkup` so it rides the right transform, and show it from `setCostume`. Planned and not
drawn yet: a hat, a cape, a badge per topic. Costumes must follow the head (yaw, droop) and never change the silhouette outline.

## Timings

All in `VIBE_T` (`timings.ts`). Change a number there and nothing else needs to know.

| Key | Time | What |
| --- | --- | --- |
| `anticipate` | 260 ms | Before Vibe points. The arm draws back and Vibe leans away a little, then points. Deliberate, not sudden |
| `demoPoint` | 700 ms | Watch me: Vibe points. Vibe points; the ball gets a sun ring |
| `demoLift` | 400 ms | Watch me: ball lifts. Ball grows to 1.12x and rises; its shadow fades |
| `demoFlight` | 1.6 s | Watch me: slow carry. Ball follows a dashed arc into its basket, slow enough to follow |
| `select` | 220 ms | Tap a ball. Lifts and grows to 1.12x, white ring, shadow drops away |
| `flight` | 560 ms | Into the basket. Arc flight, half a spin, shrinks to fit inside |
| `squash` | 450 ms | Basket squash. Squashes to 0.88 tall, then springs back with a wobble |
| `sparkles` | 800 ms | Sparkles. Nine sparkles burst up in the ball colour and sun |
| `starFly` | 850 ms | Star flies up. A star arcs from the basket to the next star slot |
| `starPop` | 340 ms | Star slot pops. Slot fills with sun, pops to 1.35x, settles |
| `cheer` | 1.3 s | Vibe cheers (joy). Deep crouch, big stretchy jump, happy shimmy on landing. Fast and bouncy; the shadow shrinks in the air and squashes wider on landing |
| `wrongFly` | 320 ms | Wrong basket. Ball hops to the rim of the wrong basket |
| `wobble` | 420 ms | Ball wobble. Ball shakes side to side; no red, no cross |
| `oopsBrows` | 350 ms | Oops 1: sad brows and frown. Brows and mouth sag first. Nothing else moves yet |
| `droop` | 250 ms | Oops 2: head droops. Only the head dips a little. Torso and feet stay put |
| `eyeClose` | 180 ms | Oops 3: eyes close. Eyes close softly once the head is down |
| `shake` | 1.4 s | Oops 4: head turns "no". Three slow turns (left, right, left): small, big, small, ease-in-out. Only the head turns; the face and shading slide with it |
| `eyeReopen` | 600 ms | Oops 5: eyes reopen. Eyes open slowly, then Vibe encourages |
| `torsoLag` | 120 ms | Torso follows the head. A small, damped counter-motion about 120 ms late, at most 20% of the head turn. Hair and sun follow last |
| `rollBack` | 650 ms | Ball rolls back. Ball rolls home on a low arc while the right basket glows |
| `encourage` | 1.4 s | Vibe encourages (warm). Head lifts with a soft tilt, open palm. Soft and medium-paced |
| `breath` | 2.4 s | Breathing. The chest grows 1.4% from the feet and settles; Vibe never rises off the ground |
| `sway` | 6.0 s | Weight shift. Hips sway a hair side to side; feet stay planted |
| `blink` | 140 ms | Vibe blinks. Every 2.5 to 5 s at random, sometimes twice; eyes follow the ball |
| `hairLag` | 450 ms | Hair follow-through. The three road strands and sun lag last and bounce after jumps, turns and the slide |
| `nextDelay` | 1.0 s | Pause between turns. Then the next turn starts by itself |
| `guidedHint` | 2.5 s | Guided hint. If nothing happens, a hand shows tap ball, tap basket |
| `idleHint` | 6.0 s | On your own hint. If idle, a ball pulses; with a ball picked, its basket glows |
| `endIn` | 500 ms | All done card. Stars and "Well done!" pop in with confetti; Vibe jumps twice |
| `cardHold` | 1.3 s | Card stays. Then it shrinks away; the baskets fade out as the slide appears |
| `rainbowDraw` | 500 ms | Rainbow slide draws. Six stripes (berry, coral, sun, mint, sky, purple) draw from the top of the slide down to the sun button; the button pops in. Vibe hops once onto the top |
| `goggles` | 200 ms pop + nod | Goggles snap on. Black goggles pop onto the head (they turn with the head, strap behind it) and Vibe gives one confident nod. Eyes hidden behind the lenses |
| `miniPop` | 90 ms | Mini Vibes pop out. Three minis (40% size) pop out of Vibe one after another as he starts, with a squash and a sparkle |
| `miniFlight` | 260 ms | Mini pop flight. Each mini arcs out of his belly and lands on the top of the slide |
| `slide` | 220 ms crouch + 1.0 s | Vibe whooshes down. Vibe sits low and leans back, then accelerates down the slide (ease-in), body tilted to the slope, hands up. Hair and sun stream back; speed lines and sparkles trail behind; the contact shadow rides the slide |
| `minisSlide` | 600 to 700 ms | Minis tumble after him. Each mini slides down a little behind Vibe at its own speed; one does a roll on the way |
| `landing` | 400 ms | Landing at the button. Vibe lands with a squash and throws his arms up; the minis bump into him one by one, then the wipe |
| `transition` | 800 ms | Into the next lesson. Purple brand wipe with the logo; the next activity starts. No Next button |

## Ball-drop behaviour (colour sorting, Grade 1, step 1C1)

- Five balls (catalogue thing `ball` in a colour, three of one colour and two of another) and two baskets of those colours. No text on
  anything. Red and green are never used together. Colours come from `THING_COLOURS` (red, blue, yellow, green).
- Round: 1 demo (Vibe points, the ball is carried slowly into its basket along a dashed arc), 1 guided turn (the other balls and basket are
  dimmed; only the target ball and its basket work; a hand shows tap ball, tap basket after 2.5 s idle), 3 on their own (6 s idle: a ball
  pulses; with a ball picked, its basket glows). The guided ball and the three alone give the 4 stars.
- Tap a ball: it lifts and grows to 1.12x with a white ring and its shadow drops away. Tap a basket to drop it. Or drag: grab (8 px
  threshold), the ball grows to 1.15x, the basket under it grows to 1.05x, let go over a basket to drop; let go anywhere else and it
  eases home. Targets are 56 px or more on a tablet (balls are 84 units, baskets 230 units of a 1024 stage); the stage scales to the screen.
- Right basket: arc flight (560 ms, half a spin, shrinks to 0.7), the ball sits inside the basket (its top shows above the front rim), the
  basket squashes to 0.88 tall and springs back, nine sparkles in the ball colour and sun, a star flies to the next star slot and pops,
  Vibe does `joy`, then `watch`; the next turn starts by itself after 1 s. No Next button.
- Wrong basket (never red, never a cross, never "incorrect"): the ball hops to the rim, wobbles side to side (420 ms), rolls home on a low
  arc (650 ms) while the right basket glows; Vibe does the `no` sequence, then `encourage` (1.4 s), then `watch`. The child can try again at
  once; every wrong drop is reported as a mistake.
- Reporting: each guided or alone ball sends the same `step_result` (the `sort_where` decision) and `mistake` events as any tool, then
  `step_done` and `finished` after the ending. The Learn player then moves on by itself.
- Inputs also work by keyboard (Enter or Space on a ball, then on a basket).

## The ending (card-hide to wipe is about 2.9 s)

1. Stars and "Well done!" pop in (500 ms) with confetti; Vibe jumps twice; the card stays 1.3 s.
2. Card shrinks away (380 ms); the baskets fade; the rainbow slide draws top to bottom in 500 ms (six stripes: berry, coral, sun, mint, sky,
   purple) to the sun "next lesson" button, which pops in; Vibe hops once onto the top.
3. Black goggles snap on (200 ms) with one nod, he crouches (220 ms), then slides down (1.0 s, ease-in) with hair streaming, speed lines and
   sparkles; three mini Vibes pop out of him (90 ms apart) and slide after him, one rolls.
4. He lands on the button with a squash and arms up; the minis bump into him one by one; then the purple logo wipe (800 ms).
5. `finished` is sent at the end of the wipe and the player moves to the next activity. The sun button is also a real button: a tap or Enter
   skips straight to the wipe.

## Not ported or left for the UI developer

- The prototype's review controls (slow-motion button, jump-to buttons, timing legend) are not in the app. `Timeline.speed` is the hook for slow motion.
- Vibe has no walk or run cycle (the prototype defined one but the agreed ending does not use it); the minis use a run cycle.
- Only the goggles costume is drawn. Only a Grade 1 colour game uses Vibe so far; other games and the Well done / result pages still use
  their old look.
- No sound. No Kiswahili.
- The wipe ends on a purple screen; the next page (the "Saving..." screen) is white. A matching purple fade-in there would finish the hand-off.
- Touch targets fall under 56 px on phones narrower than about 600 px (the stage keeps its 4:3 shape).
- Rive rebuild: this file and `VIBE_T` are the motion brief.
