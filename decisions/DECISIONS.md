# Decisions

15 Nov 2026

- DECIDED: Add 1C0 matching ("find the one the same") as the first Grade 1 skill, and make it the step-back for 1C1, 1C2 and 1C5.
- DECIDED: No ordinals in Grade 1. 3C1 stays where it is.
- DECIDED: 1C7 stays the tap version ("tap the next number") and is marked "needs audio".
- DECIDED: The star rule of 9 Nov stands: stars reward effort, not score.
- DECIDED: Stuck concepts for parents go on the parent screen first.
- DECIDED: `summary` is a separate one-line field for the 15 steps with a null outcome. `outcome` stays the official curriculum text. skill-map.test.js must keep passing.
- DECIDED: 2026-11-15: finished place value -> facts once, then park; mistake-type routing later.
- DECIDED: 2026-11-15: a step parks at most twice. First park retries after 1 day; the second park stops retrying and shows on the parent dashboard as waiting for a grown-up. Park count lives in the step state JSON (parkCount, waitingForParent); a parent resume or finishing the step clears it. Applies to every step that parks.

22 Nov 2026

- DECIDED: 2026-11-22: Speech bubbles may carry short instructions for early readers: up to 5 words in Grade 1, up to 8 words in Grades 2-3, always read aloud by Kai (pre-generated ElevenLabs clips, voice XiPS9cXxAVbaIWtGDHDh, speed 0.85) plus an icon. Supersedes the strict no-words rule for instructions. Numbers above twenty use on-screen digits plus the device voice. Phone built-in voice is the backup for phrases without a clip.
