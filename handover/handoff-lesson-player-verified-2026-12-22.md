# Handoff: lesson player, decks, Learned (step 03), 22 Dec
- Branch: feat/lesson-player-verified (not merged, no PR). The older claude/project-thread-gcwyoq is left in place; do not merge it.
- Frontend only. Build passes. All checks used mocked API data; no real-backend run.
- Main files: components/learner/lessonplayer/*, components/learner/celebrations/{CardMoments,CardLanding,RoundMoments,finishing.css}, pages/learner/LessonCatalog.tsx, pages/learner/player/{useLearnedMoment,splitQuestion}, styles/{lesson-decks,learner-home}.css
- Sheets: project files handover/step-03-sheets/ (player phone and width renders in final/).
- Wide (768/1280) layouts: not designed or built here. Player is still a centred 480px column.
## Left
- Header card count and Home card states count only Mastered, so a newly Learned card shows 0 (components/learner/cards/cardData.ts:18,37,46).
- Player: rule text wraps badly; spot-the-mistake sum splits at 360/390; stage-done notes crowd and one arrow crosses its words; fix-walk box says "Step 1" under a "Step 2" header; long-question header title is cut at 360.
- Round done differences go to step 04. RATIO-8.03 You do says "and" in the question and "commas" in the instruction (content fix).
- Not checked against a real backend: Learned flow, card landing.
