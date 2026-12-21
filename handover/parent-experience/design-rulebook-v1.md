# Gradia app design rulebook, v1 (Dec 20)

What every new screen is measured against, so nothing is placed by feel. Written for the parent flows first; it applies to any app screen.

Markers: **[Fixed]** = decided with Stiano, not open. **[Src]** = from a named guide or skill (sources at the end). **[Ours]** = our reasoning, open to change. Contrast ratios were computed by us with the WCAG formula.

---

## 0. Fixed constants (never varied between directions)

- **Logo:** the real files (logo-light.svg, white-ink variant on dark). [Fixed]
- **Background:** the dark ink stage on every static screen, parent side included: `radial-gradient(120% 70% at 20% 0%, #2A2540, #18151F 55%, #100E16)` (app-concepts/src/c1.py:4). Only animated moments (lesson finish, celebrations) may change it. [Fixed, Stiano Dec 20]
- **Fonts:** Lexend (body), Encode Sans (headings, numbers, maths), Shantell Sans (explainer notes). [Fixed]
- **Colour meaning:** green #05BE55 = the main action and "right"; yellow #FFC81E = look here, and "not yet"; ink #14111F = structure; never red on a child's work. [Fixed]
- **Main button:** one per screen, always in the same bottom spot, green with ink text, arrow chip only on forward actions. [Fixed]

**Settled (Stiano, Dec 20):** always use the values from the approved designs, not the record. So the stage is the round 5 gradient above, and the main button on static screens is round 5's 58px pill (Encode Sans 600 17px, c1.py:11). The finishing moments keep their own approved button.

## 1. Hierarchy (checked on every screen before it is drawn)

- Write down what the eye sees 1st, 2nd and 3rd, and check it against what matters most. [Fixed, rule 3]
- The things that pull the eye, strongest first: motion, colour (green, yellow), brightness on dark, size, weight, position at the top. Only the item ranked 1st may use more than two of them. [Ours, from rule 3 and pimpmytype]
- One moving thing per calm screen, on the most important item. [Fixed, rule 3]
- Use "as much variation as necessary and as little as possible"; group by closeness: less space inside a group, more between groups. [Src: pimpmytype]

## 2. Type: size, weight and width

**Sizes (phone).** Reading text at least 16px, line height 1.5 to 1.8; nothing under 13px; captions only at 13 to 14px. Apple's default body on iPhone is 17pt and its minimum 11pt. [Src: Leon system.md:50-60; Apple HIG]. Ours, for parents (tired eyes, shared phones): body 17px, nothing under 14px. [Ours]

**Scale.** Each level at least 1.25 to 1.3x the next, with 4 to 5 levels at most on one screen. Material 3 uses 57/45/36, 32/28/24, 22/16/14, 16/14/12; Apple uses 34/28/22/20/17/15/13. [Src: Leon layout-v4.md:270; M3; Apple HIG; pimpmytype (cut 10 levels to 5)]

