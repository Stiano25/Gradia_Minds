// Turns lessons/<NODE>.md into question-generation/templates/<NODE>.js (pending modules: steps, step boxes,
// mistake map; no templates yet). Deterministic.
//   node concept-brain/lessons/build-modules.js            write modules
//   node concept-brain/lessons/build-modules.js --check    exit 1 if a module on disk differs
// A module without `pending: true` (the hand-written gold modules) is never overwritten.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LESSONS_DIR, lessonFiles, splitLesson, stepRows, mistakeRows, revealTokens, looksLikeId } from './lib/parse.js';

const HERE = fileURLToPath(import.meta.url);
export const TEMPLATES_DIR = path.join(LESSONS_DIR, '..', '..', 'question-generation', 'templates');
const PENDING_RE = /["']?pending["']?\s*:\s*true/;

export function moduleDataFromText(text, nodeId) {
  const { sections } = splitLesson(text);
  const step = sections.find((s) => s.name === 'Step boxes');
  const map = sections.find((s) => s.name === 'Mistake map');
  if (!step) throw new Error(`${nodeId}: lesson has no "Step boxes" section`);
  if (!map) throw new Error(`${nodeId}: lesson has no "Mistake map" section`);
  const rows = stepRows(step);
  const mistakes = {};
  for (const r of mistakeRows(nodeId, map)) {
    mistakes[r.id] = {
      id: r.id,
      did: r.did,
      step: r.step,
      reveals: revealTokens(r.revealCell).filter(looksLikeId),
      feedback: r.feedback,
    };
  }
  return {
    nodeId,
    pending: true,
    source: 'lesson',
    steps: rows.map((r) => r.id),
    stepBoxes: rows.map((r) => ({ id: r.id, text: r.text, stepDown: r.stepDown })),
    mistakes,
    templates: [],
  };
}

export function moduleSource(data) {
  return `// ${data.nodeId}: generated from concept-brain/lessons/${data.nodeId}.md by build-modules.js. Do not edit by hand.\n`
    + `export default ${JSON.stringify(data, null, 2)};\n`;
}

export function generateFromText(text, nodeId) {
  return moduleSource(moduleDataFromText(text, nodeId));
}

export function lessonPath(nodeId) {
  return path.join(LESSONS_DIR, `${nodeId}.md`);
}

// Source text of the module that lessons/<nodeId>.md would generate. Throws when the lesson file is missing.
export function generateModule(nodeId) {
  return generateFromText(fs.readFileSync(lessonPath(nodeId), 'utf8'), nodeId);
}

function main() {
  const check = process.argv.includes('--check');
  let bad = 0;
  for (const f of lessonFiles()) {
    const id = f.replace(/\.md$/, '');
    const target = path.join(TEMPLATES_DIR, `${id}.js`);
    const onDisk = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
    if (onDisk !== null && !PENDING_RE.test(onDisk)) {
      console.log(`skip  ${id}: module is hand-written (no pending: true)`);
      continue;
    }
    let want;
    try { want = generateModule(id); } catch (e) { console.log(`ERROR ${id}: ${e.message}`); bad++; continue; }
    if (check) {
      if (onDisk !== want) { console.log(`DIFF  ${id}: module is ${onDisk === null ? 'missing' : 'out of date'}`); bad++; }
    } else if (onDisk !== want) {
      fs.writeFileSync(target, want);
      console.log(`wrote ${id}`);
    }
  }
  console.log(check ? (bad ? `FAILED: ${bad} module(s) differ` : 'OK: modules are up to date') : (bad ? `FAILED: ${bad} error(s)` : 'done'));
  process.exit(bad ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === HERE) main();
