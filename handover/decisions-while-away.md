# Decisions while away (additions on branch claude/project-thread-gfzp7j)

48. Scenes wired into lesson activities (WaysTool story template only). Mapping from step spec.scene: school -> desk, yard -> clothesline, home -> kitchen, market -> kitchen. Scene.tsx now exports SceneArt (the fragment); drawn at scale 2.5 on the 1000x600 board with a 40% white wash on top so items and targets (which already have white panels) stay readable. The old coloured backdrop stays underneath as a fallback. item.setting semantics unchanged; the older baskets/drawer/shelf setting mapping in item 43 is still not wired. Not browser-checked.

# Play-test fixes (branch claude/project-thread-3xoibp)

49. BKT too generous: p(Know) drifted to 1 with volume alone (32% right reached 0.99 after 84 answers). Two fixes, design unchanged. (a) utils/bkt.js evidence ceiling: from 8 observations, p(Know) cannot exceed the hit rate of the last 10 observations plus 0.15 (65% right now tops out near 0.80, 32% near 0.45). (b) bktState.js accuracy gates: Almost needs recent (last 6) accuracy >= 0.70 and overall >= 0.65; Mastered needs recent >= 0.85 and overall >= 0.75. Numbers are in BKT_STATE_RULES and BKT_CEILING. Parameters (pL0, pT, pS, pG) left as they were.
50. New provisional state "Struggling": 12+ independent answers, p(Know) < 0.5, last 6 at 50% or less, but only one evidence day. Stuck still needs 2 evidence days and is the only state that parks the step and flags the parent. Struggling does nothing to the path (acts like Building); it is a clear signal in reports and tests.
51. Admin learner report read only 200 attempts for a single learner (page size). SkillAttempt.listByUserIds now pages through the table (up to 5000 per learner).
52. Admin analytics rewritten to skill-map steps: steps by grade, approved content, step states, average p(Know), finished/parked/flagged. The old lessons table is no longer used there.
53. Saving a round: answers are now saved in parallel (each with its own created_at, one ms apart) and mastery/BKT is updated once per key after all rows are in, instead of about 6 database calls per answer in sequence. Same p(Know), since BKT replays the whole history.
54. Replay now also reads the assisted flag, so assisted answers stay out of recomputed BKT.
