// Writes the "Show me" breakdowns: frontend/public/player-data/breakdowns/<NODE>.json.
// Run from backend/: npm run breakdowns:build [-- NODE-ID ...]
// Only breakdowns that pass the independent checker are written.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadModules } from './build.js';
import { freshQuestions } from './lib/engine.js';
import { shownAnswer } from './export-player.js';
import { checkBreakdown, servedQuestions, breakdownText, factsFor, PLAYER, OUT } from './breakdowns-check.js';
import { settle } from './breakdowns/settle.js';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const RECIPES = path.join(DIR, 'breakdowns');
const BANDS = ['easy', 'standard', 'exam'];
const onceLabelled = (s) => s.replace(/(\([a-h]\))(?: \1)+/g, '$1'); // as export-player.js does

// The template question behind a served one, or a reason why it cannot be recovered.
function recover(mod, band, q) {
  const m = /\/f(\d+)-\d+(?:\.(\d+))?$/.exec(q.id);
  if (!m) return { why: 'id has no salt' };
  const [built] = freshQuestions(mod, null, band, 1, Number(m[1]));
  const index = m[2] ? Number(m[2]) - 1 : 0;
  const part = built?.parts[index];
  if (!part) return { why: 'no such part' };
  const own = onceLabelled(`${part.label ? part.label + ' ' : ''}${part.prompt}`);
  const prompt = [...(built.stem ? [onceLabelled(built.stem)] : []), own].join('\n');
  if (prompt !== q.prompt || shownAnswer(part.prompt, part.answer.display) !== q.answer) return { why: 'the rebuilt question differs from the served one' };
  return { built, index, template: mod.templates.find((t) => t.id === built.templateId) };
}

const only = process.argv.slice(2);
const recipes = fs.readdirSync(RECIPES).filter((f) => !['lib.js', 'settle.js', 'whl-lib.js', 'pow-lib.js', 'pow-root.js'].includes(f) && f.endsWith('.js')).sort();
const mods = await loadModules();
fs.mkdirSync(OUT, { recursive: true });

for (const file of recipes) {
  const recipe = (await import(pathToFileURL(path.join(RECIPES, file)).href)).default;
  const node = recipe.nodeId;
  if (only.length && !only.includes(node)) continue;
  const mod = mods.find((m) => m.nodeId === node);
  const bundle = JSON.parse(fs.readFileSync(path.join(PLAYER, `${node}.json`), 'utf8'));
  const q = {};
  const fails = [];
  let served = 0;
  for (const { band, question } of servedQuestions(bundle, BANDS)) {
    served++;
    const fail = (why) => fails.push({ template: question.templateId, id: `${band}|${question.id}`, why });
    const got = recover(mod, band, question);
    if (got.why) { fail(got.why); continue; }
    let bd;
    try {
      bd = recipe.build({ template: got.template, params: got.built.params, part: question, index: got.index, text: breakdownText(question.prompt) });
    } catch (e) { fail(`recipe: ${e.message}`); continue; }
    if (!bd) { fail('no recipe for this question'); continue; }
    settle(bd, question, recipe.steps);
    const errors = checkBreakdown(bd, factsFor(question, recipe.steps));
    if (errors.length) { fail(errors.join('; ')); continue; }
    q[`${band}|${question.id}`] = bd;
  }
  settle(recipe.example, null, recipe.steps);
  const exampleErrors = checkBreakdown(recipe.example, { answer: recipe.example.ans, steps: recipe.steps });
  if (exampleErrors.length) throw new Error(`${node} example: ${exampleErrors.join('; ')}`);
  const target = path.join(OUT, `${node}.json`);
  fs.writeFileSync(target, JSON.stringify({ node, steps: recipe.steps, example: recipe.example, q }));
  console.log(`${node}: served ${served}, written ${Object.keys(q).length}, failed ${fails.length}, ${fs.statSync(target).size} bytes`);
  const byTemplate = new Map();
  for (const f of fails) byTemplate.set(f.template, [...(byTemplate.get(f.template) || []), f]);
  for (const [t, list] of byTemplate) {
    console.log(`  ${t}: ${list.length} failed`);
    for (const why of new Set(list.map((f) => f.why))) console.log(`    ${list.find((f) => f.why === why).id}: ${why}`);
  }
}
