# Gradia restyle handoff (thread 1 to thread 2)

Goal: restyle the app to the Gradia brand. Order: (1) login/sign-up DONE, (2) learner lessons with Kai, (3) parent/admin colours and logos only, (4) landing page for everyone, no prices, ASD-STE100 English.

Branch: gradia-restyle (from kai-voice-clips). Last commit 0738285 (login + sign-up). Not pushed.

Brand (from gradia-final/Brand Guidelines in project files): Green #05BE55, Deep Green #038A43 (large headings only), Mint #E7F9EE, Mint-dark #D2F0DF, Ink #14111F, Yellow #FFC81E (dot/one accent, never text on white). Fonts: Encode Sans 600 headings, Lexend 400 body (18px min), Baloo 2 700/800 for kid badges/big numbers (one per screen, never body). Logos copied to frontend/public/brand/gradia-horizontal-{colour,white}.svg; more in project files (gradia-final/Brand Guidelines/assets).
CSS helpers added at end of frontend/src/styles/globals.css (--gradia-*, .font-encode, .font-lexend). Fonts linked in frontend/index.html.

Kai: use only Kai (never Remy). Source: project file vibe-rebrand/kai-states-v4.html + handover/kai-v4-animation-handoff.md. Kai in learner lessons only; replaces Vibe, keep centre-then-corner rule.

Rules to read first: docs/ui-developer-brief-vibe-lessons.md, decisions/DECISIONS.md, handover/ design docs, PROJECT_NOTES.md.

Open: demo-account buttons still show eduvibe.com emails (real logins). Login/sign-up not yet checked in a browser. Rename EduVibe/Vibe to Gradia everywhere visible still to do outside auth pages.
Mock of the auth design: auth-direction-final.html in project files.
