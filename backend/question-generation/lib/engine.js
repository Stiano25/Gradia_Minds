// Builds one node's pool from its template module, and re-builds a question from stored params.
import { makeRng, seedFromString } from './rng.js';
import { equal, format, acceptedForms, inferForm, padDp } from './answers.js';
import { orderChoices, unitAnswerOk, unitFor } from './units.js';

export const BANDS = ['easy', 'standard', 'exam'];
const pad = (n) => String(n).padStart(2, '0');

// Turn a template's build() output into the stored question record.
export function assemble(mod, tpl, params, index) { // index: number, or a full id string for fresh instances
  const built = tpl.build(params);
  const parts = [];
  let prevUnit = null;
  built.parts.forEach((p, i) => {
    const form = inferForm(p.prompt);
    const st = { style: form === 'improper' ? 'fraction' : mod.displayStyle };
    if (!equal(p.answer, p.check)) throw new Error(`${tpl.id}: answer and independent check disagree for ${JSON.stringify(params)} part ${i}`);
    const display = padDp(format(p.answer, st), p.dp);
    // Unit chips: only for a pure-number answer; the right chip order is shuffled the same way every time.
    let unit = null;
    if (unitAnswerOk(display)) {
      const spec = unitFor(tpl.id, i, { prompt: p.prompt, stem: built.stem ?? '', nodeId: mod.nodeId, unit: p.unit ?? null, prev: prevUnit });
      if (spec) { unit = orderChoices(spec, `${mod.nodeId}|${tpl.id}|${i}`); prevUnit = unit; }
    }
    parts.push({
      label: p.label ?? null,
      prompt: p.prompt,
      ...(inferForm(p.prompt) ? { form: inferForm(p.prompt) } : {}),
      ...(p.marks !== undefined ? { marks: p.marks } : {}),
      // Rounding questions: how it rounds and the exact value before rounding (lets the player spot a rounding slip).
      ...(p.why ? { why: p.why } : {}),
      ...(p.round ? { round: p.round, exact: String(p.exact) } : {}),
      ...(p.dp !== undefined ? { dp: p.dp } : {}),
      ...(unit ? { unit } : {}),
      answer: { value: p.answer, display, display_sup: padDp(format(p.answer, { ...st, sup: true }), p.dp) },
      accepted: acceptedForms(p.answer),
      distractors: (p.distractors || []).map((d) => ({
        value: d.value,
        display: padDp(format(d.value, st), d.dp),
        ...(d.dp !== undefined ? { dp: d.dp } : {}),
        mistakeId: d.mistake,
        reveals: mod.mistakes[d.mistake].reveals,
        failingStep: mod.mistakes[d.mistake].step,
      })),
    });
  });
  const marksTotal = parts.reduce((s, p) => s + (p.marks || 0), 0);
  return {
    id: typeof index === 'string' ? index : `${mod.nodeId}/q${pad(index)}`,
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
  return assemble(mod, tpl, stored.params, /\/q\d+$/.test(stored.id) ? Number(stored.id.split('/q')[1]) : stored.id);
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

// Fresh instances for re-attempts: same templates and band, new numbers, seeded by (node, salt).
// Ids are NODE/f<salt>-NN. Not stored; rebuild() can recreate one from its params, so it validates the same way.
export function freshQuestions(mod, node, band, count, salt) {
  const rng = makeRng(seedFromString(`${mod.nodeId}|fresh|${salt}`));
  // templates with fixed numbers (gold examples) are skipped: they have nothing new to give
  const tpls = mod.templates.filter((t) => t.band === band && new Set([0, 1, 2, 3].map(() => JSON.stringify(t.sample(rng)))).size > 1);
  const out = [], prompts = new Set();
  for (let slot = 0; slot < count; slot++) {
    const tpl = tpls[rng.int(0, tpls.length - 1)];
    let made = null;
    for (let tries = 0; tries < 400 && !made; tries++) {
      let q;
      try { q = assemble(mod, tpl, tpl.sample(rng), `${mod.nodeId}/f${salt}-${pad(slot + 1)}`); } catch (e) { if (/disagree/.test(e.message)) throw e; continue; }
      const key = q.stem + '|' + q.parts.map((p) => p.prompt).join('|');
      if (prompts.has(key)) continue;
      if (q.parts.some((p) => p.distractors.length < 2)) continue;
      if (q.parts.some((p) => p.distractors.some((d) => equal(d.value, p.answer.value)))) continue;
      const shown = q.parts.map((p) => p.distractors.map((d) => JSON.stringify(d.value)));
      if (shown.some((x) => new Set(x).size !== x.length)) continue;
      made = q; prompts.add(key);
    }
    if (!made) throw new Error(`${mod.nodeId}: no fresh question from ${tpl.id}`);
    out.push(made);
  }
  return out;
}
export { sameQuestion };
