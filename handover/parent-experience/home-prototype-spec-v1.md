# Spec: tappable parent home prototype (concept A only), 2026-12-19

Goal: Stiano can tap through all five home conversions and the Together time micro-interactions, switch each idea on and off, then decide. Update the existing page (src in app-concepts/parent-experience/src). B, C and the static A2, A3, A4 frames are removed. Keep A1 (Who's learning), A5 (feedback), S1, S2 as they are, under a heading "Approved and unchanged".

## Page layout (desktop 1280, phones wrap, no sideways scroll)
1. Short intro (3 lines max): what this is; "tap the phone"; legend: Build tag = does not exist yet; Sample tag = numbers invented to show the layout.
2. Section "Parent home: five ideas". Left: one live phone (390x844, same `.ph dk` shell, status bar, scale to fit on short screens with CSS zoom). Right: the idea list.
3. Section "Together time" is inside the same phone (tap the Together row at the bottom of home). Also a second standalone phone of the Together screen next to it is NOT needed.
4. Section "Approved and unchanged": A1, A5, S1, S2 as today.
Page header uses the real mark (brand/mark-small-colour.svg, inlined, unique ids).

## Idea panel (right of the phone), five rows, no boxes
Each row: number, title, three short lines "Today / It becomes / Because", a Build tag where needed, a switch "Show on phone" (default on) and a "Show me" button. "Show me" sets the phone state for that idea and rings the target element in yellow for 1.6 s (the only motion). Switch off = the phone shows today's version of that part:
1. Period (Build: reports by month and term). On: segmented control This week / This month / This term. Off: no control, week only.
2. Answer first. On: plain sentence. Off: the old heading "3 days this week" with "Goal: 4 days" under it in small muted type.
3. Subjects (Build: a subject field on Grade 7 to 9 lessons). On: one line per subject that opens into decks. Off: the old layout, the pencil card with the Shantell note "Working on this one" and the earned-cards fan (reuse pencil() and minis() from px.js).
4. Before and now. On: then-and-now counts on the subject line (month and term only). Off: hidden.
5. Listen (Build: text-to-speech). On: Listen pill. Off: hidden.
Above the idea list: a small control "Subjects shown: Maths only (live) / Preview with 4 subjects (not live)". The preview adds Science, English, Kiswahili lines with sample numbers; it exists to show that the list grows by one line per subject.
A data banner above the phone: "Real data" for This week, "Sample numbers (build)" for month and term, and any preview subject.

## The home screen (inside the phone), top to bottom
- Status bar. Top row exactly as approved: avatars (selected child larger with green ring and name) and the parent's J circle at the right. Tapping Zuri switches child (content cross-fades, 160 ms).
- Period switch: full width (346), height 40, a sliding translucent white pill (rgba(255,255,255,.14)) glides between the three labels (ease-out 220 ms). Ink and white only; no green.
- Answer sentence: centred, Lexend 19/1.4, white, max about 3 lines. Computed from the data below.
- Listen pill under the sentence (idea 5): outline pill "Listen · 30 s" with a play icon and a small EN | SW toggle. Tap = playing state: waveform bars animate, a progress line fills over 30 s (simulate; can be 30 s real time but allow a second tap to stop), the sentence switches language when SW is chosen. This is the one moving thing while it plays.
- Practice marks:
  - This week: the approved 7 check circles with M T W T F S S (reuse days()).
  - This month: a grid of dots, 5 rows x 7 columns, filled green dots for practised days (sample data), muted for others.
  - This term: 13 columns (weeks) x 7 rows of small dots (sample data), same style.
  Cross-fade between them (the dots stagger in, 8 ms each, max 300 ms total).
- Subject lines (idea 3): list of lines separated by hairlines, no boxes. Each line: subject name (Encode Sans 600, 20px), at the right the count "2 lessons learned" and a small pip bar (one small green pip per lesson learned, wraps/limits at 12 with "+n"), and a chevron. Then, for month and term (idea 4), a second small line under the name: "2 in October, 5 in November" with the latest number in white bold and the earlier muted, and a thin arrow between. Counts, no percentages.
  - Tap a line: it opens inline (height animation 240 ms, chevron rotates) into decks: "Ratio" with the mini card fan and "2 cards this week"; "Fractions" with the pencil card (small) and the Shantell note "Working on this one" with a real arrow pointing at the card. One line "The same cards Amani sees." Only one subject open at a time.
- Together row pinned at the bottom (approved): top hairline, small caps "TOGETHER TIME", "Saturday, 4 pm" and a Change button. If nothing is set it reads "Pick a time with Amani" and the button is green "Pick". Tapping goes to the Together screen (slide from the right, 260 ms, ease-out).

## Data (week is real, month and term are SAMPLE; label them)
Real (checked in code, the brief): Amani practised 3 days this week (Mon, Wed, Sat), goal 4; Ratio on track; Fractions has a likely gap, lesson "Combined operations on fractions with brackets"; earned 2 Ratio cards. Zuri practised 1 day (Tue), the real not_enough_data state.
Sentences (computed from the arrays so the numbers always match):
- Amani week: "Amani practised on 3 days this week, one short of her goal. Ratio is going well. Fractions with brackets is what she is working on."
- Amani month (sample, November): "Amani practised on N days in November and learned 5 lessons, up from 2 in October."
- Amani term (sample): "Amani practised on N days this term and learned 10 lessons. Most of them came in the last month."
- Zuri week: "Zuri practised on 1 day this week. That is not enough yet to tell how Zuri is doing."
- Zuri month (sample): "Zuri practised on N days in November. Not enough yet to tell how Zuri is doing."
- Zuri term (sample): "Zuri practised on N days this term. Not enough yet to tell how Zuri is doing."
Sample arrays: make them deterministic (fixed arrays), Amani about 3 to 4 days a week, Zuri about 1 to 2. Lessons learned per month Amani: Sep 1, Oct 2, Nov 5 (term total 8, so write "learned 8 lessons" and make the term sentence match; do not claim more than the arrays say). Zuri: Oct 1, Nov 2. Week lessons learned: Amani 2 (real, the two Ratio cards), Zuri 0.
Kiswahili for the listen toggle (draft, mark "draft: check with a Kiswahili speaker" in the note): Amani week: "Amani amefanya mazoezi siku 3 wiki hii, siku moja chini ya lengo lake. Uwiano unaenda vizuri. Anaendelea na sehemu zenye mabano." Zuri week: "Zuri amefanya mazoezi siku 1 wiki hii. Bado hatuna data ya kutosha kujua anaendeleaje." Month and term: translate the same pattern.
No mastery claims, no blame. No percentages.

## Preview with 4 subjects (not live, sample)
Maths (as above), Science 1 lesson learned, English 0, Kiswahili 2. English with 0 reads "Not started" with no pips.

## Together time screen (micro-interactions, calm screen, respect prefers-reduced-motion)
Layout (keep the approved copy): X close, title "Together time", centred heading "When are you free to sit with Amani this week?" (name follows the child), the 7 day circles (same component as the practice marks), one row of 4 times (9 am, 2 pm, 4 pm, 7 pm), the "Why it helps" block, the promise line, and the pinned green button.
- Day circles: nothing selected on open. Tap: the circle fills green with a spring (scale .88 to 1.1 to 1, 280 ms) and the J initial pops in; the old one fades out in 120 ms; its letter turns white and bold; a soft ring ripple expands once and fades (400 ms). Days already in the past this week are muted and not tappable (use the current weekday Thu for the demo: M T W are past).
- Time chips: a single green pill (the selection indicator) glides between chips (translateX, 220 ms, ease-out) instead of each chip toggling alone. Press feedback scale .97 for 100 ms. Chips are disabled until a day is picked (dim, opacity .45).
- Button label speaks and changes live, with the changed word rolling in vertically (180 ms): "Pick a day" (disabled, outline) then "Pick a time" then "Set Saturday, 4 pm". Pressing sets it: the arrow slides out, label becomes a check plus "Saturday, 4 pm is set", the screen slides back to home and the Together row updates with a one-time highlight on the new value.
- Why block, under the times: label "WHY IT HELPS AMANI" small caps muted, then "Ask Amani to show you how she works it out. Talking about learning helps more than checking homework." 15px, muted white, centred, then a tiny tappable "Source" that expands one line: "Hill and Tyson, 2009, a review of 50 studies on parent involvement in middle school (APA press release, 19 May 2009)". The name follows the child (Zuri on Zuri).
- Promise line (muted, centred): "We'll send you a reminder and a short look at the topic on WhatsApp." Mark Build in the notes: chosen time, timed reminder, reply storage, consent wording.

## Notes and pointers
Keep the numbered yellow pointer system (drawPins) only on the A1, A5, S1, S2 frames as they are. The live phone has no pointers; the idea panel does the explaining. Mark Build tags with the existing .bld style.

## Constraints
- Build in the existing source (copy to /home/user/w-parent first; reinstall @fontsource/lexend, encode-sans, shantell-sans as BRIEF.md says). Remove frames B1 to B5, C1 to C5, A2, A3, A4 from the page; keep their code only if A1/A5 still need shared helpers. New code in a new file px2.js and styles in px2.css, added to build.py.
- Reuse tokens: dark stage, Encode Sans headings, Lexend body, green = working and main action, yellow only for the "Show me" ring, ink = structure. No white boxes, no cards except real cards.
- Text on the phone never under 13px. No horizontal scroll anywhere. Centre headings and instructions.
- No console errors. Also never touch /home/user/EduVibe-Ke.

## Done
- Rebuilt page works offline in one file; `out/site/index.html` and the screenshots exist: home-week, home-month, home-term (each Amani), home-zuri-week, home-subject-open, home-4-subjects, together-empty, together-day, together-set, plus a full-page screenshot at 1280 wide, all shot with Playwright.
- Every control above works. Verify by driving the page with Playwright (tap period, switch child, open a subject, toggle each idea off, pick day then time then Set).
- Copy to /mnt/project-files/app-concepts/parent-experience/ (index.html, src/, shots/). Do not publish.
- Report under 150 words, including what you could not do.
