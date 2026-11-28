// Builds one node's pool from its template module, and re-builds a question from stored params.
import { makeRng, seedFromString } from './rng.js';
import { equal, format, acceptedForms } from './answers.js';

export const BANDS = ['easy', 'standard', 'exam'];
const pad = (n) => String(n).padStart(2, '0');

// Turn a template's build() output into the stored question record.
export function assemble(mod, tpl, params, index) {
  const built = tpl.build(params);
  const st = { style: mod.displayStyle };
  const parts = built.parts.map((p, i) => {
    if (!equal(p.answer, p.check)) throw new Error(`${tpl.id}: answer and independent check disagree for ${JSON.stringify(params)} part ${i}`);
    return {
      label: p.label ?? null,
      prompt: p.prompt,
      ...(p.marks !== undefined ? { marks: p.marks } : {}),
      answer: { value: p.answer, display: format(p.answer, st), display_sup: format(p.answer, { ...st, sup: true }) },
      accepted: acceptedForms(p.answer),
      distractors: (p.distractors || []).map((d) => ({
        value: d.value,
        display: format(d.value, st),
        mistakeId: d.mistake,
        reveals: mod.mistakes[d.mistake].reveals,
        failingStep: mod.mistakes[d.mistake].step,
      })),
    };
  });
  const marksTotal = parts.reduce((s, p) => s + (p.marks || 0), 0);
  return {
    id: `${mod.nodeId}/q${pad(index)}`,
    nodeId: mod.nodeId,
    band: tpl.band,
    templateId: tpl.id,
    kind: tpl.kind,
    wording: built.wording ?? tpl.wording,
    context: built.context ?? null,
    params,
    stem: built.stem ?? null,
    parts,
    ...(marksTotal ? { marksTotal } : {}),
  };
}

export function rebuild(mod, stored) {
  const tpl = mod.templates.find((t) => t.id === stored.templateId);
  if (!tpl) throw new Error(`unknown template ${stored.templateId}`);
  return assemble(mod, tpl, stored.params, Number(stored.id.split('/q')[1]));
}

function sameQuestion(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function buildPool(mod, node) {
  const seed = seedFromString(mod.nodeId);
  const rng = makeRng(seed);
  const questions = [];
  const prompts = new Set();
  const contexts = new Set();
  let index = 1;
  for (const band of BANDS) {
    const tpls = mod.templates.filter((t) => t.band === band);
    if (!tpls.length) throw new Error(`${mod.nodeId}: no template for band ${band}`);
    for (let slot = 0; slot < node.bands[band]; slot++) {
      const tpl = tpls[slot % tpls.length];
      let made = null;
      for (let tries = 0; tries < 400 && !made; tries++) {
        const params = tpl.sample(rng);
        let q;
        try { q = assemble(mod, tpl, params, index); } catch (e) { if (/disagree/.test(e.message)) throw e; continue; }
        const key = q.stem + '|' + q.parts.map((p) => p.prompt).join('|');
        if (prompts.has(key)) continue;
        if (q.context && contexts.has(q.context)) continue;
        if (q.parts.some((p) => p.distractors.length < 2)) continue;
        if (q.parts.some((p) => p.distractors.some((d) => equal(d.value, p.answer.value)))) continue;
        const shown = q.parts.map((p) => p.distractors.map((d) => JSON.stringify(d.value)));
        if (shown.some((s) => new Set(s).size !== s.length)) continue;
        made = q;
        prompts.add(key);
        if (q.context) contexts.add(q.context);
      }
      if (!made) throw new Error(`${mod.nodeId}: could not make a valid question from ${tpl.id}`);
      questions.push(made);
      index++;
    }
  }
  return {
    nodeId: mod.nodeId,
    seed,
    bands: node.bands,
    steps: mod.steps,
    mistakes: Object.values(mod.mistakes),
    questions,
  };
}
export { sameQuestion };
