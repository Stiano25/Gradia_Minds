# Gradia landing page spec (23 Nov 2026)

Audience: parents first (Kenyan parents of children in Grades 1 to 3). Goal: in a few seconds a visitor on phone or laptop knows what Gradia does, and takes one of two actions. The page is a guide, not a menu.

## Hard rules (from Stiano, do not break)
- NO app screenshots, NO mockups, NO illustrations, NO drawn objects or SVG characters you invent. Do not draw anything. Allowed visuals: colour fields, soft gradients, the brand rising-path-and-dot shapes (from the logo, reuse the logo SVG geometry), big type, Lucide icons, and the existing Kai mascot (rendered from the existing rig file, never redrawn).
- NO black buttons. NO green navbar. NO menu / nav links. Navbar: white, colour logo, one plain link on the right.
- The two actions are a pair but look different: "Get started" (solid, to /signup) and "I already have an account" (to /login, outlined or soft, plain). Never "Sign in" / "Log in". The navbar holds only the plain account link; "Get started" lives in the hero and the final call to action, not in the navbar.
- No grade pill above the headline. Grades go in the subline.
- Backgrounds are never plain white slabs: use soft tinted colour washes, gentle gradients, and the brand grain (`grain.png`) at low opacity. Each section gets its own colour mood, navbar and footer are built as separate, different parts.
- Colour must attract, not just follow ratios. Palette (brand, with tuned tints allowed):
  - Gradia Green #05BE55, Deep Green #038A43 (large text only), Ink #14111F, Yellow #FFC81E (one accent job per piece, always with Ink on it, never yellow text on white), Mint #E7F9EE.
  - Tuned tints for backgrounds (hue kept, lightness/saturation changed): Mint wash #DDF6E7, soft sun cream #FFF4CF, soft coral peach #FFE6DE (take the coral from Kai's hoodie in the rig file for the exact hue), pale sky-mint #E3F6F1. Keep text Ink on all of them.
  - Never white text on Gradia Green. Ink on green only.
  - Do not stack large green AND large Ink areas next to each other (green+black was rejected). Ink is used for text and the footer only.
- Type: Encode Sans 600 for headings (tight tracking), Lexend 400 body, 18px minimum body, 16px caption minimum. H1 max 56/60 desktop, 40/44 phone. H2 36/42 desktop, 28/34 phone. Short lines. Buttons 56px tall, Encode Sans 600 20px, pill shape, Ink text on green.
- Spacing in steps of 8. Desktop: 64px side margins, content max 1200px. Phone: 16px margins. Tap targets 56px with 8px gaps.
- Voice: warm, plain, simple, no jargon, no compliance claims (no CBC/KICD wording), no unprovable claims ("best", "#1"), no Kiswahili words. Real facts only: adaptive, short lessons, parents see progress, Kenya, maths Grades 1 to 3.
- Icons: Lucide, consistent stroke (2), sat in soft coloured round tiles, one per point.
- Motion: gentle fade/rise on scroll (CSS or GSAP), nothing heavy, respect prefers-reduced-motion.

## Sections (built as separate components in frontend/src/pages/landing/sections/)
1. Navbar: white, colour horizontal logo (left), plain link "I already have an account" (right) with a small arrow icon. On phone keep the full words (wrap to two lines if needed, 16px minimum).
2. Hero words: headline "Every child climbs at their own pace." Subline: "Short daily maths lessons for Grades 1 to 3. Gradia sees what your child knows and picks the next step, and you see how they are doing." Then the button pair (solid "Get started" + outlined "I already have an account"). A small reassurance line with an icon, e.g. "Free to start. A parent sets it up in a few minutes." ONLY if true: ask Claude (the head of design) before adding; default: omit.
3. Hero visual: Kai (greeting state, bare transparent background) large, standing on a bold colour field built from the brand rising path and dot (CSS/SVG geometry from the logo, no new drawings). Phone: Kai below the text, centred.
4. How it works: 3 steps, each with a Lucide icon tile: (1) Your child plays a short lesson. (2) Gradia picks the next step. (3) You see how they are doing.
5. Why Gradia: 4 cards with icons: goes at your child's pace; short and friendly; kind about mistakes ("Not quite yet. Let's look again."); clear for parents (plain words).
6. Final call to action: Gradia Green block (Ink text), Kai in another state (encouraging or proud), yellow "Get started" button with Ink text, plain "I already have an account" link beside it.
7. Footer: Ink background, reversed logo, short line, contact (info@gradiaminds.co.ke, gradiaminds.co.ke), the two actions as plain links, copyright. Clearly a different part from the navbar.

## Kai
Use the existing rig `design/mascot/kai/kai-states-v4.html` (SVG + GSAP). Do NOT redraw. Copy it into `frontend/public/kai/` and make a landing variant (`?bare=1`: transparent background, no card, no UI, autoplay and loop a chosen state `?s=greeting`). Embed with an iframe (pointer-events none, aria-hidden, title). Vendor GSAP locally if the CDN is blocked. Kai is the only mascot, there is no Remy.
