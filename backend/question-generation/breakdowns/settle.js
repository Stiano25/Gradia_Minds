// Run on every built breakdown, before the checker: rules that hold for every lesson family.
// The checker (../breakdowns-check.js) proves them again from the written file with its own code.
import { givesAway } from '../breakdowns-check.js';

// A check must not be answered by its own screen. The short question often writes the sum being asked for:
// show the full question there. Where the question itself says the answer, there is nothing to ask.
function unask(bd, steps) {
  for (const sc of bd.s.filter((x) => x.t === 'check')) {
    if (!givesAway(bd, sc, { steps }).length) continue;
    const full = { ...sc, full: 1 };
    const at = bd.s.indexOf(sc);
    bd.s[at] = full;
    if (bd.short && !givesAway(bd, full, { steps }).length) continue;
    delete full.full;
    const flat = (t) => t.replace(/[*()]/g, '').replace(/-/g, '−').replace(/bigger than/g, 'more than').toLowerCase();
    const said = flat(bd.text.map((x) => x.t ?? x).join('')).includes(flat(sc.o[sc.r]));
    const where = givesAway(bd, full, { steps }).join();
    // Nothing to ask: the question says it itself, or a step's small question repeats the one thing just boxed.
    if ((where === 'the card' && said) || (where.includes('a boxed phrase') && sc.only)) bd.s.splice(at, 1);
  }
}

const plain = (x) => String(x).replace(/−/g, '-').replace(/,/g, '').trim();

// The answer is shown once: where the last line of the drawing already ends on it, no second copy below.
function once(sc) {
  const lines = sc.draw?.lines;
  const last = sc.draw?.cap ?? lines?.at(-1);
  if (last === undefined) return;
  const a = plain(sc.ans), l = plain(last);
  if (l !== `[${a}]` && !l.endsWith(`= [${a}]`) && !l.endsWith(`= ${a}`)) return;
  const green = l.endsWith(']') ? last : last.replace(/= ([^=]*)$/, '= [$1]');
  if (sc.draw.cap !== undefined) sc.draw = { ...sc.draw, cap: green };
  else sc.draw = { ...sc.draw, lines: [...lines.slice(0, -1), green] };
  delete sc.ans;
}

// A reminder of the learner's own mistake belongs on the step that slipped, and nowhere else.
function placeNotes(bd, served) {
  const slipped = (wrote) => (served?.distractors || []).filter((d) => plain(d.value) === plain(wrote) && d.failingStep)
    .map((d) => Number(/s(\d+)$/.exec(d.failingStep)?.[1]) - 1);
  const notes = new Map();
  for (const sc of bd.s) {
    for (const [wrote, line] of Object.entries(sc.mine || {})) notes.set(wrote, [...(notes.get(wrote) || []), { sc, line }]);
    delete sc.mine;
  }
  const stepped = new Set(bd.s.map((sc) => sc.step).filter((s) => s !== undefined));
  const put = (sc, wrote, line) => { sc.mine = { ...sc.mine, [wrote]: line }; };
  // How much a screen talks about what the note talks about.
  const words = (t) => new Set((t.toLowerCase().match(/[a-z]{4,}/g) || []).map((w) => w.slice(0, 5)));
  const fit = (sc, line) => { const own = words(`${sc.ins} ${sc.after}`); return [...words(line)].filter((w) => own.has(w)).length; };
  for (const [wrote, at] of notes) {
    const steps = slipped(wrote);
    // A part with no steps at all keeps its notes where the recipe put them.
    if (!steps.some((s) => stepped.has(s))) {
      for (const { sc, line } of at) if (sc.step === undefined) put(sc, wrote, line);
      continue;
    }
    // A check keeps its own note when it is on the right step. The one said after working goes to the best screen of that step.
    for (const { sc, line } of at) if (sc.t === 'check' && steps.includes(sc.step)) put(sc, wrote, line);
    const said = at.find(({ sc }) => sc.t === 'work') ?? at[0];
    const rank = (sc) => fit(sc, said.line) * 2 + (sc === said.sc ? 1 : 0);
    const homes = bd.s.filter((sc) => sc.t === 'work' && steps.includes(sc.step));
    const home = homes.reduce((best, sc) => (!best || rank(sc) >= rank(best) ? sc : best), null);
    if (home) put(home, wrote, said.line);
  }
}

// "3/4 metres" reads wrongly: "3/4 of a metre".
function ofOne(text) {
  return text.replace(/(There are )?(?<![\d/])(?<!\d )(\d+)\/(\d+) (square )?(metre|litre|kilometre|kilogram|acre|hour|hectare)s\b/g, (all, there, n, d, square = '', unit) => (
    Number(n) < Number(d) ? `${there ? 'There is ' : ''}${n}/${d} of ${!square && (unit === 'acre' || unit === 'hour') ? 'an' : 'a'} ${square}${unit}` : all));
}
function wording(bd) {
  bd.done.sub = ofOne(bd.done.sub);
  for (const sc of bd.s) {
    for (const f of ['ins', 'after', 'ok', 'no']) if (sc[f]) sc[f] = ofOne(sc[f]);
    for (const k of Object.keys(sc.mine || {})) sc.mine[k] = ofOne(sc.mine[k]);
  }
}

export function settle(bd, served, steps) {
  wording(bd);
  unask(bd, steps);
  placeNotes(bd, served);
  for (const sc of bd.s) if (sc.t === 'work' && sc.ans !== undefined) once(sc);
  return bd;
}
