# Build log: Learned card (2A) and Deck complete (3A)

- frontend/src/components/learner/celebrations/CardMoments.tsx: card shows the short family name (text before the first comma), 3 step rows; the deck fan is positioned from computed angle/offset (concept's fan maths from round3/src/c5.js); deck text uses the short family. Why: long family name and 4 long rows overflowed; wrapped grid was not the approved fan.
- frontend/src/components/learner/celebrations/finishing.css: card art rows 14px with 2-line clamp, pen icon and grey-to-ink animation for the inking, title clamp, mini card shows family and title, .fm-fan rebuilt as an absolute fan with fm-fanin. Why: match learned-card.png and deck-complete.png.
- Learned card / Deck complete, second pass. celebrations/CardMoments.tsx: card draws cards/FamilyArt when it has a familyId (step rows kept when it has none: round-done sketch card, old database player); heading "You earned this one!" for all Learned; "<Family> deck N of M" stack; arrow chip on the main buttons.
- celebrations/finishing.css: art panel tints, grey-to-colour painting with the pen, rays, deck stack, arrow button, smaller deck heading, white speech bubble.
- pages/learner/player/useLearnedMoment.tsx: passes familyId and catalog deck counts. No card description line: the catalog, cardData and player data have none.
