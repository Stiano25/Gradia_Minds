// Run on every built breakdown, before the checker: rules that hold for every lesson family.
// The checker (../breakdowns-check.js) proves them again from the written file with its own code.
import { givesAway, foundElsewhere, askedMethod, checkBreakdown, factsFor, shownText, spokenTwice } from '../breakdowns-check.js';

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

// What a note and a screen can share: a telling word, or a number. Words that any
// screen uses say nothing about fit.
const COMMON = new Set(('check that this each with number first then same look step from your what which both only have more than '
  + 'into every them they does will when here just must need still also again next last count the and not you for its are was '
  + 'can out how did too any but has had get put use').split(' '));
const words = (t) => new Set([
  ...(t.toLowerCase().match(/[a-z]{3,}/g) || []).map((w) => w.replace(/(?<=...)s$/, '')).filter((w) => !COMMON.has(w)).map((w) => w.slice(0, 5)),
  ...(t.replace(/,/g, '').match(/\d+(?:\.\d+)?/g) || []),
]);
const onScreen = (sc) => words([sc.ins, sc.after, ...(sc.draw.lines ?? []), sc.draw.cap ?? ''].join(' '));

// A reminder of the learner's own mistake is said once, on a working screen of the step that slipped that
// talks about the same thing. A wrong option on a check is answered about that option, never with this.
function placeNotes(bd, served) {
  const slipped = (wrote) => (served?.distractors || []).filter((d) => plain(d.value) === plain(wrote) && d.failingStep)
    .map((d) => Number(/s(\d+)$/.exec(d.failingStep)?.[1]) - 1);
  const notes = new Map();
  for (const sc of bd.s) {
    for (const [wrote, line] of Object.entries(sc.mine || {})) notes.set(wrote, [...(notes.get(wrote) || []), { sc, line }]);
    delete sc.mine;
  }
  const stepped = new Set(bd.s.map((sc) => sc.step).filter((s) => s !== undefined));
  for (const [wrote, at] of notes) {
    const steps = slipped(wrote);
    // A part with no steps at all keeps its notes to screens with no step.
    const anywhere = !steps.some((s) => stepped.has(s));
    const homes = bd.s.filter((sc) => sc.t === 'work' && (anywhere ? sc.step === undefined : steps.includes(sc.step)));
    let best = null;
    let top = 0;
    for (const sc of homes) {
      for (const { sc: from, line } of at) {
        const fit = [...words(line)].filter((w) => onScreen(sc).has(w)).length;
        const rank = fit * 2 + (sc === from ? 1 : 0);
        if (fit && rank >= top) { top = rank; best = { sc, line }; }
      }
    }
    if (best) best.sc.mine = { ...best.sc.mine, [wrote]: best.line };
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

// Each result is found once. A check whose result a screen works out for everyone is left to the learner
// whose step slipped; with no step to slip, it goes.
function oneFind(bd) {
  for (const sc of bd.s.filter((x) => x.t === 'check' && !x.only)) {
    const w = foundElsewhere(bd, sc);
    if (!w) continue;
    if (sc.step !== undefined) sc.only = 1;
    else {
      if (sc.mine) w.mine = { ...sc.mine, ...w.mine };
      bd.s.splice(bd.s.indexOf(sc), 1);
    }
  }
}

// A method is asked once per question. The next time, the screen that works it is enough; where no screen
// does, the check becomes that screen.
function askOnce(bd) {
  const asked = new Set();
  const flat = (t) => String(t).replace(/[*[\]]/g, '').replace(/-/g, '−');
  for (const sc of bd.s.filter((x) => x.t === 'check')) {
    const method = askedMethod(sc);
    if (!asked.has(method)) { asked.add(method); continue; }
    const at = bd.s.indexOf(sc);
    const right = flat(sc.o[sc.r]);
    // A sum is worked where a later line ends on it; a choice in words, on the next worked screen of its step.
    const home = bd.s.slice(at + 1).find((w) => w.t === 'work' && (!w.only || (sc.only && w.step === sc.step)) && (sc.is === undefined ? w.step === sc.step
      : (w.draw.lines ?? []).concat(w.draw.cap ?? []).some((l) => flat(l).split('=').slice(1).some((side) => side.trim() === right))));
    if (home) {
      if (sc.mine) home.mine = { ...sc.mine, ...home.mine };
      bd.s.splice(at, 1);
    } else if (/\d\/\d+ [+−] /.test(sc.is ?? '')) {
      bd.s[at] = { t: 'work', ...(sc.step !== undefined && { step: sc.step }), ...(sc.only && { only: 1 }), ...(sc.mine && { mine: sc.mine }),
        ins: sc.is?.includes(' + ') ? 'Add the tops the same way.' : 'Take the tops away the same way.', draw: { lines: [`${sc.is} = ${sc.o[sc.r]}`] }, after: sc.ok };
    }
  }
}

// A sum already worked is not written out again: the later screen keeps only the number it now states.
function restate(bd) {
  const seen = new Set();
  for (const sc of bd.s.filter((x) => x.t === 'work' && !x.only)) {
    const lines = sc.draw?.lines;
    if (!lines) continue;
    const sums = lines.map((l) => l.replace(/[*[\]]/g, '')).filter((l) => /^[^=]*[+−×÷][^=]*=/.test(l));
    if (sums.length === 1 && lines.length === 1 && seen.has(sums[0])) sc.draw = { lines: [`[${sums[0].split('=').at(-1).trim()}]`] };
    sums.forEach((l) => seen.add(l));
  }
}

// Teach before asking. A check that needs a fraction method gets that method first, without numbers,
// unless an earlier screen the same learner sees has already shown or done it.
const METHODS = {
  multiply: ['How to multiply fractions.', ['Top × top', 'Bottom × bottom'], 'Multiply the tops together, then the bottoms.'],
  whole: ['How to multiply by a whole number.', ['Whole number × top', 'The bottom stays'], 'Only the top is multiplied.'],
  addsub: ['How to add or take away fractions.', ['Same bottoms first', 'Then work with the tops'], 'The bottom stays as it is.'],
  rewrite: ['How to change the bottom.', ['Bottom × a number', 'Top × the same number'], 'The fraction stays the same size.'],
  simplest: ['How to find the simplest form.', ['Divide top and bottom', 'by the same number'], 'Stop when no number divides both.'],
  mixed: ['How to write a mixed number.', ['Top ÷ bottom gives the wholes', 'What is left stays on top'], 'The bottom stays the same.'],
  improper: ['How to write an improper fraction.', ['Whole × bottom, then add the top', 'The bottom stays'], 'Count all the pieces in one fraction.'],
  flip: ['How to flip a fraction.', ['Top and bottom swap places'], 'The flipped fraction is called the reciprocal.'],
};
const ONE = String.raw`(?:\d+ \d+\/\d+|\d+\/\d+|\d+)`;
function sumMethod(expr) {
  const parts = expr.split(/ ([+−×÷]) /);
  if (parts.length < 3 || !parts.filter((_, i) => i % 2 === 0).every((x) => new RegExp(`^${ONE}$`).test(x))) return null;
  const [a, op, b] = parts;
  const parted = (x) => x.includes('/');
  if (!parts.some(parted)) return null;
  if (op === '+' || op === '−') return 'addsub';
  if (op === '×') return parted(a) && parted(b) ? 'multiply' : a === '1' || b === '1' ? null : 'whole';
  return null;
}
function checkMethod(sc) {
  if (sc.ins.startsWith('Flip ') || /flipped\?$|reciprocal of /.test(sc.ins)) return 'flip';
  if (/with bottom \d+\?$/.test(sc.ins)) return 'rewrite';
  if (/\d\/\d+ in simplest form\?$/.test(sc.ins)) return 'simplest';
  if (sc.ins.endsWith('as a mixed number?')) return 'mixed';
  if (sc.ins.endsWith('as an improper fraction?')) return 'improper';
  // "How many 4/9 fit in 1 whole?" is a flip. With 1 on top it can be counted in the head.
  if (/fit in 1 whole\?$/.test(sc.ins) && !/^1 ÷ 1\//.test(sc.is ?? '')) return 'flip';
  return sc.is === undefined ? null : sumMethod(sc.is);
}
const workedMethods = (sc) => (sc.rule ? [sc.rule] : (sc.draw?.lines ?? []).filter((l) => /=[^=+−×÷]*$/.test(l))
  .map((l) => sumMethod(l.split('=')[0].replace(/[*[\]]/g, '').trim())));
function teach(bd) {
  const seenBy = (early, later) => !early.only || (later.only && early.step === later.step);
  for (let i = 0; i < bd.s.length; i++) {
    const sc = bd.s[i];
    const method = sc.t === 'check' ? checkMethod(sc) : null;
    if (!method || bd.s.slice(0, i).some((e) => e.t === 'work' && seenBy(e, sc) && workedMethods(e).includes(method))) continue;
    const [ins, lines, after] = METHODS[method];
    bd.s.splice(i, 0, { t: 'work', ...(sc.step !== undefined && { step: sc.step }), ...(sc.only && { only: 1 }), rule: method, ins, draw: { lines }, after });
    i++;
  }
}

// The same sum three times on one card (heading, question line, big line): the heading drops it.
const flatSum = (t) => String(t).replace(/[*[\]()]/g, '').replace(/-/g, '−');
function unrepeat(bd) {
  const said = (segs) => segs.map((x) => x.t ?? x).join('');
  for (const sc of bd.s) {
    if (!sc.draw) continue;
    const question = flatSum(said(sc.full || sc.ins === 'Write it as one sum.' ? bd.text : bd.short ?? bd.text));
    const drawn = [...(sc.draw.lines ?? []), sc.draw.cap ?? ''].map(flatSum);
    for (const [sum] of flatSum(sc.ins).matchAll(new RegExp(`${ONE}(?: [+−×÷] ${ONE})+`, 'g'))) {
      if (!question.includes(sum) || !drawn.some((d) => d.includes(sum))) continue;
      sc.ins = /^What is /.test(sc.ins) ? 'What does this sum make?' : /^What does .+ ask\?$/.test(sc.ins) ? 'What does this sum ask?' : sc.ins.replace(sum, 'this sum');
    }
  }
}

// A phrase that says how to work, or how to write the answer, is not what the question asks.
function howTaps(bd) {
  for (const sc of bd.s) {
    if (sc.t !== 'tap' || !/what the question asks/.test(sc.ins)) continue;
    const phrase = bd.text.find((x) => x.k === sc.k)?.t ?? '';
    // A bare command word is the instruction, not the thing asked for.
    if (/^(work out|find|simplify|share|evaluate|multiply|divide|solve|calculate|estimate)$/i.test(phrase)) sc.ins = 'Tap the word that says what to do.';
    else
    if (/^(cancel|quick method)|before you/i.test(phrase)) sc.ins = 'Tap how it wants you to work.';
    else if (/^(giving|(in )?(its )?(simplest form|lowest terms)|as an? (mixed number|improper fraction|decimal|percentage))/i.test(phrase)) sc.ins = 'Tap how to write the answer.';
  }
}

// Numbers only where every learner goes through every lesson step in order; otherwise the step names alone.
function unnumber(bd, steps) {
  const stepped = bd.s.filter((sc) => sc.step !== undefined);
  const order = stepped.map((sc) => sc.step).filter((s, i, all) => s !== all[i - 1]);
  const forAll = new Set(stepped.filter((sc) => !sc.only).map((sc) => sc.step));
  if (order.length === steps.length && order.every((s, i) => s === i) && forAll.size === steps.length) return;
  for (const sc of stepped) sc.nonum = 1;
}

// A later part that leans on an earlier one shows it in this order: the story, the earlier parts word for
// word, each with its answer, then the question.
const flatText = (segs) => segs.map((x) => x.t ?? x).join('');
// The segments between two places in the joined text. A tap phrase is never cut.
function between(segs, from, to) {
  const out = [];
  let at = 0;
  for (const x of segs) {
    const t = x.t ?? x;
    const [lo, hi] = [Math.max(from - at, 0), Math.min(to - at, t.length)];
    if (lo < hi) {
      if (typeof x !== 'string' && (lo > 0 || hi < t.length)) throw new Error(`"${x.t}" is cut in two`);
      out.push(typeof x === 'string' ? x.slice(lo, hi) : x);
    }
    at += t.length;
  }
  return out;
}
const merged = (segs) => segs.reduce((out, x) => {
  if (typeof x === 'string' && typeof out.at(-1) === 'string') out[out.length - 1] += x;
  else out.push(x);
  return out;
}, []);
// A stored answer as the card writes it: thousands commas and a real times sign.
// A list is written with commas.
const said = (a) => String(a).replace(/(\d) and (?=\d)/g, '$1, ').replace(/(?<![\d.,])\d{4,}/g, (n) => Number(n).toLocaleString('en-US')).replace(/ x 10/g, ' × 10');
function showParts(bd, served, steps) {
  const spare = bd.spare;
  delete bd.spare;
  if (!served?.earlier?.length) return;
  const joined = flatText(bd.text);
  const prompts = served.earlier.map((e) => shownText(e.prompt));
  // What the recipe already put in: earlier parts in front, or the answer to (a) behind.
  let lead = 0;
  for (let i = prompts.length; i && !lead; i--) if (joined.startsWith(`${prompts.slice(0, i).join(' ')} `)) lead = prompts.slice(0, i).join(' ').length + 1;
  const tail = / The answer to \(a\) is .+\.$/.exec(joined);
  // `leans`: the recipe works from an earlier answer the wording does not mention.
  const leans = bd.leans;
  delete bd.leans;
  if (!leans && !lead && !tail && !checkBreakdown(bd, factsFor(served, steps)).some((e) => e.endsWith('which is not shown'))) return;
  const end = tail ? tail.index : joined.length;
  const label = joined.slice(0, end).lastIndexOf(`(${'abcde'[prompts.length]}) `);
  const story = served.stem ? shownText(served.stem) : '';
  const cut = Math.max(label, lead, story && joined.startsWith(`${story} `) ? story.length + 1 : 0);
  // The working screens keep to the part being asked.
  const whole = between(bd.text, lead, joined.length);
  bd.short ??= spare ?? (flatText(whole).length > 90 ? between(bd.text, lead, end) : whole);
  const block = [];
  let at = 0;
  prompts.forEach((prompt, i) => {
    block.push(...(at < lead ? between(bd.text, at, at + prompt.length) : [prompt]), ' ');
    at += prompt.length + 1;
    block.push(...(!i && tail ? between(bd.text, end + 1, joined.length) : [`The answer to (${'abcde'[i]}) is ${said(served.earlier[i].answer)}.`]), ' ');
  });
  bd.text = merged([...between(bd.text, lead, cut), ...block, ...between(bd.text, cut, end)]);
  // Taps go in the order the card now reads.
  const where = (sc) => { const i = bd.text.findIndex((x) => x.k === sc.k); return flatText(bd.text.slice(0, i)).length; };
  const taps = bd.s.filter((sc) => sc.t === 'tap').sort((a, b) => where(a) - where(b));
  bd.s = bd.s.map((sc) => (sc.t === 'tap' ? taps.shift() : sc));
}

// Two screens in a row never say the same line.
function unsay(bd) {
  for (let pair = spokenTwice(bd)[0], left = bd.s.length; pair && left; pair = spokenTwice(bd)[0], left--) {
    const sc = pair[1];
    const f = sc.t === 'check' ? 'ok' : 'after';
    sc[f] = sc[f] === 'Do the same for this number.' ? 'This number breaks down the same way.' : `Same again. ${sc[f]}`;
  }
}

export function settle(bd, served, steps) {
  wording(bd);
  unask(bd, steps);
  askOnce(bd);
  placeNotes(bd, served);
  oneFind(bd);
  restate(bd);
  teach(bd);
  unrepeat(bd);
  howTaps(bd);
  unnumber(bd, steps);
  for (const sc of bd.s) if (sc.t === 'work' && sc.ans !== undefined) once(sc);
  showParts(bd, served, steps);
  unsay(bd);
  return bd;
}
