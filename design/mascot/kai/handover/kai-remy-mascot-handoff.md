# Kai and Remy mascot: handoff (2026-11-21)

## Goal
Replace the old purple Vibe mascot with new characters in Gradia colours. Built in code (SVG) here, not Rive. This overrides the DEV_BRIEF.md line "Stiano is building Vibe in Rive. You do not draw or animate Vibe": update that brief.

## Decisions (agreed with Stiano)
- Old Vibe dropped entirely (too babyish; hair strands and sun gone because of the new logo).
- Two characters: **Kai** (girl, coral hoodie) and **Remy** (boy, ink jacket with green trim over a white tee). Both about 12, Grade 6, Nairobi. Big siblings, not teachers: curious, cheeky, calm when wrong. No Swahili names (Zuri was dropped, it is Safaricom's).
- Signature: big yellow headphones round the neck, hanging on the chest (not on the ears). Yellow is used only there plus small accents; green is trim, stripes and soles.
- Style: no outlines, custom bezier shapes merged into one silhouette, flat colour plus one darker shade, small wide-set eyes, acting through brows, mouth and tilt. Realistic face (nose, lips, lids, ears). No cheek lines.
- Poses done: hero, thinking (chin tap, head tilt), fist pump (elbow tucked, lean, energy lines), shrug (calm half smile).
- Colourways: Kai coral, Remy ink + green trim. Other four colourways (sky blue, oatmeal + green, berry, burnt orange) are kept as later unlockable outfits.

## Files (project files, vibe-rebrand/)
- kai-remy-locked-sheet-v1.png / .html: final sheet. The .html holds the whole rig (head(), kai(), POSES, OUTFITS).
- kai-wardrobe-v1.png / .html: six colourways.
- Earlier steps: vibe-current-*.png (old Vibe audit), mascot-5-contenders.png, kai-study-sheet-v1 to v11, duolingo-ref-*.jpg (quality bar only).

## Open
- Full state/reaction set mapped to app moments (greeting, thinking, near-miss, wrong, right, hard win, unit done, brain break, idle, goodbye).
- More outfits: lab coat, school uniform, football jersey, rain jacket, professional onboarding outfit, graduation cap.
- Which character appears where (child picks Kai or Remy? or by grade).
- Porting to a React component (replace frontend/src/engine/vibe), animation rig, then retire old Vibe and update docs/ui-developer-brief-vibe-lessons.md and DEV_BRIEF.md.
- Silhouette no longer shows the headphones (they hang on the chest).
- Brand colours of clothing outside the Gradia palette (coral, ink, denim) need a final nod.

## Update: outfit thread (2026-11-21, later)

### Decisions
- **Headphones removed completely** (this overrides the "signature headphones" decision above). Kai and Remy now have no signature prop; the next thread must decide how to tell them apart beyond hair, body and colour.
- **Two distinct bodies, not one template.** Kai: shorter, sturdier, big head, wide shoulders, upright, hands on hips, chin up. Remy: taller, lankier, narrow shoulders, long legs, sideways lean, hands in pockets. Garments differ in length and shape per character.
- **Outfit set cut to four:** school uniform (Kai: maroon sweater vest, pleated navy skirt, white socks; Remy: blue sweater vest, grey shorts), lab coat with green goggles (knee-length for Kai, longer for Remy), graduation gown with cap and green/gold stole (Kai plum, Remy navy), official suit for onboarding (Kai charcoal, Remy navy, white shirt, green tie, pocket square). Hats, jersey, rain jacket, chef, farmer, builder, festive, everyday were dropped. No kitenge.
- **Fixes:** shoulders now start level with the torso; showcase backgrounds are darker mint (#B4D3C2) so white coats and shirts show.
- Faces, hair and skin are unchanged from the locked sheet.

### Files (project files, vibe-rebrand/)
- kai-remy-outfits-v3.html / .png: current outfit sheet (4 outfits, Kai left, Remy right). Rig and outfit specs are in the .html (fig(), OUTS, MET).
- kai-remy-silhouettes-v1.html / .png: silhouette test of the new bodies and all 12 outfits.
- kai-remy-outfits-v2.html / .png: 12 outfits with headphones (superseded). kai-outfits-v1: first draft on the old body (superseded).
- DEV_BRIEF.md (handover/): Rive line replaced; says the mascot is built in code.

### Open items
- Remy's neck looks long and thin; his hands in pockets show as small dots instead of real pockets.
- Headphones gone, so decide Kai vs Remy identifiers at small sizes (silhouette no longer helps beyond body and hair).
- Rain hood and tall hats were rough but are now out of scope.
- Next goal: states/reactions (greeting, thinking, near-miss, wrong, right, hard win, unit done, brain break, idle, goodbye), shown in a live .html mockup. Poses from the locked sheet (hero, thinking, fist pump, shrug) were built on the old body and need redoing on the new bodies.
- Port to a React component (replace frontend/src/engine/vibe), then update docs/ui-developer-brief-vibe-lessons.md.
