// The skill map: lookups over SKILL_STEPS plus a checker that lists anything wrong with the data.
import { SKILL_STEPS } from './steps.js';
import { mathsPack } from '../packs/maths/index.js';
import { getMethod } from '../methods/index.js';
import { mulberry32 } from '../core/random.js';
import { LIMIT_KEYS, hasLimits, withinStepLimits } from './limits.js';

export { SKILL_STEPS };
import { WAYS_GRADE_1 } from './waysGrade1.js';
import { WAYS_GRADE_2 } from './waysGrade2.js';
import { WAYS_GRADE_3 } from './waysGrade3.js';
export const waysForStep = (id) => WAYS_GRADE_1[id] || WAYS_GRADE_2[id] || WAYS_GRADE_3[id] || null;

const BY_ID = new Map(SKILL_STEPS.map((s) => [s.id, s]));

export const getStep = (id) => BY_ID.get(id);
export const stepsForGrade = (g) => SKILL_STEPS.filter((s) => s.grade === Number(g));
export const stepsForSubStrand = (g, s) => SKILL_STEPS.filter((x) => x.grade === Number(g) && x.subStrand === s);

/** Direct prerequisites, in buildsOn order. Unknown ids are left out. */
export const prerequisitesOf = (id) => (BY_ID.get(id)?.buildsOn || []).map((p) => BY_ID.get(p)).filter(Boolean);

/** Every prerequisite, direct and indirect, each once. Safe on cycles. */
export const allPrerequisitesOf = (id) => {
  const seen = new Set();
  const out = [];
  const walk = (cur) => {
    for (const p of prerequisitesOf(cur)) {
      if (seen.has(p.id) || p.id === id) continue;
      seen.add(p.id);
      out.push(p);
      walk(p.id);
    }
  };
  walk(id);
  return out;
};

/** Returns a list of problem strings; an empty list means the map is sound. */
export const validateSkillMap = () => {
  const problems = [];
  const methodIds = new Set(mathsPack.methods.map((m) => m.id));
  const toolById = new Map(mathsPack.tools.map((t) => [t.id, t]));
  const decisionIds = new Set(mathsPack.decisions.map((d) => d.id));
  const storyIds = new Set(mathsPack.storyTypes.map((t) => t.id));
  const seenIds = new Set();

  for (const s of SKILL_STEPS) {
    if (seenIds.has(s.id)) problems.push(`${s.id}: duplicate id`);
    seenIds.add(s.id);
    for (const b of s.buildsOn) {
      const target = BY_ID.get(b);
      if (!target) problems.push(`${s.id}: unknown buildsOn ${b}`);
      else if (target.grade > s.grade) problems.push(`${s.id}: buildsOn ${b} is from a later grade`);
    }
    for (const k of LIMIT_KEYS) if (s[k] !== undefined && !Number.isInteger(s[k])) problems.push(`${s.id}: ${k} must be a whole number`);
    s.stages.forEach((st, i) => {
      const at = `${s.id} stage ${i}`;
      if (st.kind === 'method') {
        if (!methodIds.has(st.tool)) problems.push(`${at}: unknown method ${st.tool}`);
        else if (hasLimits(s)) {
          const method = getMethod(st.tool);
          let found = false;
          for (let seed = 1; seed <= 200 && !found; seed++) {
            const n = method.random(s.grade, mulberry32(seed));
            if ((!st.jump || n.b === st.jump) && method.isValid(n, s.grade) && withinStepLimits(s, method, n)) found = true;
          }
          if (!found) problems.push(`${at}: method ${st.tool} cannot make an item within the step limits`);
        }
      } else if (st.kind === 'pack') {
        const tool = toolById.get(st.tool);
        if (!tool) problems.push(`${at}: unknown tool ${st.tool}`);
        else {
          if (st.only !== undefined && !(st.only === 'tens' && st.tool === 'column_board')) problems.push(`${at}: unknown option only:${st.only} on ${st.tool}`);
          if (st.thousands !== undefined && !(st.thousands === true && (st.tool === 'base_ten' || st.tool === 'place_value_chart') && s.grade === 3)) problems.push(`${at}: unknown option thousands:${st.thousands} on ${st.tool}`);
          const taskIds = new Set((tool.tasks || []).map((t) => t.id ?? t));
          for (const task of [st.task, ...(st.tasks || [])].filter(Boolean)) {
            if (!taskIds.has(task)) problems.push(`${at}: unknown task ${task} on ${st.tool}`);
          }
        }
      } else if (st.kind === 'word') {
        if (!storyIds.has(st.storyType)) problems.push(`${at}: unknown story type ${st.storyType}`);
      } else problems.push(`${at}: unknown stage kind ${st.kind}`);
    });
    if (s.why?.decision) {
      for (const d of [s.why.decision, ...(s.why.alsoDecisions || [])]) {
        if (!decisionIds.has(d)) problems.push(`${s.id}: unknown decision ${d}`);
      }
    }
  }

  // Cycles: depth-first search over buildsOn.
  const state = new Map();
  const visit = (id, trail) => {
    if (state.get(id) === 2) return;
    if (state.get(id) === 1) {
      problems.push(`cycle: ${[...trail.slice(trail.indexOf(id)), id].join(' -> ')}`);
      return;
    }
    state.set(id, 1);
    for (const b of BY_ID.get(id)?.buildsOn || []) if (BY_ID.has(b)) visit(b, [...trail, id]);
    state.set(id, 2);
  };
  for (const s of SKILL_STEPS) visit(s.id, []);
  return problems;
};
