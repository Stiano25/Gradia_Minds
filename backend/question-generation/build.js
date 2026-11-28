// Builds pools/<NODE>.json for every template module in templates/. Deterministic.
// Run from backend/: npm run questions:build [-- NODE-ID ...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildPool } from './lib/engine.js';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const BRAIN = path.join(DIR, '..', 'concept-brain');

export async function loadModules() {
  const files = fs.readdirSync(path.join(DIR, 'templates')).filter((f) => f.endsWith('.js')).sort();
  const mods = [];
  for (const f of files) mods.push((await import(pathToFileURL(path.join(DIR, 'templates', f)).href)).default);
  return mods;
}

export async function buildAll(only = []) {
  const nodes = JSON.parse(fs.readFileSync(path.join(BRAIN, 'nodes.json'), 'utf8'));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const out = [];
  for (const mod of await loadModules()) {
    if (mod.pending) continue; // lesson-generated module with no templates yet: no pool
    if (only.length && !only.includes(mod.nodeId)) continue;
    const node = byId.get(mod.nodeId);
    if (!node) throw new Error(`${mod.nodeId} is not in nodes.json`);
    out.push(buildPool(mod, node));
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2);
  for (const pool of await buildAll(only)) {
    fs.writeFileSync(path.join(DIR, 'pools', `${pool.nodeId}.json`), JSON.stringify(pool, null, 2) + '\n');
    console.log(`${pool.nodeId}: ${pool.questions.length} questions`);
  }
}
