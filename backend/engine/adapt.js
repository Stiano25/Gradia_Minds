/**
 * Adapts the engine plan to one child when a lesson opens. Pure: no database, never mutates its input.
 * Per outcome with a practice pool, picks a band ('support' | 'core' | 'stretch') from the child's
 * mastery row, rebuilds the "Your turn" items from the pool, and prepares an easier "rescue" pair.
 */
import { outcomeKey } from '../utils/outcomeKey.js';

const SUPPORT_BELOW = 0.4;
const STRETCH_FROM = 0.85;
const STRETCH_MIN_OBSERVATIONS = 4;
const SUPPORT_TRIES = 3;
const STRETCH_TRIES = 2;

export const bandFor = (row) => {
  if (!row) return 'core';
  const p = Number(row.bktPKnow);
  const n = Number(row.bktNObservations);
  if (row.status === 'struggling' || row.status === 'scaffolding') return 'support';
  if (Number.isFinite(p) && row.bktPKnow != null) {
    if (p < SUPPORT_BELOW) return 'support';
    if (p >= STRETCH_FROM && Number.isFinite(n) && n >= STRETCH_MIN_OBSERVATIONS) return 'stretch';
  }
  return 'core';
};

const poolId = (o, k) => `eng-${o + 1}-pool-${k + 1}`;

/** Indices into pool.sets for the given levels, in order, de-duplicated. */
const indicesByLevel = (sets, levels) => {
  const out = [];
  for (const level of levels) sets.forEach((s, k) => { if (s?.level === level && !out.includes(k)) out.push(k); });
  return out;
};

export const adaptEnginePlan = (engine, masteryRows, { gradeNumber } = {}) => {
  try {
    if (!engine || typeof engine !== 'object' || !Array.isArray(engine.items)) return engine;
    if (!engine.pools || typeof engine.pools !== 'object' || !Object.keys(engine.pools).length) return engine;
    const rows = new Map();
    for (const r of Array.isArray(masteryRows) ? masteryRows : []) {
      if (r?.learningOutcomeKey && !rows.has(r.learningOutcomeKey)) rows.set(r.learningOutcomeKey, r);
    }

    let items = engine.items;
    const rescue = {};
    const adapt = {};

    for (const pool of Object.values(engine.pools)) {
      const o = Number(pool?.outcomeIndex);
      if (!Number.isInteger(o) || !Array.isArray(pool.sets) || !pool.sets.length) continue;
      const mine = items.filter((it) => it?.outcomeIndex === o && it.method === pool.method);
      const show = mine.find((it) => it.mode === 'show');
      const tries = mine.filter((it) => it.mode === 'try');
      if (!mine.length || !show) continue;

      const band = bandFor(rows.get(outcomeKey(pool.outcome)));
      adapt[String(o)] = band;
      const used = new Set();

      // Stretch: skip the concrete word step (Let me try with real things); every other CPA step stays in place.
      if (band === 'stretch') {
        items = items.filter((it) => !(it?.outcomeIndex === o && it.tool === 'word_problem' && it.mode === 'try' && it.representation === 'concrete'));
      }

      if (band !== 'core' && tries.length) {
        const want = band === 'support' ? SUPPORT_TRIES : STRETCH_TRIES;
        const order = band === 'support' ? ['easy', 'medium'] : ['hard', 'medium'];
        const picked = indicesByLevel(pool.sets, order).slice(0, want);
        if (picked.length) {
          const template = tries[0];
          const rebuilt = picked.map((k) => {
            used.add(k);
            return {
              ...template,
              mode: 'try',
              numbers: { ...pool.sets[k].numbers },
              id: poolId(o, k)
            };
          });
          const firstAt = items.indexOf(tries[0]);
          const rest = items.filter((it) => !tries.includes(it));
          const insertAt = Math.min(firstAt, rest.length);
          items = [...rest.slice(0, insertAt), ...rebuilt, ...rest.slice(insertAt)];
        }
      }

      // Rescue: easiest unused sets (pool.sets is sorted easiest first).
      const free = pool.sets.map((_, k) => k).filter((k) => !used.has(k));
      const entry = {};
      if (free.length) {
        const { story, ...showBase } = show;
        entry.show = { ...showBase, mode: 'show', numbers: { ...pool.sets[free[0]].numbers }, id: poolId(o, free[0]) };
      }
      if (free.length > 1) {
        const template = tries[0] || show;
        const { story, ...tryBase } = template;
        entry.try = { ...tryBase, mode: 'try', numbers: { ...pool.sets[free[1]].numbers }, id: poolId(o, free[1]) };
      }
      if (entry.show || entry.try) rescue[String(o)] = entry;
    }

    void gradeNumber;
    return { ...engine, items, rescue, adapt };
  } catch {
    return engine;
  }
};
