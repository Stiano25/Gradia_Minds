import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const brainDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'concept-brain');
import { validate, loadData } from '../concept-brain/validate.js';
import { build } from '../concept-brain/build.js';
import * as brain from '../concept-brain/index.js';

const real = loadData(brainDir);
const copy = () => structuredClone(real);
const codes = (result) => result.errors.map((e) => e.code);
const sortEdges = (data) =>
  data.edges.sort((a, b) => (a.to < b.to ? -1 : a.to > b.to ? 1 : a.from < b.from ? -1 : a.from > b.from ? 1 : 0));

test('real concept brain data passes the validator', () => {
  const result = validate(copy());
  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
  assert.equal(result.summary.families, 29);
  assert.equal(result.summary.sourceNodes, 335);
});

test('schoolOrder is present, unique per grade, and level order is kept inside families', () => {
  const byGrade = new Map();
  const byFamGrade = new Map();
  for (const n of brain.allNodes()) {
    if (n.kind === 'root') continue;
    if (n.grade >= 7 && n.grade <= 9) {
      assert.ok(Number.isInteger(n.schoolOrder) && n.schoolOrder >= 1, `${n.id} needs a positive schoolOrder`);
      if (!byGrade.has(n.grade)) byGrade.set(n.grade, new Set());
      assert.ok(!byGrade.get(n.grade).has(n.schoolOrder), `${n.id}: duplicate schoolOrder ${n.schoolOrder} in grade ${n.grade}`);
      byGrade.get(n.grade).add(n.schoolOrder);
      const fg = `${n.familyId}|${n.grade}`;
      if (!byFamGrade.has(fg)) byFamGrade.set(fg, []);
      byFamGrade.get(fg).push(n);
    } else if (n.grade === 6) {
      assert.equal(n.schoolOrder, null, `${n.id}: refresher schoolOrder must be null`);
    }
  }
  for (const list of byFamGrade.values()) {
    const sorted = [...list].sort((a, b) => a.order - b.order);
    for (let i = 1; i < sorted.length; i++) {
      assert.ok(sorted[i - 1].schoolOrder < sorted[i].schoolOrder, `${sorted[i].id}: level order broken in ${sorted[i].familyId} grade ${sorted[i].grade}`);
    }
  }
});

test('schoolOrder follows KICD sub-strand order within a grade', () => {
  const byId = new Map(brain.allNodes().map((n) => [n.id, n]));
  // Grade 8: Integers is sub-strand 1.1, Fractions is 1.2.
  assert.ok(byId.get('INT-8.01').schoolOrder < byId.get('FRAC-8.01').schoolOrder);
});

test('the JSON files are exactly what build.js produces from the source', () => {
  const out = build();
  assert.deepEqual(out.errors, []);
  const json = (x) => JSON.stringify(x, null, 2) + '\n';
  const same = (file, value) => assert.equal(fs.readFileSync(path.join(brainDir, file), 'utf8'), json(value), `${file} is out of date, run npm run brain:build`);
  same('families.json', out.families);
  same('nodes.json', out.nodes);
  same('edges.json', out.edges);
  same('mistake-seeds.json', out.seeds);
  same('word-roles.json', out.roles);
});

test('validator rejects a mark colour below 3:1 contrast', () => {
  const d = copy();
  d.roles.find((r) => r.id === 'total-or-whole').markColour = '#E69F00';
  const r = validate(d);
  assert.equal(r.ok, false);
  assert.ok(codes(r).includes('word-roles'));
});

test('validator rejects a gap stub missing from the generated report', () => {
  const d = copy();
  d.gapReport = d.gapReport.replace(/^\| ROOT-[^\n]*\n/m, '');
  const r = validate(d);
  assert.equal(r.ok, false);
  assert.ok(codes(r).includes('gap-report'));
});

test('validator catches a cycle', () => {
  const d = copy();
  d.edges.push({ from: 'FRAC-7.03', to: 'FRAC-7.02', type: 'hard', note: null });
  sortEdges(d);
  const r = validate(d);
  assert.ok(codes(r).includes('cycle'));
  const cycle = r.errors.find((e) => e.code === 'cycle');
  assert.ok(cycle.message.includes('FRAC-7.02') && cycle.message.includes('FRAC-7.03'));
});

test('validator catches an orphan and an unreachable node', () => {
  const d = copy();
  d.edges = d.edges.filter((e) => !(e.to === 'FRAC-7.03' && e.type === 'hard'));
  const r = validate(d);
  assert.ok(r.errors.some((e) => e.code === 'orphan' && e.ids.includes('FRAC-7.03')));
  assert.ok(r.errors.some((e) => e.code === 'unreachable' && e.ids.includes('FRAC-7.03')));
});

