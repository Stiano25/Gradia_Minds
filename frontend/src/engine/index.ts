/**
 * The teaching engine ("ABC model"): store each piece once, combine on demand.
 *   A. Things  — engine/things   (drawing, names, tags, feel)
 *   B. Tools   — engine/tools    (number line, …)
 *   C. Moves   — inside tools/methods (jump, tap, group, count)
 *   D. Methods — engine/methods  (pure logic: steps, answers, mistakes)
 *   E. Motions — engine/motion   (one recipe per state, tuned by feel)
 * Lessons are not connected yet. See docs/learning-blocks-engine-requirements.md.
 */
export * from './things/catalog'
export * from './motion/motions'
export { ThingArt } from './components/ThingArt'
export { AnimatedThing } from './components/AnimatedThing'
export { ThingCopies, copiesSummary, type CopiesLayout } from './components/ThingCopies'
export { NumberLineTool, type NumberLineEvent } from './tools/NumberLineTool'
export * as jumpBackToTen from './methods/jumpBackToTen'
export { EngineLessonBlock } from './components/EngineLessonBlock'
export * from './lessonPlan'
