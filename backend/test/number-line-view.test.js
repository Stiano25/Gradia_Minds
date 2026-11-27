import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const seeded = (seed) => {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
};

/** Compile the app's number-line view logic (and the method list) from TypeScript, once. */
const load = async () => {
  let ts;
  try {
    ts = (await import(pathToFileURL(join(here, '../../frontend/node_modules/typescript/lib/typescript.js')).href)).default;
  } catch {
    return null;
  }
  const dir = mkdtempSync(join(tmpdir(), 'line-view-'));
  const compile = (rel, name, fix) => {
    const src = readFileSync(join(here, `../../frontend/src/engine/${rel}.ts`), 'utf8');
    let out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
    if (fix) out = out.replace(/from '\.\/jumpBackToTen'/g, "from './jumpBackToTen.mjs'");
    writeFileSync(join(dir, `${name}.mjs`), out);
  };
  compile('methods/jumpBackToTen', 'jumpBackToTen', false);
  compile('methods/index', 'index', true);
  compile('tools/lineView', 'lineView', false);
  const methods = await import(pathToFileURL(join(dir, 'index.mjs')).href);
  const view = await import(pathToFileURL(join(dir, 'lineView.mjs')).href);
  return { dir, methods, view };
};

const EXAMPLES = [
  { label: '12 - 5', method: 'jump_back_to_ten', n: { a: 12, b: 5 } },
  { label: '12 - 5 (count back)', method: 'count_back', n: { a: 12, b: 5 } },
  { label: '27 + 5', method: 'jump_forward_to_ten', n: { a: 27, b: 5 } },
  { label: '347 + 8', method: 'count_on', n: { a: 347, b: 8 } },
  { label: '345 + 32', method: 'add_tens_ones', n: { a: 345, b: 32 } },
  { label: '762 - 41', method: 'sub_tens_ones', n: { a: 762, b: 41 } },
  { label: '76 - 32', method: 'sub_tens_ones', n: { a: 76, b: 32 } },
  { label: '26 + ? = 53', method: 'count_up_missing', n: { a: 26, b: 53 } },
  { label: 'skip count by 100', method: 'skip_count', n: { a: 100, b: 100, count: 5 } },
  { label: 'skip count by 2 from 0', method: 'skip_count', n: { a: 0, b: 2, count: 8 } },
];

/** The properties every view must have. */
const checkViews = (L, m, n, label) => {
  const stages = m.stages(n);
  const plan = m.steps(n);
  const { views, stageView } = L.view.buildViews(stages);
  assert.equal(stageView.length, stages.length, `${label}: a view for every stage`);
  views.forEach((v, vi) => {
    assert.ok(v.ticks.length >= 2, `${label}: view ${vi} has ticks`);
    assert.ok(v.ticks[0] >= 0, `${label}: no negative ticks`);
    assert.equal(v.min, v.ticks[0]);
    assert.equal(v.max, v.ticks[v.ticks.length - 1]);
    for (let k = 1; k < v.ticks.length; k++) assert.equal(v.ticks[k] - v.ticks[k - 1], v.spacing, `${label}: view ${vi} evenly spaced`);
    if (v.spacing === 1) assert.ok(v.ticks.length <= 21, `${label}: unit view ${vi} has ${v.ticks.length} ticks`);
  });
  // every landing (and the start of each stage) is a tick in the view of its stage
  let hop = 0;
  stages.forEach((s, si) => {
    const v = views[stageView[si]];
    assert.ok(v.ticks.includes(s.from), `${label}: stage ${si} start ${s.from} is a tick`);
    for (let k = 0; k < s.hops; k++, hop++) {
      assert.ok(v.ticks.includes(plan[hop].to), `${label}: hop to ${plan[hop].to} is a tick of view ${stageView[si]}`);
      assert.ok(v.ticks.includes(plan[hop].from), `${label}: hop from ${plan[hop].from} is a tick`);
    }
  });
  return { views, stageView, stages };
};

test('number line views: ticks are evenly spaced, every landing is a tick, unit views stay small', async (t) => {
  const L = await load();
  if (!L) return t.skip('typescript is not installed in frontend/node_modules');
  try {
    for (const ex of EXAMPLES) checkViews(L, L.methods.getMethod(ex.method), ex.n, ex.label);
  } finally {
    rmSync(L.dir, { recursive: true, force: true });
  }
});

test('number line views: the shapes the child sees', async (t) => {
  const L = await load();
  if (!L) return t.skip('typescript is not installed in frontend/node_modules');
  try {
    const get = (label) => {
      const ex = EXAMPLES.find((e) => e.label === label);
      return checkViews(L, L.methods.getMethod(ex.method), ex.n, label);
    };
    // Unit hops: one small window, every number
    let r = get('347 + 8');
    assert.equal(r.views.length, 1);
    assert.deepEqual(r.views[0].ticks.slice(0, 3), [345, 346, 347]);
    assert.ok(r.views[0].ticks.includes(355));
    r = get('12 - 5');
    assert.equal(r.views.length, 1);
    assert.ok(r.views[0].ticks.includes(7) && r.views[0].ticks.includes(12));

    // Tens then ones: tens ticks anchored on the start, then a zoom into the last ten
    r = get('345 + 32');
    assert.equal(r.views.length, 2);
    assert.equal(r.views[0].spacing, 10);
    for (const v of [345, 355, 365, 375]) assert.ok(r.views[0].ticks.includes(v), `tens view has ${v}`);
    assert.equal(r.views[1].spacing, 1);
    for (let v = 375; v <= 385; v++) assert.ok(r.views[1].ticks.includes(v), `ones view has ${v}`);
    assert.deepEqual(r.stageView, [0, 1]);

    r = get('762 - 41');
    assert.equal(r.views.length, 2);
    for (const v of [762, 752, 742, 732, 722]) assert.ok(r.views[0].ticks.includes(v));
    for (let v = 712; v <= 722; v++) assert.ok(r.views[1].ticks.includes(v), `ones view has ${v}`);

    r = get('76 - 32');
    assert.equal(r.views.length, 2);
    for (const v of [76, 66, 56, 46]) assert.ok(r.views[0].ticks.includes(v));
    for (let v = 36; v <= 46; v++) assert.ok(r.views[1].ticks.includes(v));

    // Ones, tens, ones
    r = get('26 + ? = 53');
    assert.equal(r.views.length, 3);
    assert.deepEqual(r.views.map((v) => v.spacing), [1, 10, 1]);
    assert.deepEqual(r.stageView, [0, 1, 2]);
    for (let v = 50; v <= 60; v++) assert.ok(r.views[2].ticks.includes(v), `last ten has ${v}`);

    // Skip counting: ticks at the step size
    r = get('skip count by 100');
    assert.equal(r.views.length, 1);
    assert.equal(r.views[0].spacing, 100);
    assert.deepEqual(r.views[0].ticks, [0, 100, 200, 300, 400, 500, 600, 700]);
  } finally {
    rmSync(L.dir, { recursive: true, force: true });
  }
});

test('number line views: hold for every method and random numbers of every grade', async (t) => {
  const L = await load();
  if (!L) return t.skip('typescript is not installed in frontend/node_modules');
  try {
    for (const m of L.methods.METHODS) {
      if (!m.stages) continue;
      for (const g of [1, 2, 3]) {
        if (!m.grades.includes(g)) continue;
        const rand = seeded(7 + g + m.id.length);
        for (let k = 0; k < 150; k++) checkViews(L, m, m.random(g, rand), `${m.id} grade ${g}`);
      }
    }
  } finally {
    rmSync(L.dir, { recursive: true, force: true });
  }
});