**Weight: open, and each direction must use it on purpose.** The sources disagree, so the directions will test the disagreement instead of picking one by habit:
- Leon's taste-skill: body and labels in 400 and 500 only, never 700 or 800, hierarchy from size and tight tracking, "never bold-and-big". [Src: layout-v4.md:261-265]. Note that this was written for marketing sites.
- Apple: avoid light weights; use weight, size and colour to show hierarchy; Semibold or Bold is the emphasised variant of each style. Bold helps text that sits on no surface. [Src: Apple HIG Typography]
- pimpmytype: weight is the strongest contrast tool; a banking app fixed its hierarchy by moving subheadings from 15px Medium to 18px SemiBold and dropping dates to a mid-grey. [Src]
- On dark grounds, light text looks bolder than it is, so thin weights under 20px blur and heavy weights glow. [Ours, consistent with Material's warning that white "vibrates" on dark]

So: **no weight under 400 below 20px**, and **at most 3 weights on a screen**. Each direction picks its own weight system and says why. [Ours from the above]

**Width (new lever).** Encode Sans is variable in weight (100 to 900) and in width (75 to 125). A narrow width keeps long step names on one line; a wide width at a lower weight gives emphasis without heaviness. Not used in the app so far. [Src: Fontsource; Ours]

**Numbers.** Counts use tabular figures so "1 of 5" and "3 of 5" line up. Large headings are tracked at -0.02em. [Src: Emil ui-cheatsheet.md:6-7]

**Line length.** At most about 62 characters. Wrap names; never cut off a number or a date. [Src: Leon system.md:60; Emil break-ui:121-125]

## 3. Space and alignment

- Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64. No other values. [Src: Leon system.md:14]
- Side edges 20 to 24px on a 360 to 390px phone. [Src: Leon layout-v4.md:214; round 5 uses 20px]
- Heading to its content 32px on phone; items in a group 12; groups 24 to 32. [Src: Leon system.md:14]
- Rows top-align once text can wrap; the text column may shrink, avatars and icons may not. [Src: Emil break-ui:97-102]
- Headings and instructions are centred in the app. [Fixed, rule 40]. Data lines (the fixed-shape focus line, counts) are left-aligned so the pattern reads the same every time. [Ours]

## 4. Containers and depth on dark

- A container must do a job; no boxing by habit. [Fixed, rule 38]. Two levels at most, never a card inside a card for text. [Src: Leon cards.md:46-55]
- On dark, depth comes from lighter surfaces, not shadows: Material puts white at 2 to 12% over the ground for raised layers. Text on dark at high, medium and low emphasis: 87%, 60%, 38% white. [Src: Material dark theme codelab]. Round 5 already does this (sheet #24212F to #1B1924, options #2E2B3A).
- Objects and drawings (not containers) keep real light, highlights and shadow. [Fixed, rule 11]
- Corner sets in use: 26 (card), 28 (sheet top), 18 (options), pill (button). New components pick from these, not new values. [Src: c1.py, v5.py; Leon system.md:90 (one radius set)]

## 5. Colour and contrast (checked numbers)

| Pair | Ratio | Passes |
|---|---|---|
| Text #F3F2F7 on stage #18151F | 16.2 | AA and AAA |
| Secondary #B9B6C6 on stage | 9.1 | AAA |
| Instruction #9A97AA on sheet #1B1924 | 6.1 | AA |
| Muted #8B889B on stage | 5.2 | AA |
| Green #05BE55 on stage | 7.3 | AA (text and non-text) |
| Yellow #FFC81E on stage | 11.6 | AA |
| Ink #14111F on green | 7.5 | AA |
| Off button text #77748A on #2A2734 | 3.2 | Disabled only (exempt) |

- Text 4.5:1 at least, large text and icons 3:1. [Src: WCAG 2.2 1.4.3, 1.4.11]
- Colour never carries meaning alone: always a count or a word beside it. [Src: low-literacy report, 2 to 3% colour-blind]
- Green and yellow are kept for meaning. Most of the screen is ink, white and greys. [Src: Leon system.md:68-76; Fixed, rule 15]

## 6. Touch

- Targets at least 44 to 48px, with at least 8px between neighbours. [Src: Apple HIG 44pt; Material 48dp; Leon tap-size check]
- Bottom sheets: a visible close X and the Back gesture both work; never stack sheets; long content goes on its own page. [Src: NN/g Bottom sheets]
- Press feedback: scale 0.97 on press, 100 to 160ms. [Src: Emil SKILL.md:129, 201]

## 7. Motion

- Motion shows something real (a count changing, the mistake being marked); no looping or decorative motion on calm screens. [Fixed, rule 27]
- Timings: press 100 to 160ms; sheet or drawer 200 to 500ms; everyday UI under 300ms; exit faster than enter; stagger 30 to 80ms. [Src: Emil SKILL.md:129-135, 637, 675]
- Easing: ease-out `cubic-bezier(0.23,1,0.32,1)` for enter and exit, ease-in-out `(0.77,0,0.175,1)` for movement on screen, drawer `(0.32,0.72,0,1)`; never ease-in on UI. [Src: Emil SKILL.md:98-121]
- Springs: bounce 0.1 to 0.3, used rarely. Leon bans overshoot on UI; Emil allows a light one. Calm screens get no overshoot; celebrations may. [Src; Ours]
- Animate transform and opacity only; never start from scale(0) (start at 0.95 with opacity 0). [Src: Emil SKILL.md:219, 479]
- Reduced motion: keep fades and colour, remove movement. [Src: Emil SKILL.md:531; Leon motion.md:211]
- Every micro-interaction gets one line: what it tells the parent. If there's nothing to say, there's no motion.

## 8. What makes variations "different" (Stiano, Dec 20)

Two directions count as different only if they differ in **at least four** of these:
1. Layout structure (what sits where, and how the screen is divided)
2. Which components carry the content (a line, a strip, the child's exercise, a timeline...)
3. Weight system (e.g. lean 400/500 against weight contrast 400/700)
4. Type scale (ratio and the biggest size)
5. Encode Sans width
6. Density (spacing steps used)
7. Motion character (what moves, and why)
8. Way into depth (sheet, page, or expanding in place)

Same layout in other colours or fonts = one direction. [Fixed, rules 59, 66]

## 9. How each render is tested

1. Render every screen at 360x800 and 390x844, in every state (closed, open, mid-animation, empty, long names, 2 to 6 children).
2. **Automatic checks** from the taste-skill: overlaps (collide), tap size, off-screen at 320px, empty area, contrast, focus, names. Our screens are app screens, not marketing pages, so marketing-only checks (hero, sections, copy rules) are switched off and any false fail is noted. [Src: Leon gate.md, SKILL.md:328-359]
3. **break-ui:** the worst real values (the longest step name, 6 children, no answers, 200% text) at 320px. Findings marked Broken, Ugly or Fragile. [Src: Emil break-ui]
4. **This rulebook:** a scorecard per screen, one line per section, pass or fail with the fix.
5. **Taste check:** side by side with round 5, the finishing moments and pin 2; against the rejected list and rules 1 to 75; one look at the image alone, without the reasoning.
6. **Three parents:** best, middle and worst case, read through each screen.

## Sources

- Emil Kowalski skills: admin-redesign/design-skills/emil-kowalski (emil-design-eng, break-ui, ui-cheatsheet)
- Leon taste-skill 2.5.1 (design-taste-frontend): skills-install/leon-lin-skills.tgz
- Apple HIG, Typography: https://developer.apple.com/design/human-interface-guidelines/typography
- Material 3 type scale: https://astordev.github.io/articles/material-typography
- Material dark theme codelab: https://codelabs.developers.google.com/codelabs/design-material-darktheme/
- NN/g, Bottom sheets: https://www.nngroup.com/articles/bottom-sheet/
- pimpmytype, Hierarchy: https://pimpmytype.com/hierarchy/
- Encode Sans axes: https://fontsource.org/fonts/encode-sans/about
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- Approved app source: app-concepts/src/c1.py, v5.py; finishing-moments/round3/src/base.css
