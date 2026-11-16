# Handoff: exercise templates thread

Goal: reusable exercise templates like colour sorting; then convert lessons onto them.

Branch: claude/project-thread-9fkxyy (built on PR 20). Last commit: 3048396. No PR yet.

Done
- frontend/src/engine/templates/: ExerciseShell, DragTemplate, TapTemplate, DrawTemplate, StoryTemplate, BrainBreak, shared.tsx, index.ts (TemplateKind = drag|tap|draw|story).
- Shell: intro + Start, Vibe centred question with highlighted key word (*word*), reactions via ctx.react('right'|'close'|'wrong'), harder-turn warning, brainBreak, ctx.summary, finger demo.
- Compare the sets (match) runs on DragTemplate (EngineLessonBlock collapses it to one game).
- Data shape sent to the "three ways" thread: {template, mode, turns, rounds(turn)=>{items, targets?, answer?}}.

Not done
- New templates have no callers; lesson player does not show BrainBreak.
- Compare "which has more" still uses answer buttons; counting game has no intro (controlled mode).
- Objects can fall under 64px on a 375px phone (Drag/Draw 1000-unit board).
- No new Vibe states ("close" uses crouch, wrong uses no).
- Visuals never seen in a browser; Stiano has not yet tested.
- Remaining lessons (Tap, Draw, Story types, smallest-to-biggest, show numbers to 100 blocks) not converted.

Next: get Stiano's test feedback, fix, then convert lessons in a fresh thread.
