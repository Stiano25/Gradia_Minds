// Checks the "steps" labels on teaching screens (used by "Show me step N").
// "steps" is the screen's own step; "stepsInExample" is the fallback, a worked example that shows
// a step on its own button when no screen is labelled with it.
// Fails on a label that is not one of the lesson's steps; lists steps that no screen teaches.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'frontend', 'public', 'player-data');

export function checkStepLabels(dir = DIR) {
  const unknown = [];
  const uncovered = [];
  let lessons = 0;
  let complete = 0;
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
    const node = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (!node.iDoScreens) continue;
    lessons++;
    const ids = new Set(node.steps.map((s) => s.id.split('/')[1]));
    const seen = new Set();
    node.iDoScreens.forEach((sc, i) => [...(sc.steps || []), ...(sc.stepsInExample || [])].forEach((id) => {
      if (ids.has(id)) seen.add(id);
      else unknown.push(`${node.nodeId} screen ${i + 1}: ${id}`);
    }));
    const missing = node.steps.filter((s) => !seen.has(s.id.split('/')[1]));
    if (!missing.length) complete++;
    missing.forEach((s) => uncovered.push(`${s.id}: ${s.label}`));
  }
  return { lessons, complete, unknown, uncovered };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = checkStepLabels();
  console.log(`${r.complete} of ${r.lessons} lessons have a teaching screen for every step.`);
  console.log(`\nSteps with no teaching screen (${r.uncovered.length}):\n${r.uncovered.join('\n')}`);
  if (r.unknown.length) {
    console.error(`\nLabels that are not a step of the lesson:\n${r.unknown.join('\n')}`);
    process.exit(1);
  }
}
