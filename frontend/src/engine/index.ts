/**
 * The teaching engine ("ABC model"): store each piece once, combine on demand.
 *   A. Things  — engine/things   (drawing, names, tags, feel)
 *   B. Tools   — engine/tools    (number line, counting tray, ten frame)
 *   C. Moves   — inside tools/methods (jump, tap, group, count)
 *   D. Methods — engine/methods  (pure logic: one registry of methods: steps, answers, mistakes)
 *   E. Motions — engine/motion   (one recipe per state, tuned by feel)
 * Lessons use the engine through EngineLessonBlock. See docs/learning-blocks-engine-requirements.md.
 */
export * from './things/catalog'
export * from './motion/motions'
export { ThingArt } from './components/ThingArt'
export { AnimatedThing } from './components/AnimatedThing'
export { ThingCopies, copiesSummary, type CopiesLayout } from './components/ThingCopies'
export { NumberLineTool, type NumberLineEvent } from './tools/NumberLineTool'
export * as jumpBackToTen from './methods/jumpBackToTen'
export * from './methods'
export { CountingTray } from './tools/CountingTray'
export { TenFrame } from './tools/TenFrame'
export { EngineLessonBlock } from './components/EngineLessonBlock'
export { EngineTool, itemSum } from './components/EngineTool'
export * from './lessonPlan'
