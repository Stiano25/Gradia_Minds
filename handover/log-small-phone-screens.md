# Small phone screens: what changed and why (2026-12-29)

Checked with a desktop Chromium at 360x672, 360x560, 360x512 and 320x464 (space left after browser bars), with made-up data. Not yet checked on a real phone.

| File | Change | Why |
|---|---|---|
| frontend/src/styles/learner-home.css | Smaller card and spacing at 600px height and below | The main button was under the bottom bar |
| frontend/src/styles/stage.css | Footer button follows the page at 560px height and below | It covered the password field and the "Who's learning?" add tile |
| frontend/src/pages/landing/onboarding/onboarding.css | Smaller name card at 560px; footer follows the page at 500px | Next covered the fields |
| frontend/src/components/learner/lessonplayer/player.css | Shorter answer sheet at 600px height and below | It covered part of the question |
| frontend/src/components/learner/lessonplayer/MoreBelow.tsx, IDoScreens.tsx | The existing "More below" cue shows on any Show me screen with text under the sheet, not only recaps | No sign that there was more to read |

Left alone (needs a decision): keypad keys are about 32x37px on short phones; some links are 34 to 36px tall; every page downloads the charts code (about 106 KB) although only charts need it.
