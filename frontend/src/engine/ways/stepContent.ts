/**
 * What each Grade 1 step shows in its three teaching ways (backend/engine/skillMap/waysGrade1.js says WHICH template and mode
 * each way uses; this file says WHAT is on the board). One compact spec per step. Only steps listed here play on the
 * exercise templates; the backend declares `ways` on exactly these steps (backend/test/ways-content.test.js checks it).
 *
 * form: qty (a number of things), join (groups put together), take (some go away), parts (a whole split in two),
 *       cmp (two sets, which has more), seq (the next number), sort (things with their own kind),
 *       order (things of different sizes onto one shelf, smallest first; things[0..2] are the objects of way A, B, C).
 * n: [lo, hi] for each difficulty level 0, 1, 2 (what the number means depends on the form; see buildRounds.tsx).
 * q: the short question for way A, B and C. *Stars* highlight a word. {n} {a} {t} are filled in.
 */
export type StepSpec = {
  form: 'qty' | 'join' | 'take' | 'parts' | 'cmp' | 'seq' | 'sort' | 'order'
  title: string
  scene: 'market' | 'yard' | 'school' | 'home'
  things: string[]
  n: [number, number][]
  /** Seq: the jump at each level. */
  step?: number[]
  /** Seq: 1 counts up, -1 counts down. */
  dir?: 1 | -1
  /** Join: how many groups (2 or 3). */
  groups?: number
  q: [string, string, string]
  /** The one very short line after a wrong try. */
  fix: string
}

const FRUIT = ['mango', 'orange']
const ANIMALS = ['hen', 'goat', 'sheep']

export const STEP_CONTENT: Record<string, StepSpec> = {
  '1C1': { form: 'sort', title: 'Sort them', scene: 'school', things: ['pencil', 'book', 'eraser', 'ruler'], n: [[5, 6], [7, 9], [10, 12]], q: ['Group the *same* ones.', 'Tap the *odd* one.', 'Each to its *place*.'], fix: 'Look again.' },
  '1C2': { form: 'cmp', title: 'Match them up', scene: 'yard', things: ['hen', 'egg'], n: [[2, 4], [4, 7], [6, 10]], q: ['Give each one a *partner*.', 'Tap the set with *more*.', 'One for each. *Match* them.'], fix: 'Look again.' },
  '1C3': { form: 'order', title: 'Order by size', scene: 'school', things: ['pencil', 'ball', 'orange'], n: [[3, 3], [4, 4], [4, 4]], q: ['*Smallest* first.', 'Pick the *smallest*.', '*Smallest* first.'], fix: 'Try the glowing one.' },
  '1C6': { form: 'qty', title: 'Count', scene: 'market', things: FRUIT, n: [[3, 6], [5, 9], [7, 12]], q: ['Touch each one *once*.', 'Line each to its *number*.', 'Give me *{n}* {t}.'], fix: 'Count again.' },
  '1C7': { form: 'seq', title: 'Next number', scene: 'yard', things: [], n: [[2, 20], [10, 40], [17, 50]], step: [1, 1, 1], dir: 1, q: ['Which comes *next*?', 'Line each to *{j}*.', 'What do I say *next*?'], fix: 'Count on one.' },
  '1C8': { form: 'qty', title: 'Make the number', scene: 'market', things: FRUIT, n: [[3, 8], [8, 15], [14, 24]], q: ['Put *{n}* in the crate.', 'Ring the *{t}*.', 'Give me *{n}* {t}.'], fix: 'Count again.' },
  '1W1': { form: 'seq', title: 'Count forward', scene: 'yard', things: [], n: [[2, 30], [20, 70], [40, 100]], step: [1, 1, 1], dir: 1, q: ['Which comes *next*?', 'Line each to *{j}*.', 'Which comes *next*?'], fix: 'Count on one.' },
  '1W2': { form: 'seq', title: 'Count backward', scene: 'yard', things: [], n: [[60, 100], [30, 100], [2, 100]], step: [1, 1, 1], dir: -1, q: ['Which comes *before*?', 'Line each to *{j}*.', 'Which comes *before*?'], fix: 'Count back one.' },
  '1W8': { form: 'cmp', title: 'Which has more', scene: 'market', things: ['mango', 'orange'], n: [[2, 6], [5, 9], [7, 12]], q: ['Pair them. Who has *more*?', 'Line up. Who has *more*?', 'Tap the one with *more*.'], fix: 'Look again.' },
  '1W9': { form: 'seq', title: 'Missing numbers', scene: 'yard', things: [], n: [[1, 12], [1, 16], [1, 20]], step: [1, 2, 5], dir: 1, q: ['Which number is *missing*?', 'Line each to *{j}*.', 'Which number is *missing*?'], fix: 'Look at the jump.' },
  '1A1': { form: 'parts', title: 'Two parts', scene: 'market', things: FRUIT, n: [[3, 5], [5, 8], [6, 10]], q: ['Put *{a}* here.', 'Ring the *{t}*.', 'Put *{a}* here.'], fix: 'Count again.' },
  '1A2': { form: 'join', title: 'Put together', scene: 'yard', things: ANIMALS, n: [[2, 5], [4, 8], [6, 10]], groups: 2, q: ['All in the *yard*.', 'Ring them *all*.', 'Put them all *together*.'], fix: 'Count again.' },
  '1A4': { form: 'join', title: 'Add them', scene: 'market', things: FRUIT, n: [[2, 5], [5, 8], [7, 10]], groups: 2, q: ['Count them *all*.', 'Line each to its *number*.', 'Count them *all*.'], fix: 'Count again.' },
  '1A5': { form: 'join', title: 'Add three', scene: 'yard', things: ANIMALS, n: [[3, 6], [5, 8], [7, 10]], groups: 3, q: ['All in the *crate*.', 'Ring them *all*.', 'Put them all *together*.'], fix: 'Count again.' },
  '1A8': { form: 'seq', title: 'Adding patterns', scene: 'yard', things: [], n: [[0, 60], [0, 80], [0, 100]], step: [10, 2, 5], dir: 1, q: ['Which number is *missing*?', 'Line each to *{j}*.', 'Which number is *missing*?'], fix: 'Look at the jump.' },
  '1S1': { form: 'take', title: 'Take away', scene: 'yard', things: ['hen'], n: [[3, 5], [5, 8], [7, 10]], q: ['Let *{a}* out the gate.', 'Ring the ones that *stay*.', 'Let *{a}* out the gate.'], fix: 'Count again.' },
  '1S3': { form: 'take', title: 'Take away', scene: 'market', things: ['orange'], n: [[3, 6], [5, 9], [7, 9]], q: ['Take away *{a}*.', 'Count what is *left*.', 'Take away *{a}*.'], fix: 'Count again.' },
  '1S8': { form: 'seq', title: 'Taking away patterns', scene: 'yard', things: [], n: [[0, 100], [0, 100], [0, 100]], step: [10, 2, 5], dir: -1, q: ['Which number is *missing*?', 'Line each to *{j}*.', 'Which number is *missing*?'], fix: 'Look at the jump.' },
}