test('validator catches an edge with a missing endpoint', () => {
  const d = copy();
  d.edges.push({ from: 'NOPE-1.01', to: 'FRAC-7.01', type: 'hard', note: null });
  sortEdges(d);
  const r = validate(d);
  assert.ok(r.errors.some((e) => e.code === 'edge-endpoint' && e.ids.includes('NOPE-1.01')));
});

test('validator catches a grade-descending hard edge', () => {
  const d = copy();
  d.edges.push({ from: 'INT-9.04', to: 'WHL-7.01', type: 'hard', note: null });
  sortEdges(d);
  const r = validate(d);
  assert.ok(r.errors.some((e) => e.code === 'rising' && e.ids.includes('INT-9.04') && e.ids.includes('WHL-7.01')));
});

test('validator catches a mistake seed that points at a missing node', () => {
  const d = copy();
  d.seeds[0].reveals = ['FRAC-9.99'];
  const r = validate(d);
  assert.ok(r.errors.some((e) => e.code === 'seed-target' && e.ids.includes('FRAC-9.99')));
});

test('validator catches a duplicate node id', () => {
  const d = copy();
  d.nodes.push(structuredClone(d.nodes[0]));
  const r = validate(d);
  assert.ok(r.errors.some((e) => e.code === 'duplicate-id' && e.ids.includes(d.nodes[0].id)));
});

test('validator catches a band total outside 12-15', () => {
  const d = copy();
  d.nodes[1].bands = { easy: 10, standard: 10, exam: 10 };
  const r = validate(d);
  assert.ok(r.errors.some((e) => e.code === 'bands' && e.ids.includes(d.nodes[1].id)));
});

test('validator catches a ladder that no longer matches the source', () => {
  const d = copy();
  d.nodes.find((n) => n.id === 'WHL-7.02').name = 'Something else';
  const r = validate(d);
  assert.ok(r.errors.some((e) => e.code === 'source-mismatch' && e.ids.includes('WHL-7.02')));
});

test('index: nodes, families and ladders', () => {
  assert.equal(brain.getNode('POW-9.04').name, 'Law: multiply same base, add indices');
  assert.equal(brain.getNode('NOPE-1.01'), null);
  assert.equal(brain.getFamily('POW').name, 'Powers and roots');
  assert.equal(brain.getFamily('NOPE'), null);
  const dec = brain.ladder('DEC');
  assert.equal(dec[0].id, 'DEC-R.01');
  assert.equal(dec.length, 13);
  assert.equal(brain.ladder('POW').length, 17);
});

test('index: prerequisites and dependents', () => {
  const hard = brain.prerequisites('POW-9.05', { type: 'hard' });
  assert.ok(hard.some((e) => e.from === 'POW-9.03'));
  assert.ok(hard.every((e) => e.type === 'hard' && e.to === 'POW-9.05'));
  const soft = brain.prerequisites('POW-9.05', { type: 'soft' });
  assert.ok(soft.every((e) => e.type === 'soft'));
  assert.equal(hard.length + soft.length, brain.prerequisites('POW-9.05').length);
  assert.ok(brain.dependents('POW-9.03').some((e) => e.to === 'POW-9.04'));
});

test('index: allPrerequisites is hard only and in topological order', () => {
  const all = brain.allPrerequisites('POW-9.06');
  assert.ok(all.includes('POW-9.04') && all.includes('POW-9.03') && all.includes('POW-7.01'));
  assert.ok(!all.includes('POW-9.06'));
  const pos = new Map(all.map((id, i) => [id, i]));
  for (const id of all) {
    for (const e of brain.prerequisites(id, { type: 'hard' })) {
      assert.ok(pos.has(e.from), `${e.from} is a hard prerequisite of ${id} but is missing`);
      assert.ok(pos.get(e.from) < pos.get(id), `${e.from} must come before ${id}`);
    }
  }
  assert.equal(new Set(all).size, all.length);
});

test('index: stepDownPath is nearest first', () => {
  const path1 = brain.stepDownPath('POW-9.04');
  assert.equal(path1[0], 'POW-9.03');
  assert.deepEqual(new Set(path1), new Set(brain.allPrerequisites('POW-9.04')));
  assert.equal(path1.indexOf('POW-9.03') < path1.indexOf('POW-7.01'), true);
});

test('index: seeds and word roles', () => {
  assert.equal(brain.mistakeSeeds('POW').length, 4);
  assert.deepEqual(brain.mistakeSeeds('POW')[0].reveals, ['POW-9.03', 'POW-7.01']);
  assert.equal(brain.wordRoles().length, 7);
  assert.equal(brain.wordRoles()[0].colour, '#D55E00');
});

test('index: returned data cannot be changed by callers', () => {
  const n = brain.getNode('POW-9.04');
  assert.throws(() => {
    n.name = 'changed';
  });
  const roles = brain.wordRoles();
  roles.pop();
  assert.equal(brain.wordRoles().length, 7);
});
