/**
 * Every timing of the Vibe rig and of the Grade 1 colour-sorting moments, in one place (ms unless noted).
 * Ported from the agreed prototype (docs/vibe-rig-spec.md lists what each one does). Tune here; nothing else hard-codes a duration.
 * Joy is the only fast, snappy mood; everything else is slower and heavier.
 */
export type VibeTiming = { ms: number; name: string; what: string; label?: string; crouch?: number }

/** Spring per mood: [stiffness k, damping d]. Damping ratio = d / (2 * sqrt(k)): under 0.5 overshoots, about 1 settles with no overshoot. */
export const VIBE_PROFILE = {
  idle: [60, 14], // ratio 0.9: still, slow breaths
  watch: [60, 15], // ratio 0.97: still, glides
  point: [80, 15], // ratio 0.84: deliberate (anticipation first)
  encourage: [70, 14], // ratio 0.84: soft, warm, medium
  oops: [45, 16], // ratio 1.2: slow and heavy, no overshoot
  cheer: [260, 11], // ratio 0.34: fast, bouncy overshoot (joy only)
} as const satisfies Record<string, readonly [number, number]>

export type VibePose = keyof typeof VIBE_PROFILE

export const VIBE_T = {
  anticipate: { ms: 260, name: 'Before Vibe points', what: 'The arm draws back and Vibe leans away a little, then points. Deliberate, not sudden' },
  demoPoint: { ms: 700, name: 'Watch me: Vibe points', what: 'Vibe points; the ball gets a sun ring' },
  demoLift: { ms: 400, name: 'Watch me: ball lifts', what: 'Ball grows to 1.12x and rises; its shadow fades' },
  demoFlight: { ms: 1600, name: 'Watch me: slow carry', what: 'Ball follows a dashed arc into its basket, slow enough to follow' },
  select: { ms: 220, name: 'Tap a ball', what: 'Lifts and grows to 1.12x, white ring, shadow drops away' },
  flight: { ms: 560, name: 'Into the basket', what: 'Arc flight, half a spin, shrinks to fit inside' },
  squash: { ms: 450, name: 'Basket squash', what: 'Squashes to 0.88 tall, then springs back with a wobble' },
  sparkles: { ms: 800, name: 'Sparkles', what: 'Nine sparkles burst up in the ball colour and sun' },
  starFly: { ms: 850, name: 'Star flies up', what: 'A star arcs from the basket to the next star slot' },
  starPop: { ms: 340, name: 'Star slot pops', what: 'Slot fills with sun, pops to 1.35x, settles' },
  cheer: { ms: 1300, name: 'Vibe cheers (joy)', what: 'Deep crouch, big stretchy jump, happy shimmy on landing. Fast and bouncy; the shadow shrinks in the air and squashes wider on landing' },
  wrongFly: { ms: 320, name: 'Wrong basket', what: 'Ball hops to the rim of the wrong basket' },
  wobble: { ms: 420, name: 'Ball wobble', what: 'Ball shakes side to side; no red, no cross' },
  oopsBrows: { ms: 350, name: 'Oops 1: sad brows and frown', what: 'Brows and mouth sag first. Nothing else moves yet' },
  droop: { ms: 250, name: 'Oops 2: head droops', what: 'Only the head dips a little. Torso and feet stay put' },
  eyeClose: { ms: 180, name: 'Oops 3: eyes close', what: 'Eyes close softly once the head is down' },
  shake: { ms: 1400, name: 'Oops 4: head turns "no"', what: 'Three slow turns (left, right, left): small, big, small, ease-in-out. Only the head turns; the face and shading slide with it' },
  eyeReopen: { ms: 600, name: 'Oops 5: eyes reopen', what: 'Eyes open slowly, then Vibe encourages' },
  torsoLag: { ms: 120, name: 'Torso follows the head', what: 'A small, damped counter-motion about 120 ms late, at most 20% of the head turn. Hair and sun follow last' },
  rollBack: { ms: 650, name: 'Ball rolls back', what: 'Ball rolls home on a low arc while the right basket glows' },
  encourage: { ms: 1400, name: 'Vibe encourages (warm)', what: 'Head lifts with a soft tilt, open palm. Soft and medium-paced' },
  moods: { ms: 300, name: 'Each mood has its own timing', what: 'Joy bounces with overshoot; oops is slow, heavy and does not overshoot; warmth eases; watching and idle are still and slow; pointing is deliberate', profile: VIBE_PROFILE },
  breath: { ms: 2400, name: 'Breathing', what: 'The chest grows 1.4% from the feet and settles; Vibe never rises off the ground' },
  sway: { ms: 6000, name: 'Weight shift', what: 'Hips sway a hair side to side; feet stay planted' },
  blink: { ms: 140, name: 'Vibe blinks', what: 'Every 2.5 to 5 s at random, sometimes twice; eyes follow the ball' },
  hairLag: { ms: 450, name: 'Hair follow-through', what: 'The three road strands and sun lag last and bounce after jumps, turns and the slide' },
  nextDelay: { ms: 1000, name: 'Pause between turns', what: 'Then the next turn starts by itself' },
  guidedHint: { ms: 2500, name: 'Guided hint', what: 'If nothing happens, a hand shows tap ball, tap basket' },
  idleHint: { ms: 6000, name: 'On your own hint', what: 'If idle, a ball pulses; with a ball picked, its basket glows' },
  endIn: { ms: 500, name: 'All done card', what: 'Stars and "Well done!" pop in with confetti; Vibe jumps twice' },
  cardHold: { ms: 1300, name: 'Card stays', what: 'Then it shrinks away; the baskets fade out as the slide appears' },
  rainbowDraw: { ms: 500, name: 'Rainbow slide draws', what: 'Six stripes (berry, coral, sun, mint, sky, purple) draw from the top of the slide down to the sun button; the button pops in. Vibe hops once onto the top' },
  goggles: { ms: 200, label: '200 ms pop + nod', name: 'Goggles snap on', what: 'Black goggles pop onto the head (they turn with the head, strap behind it) and Vibe gives one confident nod. Eyes hidden behind the lenses' },
  miniPop: { ms: 90, name: 'Mini Vibes pop out', what: 'Three minis (40% size) pop out of Vibe one after another as he starts, with a squash and a sparkle' },
  miniFlight: { ms: 260, name: 'Mini pop flight', what: 'Each mini arcs out of his belly and lands on the top of the slide' },
  slide: { ms: 1000, crouch: 220, label: '220 ms crouch + 1.0 s', name: 'Vibe whooshes down', what: 'Vibe sits low and leans back, then accelerates down the slide (ease-in), body tilted to the slope, hands up. Hair and sun stream back; speed lines and sparkles trail behind; the contact shadow rides the slide' },
  minisSlide: { ms: 700, label: '600 to 700 ms', name: 'Minis tumble after him', what: 'Each mini slides down a little behind Vibe at its own speed; one does a roll on the way' },
  landing: { ms: 400, name: 'Landing at the button', what: 'Vibe lands with a squash and throws his arms up; the minis bump into him one by one, then the wipe' },
  transition: { ms: 800, name: 'Into the next lesson', what: 'Purple brand wipe with the logo; the next activity starts. No Next button' },
} satisfies Record<string, VibeTiming & { profile?: unknown }>

export type VibeTimingKey = keyof typeof VIBE_T
