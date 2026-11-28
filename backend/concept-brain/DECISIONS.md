# Concept brain: decisions log (28 Nov 2026)
Made in thread "Build the concept brain from the ladders", within decision-g9-11-node-generation.md. Each line: decision, why.

1. Store = JSON files in backend/concept-brain/ (families, nodes, edges, mistake-seeds, word-roles), rebuilt from the ladder markdown by build.js. Why: a store separate from the knowledge bank, reviewable in git, no migration risk before the Monday pilot. A database table can be loaded from it later.
2. Node IDs = FAMILYCODE-grade.order (e.g. POW-9.04). Permanent: never renumber when a node is inserted. Why: lessons, questions and learner data will point at IDs. Mass has no 9.3 (W = mg dropped), so MASS-9.04 follows the level.
3. Family codes: WHL FRAC DEC INT POW RATIO ALGEX LINEQ INEQ GRAPH MATRIX LENGTH AREA NETS VOL MOTION TEMP MASS APPROX TRADE INTEREST BILLS ANGLE CONSTR RIGHT SCALE SIMILAR DATA PROB. Why: readable in logs and prompts.
4. Edges point prerequisite -> dependent, typed hard/soft; notes kept (e.g. "the question gives the height").
5. Grade 1-6 skills named in the ladders become ROOT-* stub nodes (57 -> 56 after merge), no content yet. Why: the ladders go down to Grade 1; real G1-6 content (reuse the 96-step Numbers map) replaces stubs later.
6. A skill named in another family that no node delivers (e.g. Whole numbers: add/subtract/divide, Fractions: simplify, Decimals: add and subtract) becomes a ROOT stub with gap=true (11). Why: never point a link at an unrelated node just to resolve it; gaps are a to-do list for G4-6 or new nodes.
7. Refresher nodes DEC-R.01 and RATIO-R.01 are grade 6, kind "refresher", no prerequisites; "multiply/divide by 10..." and "percentage of a quantity" links point to them (review flag 4).
8. Density unit change (MASS-9.06) is kind "fixup", off the main path, not a hard prerequisite of anything (flag 3).
9. Bands per node: easy/standard/exam pool targets 4/5/4 (13 questions, 31% exam-style); refresher 4/5/3; fixup 3/4/3. Why: pool 12-15, 30-40% exam-style plain. Counts are targets, tuned during question generation.
10. sourceCheck "innodems-unchecked" on Powers and roots 9.7-9.10 and all G9 nodes of Matrices, Graphs, Inequalities (textbook, not KICD-checked). GRAPH-9.07 (y = mx + c) was added by us, not in the textbook list; still marked unchecked.
11. Mistake seeds are family-level (99, from the "Mistake map samples" lines), each revealing real node IDs. The per-node mistake map is generated in the question step (AI proposes, code validates IDs). Other mistake lines in the ladders stay in family notes (7 more could become seeds).
12. Cross-family links: ~160 free-text references resolved by a hand-curated cross-link-map.json; the build fails on any unmapped or unused entry. Close-call mappings are listed in the PR description for review.
13. Removed the source link "Data: travel graphs (S)" from Motion 7.3 (speed). Why: it made Data 7.9 and Motion 7.3 depend on each other; speed comes first, travel graphs need speed. Edited in both source/ and handover/g7-9-ladders.md. Motion 9.1 keeps its soft travel-graphs link.
14. Three soft links from a later grade to an earlier node stay as named exceptions in validation-exceptions.json (INT-9.03 -> GRAPH-8.05, POW-9.03 -> INTEREST-8.05, RATIO-8.04 -> MOTION-7.03). Why: soft, harmless as a "helps" link, but the ladder order may need review.
15. The duplicate gap stub for "area of a triangle" was merged into the G1-6 root ROOT-area-of-a-triangle. Why: one skill, one node.
16. Word-question roles (7, Okabe-Ito colours plus mark shape) are stored in word-roles.json exactly as agreed. Contrast of orange and sky blue on the app background still unchecked.
17. package.json inside backend/concept-brain is {"type":"commonjs"} because backend is ESM. Why: keeps the module plain CommonJS with no change to the rest of the backend.
