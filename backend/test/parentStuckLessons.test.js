import '../config/loadEnv.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { getChildStuckLessons } from '../parent/services/parentStuckLessonsService.js';
import { buildNodeParentReport } from '../parent/services/nodeParentReportLogic.js';

const BASE = new Date('2026-11-30T00:00:00.000Z').getTime(); // Monday
const at = (hour) => new Date(BASE + hour * 3600000).toISOString();
const now = new Date(BASE + 48 * 3600000);

let seq = 0;
const answer = (overrides = {}) => {
  seq += 1;
  return {
    id: `r-${seq}`, learner_id: 'child-1', session_id: 's1', node_id: 'INT-9.01',
    question_id: `q-${seq}`, question_prompt: `Question ${seq}`, typed_answer: `${seq}`,
    phase: 'round', slot: 'node', band: 'easy', is_word_question: null, result: 'wrong',
    mistake_id: null, failing_step_id: null, round_number: 1,
    answered_at: at(seq % 40), received_at: at(seq % 40), ...overrides
  };
};

// A fake database that honours the eq filters and records every table read.
const fakeDb = (tables) => {
  const reads = [];
  return {
    reads,
    from(table) {
      reads.push(table);
      const filters = [];
      const matching = () => (tables[table] || []).filter((row) => filters.every(([k, v]) => row[k] === v));
      const query = {
        select: () => query,
        order: () => query,
        eq: (key, value) => { filters.push([key, value]); return query; },
        maybeSingle: async () => ({ data: matching()[0] || null, error: null }),
        range: async (from, to) => ({ data: matching().slice(from, to + 1), error: null })
      };
      return query;
    }
  };
};

const links = [{ parent_id: 'parent-1', child_id: 'child-1' }, { parent_id: 'parent-2', child_id: 'child-2' }];
const learner = (grade = '9') => async (id) => ({ id, name: 'Amani', role: 'learner', grade });
const run = (rows, { grade, parentId = 'parent-1', childId = 'child-1' } = {}) => {
  const db = fakeDb({ parent_child_links: links, learner_node_answers: rows });
  return { db, result: getChildStuckLessons(parentId, childId, { db, findUser: learner(grade), now }) };
};

test("another parent's child is a 404 and no answers are loaded", async () => {
  const { db, result } = run([answer({ learner_id: 'child-2' })], { childId: 'child-2' });
  await assert.rejects(result, (error) => error.status === 404);
  assert.deepEqual(db.reads, ['parent_child_links']);
});

test('groups first-try mistakes, counts them and keeps the newest examples', async () => {
  const wrong = (mistake, extra) => answer({ mistake_id: mistake, failing_step_id: 'INT-9.01/s1', ...extra });
  const rows = [
    ...Array.from({ length: 6 }, (_, i) => wrong('INT-9.01/m1', { typed_answer: `a${i}`, answered_at: at(i), received_at: at(i) })),
    wrong('INT-9.01/m2', { result: 'close' }),
    wrong('INT-9.01/m2'),
    wrong('INT-9.01/m3'),
    wrong('INT-9.01/m4'),
    wrong(null),
    // a retry in the same showing, a probe and another child never count
    wrong('INT-9.01/m2', { question_id: 'again', answered_at: at(20), received_at: at(20) }),
    wrong('INT-9.01/m2', { question_id: 'again', answered_at: at(21), received_at: at(21) }),
    wrong('INT-9.01/m3', { slot: 'probe' }),
    wrong('INT-9.01/m3', { learner_id: 'child-2' }),
    answer({ result: 'correct' })
  ];
  const { lessons } = await run(rows).result;
  assert.equal(lessons.length, 1);
  const [lesson] = lessons;
  assert.equal(lesson.nodeId, 'INT-9.01');
  assert.deepEqual(Object.keys(lesson).sort(), ['mistakes', 'nodeId', 'tries', 'title'].sort());
  assert.deepEqual(lesson.tries, { total: 13 });
  assert.deepEqual(lesson.mistakes.map((m) => [m.mistakeId, m.count]), [
    ['INT-9.01/m1', 6], ['INT-9.01/m2', 3], ['INT-9.01/m3', 1]
  ]);
  assert.deepEqual(lesson.mistakes[0].examples.map((e) => e.typedAnswer), ['a5', 'a4', 'a3', 'a2', 'a1']);
  assert.deepEqual(Object.keys(lesson.mistakes[0].examples[0]).sort(), ['failingStepId', 'prompt', 'questionId', 'typedAnswer']);
});

test('a gap target gives the title, the stuck lesson gives the answers', async () => {
  const rows = [0, 1, 2].map((i) => answer({
    node_id: 'INT-9.01', session_id: `g${i}`, mistake_id: 'INT-9.01/m1', failing_step_id: 'INT-9.01/s1'
  }));
  const report = buildNodeParentReport(rows, { now, weekStart: new Date(BASE) });
  const gapName = report.families.flatMap((family) => family.gapSkills)[0];
  const { lessons } = await run(rows).result;
  assert.equal(lessons[0].title, gapName);
  assert.equal(lessons[0].nodeId, 'INT-9.01');
  assert.notEqual(lessons[0].title, 'Add and subtract integers without a number line');
  assert.equal(lessons[0].mistakes[0].count, 3);
});

test('outside Grades 7 to 9 there are no lessons and no answers are loaded', async () => {
  for (const grade of ['3', '10', '']) {
    const { db, result } = run([answer()], { grade });
    assert.deepEqual(await result, { lessons: [] });
    assert.deepEqual(db.reads, ['parent_child_links']);
  }
});
