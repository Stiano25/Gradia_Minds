// Read-only. Counts question parts whose per-step `why` lines are partial or empty.
// Run from backend/: node scripts/count-missing-why.js [--list] [--all-steps] [--node=RATIO-8.01]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'question-generation', 'pools');
const list = process.argv.includes('--list');
const strict = process.argv.includes('--all-steps'); // expect every step of the node, not just failing ones
const only = (process.argv.find((a) => a.startsWith('--node=')) || '').slice(7);
let parts = 0, full = 0, partial = 0, empty = 0;
const perNode = {};
for (const f of fs.readdirSync(DIR).filter((n) => n.endsWith('.json')).sort()) {
  const pool = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
  if (only && pool.nodeId !== only) continue;
  for (const q of pool.questions || []) {
    (q.parts || []).forEach((p, i) => {
      parts++;
      const have = Object.keys(p.why || {}).filter((k) => (p.why[k] || '').trim());
      // Steps this part is expected to cover: the steps its own distractors can fail on, plus any it already has.
      const want = new Set(strict ? pool.steps : [...have, ...(p.distractors || []).map((d) => d.failingStep).filter(Boolean)]);
      const missing = [...want].filter((s) => !have.includes(s));
      const kind = have.length === 0 ? 'empty' : missing.length ? 'partial' : 'full';
      if (kind === 'full') full++; else if (kind === 'partial') partial++; else empty++;
      if (kind !== 'full') {
        const n = (perNode[pool.nodeId] ||= { partial: 0, empty: 0 });
        n[kind]++;
        if (list) console.log(`${q.id}\tpart ${i}\t${kind}\tmissing: ${missing.join(', ') || '(all steps)'}`);
      }
    });
  }
}
console.log(`parts ${parts}, full ${full}, partial ${partial}, empty ${empty}`);
if (!list) for (const [k, v] of Object.entries(perNode)) console.log(k, v);
