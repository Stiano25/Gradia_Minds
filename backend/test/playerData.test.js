// Checks every exported player-data file for content a learner could not answer on a phone.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const DIR = new URL('../../frontend/public/player-data/', import.meta.url);
const bundles = fs.readdirSync(DIR)
  .filter((f) => f.endsWith('.json') && f !== 'index.json')
  .map((f) => [f, JSON.parse(fs.readFileSync(new URL(f, DIR), 'utf8'))]);

// Band questions plus the parts kept beside a band.
const bandQuestions = (b) => [...Object.values(b.bands).flat(), ...Object.values(b.partners ?? {}).flat()];
const items = (b) => [b.youDoCheck, ...b.weDo, ...bandQuestions(b)];
const wrapped = (s) => /^\s*["“][^"“”]*["”][.?!]?\s*$/.test(s);
const failures = (check) => bundles.flatMap(([f, b]) => check(b).map((x) => `${f}: ${x}`));

test('player data: there are files to check', () => {
  assert.ok(bundles.length >= 82);
});

test('player data: no prompt or check question is wholly wrapped in quotes', () => {
  const screens = (o, out = []) => {
    if (o && typeof o === 'object') {
      if (typeof o.check?.question === 'string') out.push(o.check.question);
      Object.values(o).forEach((v) => screens(v, out));
    }
    return out;
  };
  assert.deepEqual(failures((b) => [...items(b).map((q) => q.prompt), ...screens(b)].filter(wrapped)), []);
});

test('player data: no prompt prints an answer', () => {
  assert.deepEqual(failures((b) => items(b).filter((q) => /Answer:/.test(q.prompt)).map((q) => q.prompt)), []);
});

test('player data: every part of a question is there, and later parts carry the earlier ones', () => {
  assert.deepEqual(failures((b) => Object.keys(b.bands).flatMap((band) => {
    const groups = new Map();
    for (const q of [...b.bands[band], ...(b.partners?.[band] ?? [])]) if (q.group) groups.set(q.group, [...(groups.get(q.group) ?? []), q]);
    return [...groups].filter(([, parts]) => {
      parts.sort((x, y) => x.part - y.part);
      return !parts.every((q, i) => q.part === i + 1 && q.parts === parts.length && (q.earlier?.length ?? 0) === i
        && (q.earlier ?? []).every((e, j) => e.answer === parts[j].answer && parts[j].prompt.includes(e.prompt.slice(0, 20))));
    }).map(([g]) => `${band} ${g}`);
  })), []);
});

test('player data: an answer with a unit word also accepts the bare number', () => {
  const unit = /^(-?\d[\d,]*(?:\.\d+)?(?:\/\d+|\s+\d+\/\d+)?)\s+[A-Za-z]{2,}(?:\s+per\s+[A-Za-z]+)?$/;
  assert.deepEqual(failures((b) => items(b)
    .filter((q) => { const m = unit.exec(q.answer ?? ''); return m && !q.accepted.includes(m[1].replace(/,/g, '')); })
    .map((q) => q.answer)), []);
});

test('player data: nothing asks for one number in each box', () => {
  assert.deepEqual(bundles.filter(([, b]) => /(in each box|in each of the boxes)/i.test(JSON.stringify(b))).map(([f]) => f), []);
});

test('player data: why lines fit on the sheet', () => {
  assert.deepEqual(failures((b) => bandQuestions(b).flatMap((q) => Object.values(q.whys ?? {}).filter((w) => w.length > 120))), []);
});

test('no practice question prints its own answer', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const dir = new URL('../../frontend/public/player-data/', import.meta.url);
  for (const file of readdirSync(dir)) {
    if (file === 'index.json' || !file.endsWith('.json')) continue;
    const node = JSON.parse(readFileSync(new URL(file, dir), 'utf8'));
    for (const item of [node.youDoCheck, ...node.weDo]) {
      if (/Answer:/.test(item.prompt)) throw new Error(`${file}: ${item.prompt}`);
    }
  }
});
