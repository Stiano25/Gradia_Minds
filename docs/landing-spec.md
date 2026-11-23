# Gradia landing page spec (v2, 23 Nov 2026)

Replaces the earlier `docs/landing-spec.md`. The full reasoning, references and per-section detail are in `handover/landing-auth-correction-brief-2026-11-23.md` (project files). If the two differ, the brief wins.

Audience: parents first (Kenyan parents of children in Grades 1 to 3), teachers later. Goal: in a few seconds a parent on a phone or laptop knows what Gradia does (adaptive, hands-on lessons, progress they can see) and taps "Get started".

## Hard rules (from Stiano)
- Every visual must help a parent understand or feel what Gradia does. No element only for decoration. If a parent would have to guess what it means, remove it.
- No drawn illustrations, no invented shapes. **No rising path and dot shape** anywhere (removed 23 Nov).
- Real screenshots of Gradia's own screens are allowed only when those screens are on the Gradia brand, captured by script at 2x, in a plain CSS frame. Not in the current build (learner and parent screens are still in the old brand). No AI-generated images, no hand-drawn mockups.
- Allowed visuals: colour, light and depth (soft radial gradients, grain, two-part shadows, overlap), big type, Lucide icons (stroke 2), and Kai from the existing rig only (`frontend/public/kai/kai-states-v4.html`, states: idle, greeting, happy, thinking, encouraging, proud). Kai is the only mascot. Never redraw Kai.
- No black buttons. No green navbar. No nav menu links.
- **No flat backgrounds.** White or Mint is fine if it has depth (light source top left, grain 5 to 8%, elevation, overlap).
- Account actions: "I have an account" appears in the **navbar** and the **footer** only. "Get started" appears in the **hero**, the **final call to action** and the footer. Never "Sign in" or "Log in" on the landing page.
- **Subject-neutral.** Never name a subject ("maths" etc.). More subjects are coming.
- Voice: ASD-STE100 plain English, warm, short. No jargon, no CBC/KICD claims, no unprovable claims, no Kiswahili words.
- No grade pill above the headline. Grades go in one small line under the hero button.
- Copy must work for parents of children aged 6 to 18 (more grades are coming). No "kids", "little ones", "play" or "games". Say "your child", "lessons", "learning".

## Brand
- Colours: Gradia Green #05BE55, Deep Green #038A43 (large text only), Ink #14111F, Yellow #FFC81E (one job per section, always with Ink on it, never yellow text on white), Mint #E7F9EE. Tuned tints allowed (hue kept). Never white text on Gradia Green.
- Do not put a large green area right next to the Ink footer.
- Type: Encode Sans 600 headings (tracking −2.5%), Lexend 400 body. Body 18 px minimum, caption 16 px minimum. Hero H1: 72/76 desktop (if it looks better than 56/60; Stiano approved), 56/60 tablet, 44/48 phone. H2 36/42 desktop, 28/34 phone. `text-wrap: balance` on headings.
- Buttons: pill, 56 px tall, Encode Sans 600 20 px, Ink on Gradia Green (Ink on Yellow inside green blocks). Same style on landing, login and sign-up.
- Logo: 28 px tall below 768 px, 36 px from 768 px, 40 px from 1200 px. Navbar 64 px phone, 72 px desktop.
- Spacing in steps of 8. Desktop 64 px side margins, content max 1200 px. Phone 16 px margins. Tap targets 56 px, 8 px gaps.

## Depth tokens
- Level 1: `0 1px 2px rgba(20,17,31,0.06), 0 8px 24px rgba(3,138,67,0.08)`
- Level 2: `0 2px 4px rgba(20,17,31,0.08), 0 24px 48px rgba(3,138,67,0.16)`
- Section light: soft radial gradient, light spot top left (or behind Kai), slightly deeper at the far corner.
- Kai: white radial glow behind, Ink ground-shadow ellipse under.

## Sections (components in `frontend/src/pages/landing/sections/`)
1. **Navbar:** transparent over the hero at the top, no border; after 24 px scroll, white 90% + 12 px blur + Level 1. Colour logo left, "I have an account" + arrow right, one line.
2. **Hero:** H1 "Learning that fits your child." Subline "Short, hands-on lessons. Gradia watches each answer and picks the next step. You see how your child grows." One button "Get started", and under it a small line "Now for Grades 1 to 3." (the only age-bound text, easy to change later). Kai large (greeting then idle) with glow and ground shadow on a Mint light field; Kai's feet overlap the next section. No yellow in the hero. Phone: Kai on top (about 220 px), then text, then the button, all above the fold at 390 x 844.
3. **How it works:** heading "How it works". Three big numbered steps joined by a straight line: "Your child does a short lesson." / "Gradia picks the next step." / "You see how they are doing." No body text, no cards with icon tiles. Liquid drop flows along the line and fills each number (scroll-linked). Warm cream background. Phone: vertical.
4. **Why Gradia:** no heading. Mint quote panel: "Not quite yet. Let's look again." + caption "What Kai says after a mistake." + Kai (thinking, then encouraging). Two points as a list: "Goes at your child's pace. Harder steps come when they are ready." / "Clear for parents. You see what helps next." White background with grain.
5. **Final call to action:** full-bleed Gradia Green with light spot and slow liquid blobs behind. H2 "Every child climbs at their own pace." Yellow "Get started" button. Kai (proud once, then idle). A band of page colour before the footer.
6. **Footer:** Ink, reversed logo, brand line, contact (info@gradiaminds.co.ke, gradiaminds.co.ke as links), "Get started" and "I have an account" as plain links, copyright. No gradient strip. Phone: two columns.

## Motion (full table in the brief, section 2.7)
Hero word-by-word rise; Kai greeting once; liquid-fill hover and squash press on "Get started"; navbar transparent-to-solid; scroll-linked blob merge in How it works; once-only section reveals; quote types in by word and Kai changes state; hover lift Level 1 to 2; slow merging blobs behind the final call to action; Kai proud once; form focus glow, error shake, liquid loading fill, check on success. Transform and opacity only, GSAP + ScrollTrigger allowed, goo filter only on small areas, all off under `prefers-reduced-motion` except fades. No parallax text, magnetic buttons, cursor followers, carousels or confetti.

## Login and sign-up
Design and copy only. Keep the demo accounts, every sign-up field and all logic. Mint panel with Kai (login greeting, sign-up happy), colour logo, Ink text; form on a white Level 2 sheet that overlaps the panel; phone uses a Mint top area plus an overlapping bottom sheet (no green header strip). Login: "Welcome back." / button "Continue" / "New to Gradia? Get started". Sign-up: "Make your account." / button "Make my account" / link "I have an account". Remove "Takes less than 30 seconds." and "Back to home". Labels 16 px, inputs 56 px.
