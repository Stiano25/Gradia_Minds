// Prints every step of the six pilot lessons with its "why" line filled from real questions.
// For each step it shows up to 4 questions whose FIRST distractor has failingStep = that step,
// each with its prompt on the line above the filled why line. Run from backend/: npm run why:preview
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(DIR, '..', '..', 'frontend', 'public', 'player-data');
const NODES = ['WHL-7.15', 'FRAC-7.02', 'DEC-7.03', 'INT-9.02', 'POW-9.04', 'RATIO-8.05'];
const BANDS = ['easy', 'standard', 'exam'];

function fill(why, q) {
  return String(why)
    .replace(/\{n([1-4])\}/g, (_, k) => (q.numbers && q.numbers[Number(k) - 1] !== undefined ? q.numbers[Number(k) - 1] : `{n${k}}`))
    .replace(/\{answer\}/g, q.answer);
}

for (const nodeId of NODES) {
  const file = path.join(OUT, `${nodeId}.json`);
  if (!fs.existsSync(file)) {
    console.log(`${nodeId}: no player-data file (run npm run player:export first)`);
    continue;
  }
  const bundle = JSON.parse(fs.readFileSync(file, 'utf8'));
  console.log(`\n${nodeId} — ${bundle.title}`);
  for (const step of bundle.steps) {
    console.log(`\n  ${step.id} · ${step.label}`);
    if (!step.why) {
      console.log('    (no why line)');
      continue;
    }
    const examples = [];
    for (const band of BANDS) {
      for (const q of bundle.bands[band] || []) {
        if (examples.length >= 4) break;
        if (q.distractors[0]?.failingStep !== step.id) continue;
        if (examples.some((e) => e.prompt === q.prompt)) continue;
        examples.push(q);
      }
      if (examples.length >= 4) break;
    }
    if (!examples.length) {
      console.log('    (no question has this step as its first failing step)');
      continue;
    }
    for (const q of examples) {
      console.log(`    ${q.prompt.replace(/\n/g, ' ')}`);
      console.log(`    -> ${fill(step.why, q)}`);
    }
  }
}
