import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateAll, validatePool, loadBrain } from '../question-generation/validate.js';
import { buildAll, loadModules } from '../question-generation/build.js';
import { mark, mono, rat, primes, list, equal, parseRat, acceptedForms } from '../question-generation/lib/answers.js';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'question-generation');

test('every question pool passes the validator', async () => {
  const r = await validateAll();
  assert.deepEqual(r.errors, []);
  assert.ok(r.nodes.length >= 6);
});

test('pool files are exactly what build.js produces (deterministic)', async () => {
  for (const pool of await buildAll()) {
    const onDisk = fs.readFileSync(path.join(dir, 'pools', `${pool.nodeId}.json`), 'utf8');
    assert.equal(onDisk, JSON.stringify(pool, null, 2) + '\n', `${pool.nodeId} pool is out of date, run npm run questions:build`);
  }
});

test('validator catches a tampered answer and an unknown node id', async () => {
  const mods = await loadModules();
  const mod = mods.find((m) => m.nodeId === 'POW-9.04');
  const brain = loadBrain();
  const pool = JSON.parse(fs.readFileSync(path.join(dir, 'pools', 'POW-9.04.json'), 'utf8'));
  assert.deepEqual(validatePool(pool, mod, brain, null).errors, []);

  const bad = structuredClone(pool);
  bad.questions[0].parts[0].answer.value = primes({ 3: 99 });
  assert.ok(validatePool(bad, mod, brain, null).errors.some((e) => e.code === 'recompute-mismatch'));

  const badId = structuredClone(pool);
  badId.mistakes[0].reveals = ['NOPE-1.01'];
  assert.ok(validatePool(badId, mod, brain, null).errors.some((e) => e.code === 'reveal-id'));
});

test('marking: accepted forms, nudge for p7, mistake detection', () => {
  const p7 = mono(1, { p: 7 });
  assert.equal(mark(p7, 'p^7').verdict, 'correct');
  assert.equal(mark(p7, 'p⁷').verdict, 'correct');
  assert.equal(mark(p7, 'p7').verdict, 'nudge');
  assert.equal(mark(p7, 'p^12', [{ value: mono(1, { p: 12 }), mistakeId: 'x/m1' }]).mistakeId, 'x/m1');
  const f = rat(17, 12);
  for (const s of ['17/12', '1 5/12', '1.4166']) assert.equal(mark(f, s).verdict, s === '1.4166' ? 'wrong' : 'correct');
  assert.equal(mark(rat(42), '−42').verdict, 'wrong');
  assert.equal(mark(rat(-42), '−42').verdict, 'correct');
  assert.equal(mark(rat(42), '+42').verdict, 'correct');
  assert.equal(mark(list(rat(36), rat(48)), ['36', '48']).verdict, 'correct');
  assert.equal(mark(list(rat(36), rat(48)), ['48', '36']).verdict, 'wrong');
  assert.equal(mark(rat(42, 1000), '0.0420').verdict, 'correct');
  assert.ok(equal(parseRat('0.042'), rat(42, 1000)));
  assert.ok(acceptedForms(primes({ 2: 2, 3: 2 })).includes('2^2 × 3^2'));
});
