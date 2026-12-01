// Reads the committed player-data bundles and writes
// backend/learner/data/mistake-prereqs.json: { "<mistake id>": "<prereqNodeId>" }
// for every mistake whose prereqNodeId is not null, sorted by key, same
// formatting each run. Run from backend/: npm run player:export-mistakes.
// (Only reads the existing player-data files; no database.)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const PLAYER_DATA = path.join(DIR, '..', '..', 'frontend', 'public', 'player-data');
const OUT = path.join(DIR, '..', 'learner', 'data', 'mistake-prereqs.json');

const index = JSON.parse(fs.readFileSync(path.join(PLAYER_DATA, 'index.json'), 'utf8'));
const map = {};
for (const entry of index) {
  const bundle = JSON.parse(fs.readFileSync(path.join(PLAYER_DATA, `${entry.nodeId}.json`), 'utf8'));
  for (const mistake of bundle.mistakes || []) {
    if (mistake.prereqNodeId != null) map[mistake.id] = mistake.prereqNodeId;
  }
}
const sorted = Object.fromEntries(Object.entries(map).sort(([a], [b]) => a.localeCompare(b)));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`Wrote ${Object.keys(sorted).length} mistake -> prerequisite links to ${OUT}`);
