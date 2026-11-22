// The engine writes the Show me words and the why words itself. Pure: no clock, no database, no AI.
// narrationForStage(step, stageIndex, item) -> { intro, lines } with the item's real numbers.
// whyForStep(step) -> { childPrompt, explanation } from the step's decision (a short child version per decision id).
// Rules (Stiano, 22 Nov): assume the child knows nothing; line 1 starts "Look at"; 2 to 4 lines, one idea each; every line,
// the intro and the child prompt have at most 5 words in Grade 1 and 8 words in Grades 2 and 3 (capFor); explanations are at
// most 8 words everywhere. A maths word is explained the first time it appears; no praise, no filler; never two directions in
// one line. Where a tool already says something on screen in show mode, the same words are used here
// (frontend/src/engine/methods/index.ts stageShowHead, TensOnesBlocks tensOnesSentence, TenFrame "Move N over").
// Text is never cut to fit: where a line has a long and a short wording, fit() picks the first that is within the cap, and
// narrationProblems() reports anything still over (the tests fail on it).
import { getMethod, threePlan } from '../methods/index.js';
import '../packs/index.js';
import { registry } from '../core/registry.js';
import { makeStory } from '../packs/maths/storyMaker.js';

export const NARRATION_LIMITS = { intro: 8, line: 8, minLines: 2, maxLines: 4, childPrompt: 8, explanation: 8, grade1: 5 };

/** Word cap for a step (object with grade or id), a step id like '1A2', or a grade number: 5 in Grade 1, otherwise 8. */
export const capFor = (stepOrGrade) => {
  let grade = NaN;
  if (stepOrGrade && typeof stepOrGrade === 'object') grade = Number(stepOrGrade.grade) || Number(String(stepOrGrade.id || '')[0]);
  else if (typeof stepOrGrade === 'string') grade = Number(stepOrGrade[0]);
  else grade = Number(stepOrGrade);
  return grade === 1 ? NARRATION_LIMITS.grade1 : NARRATION_LIMITS.line;
};

// ---- small helpers -----------------------------------------------------------------------------------------------

const wordsIn = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;
/** The first wording that fits the cap, else the last (shortest) one. Falsy wordings are skipped. */
const fit = (cap, ...options) => {
  const opts = options.filter(Boolean);
  return opts.find((o) => wordsIn(o) <= cap) ?? opts[opts.length - 1] ?? '';
};
const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const joinAnd = (parts) => (parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0] || '');
const isNum = (v) => Number.isFinite(v);

/** Numbers said out loud: up to four in full, longer runs as "a, b, up to z" so a line stays short. */
const say = (nums) => (nums.length > 4 ? `${nums[0]}, ${nums[1]}, up to ${nums[nums.length - 1]}` : nums.join(', '));
/** Up to three numbers in full, else null (so fit() moves on to a wording without them). */
const sayFew = (nums) => (nums.length <= 3 ? nums.join(', ') : null);
const run = (from, count, size, dir) => Array.from({ length: count }, (_, k) => from + dir * size * (k + 1));
/** "A + B = T." style closing: "Land on T: eq" where it fits, else just the sum. */
const landEq = (cap, x, eq) => fit(cap, `You land on ${x}. ${eq}`, `Land on ${x}: ${eq}`, eq);

/** "2 hundreds, 3 tens and 4 ones" (what each digit is worth). */
const partsOf = (v) => {
  const th = Math.floor(v / 1000);
  const h = Math.floor(v / 100) % 10;
  const t = Math.floor(v / 10) % 10;
  const o = v % 10;
  const parts = [];
  if (th) parts.push(plural(th, 'thousand', 'thousands'));
  if (h) parts.push(plural(h, 'hundred', 'hundreds'));
  if (t) parts.push(plural(t, 'ten', 'tens'));
  else if ((th || h) && o) parts.push('no tens');
  if (o) parts.push(plural(o, 'one', 'ones'));
  return joinAnd(parts);
};
/** "930 is 9 hundreds and 3 tens." Says what each digit is worth (like the tools' tensOnesSentence). */
export const placeParts = (v) => `${v} is ${partsOf(v)}.`;

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const numberWord = (n) => (n < 20 ? ONES[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '') : n === 100 ? 'one hundred' : String(n));
const ordinal = (k) => {
  const last = k % 100 >= 11 && k % 100 <= 13 ? 0 : k % 10;
  return `${k}${last === 1 ? 'st' : last === 2 ? 'nd' : last === 3 ? 'rd' : 'th'}`;
};

/** What the step is about, from its id and title (the same item can sit in different steps), and its word cap. */
const contextOf = (step, item) => {
  const title = String(step?.title || '').toLowerCase();
  const id = String(step?.id || '');
  const cap = step && (step.grade || id) ? capFor(step) : capFor(item?.grade);
  return { add: /^\dA/.test(id), sub: /^\dS/.test(id), missing: /missing/.test(title), tens: /multiples of 10/.test(title), title, cap };
};

// ---- number-line words (same words as stageShowHead in frontend/src/engine/methods/index.ts) ----------------------

const reachesTen = (s) => s.size === 1 && s.to % 10 === 0 && s.from % 10 !== 0 && Math.abs(s.to - s.from) < 10;
const dirOf = (s) => (s.to > s.from ? 'on' : 'back');
const unitWord = (size, many) => (size === 10 ? 'ten' : size === 100 ? 'hundred' : String(size)) + (many && (size === 10 || size === 100) ? 's' : '');

const hopHead = (s, first) => {
  const dir = dirOf(s);
  if (reachesTen(s)) return dir === 'on' ? 'Hop on to the next ten' : 'Hop back to the ten';
  if (s.size === 1) return `Hop ${dir} ${s.hops}${first ? '' : ' more'}`;
  if (s.size === 10 || s.size === 100) return `Hop ${dir} ${s.hops} ${unitWord(s.size, s.hops !== 1)}`;
  return `Hop ${dir} by ${s.size}`;
};
/** A shorter head for the same hop (used when the full head plus the numbers is over the cap). */
const hopShort = (s) => {
  const dir = dirOf(s);
  if (reachesTen(s)) return `Hop ${dir} to ten`;
  if (s.size === 1) return `Hop ${dir} ${s.hops}`;
  if (s.size === 10 || s.size === 100) return `Hop ${dir} ${s.hops} ${unitWord(s.size, s.hops !== 1)}`;
  return `Hop ${dir} by ${s.size}`;
};
const stageLine = (s, first, lead, cap) => {
  const nums = run(s.from, s.hops, s.size, dirOf(s) === 'on' ? 1 : -1);
  const last = nums[nums.length - 1];
  const head = first ? hopHead(s, true) : lowerFirst(hopHead(s, false));
  const short = hopShort(s);
  return fit(cap, `${lead}${head}: ${say(nums)}.`, `${lead}${head}: ${last}.`, `${short}: ${say(nums)}.`, `${short}: ${last}.`, `${short}.`);
};

const fin = (intro, lines) => {
  const seen = new Set();
  const out = lines.filter((l) => l && !seen.has(l) && seen.add(l));
  return { intro: intro === out[0] ? '' : intro, lines: out };
};

// ---- the 12 methods -----------------------------------------------------------------------------------------------

const lineMethod = (m, n, ctx, { intro, look, closing, firstLead = '' }) => {
  const c = ctx.cap;
  const stages = m.stages(n);
  const lines = [look];
  if (stages.length <= 2) stages.forEach((s, i) => lines.push(stageLine(s, i === 0, i === 0 ? firstLead : 'Then ', c)));
  else {
    lines.push(stageLine(stages[0], true, firstLead, c));
    lines.push(fit(c, `Then ${stages.slice(1).map((s) => lowerFirst(hopHead(s, false))).join(', then ')}.`, `Then hop ${dirOf(stages[1])} again.`));
  }
  lines.push(closing);
  return fin(intro, lines);
};

const METHOD_NARRATION = {
  count_all: (n, ctx) => {
    const c = ctx.cap;
    const t = n.a + n.b;
    return fin('Adding means putting groups together.', [
      fit(c, `Look at the first group. It has ${n.a}.`, 'Look at the first group.'),
      fit(c, `Now look at the second group. It has ${n.b}.`, 'Now the second group.'),
      fit(c, 'Count all of them, starting from one.', 'Count them all.'),
      fit(c, `${n.a} + ${n.b} = ${t} altogether.`, `${n.a} + ${n.b} = ${t}.`)
    ]);
  },
  take_away: (n, ctx) => {
    const c = ctx.cap;
    const r = n.a - n.b;
    return fin('Taking away means some go.', [
      fit(c, `Look at the group of ${n.a}.`, `Look at ${n.a}.`),
      `Take away ${n.b}.`,
      fit(c, 'Count the ones that are left.', 'Count what is left.'),
      fit(c, `${r} ${r === 1 ? 'is' : 'are'} left. ${n.a} − ${n.b} = ${r}.`, `${n.a} − ${n.b} = ${r}.`)
    ]);
  },
  count_on: (n, ctx) => {
    const c = ctx.cap;
    const big = Math.max(n.a, n.b);
    const small = Math.min(n.a, n.b);
    const nums = run(big, small, 1, 1);
    return fin(fit(c, 'Count on from the bigger number.', 'Start at the bigger number.'), [
      fit(c, `Look at ${n.a} and ${n.b}. The bigger number is ${big}.`, `Look at ${n.a} and ${n.b}.`),
      `Start on ${big}.`,
      fit(c, `Hop on ${small}: say ${say(nums)}.`, `Hop on ${small}: ${say(nums)}.`, sayFew(nums) && `Say ${sayFew(nums)}.`, `Count on ${small}.`),
      landEq(c, big + small, `${n.a} + ${n.b} = ${n.a + n.b}.`)
    ]);
  },
  count_back: (n, ctx) => {
    const c = ctx.cap;
    const nums = run(n.a, n.b, 1, -1);
    return fin(fit(c, 'Count back from the start number.', 'Count back from the start.'), [
      fit(c, `Look at ${n.a}. Start on ${n.a}.`, `Look at ${n.a}.`),
      fit(c, 'Count back means say the numbers before it.', `Count back ${n.b}.`),
      fit(c, `Hop back ${n.b}: say ${say(nums)}.`, sayFew(nums) && `Say ${sayFew(nums)}.`, 'Say each number.'),
      landEq(c, n.a - n.b, `${n.a} − ${n.b} = ${n.a - n.b}.`)
    ]);
  },
  make_ten: (n, ctx) => {
    const c = ctx.cap;
    const need = 10 - n.a;
    const rest = n.b - need;
    const t = n.a + n.b;
    return fin(fit(c, 'Fill the ten frame first.', 'Fill the ten first.'), [
      fit(c, `Look at the first frame. It has ${n.a}.`, 'Look at the first frame.'),
      fit(c, `It needs ${need} more to make ten.`, `It needs ${need} more.`),
      fit(c, `Move ${need} from the ${n.b} over.`, `Move ${need} over.`),
      fit(c, `Ten and ${rest} more is ${t}.`, `10 and ${rest} is ${t}.`, `${n.a} + ${n.b} = ${t}.`)
    ]);
  },
  add_three: (n, ctx) => {
    const c = ctx.cap;
    const p = threePlan(n);
    const word = p.target === 5 ? 'five' : 'ten';
    const sum = p.first + p.second;
    return fin(fit(c, 'Add three numbers, two at a time.', 'Add two at a time.'), [
      fit(c, `Look at ${n.a}, ${n.b} and ${n.c}.`, `Look at ${n.a}, ${n.b}, ${n.c}.`),
      p.makes ? fit(c, `${p.first} and ${p.second} make ${word}: add them first.`, `${p.first} and ${p.second} make ${word}.`)
        : fit(c, `Add two first: ${p.first} + ${p.second} = ${sum}.`, `${p.first} + ${p.second} = ${sum}.`),
      fit(c, `Then add ${p.third}: ${sum} + ${p.third} = ${p.total}.`, `${sum} + ${p.third} = ${p.total}.`),
      fit(c, `So ${n.a} + ${n.b} + ${n.c} = ${p.total}.`, `All three make ${p.total}.`)
    ]);
  },
  jump_forward_to_ten: (n, ctx, m) => lineMethod(m, n, ctx, {
    intro: fit(ctx.cap, 'Hop to the next ten first.', 'Hop to ten first.'),
    look: fit(ctx.cap, `Look at the number line. Start at ${n.a}.`, `Look at ${n.a}.`),
    closing: landEq(ctx.cap, n.a + n.b, `${n.a} + ${n.b} = ${n.a + n.b}.`)
  }),
  jump_back_to_ten: (n, ctx, m) => lineMethod(m, n, ctx, {
    intro: fit(ctx.cap, 'Hop back to the ten first.', 'Back to the ten first.'),
    look: fit(ctx.cap, `Look at the number line. Start at ${n.a}.`, `Look at ${n.a}.`),
    closing: landEq(ctx.cap, n.a - n.b, `${n.a} − ${n.b} = ${n.a - n.b}.`)
  }),
  count_up_missing: (n, ctx, m) => lineMethod(m, n, ctx, {
    intro: fit(ctx.cap, 'Count up to find the missing number.', 'Count up to find it.'),
    look: fit(ctx.cap, `Look at ${n.a} and ${n.b}. Start at ${n.a}, count up to ${n.b}.`, `Look at ${n.a} and ${n.b}.`),
    closing: fit(ctx.cap, `The hops add up to ${n.b - n.a}.`, `Hops add up to ${n.b - n.a}.`)
  }),
  skip_count: (n, ctx) => {
    const c = ctx.cap;
    const count = n.count ?? 0;
    const end = n.a + n.b * count;
    const nums = run(n.a, count, n.b, 1);
    return fin(fit(c, 'Skip counting means counting in equal jumps.', 'Skip counting is equal jumps.'), [
      fit(c, `Look at the number line. Start at ${n.a}.`, `Look at ${n.a}.`),
      fit(c, `Every jump is the same size, ${n.b}.`, `Each jump is ${n.b}.`),
      fit(c, `Count by ${n.b}s: ${say(nums)}.`, sayFew(nums) && `Say ${sayFew(nums)}.`, `Count by ${n.b}s.`),
      ctx.missing ? fit(c, `We land on ${end}. The missing number fits.`, 'Find the missing number.')
        : fit(c, `${count} jumps of ${n.b}. We land on ${end}.`, `We land on ${end}.`)
    ]);
  },
  add_tens_ones: (n, ctx, m) => {
    const c = ctx.cap;
    const stages = m.stages(n);
    const lines = [fit(c, `Look at ${n.b}. ${placeParts(n.b)}`, `Look at ${n.b}: ${partsOf(n.b)}.`, `Look at ${n.b}.`)];
    stages.forEach((s, i) => lines.push(i === 0 ? stageLine(s, true, `Start at ${n.a}. `, c) : stageLine(s, false, 'Then ', c)));
    lines.push(landEq(c, n.a + n.b, `${n.a} + ${n.b} = ${n.a + n.b}.`));
    return fin(fit(c, 'Add the tens first, then the ones.', 'Tens first, then ones.'), lines);
  },
  sub_tens_ones: (n, ctx, m) => {
    const c = ctx.cap;
    const lines = [fit(c, `Look at ${n.b}. ${placeParts(n.b)}`, `Look at ${n.b}: ${partsOf(n.b)}.`, `Look at ${n.b}.`)];
    m.stages(n).forEach((s, i) => lines.push(i === 0 ? stageLine(s, true, `Start at ${n.a}. `, c) : stageLine(s, false, 'Then ', c)));
    lines.push(landEq(c, n.a - n.b, `${n.a} − ${n.b} = ${n.a - n.b}.`));
    return fin(fit(c, 'Take away the tens first, then the ones.', 'Tens first, then ones.'), lines);
  }
};

// ---- word stages: one template per story type -------------------------------------------------------------------

// Each takes the unknown the item asks for (result, change, start, whole, part, diff, each) and says what the child finds.
const STORY_NARRATION = {
  joining: (u, ctx) => {
    const c = ctx.cap;
    return fin('Joining means more come.', [
      fit(c, 'Look at the story. Some are there at the start.', 'Look at the story.'),
      u === 'start' ? fit(c, 'Then more come. We know how many now.', 'Then more come.') : 'Then more come.',
      u === 'change' ? fit(c, 'Now there are more than at the start.', 'Now there are more.') : 'Adding puts the groups together.',
      u === 'change' ? fit(c, 'Find how many came to make the total.', 'How many came?')
        : u === 'start' ? fit(c, 'Find how many there were at the start.', 'How many at the start?')
          : fit(c, 'Add the two numbers to find how many altogether.', 'Add them to find how many altogether.', 'Add them. How many altogether?')
    ]);
  },
  taking_away: (u, ctx) => {
    const c = ctx.cap;
    return fin('Taking away means some go.', [
      fit(c, 'Look at the story. Some are there at the start.', 'Look at the story.'),
      u === 'start' ? fit(c, 'Then some go away. We know how many are left.', 'Then some go away.') : 'Then some go away.',
      fit(c, 'Taking away makes the group smaller.', 'The group gets smaller.'),
      u === 'change' ? fit(c, 'Find how many went away from the start.', 'How many went away?')
        : u === 'start' ? fit(c, 'Find how many there were at the start.', 'How many at the start?')
          : fit(c, 'Take the ones that go away. Count what is left.', 'Count what is left.')
    ]);
  },
  part_whole: (u, ctx) => {
    const c = ctx.cap;
    return fin('Parts make a whole.', u === 'part' ? [
      fit(c, 'Look at the story. Find the whole and one part.', 'Look at the story.'),
      fit(c, 'The whole is all of the things together.', 'The whole is everything.'),
      fit(c, 'Part and part make the whole.', 'Parts make the whole.'),
      fit(c, 'Find the other part, the one that is missing.', 'Find the other part.')
    ] : [
      fit(c, 'Look at the story. Find the two parts.', 'Look at the story.'),
      fit(c, 'The whole is all of the things together.', 'Find the two parts.'),
      fit(c, 'Part and part make the whole.', 'Parts make the whole.'),
      fit(c, 'Add the parts to find the whole.', 'Add to find the whole.')
    ]);
  },
  comparing: (u, ctx) => {
    const c = ctx.cap;
    return fin(fit(c, 'Comparing means finding which has more or fewer.', 'Comparing means which has more.'), [
      fit(c, 'Look at the two groups in the story.', 'Look at the two groups.'),
      fit(c, 'Find the bigger group and the smaller group.', 'Find the bigger group.'),
      fit(c, 'Take the smaller number from the bigger number.', 'Take away the smaller one.'),
      fit(c, 'The answer tells how many more the bigger group has.', 'The answer tells how many more.', 'Find how many more.')
    ]);
  },
  equal_groups: (u, ctx) => {
    const c = ctx.cap;
    return fin('Equal groups have the same number in each.', [
      fit(c, 'Look at the story. Find how many groups there are.', 'Look at the story.'),
      fit(c, 'Find how many are in each group.', 'Find the number in each.'),
      fit(c, 'Add the same number once for each group.', 'Add the same number again.'),
      fit(c, 'The answer is how many there are altogether.', 'Find how many altogether.')
    ]);
  },
  sharing: (u, ctx) => {
    const c = ctx.cap;
    return fin('Sharing means everyone gets the same.', [
      fit(c, 'Look at the story. Find the total to share.', 'Look at the story.'),
      fit(c, 'Find how many children share it.', 'Find who shares.'),
      fit(c, 'Give one each, again and again, until none are left.', 'Give one each until none are left.', 'Give one each.'),
      fit(c, 'Count how many each one gets.', 'Count what each gets.')
    ]);
  }
};

/** Which unknown a word item asks for, worked out by the story maker from the item's own grade, level and seed. */
const unknownOf = (it) => {
  try {
    return makeStory({ storyType: it.storyType, grade: it.grade, ladderLevel: it.ladderLevel, seed: it.seed }).unknown;
  } catch { return null; }
};

// ---- pack tools ---------------------------------------------------------------------------------------------------
// Each takes (item, ctx, step). item.numbers = { a, b } where the tool has them; item.n / item.b are groups, hops, parts or
// positions for the groups, fractions and number-sense tools. Where the engine picks the numbers on screen, the lines carry none.

const digitsOf = (v) => [Math.floor(v / 100) % 10, Math.floor(v / 10) % 10, v % 10];
const PLACE_NAMES = ['hundreds', 'tens', 'ones'];

const chartMissing = (ctx) => {
  const c = ctx.cap;
  return fin(fit(c, 'Fill the empty squares by the pattern.', 'Fill the empty squares.'), [
    fit(c, 'Look at the hundred chart. Some squares are empty.', 'Look at the empty squares.'),
    fit(c, `Find how much each number ${ctx.sub ? 'goes down' : 'goes up'} by.`, 'Find the jump size.'),
    ctx.sub ? fit(c, 'Take that away from the number before.', 'Take that away each time.') : fit(c, 'Add that to the number before.', 'Add that each time.'),
    fit(c, 'Find the missing number that fits the empty square.', 'Find the missing number.')
  ]);
};

const HUNDRED_CHART = {
  find: (item, ctx) => {
    const c = ctx.cap;
    const a = item.numbers?.a;
    return fin(fit(c, 'Find a number on the chart.', 'Find it on the chart.'), [
      fit(c, 'Look at the hundred chart. Each row has ten numbers.', 'Look at the chart. Each row has ten.', 'Look at the hundred chart.'),
      isNum(a) ? fit(c, `Find ${a}. Find its row, then count along.`, `Find ${a} on the chart.`) : fit(c, 'Find the row, then count along.', 'Find the row first.'),
      isNum(a) ? fit(c, `Put your finger on ${a}.`, `Touch ${a}.`) : fit(c, 'Put your finger on the number.', 'Touch the number.'),
      fit(c, 'Each step right is one more.', 'Right is one more.')
    ]);
  },
  move: (item, ctx) => {
    const c = ctx.cap;
    const look = fit(c, 'Look at the hundred chart. Each row has ten.', 'Look at the hundred chart.');
    if (ctx.sub) return fin('Move on the hundred chart.', [look, 'Left is one less.', 'Up is ten less.']);
    if (ctx.add) return fin('Move on the hundred chart.', [look, 'Right is one more.', 'Down is ten more.']);
    return fin('Move on the hundred chart.', [look, 'Right is one more.', 'Left is one less.', 'Down is ten more.']);
  },
  chart_add: (item, ctx) => {
    const c = ctx.cap;
    const { a, b } = item.numbers;
    const t = Math.floor(b / 10);
    const o = b % 10;
    return fin(fit(c, 'Add by moving: tens first, then ones.', 'Tens first, then ones.'), [
      fit(c, `Look at ${a} on the chart. Start there.`, `Look at ${a}. Start there.`),
      t > 0 ? fit(c, `Add ${plural(t, 'ten', 'tens')}: move down ${plural(t, 'row', 'rows')}.`, `Tens: move down ${plural(t, 'row', 'rows')}.`, `Move down ${plural(t, 'row', 'rows')}.`) : '',
      o > 0 ? fit(c, `Add ${plural(o, 'one', 'ones')}: move right ${o}.`, `Ones: move right ${o}.`) : '',
      landEq(c, a + b, `${a} + ${b} = ${a + b}.`)
    ]);
  },
  chart_subtract: (item, ctx) => {
    const c = ctx.cap;
    const { a, b } = item.numbers;
    const t = Math.floor(b / 10);
    const o = b % 10;
    return fin(fit(c, 'Take away by moving: tens first, then ones.', 'Tens first, then ones.'), [
      fit(c, `Look at ${a} on the chart. Start there.`, `Look at ${a}. Start there.`),
      t > 0 ? fit(c, `Take away ${plural(t, 'ten', 'tens')}: move up ${plural(t, 'row', 'rows')}.`, `Tens: move up ${plural(t, 'row', 'rows')}.`, `Move up ${plural(t, 'row', 'rows')}.`) : '',
      o > 0 ? fit(c, `Take away ${plural(o, 'one', 'ones')}: move left ${o}.`, `Ones: move left ${o}.`) : '',
      landEq(c, a - b, `${a} − ${b} = ${a - b}.`)
    ]);
  }
};

const hundredChart = (item, ctx) => {
  const c = ctx.cap;
  if (ctx.missing || item.task === 'missing') return chartMissing(ctx);
  const a = item.numbers?.a;
  if (ctx.tens && ['find', 'move'].includes(item.task)) {
    const down = !ctx.sub;
    if (isNum(a) && (down ? a + 10 <= 100 : a > 10)) {
      const to = down ? a + 10 : a - 10;
      return fin(down ? fit(c, 'Add ten by moving down one row.', 'Down one row: ten more.') : fit(c, 'Take away ten by moving up one row.', 'Up one row: ten less.'), [
        fit(c, 'Look at the hundred chart. Each row has ten numbers.', 'Look at the chart. Each row has ten.', 'Look at the hundred chart.'),
        fit(c, `Start on ${a}. ${down ? 'Down one row is ten more.' : 'Up one row is ten less.'}`, `Start on ${a}. ${down ? 'Down is ten more.' : 'Up is ten less.'}`, `Start on ${a}.`),
        fit(c, `Move ${down ? 'down' : 'up'} one row. You land on ${to}.`, `Move ${down ? 'down' : 'up'} one row to ${to}.`, `${down ? 'Down' : 'Up'} one row: ${to}.`),
        fit(c, 'A multiple of ten only changes the tens.', 'Only the tens change.')
      ]);
    }
  }
  const make = HUNDRED_CHART[item.task] || HUNDRED_CHART.find;
  return make(item, ctx);
};

const fractionName = (step, item) => {
  const t = `${step?.title || ''}`.toLowerCase();
  if (/eighth/.test(t)) return { k: 8, word: 'eighths', one: 'eighth' };
  if (/quarter/.test(t)) return { k: 4, word: 'quarters', one: 'quarter' };
  if (/half|halves/.test(t)) return { k: 2, word: 'halves', one: 'half' };
  const task = String(item.task || '');
  if (/eighth/.test(task)) return { k: 8, word: 'eighths', one: 'eighth' };
  if (/quarter/.test(task)) return { k: 4, word: 'quarters', one: 'quarter' };
  return { k: 2, word: 'halves', one: 'half' };
};

const PACK_NARRATION = {
  sorting: (item) => (item.task === 'order_size'
    ? fin('Order things by size.', [
      'Look at the things.',
      'Find the smallest one.',
      'Put it first.',
      'Then the next smallest.'
    ])
    : fin('Sorting means making groups.', [
      'Look at all the things.',
      'Find how they are alike.',
      'Put alike things together.',
      'That way is your rule.'
    ])),
  compare_sets: (item) => (item.task === 'compare_match'
    ? fin('Matching means one with one.', [
      'Look at the two sets.',
      'Join one with one.',
      'See what is left.',
      'Left over means more.'
    ])
    : fin('Count each set, then compare.', [
      'Look at the two sets.',
      'Count the first set.',
      'Count the second set.',
      'The bigger number has more.'
    ])),
  patterns: (item, ctx) => (ctx.add
    ? fin('A pattern changes the same way each time.', [
      'Look at the numbers in a row.',
      'Find how much each number goes up by.',
      'Add that to the last number.',
      'Keep going to make your own pattern.'
    ])
    : fin('A pattern repeats.', [
      'Look at the row.',
      'Find the part that repeats.',
      'Say the part again.',
      'Say what comes next.'
    ])),
  quick_looks: (item) => {
    const last = item.task === 'look_frame' ? 'A full row is five.' : item.task === 'look_scatter' ? 'Dots can be anywhere.' : 'Dice have set patterns.';
    return fin('Seeing a number without counting.', [
      'Look at the dots.',
      'Find small groups you know.',
      'Say the groups together.',
      last
    ]);
  },
  counting: (item, ctx) => {
    const n = item.n;
    const scattered = item.task === 'count_scattered';
    return fin('Counting tells how many.', [
      isNum(n) ? `Look at ${n} things.` : 'Look at the things.',
      scattered ? 'Mark each one you count.' : 'Touch each thing once.',
      'Say 1, 2, 3.',
      isNum(n) ? `The last number is ${n}.` : 'The last tells how many.'
    ]);
  },
  bundles: (item, ctx) => {
    const c = ctx.cap;
    const a = item.numbers?.a;
    if (item.task === 'trade_up') {
      return fin('Ten ones make one ten.', [
        isNum(a) ? `Look at ${a} loose sticks.` : 'Look at the loose sticks.',
        'Tie ten into one bundle.',
        isNum(a) && a < 100 ? fit(c, `Tie them: ${plural(Math.floor(a / 10), 'bundle', 'bundles')} and ${a % 10} loose.`, `${plural(Math.floor(a / 10), 'bundle', 'bundles')} and ${a % 10} loose.`) : 'Tie each ten.',
        isNum(a) ? fit(c, placeParts(a), `${partsOf(a)}.`) : fit(c, 'Count the bundles, then the loose sticks.', 'Count bundles, then loose ones.')
      ]);
    }
    if (item.task === 'trade_down') {
      return fin('One ten is ten ones.', [
        'Look at the bundle of ten sticks.',
        'Untie it. Now there are ten loose sticks.',
        'One ten is the same as ten ones.',
        'Now there are more loose sticks.'
      ]);
    }
    return fin(fit(c, 'Make a number with bundles of ten.', 'Make it with bundles.'), [
      isNum(a) ? fit(c, `Look at ${a}. ${placeParts(a)}`, `Look at ${a}: ${partsOf(a)}.`, `Look at ${a}.`) : 'Look at the number to make.',
      isNum(a) && a < 100 ? fit(c, `Tie ${plural(Math.floor(a / 10), 'bundle', 'bundles')} of ten sticks.`, `Tie ${plural(Math.floor(a / 10), 'bundle', 'bundles')} of ten.`) : 'Make each part.',
      isNum(a) && a < 100 && a % 10 ? `Add ${a % 10} loose ${a % 10 === 1 ? 'stick' : 'sticks'}.` : '',
      isNum(a) && a >= 100 ? fit(c, 'Count the hundreds, then tens, then ones.', 'Count the biggest first.') : fit(c, 'Count the bundles by tens, then the loose ones.', 'Count bundles, then loose ones.')
    ]);
  },
  base_ten: (item, ctx) => {
    const c = ctx.cap;
    const { a, b } = item.numbers || {};
    if (item.task === 'compare' && isNum(a) && isNum(b)) {
      const hi = Math.max(a, b);
      return fin('Compare numbers using blocks.', [
        fit(c, `Look at ${a} and ${b} built with blocks.`, `Look at ${a} and ${b}.`),
        hi >= 1000 ? 'Compare the thousands first.' : hi >= 100 ? 'Compare the hundreds first.' : 'Compare the tens first.',
        fit(c, 'The first place that is different decides.', 'The first difference decides.'),
        fit(c, `${hi} is bigger. ${Math.min(a, b)} is smaller.`, `${hi} is bigger.`)
      ]);
    }
    if (isNum(a) && a >= 1000) {
      return fin('Make a number with blocks.', [
        `Look at ${a}.`,
        'A cube is a thousand.',
        'Take blocks for each place.',
        'Count the biggest blocks first.'
      ]);
    }
    const t = isNum(a) ? Math.floor(a / 10) : 0;
    const o = isNum(a) ? a % 10 : 0;
    const take = t && o ? fit(c, `Take ${t} long blocks and ${o} small ones.`, `Take ${t} long, ${o} small.`)
      : t ? `Take ${plural(t, 'long block', 'long blocks')}.` : `Take ${plural(o, 'small block', 'small blocks')}.`;
    return fin('Make a number with blocks.', [
      isNum(a) ? fit(c, `Look at ${a}. ${placeParts(a)}`, `Look at ${a}: ${partsOf(a)}.`, `Look at ${a}.`) : 'Look at the number to make.',
      'A long block is ten.',
      isNum(a) && a < 100 ? take : fit(c, 'Take the blocks for each place.', 'Take blocks for each place.'),
      isNum(a) && a >= 100 ? fit(c, 'Count the hundreds, then tens, then ones.', 'Count the biggest first.') : fit(c, 'Count the tens, then the ones.', 'Count tens, then ones.')
    ]);
  },
  place_value_chart: (item, ctx) => {
    const c = ctx.cap;
    const { a, b } = item.numbers || {};
    const zeroLine = 'A zero holds the place.';
    // Compare stops at 1000 (one thousand and nothing else): say the general words. Other tasks read a thousands column.
    if (!isNum(a) || a > 9999 || (a >= 1000 && item.task === 'compare')) return fin('Use the place value chart.', ['Look at the chart.', fit(c, 'Each column tells what a digit is worth.', 'Each column has a value.')]);
    if (a >= 1000) {
      const th = Math.floor(a / 1000);
      const [h, t, o] = digitsOf(a);
      if (item.task === 'read') {
        return fin('Read the number.', [
          'Look at the chart.',
          `Thousands: ${th}. Hundreds: ${h}.`,
          `Tens: ${t}. Ones: ${o}.`,
          `So the number is ${a}.`
        ]);
      }
      if (item.task === 'expanded') {
        const parts = [th * 1000, h * 100, t * 10, o].filter((x) => x > 0);
        return fin('Write a number in parts.', [
          fit(c, `Look at ${a}. Split it by its places.`, `Look at ${a}.`),
          fit(c, `${a} = ${parts.join(' + ')}.`, `Parts: ${parts.join(', ')}.`),
          fit(c, `The ${th} in the thousands place is ${th * 1000}.`, `${th} thousands is ${th * 1000}.`),
          fit(c, 'Add the parts back to get the number.', 'Add the parts back.')
        ]);
      }
      return fin('Build it in the chart.', [
        'Look at the chart.',
        fit(c, `Put ${th} thousands, ${h} hundreds.`, `Put ${th} thousands, ${h} hundreds.`),
        `Put ${t} tens, ${o} ones.`,
        zeroLine
      ]);
    }
    const [h, t, o] = digitsOf(a);
    const big = a >= 100;
    if (item.task === 'read') {
      return fin('Read the number.', [
        fit(c, 'Look at the chart. Read each column.', 'Look at the chart.'),
        big ? `Hundreds: ${h}. Tens: ${t}.` : `Tens: ${t}. Ones: ${o}.`,
        big ? `Ones: ${o}.` : fit(c, placeParts(a), `${partsOf(a)}.`),
        `So the number is ${a}.`
      ]);
    }
    if (item.task === 'expanded') {
      const parts = [h * 100, t * 10, o].filter((x) => x > 0);
      const first = [[h, 'hundreds', 100], [t, 'tens', 10], [o, 'ones', 1]].find((p) => p[0] > 0);
      return fin('Write a number in parts.', [
        fit(c, `Look at ${a}. Split it by its places.`, `Look at ${a}.`),
        fit(c, `${a} = ${parts.join(' + ')}.`, `Parts: ${parts.join(', ')}.`),
        fit(c, `The ${first[0]} in the ${first[1]} place is ${first[0] * first[2]}.`, `${first[0]} ${first[1]} is ${first[0] * first[2]}.`),
        fit(c, 'Add the parts back to get the number.', 'Add the parts back.')
      ]);
    }
    if (item.task === 'compare' && isNum(b)) {
      const da = digitsOf(a);
      const db = digitsOf(b);
      const k = da.findIndex((d, i) => d !== db[i]);
      const hi = Math.max(a, b);
      const lo = Math.min(a, b);
      return fin('Compare numbers by their places.', [
        fit(c, `Look at ${a} and ${b} in the chart.`, `Look at ${a} and ${b}.`),
        k >= 0 ? fit(c, `Start with the ${PLACE_NAMES[k]} place.`, `Start with ${PLACE_NAMES[k]}.`) : 'Start with the biggest place.',
        k >= 0 ? fit(c, `${Math.max(da[k], db[k])} is more than ${Math.min(da[k], db[k])}, so ${hi} is bigger.`, `${Math.max(da[k], db[k])} is more than ${Math.min(da[k], db[k])}.`) : `${hi} is bigger.`,
        fit(c, `${hi} > ${lo}. The sign opens towards the bigger number.`, `${hi} > ${lo}.`)
      ]);
    }
    const hasZero = big ? t === 0 || o === 0 : o === 0;
    const last = hasZero ? zeroLine : fit(c, 'The column tells what the digit is worth.', 'Each digit has a column.');
    return fin('Build it in the chart.', [
      'Look at the chart.',
      big ? fit(c, `Put ${h} in the hundreds column.`, `Put ${h} in hundreds.`) : `Put ${t} tens, ${o} ones.`,
      big ? `Put ${t} tens, ${o} ones.` : last,
      big ? last : ''
    ]);
  },
  number_words: (item, ctx) => {
    const c = ctx.cap;
    const n = item.n;
    return fin(fit(c, 'Number words are made of parts.', 'Number words have parts.'), [
      isNum(n) ? fit(c, `Look at ${n}. We say it as ${numberWord(n)}.`, `Look at ${n}: ${numberWord(n)}.`) : 'Look at the number word.',
      isNum(n) && n >= 20 ? 'Ty means tens.' : fit(c, 'Teen means ten and some ones.', 'Teen means ten and ones.'),
      'Say each part.',
      item.task === 'words_match' ? fit(c, 'Pick the number that matches the word.', 'Pick the matching number.') : fit(c, 'Build the word by choosing its parts.', 'Build the word from parts.')
    ]);
  },
  number_bonds: (item, ctx) => {
    const c = ctx.cap;
    return fin('Two parts make a whole.', [
      fit(c, 'Look at the two parts and the whole.', 'Look at the parts.'),
      fit(c, 'Part and part make the whole.', 'Parts make the whole.'),
      item.task === 'bond_missing' ? fit(c, 'Take the part you know from the whole.', 'Take away the known part.') : item.task === 'bond_ways' ? fit(c, 'Find other pairs of parts that make the same whole.', 'Find other pairs of parts.') : fit(c, 'Add the two parts to find the whole.', 'Add the two parts.'),
      fit(c, 'Check: put the parts together again.', 'Check: put them together.')
    ]);
  },
  hundred_chart: hundredChart,
  column_board: (item, ctx) => {
    const c = ctx.cap;
    const { a, b } = item.numbers || {};
    const sub = item.task === 'column_subtract';
    const sign = sub ? '−' : '+';
    const verb = sub ? 'Take away' : 'Add';
    const res = isNum(a) ? (sub ? a - b : a + b) : null;
    const regroup = /regroup/.test(ctx.title) && !/no regroup/.test(ctx.title);
    const tensOnly = ctx.tens || (isNum(a) && a % 10 === 0 && b % 10 === 0);
    return fin(sub ? fit(c, 'Take away one column at a time.', 'Take away column by column.') : fit(c, 'Add one column at a time.', 'Add column by column.'), [
      isNum(a) ? fit(c, `Look at ${a} and ${b} in columns.`, `Look at ${a} and ${b}.`) : fit(c, 'Look at the columns. Each digit has a column.', 'Look at the columns.'),
      tensOnly ? fit(c, 'Both have 0 ones, so only tens change.', 'Only the tens change.') : fit(c, 'Always start with the ones, on the right.', 'Start with the ones.'),
      regroup && !tensOnly ? (sub ? fit(c, 'Not enough ones? Untie one ten.', 'Untie a ten.') : fit(c, 'Ten or more ones? Tie a bundle.', 'Tie a bundle of ten.')) : tensOnly ? `${verb} the tens column.` : fit(c, `${verb} the ones, then the tens${isNum(a) && a >= 100 ? ' and hundreds' : ''}.`, `${verb} the ones, then the tens.`, `${verb} the ones first.`),
      isNum(a) ? `${a} ${sign} ${b} = ${res}.` : fit(c, 'Read the answer from the columns.', 'Read the answer.')
    ]);
  },
  ten_frame: undefined,
  skip_line: (item, ctx) => {
    const c = ctx.cap;
    const { n, b } = item;
    const known = isNum(n) && isNum(b);
    if (item.task === 'skip_times') {
      return fin('Times means that many equal hops.', [
        'Look at the hops on the number line.',
        known ? `Count the hops: ${n}. Each hop is ${b}.` : 'Count the hops and their size.',
        known ? `${n} hops of ${b} is ${n * b}.` : 'Add the same size hop again and again.',
        known ? `${n} × ${b} = ${n * b}.` : 'The total is where you land.'
      ]);
    }
    return fin('Skip counting means hopping in equal jumps.', [
      'Look at the number line with equal hops.',
      known ? fit(c, `Hop by ${b}, ${n} times: ${say(run(0, n, b, 1))}.`, `Hop by ${b}, ${n} times.`) : 'Every hop is the same size.',
      'Say the number you land on each time.',
      known ? `${n} hops of ${b} land on ${n * b}.` : 'The last number is where you land.'
    ]);
  },
  equal_groups: (item) => {
    if (item.task === 'groups_make') {
      return fin('Make groups with the same number in each.', [
        'Look at the things to put in groups.',
        'Put the same number in every group.',
        'Count each group to check.',
        'Every group must match.'
      ]);
    }
    if (item.task === 'groups_count') {
      return fin('Adding the same number again and again.', [
        'Look at the groups. Each is equal.',
        'Count the groups, then each group.',
        'Add the groups together to find the total.',
        'Counting equal groups is repeated adding.'
      ]);
    }
    return fin('Equal groups have the same number in each.', [
      'Look at the groups.',
      'Count how many are in each group.',
      'Same number in each? They are equal.',
      'One group is different? Not equal.'
    ]);
  },
  arrays: (item, ctx) => {
    const c = ctx.cap;
    if (item.task === 'array_turn') {
      return fin('Turning an array does not change the total.', [
        'Look at the rows and columns.',
        'Turn it. Rows become columns.',
        'Count again. The total is the same.',
        'Turning only moves the counters.'
      ]);
    }
    const known = isNum(item.n) && isNum(item.b);
    return fin('An array is things in rows and columns.', [
      'Look at the rows. A row goes across.',
      'Look at the columns. A column goes down.',
      known ? fit(c, `There are ${item.n} rows with ${item.b} in each row.`, `${item.n} rows of ${item.b}.`) : 'Count the things in one row.',
      known ? `${item.n} × ${item.b} = ${item.n * item.b}.` : 'Add every row to find the total.'
    ]);
  },
  times_ten: (item) => {
    const n = item.n;
    return fin('Times ten means that many bundles of ten.', [
      isNum(n) ? `Look at the ${n} bundles of ten sticks.` : 'Look at the bundles of ten sticks.',
      'Count in tens: 10, 20, 30.',
      isNum(n) ? `${n} tens is ${n * 10}.` : 'Each bundle adds one ten.',
      isNum(n) ? `${n} × 10 = ${n * 10}.` : 'Times ten is tens counted that many times.'
    ]);
  },
  sharing_plates: (item, ctx) => {
    const c = ctx.cap;
    const { n, b } = item;
    const known = isNum(n) && isNum(b);
    if (item.task === 'share_groups') {
      return fin('Making groups: the same number in each.', [
        known ? `Look at the ${n * b} things.` : 'Look at the things.',
        known ? `Make groups of ${b} until none are left.` : 'Make equal groups until none are left.',
        'Count the groups.',
        known ? `${n * b} ÷ ${b} = ${n}.` : 'The number of groups is the answer.'
      ]);
    }
    return fin('Sharing means every plate gets the same.', [
      known ? fit(c, `Look at the ${n * b} things and ${n} plates.`, `Look at ${n * b} things and ${n} plates.`) : 'Look at the things and the plates.',
      'Put one thing on each plate.',
      'Keep going until none are left.',
      known ? `${n * b} ÷ ${n} = ${b}.` : 'Count what is on one plate.'
    ]);
  },
  share_or_group: () => fin('Share or group? Look at what we know.', [
    'Look at what the question tells us.',
    'Sharing: we know how many groups.',
    'Grouping: we know how many in each group.',
    'Decide which one this question is.'
  ]),
  fact_family: (item, ctx) => {
    const c = ctx.cap;
    const { n, b } = item;
    const known = isNum(n) && isNum(b);
    return fin('Times and divide go together.', [
      known ? fit(c, `Look at the array: ${n} rows of ${b}.`, `Look at ${n} rows of ${b}.`) : 'Look at the array.',
      known ? `${n} × ${b} = ${n * b}.` : 'Rows times columns gives the total.',
      known ? `${n * b} ÷ ${b} = ${n}.` : 'The total divided by one side gives the other.',
      known ? `${n * b} ÷ ${n} = ${b}.` : 'One array gives four facts.'
    ]);
  },
  fair_shares: () => fin('Fair shares are equal parts.', [
    'Look at the whole shape.',
    'Cut it into parts the same size.',
    'Shade one part.',
    'Parts of different sizes are not fair.'
  ]),
  is_it_a_half: (item, ctx, step) => {
    const f = fractionName(step, item);
    const k = item.task === 'quarter_or_not' ? 4 : item.task === 'half_or_not' ? 2 : f.k;
    const word = k === 4 ? 'quarter' : 'half';
    return fin(`A ${word} is one of ${k === 4 ? 'four' : 'two'} equal parts.`, [
      'Look at the shape and its parts.',
      `Count the parts. Are there ${k === 4 ? 'four' : 'two'}?`,
      'Check the parts are the same size.',
      `${k === 4 ? 'Four' : 'Two'} equal parts: each part is a ${word}.`
    ]);
  },
  fraction_strips: (item, ctx, step) => {
    const f = fractionName(step, item);
    return fin('Fraction strips show equal parts.', [
      'Look at the strips. All the same length.',
      `Cut a strip into ${f.k} equal parts.`,
      `${f.k} equal parts are called ${f.word}.`,
      `One part is one ${f.one}. We write 1/${f.k}.`
    ]);
  },
  fraction_of_group: (item) => {
    const k = item.task === 'group_eighth' ? 8 : item.task === 'group_quarter' ? 4 : 2;
    const word = k === 8 ? 'eighth' : k === 4 ? 'quarter' : 'half';
    return fin('Find a fraction of a group.', [
      'Look at the group of things.',
      `Make ${k} equal groups.`,
      'Count what is in one group.',
      `One of the ${k} groups is one ${word}.`
    ]);
  },
  compare_fractions: () => fin('Compare fractions of wholes the same size.', [
    'Look at the two shaded parts.',
    'Both wholes are the same size.',
    'More parts means each part is smaller.',
    'Fewer parts means each part is bigger.'
  ]),
  ordinals: (item, ctx) => {
    const c = ctx.cap;
    const { n, b } = item;
    return fin('Ordinal numbers tell the place in a line.', [
      isNum(n) ? `Look at the line of ${n} children.` : 'Look at the line of children.',
      'Start at the front. The front is 1st.',
      isNum(b) ? fit(c, `Count along to ${ordinal(b)}: ${say(Array.from({ length: b }, (_, k) => ordinal(k + 1)))}.`, `Count along to ${ordinal(b)}.`) : 'Count along to the place you want.',
      '1st, 2nd, 3rd: say each place in order.'
    ]);
  },
  divide_ways: (item, ctx) => {
    const c = ctx.cap;
    const { n, b } = item;
    const known = isNum(n) && isNum(b);
    const things = known ? fit(c, `Look at the ${n * b} things in ${n} equal groups.`, `Look at ${n * b} things in ${n} groups.`) : 'Look at the things in equal groups.';
    if (item.task === 'divide_tiles') {
      return fin('Division can be written with number tiles.', [
        things,
        known ? fit(c, `Touch the tiles in order: ${n * b}, ÷, ${n}, =, ${b}.`, 'Touch the tiles in order.') : 'Touch the tiles in order.',
        '÷ means share into equal groups.',
        known ? `${n * b} ÷ ${n} = ${b}.` : 'Read the sentence you made.'
      ]);
    }
    if (item.task === 'divide_bar') {
      return fin('A bar can show division.', [
        known ? `Look at the bar. It is all ${n * b}.` : 'Look at the bar. It is the whole.',
        known ? `Cut the bar into ${n} equal parts.` : 'Cut the bar into equal parts.',
        known ? `Each part is ${b}.` : 'Every part is the same.',
        known ? `${n * b} ÷ ${n} = ${b}.` : 'The whole, ÷, the parts, =, one part.'
      ]);
    }
    return fin('Division means sharing into equal groups.', [
      things,
      known ? `Each group has ${b}.` : 'Count one group.',
      '÷ means share into equal groups.',
      known ? `${n * b} ÷ ${n} = ${b}.` : 'We write whole, ÷, groups, =, answer.'
    ]);
  },
  repeated_subtraction: (item, ctx) => {
    const c = ctx.cap;
    const { n, b } = item;
    const known = isNum(n) && isNum(b);
    return fin('Repeated subtraction means taking away again and again.', [
      known ? fit(c, `Look at the number line. Start on ${n * b}.`, `Look at ${n * b} on the number line.`) : 'Look at the number line.',
      known ? fit(c, `Hop back ${b} each time: ${say(run(n * b, n, b, -1))}.`, `Hop back ${b} each time.`) : 'Hop back the same size each time.',
      'Count the hops until you reach 0.',
      known ? fit(c, `${n} hops, so ${n * b} ÷ ${b} = ${n}.`, `${n * b} ÷ ${b} = ${n}.`) : 'The number of hops is the answer.'
    ]);
  }
};
delete PACK_NARRATION.ten_frame;

// ---- the entry point ------------------------------------------------------------------------------------------------

/** Used when no template fits. Short enough for every grade. */
export const FALLBACK_LINES = ['Look at the screen.', 'Watch each step.'];

/**
 * Show me words for one stage of a step, from that item's own numbers. Always returns { intro, lines } (2 to 4 lines,
 * line 1 starts "Look at"). The same tool says different things in different steps, so the step decides the wording
 * (a hundred chart in a "missing numbers" step is about the pattern, in an "add multiples of 10" step about rows).
 */
export const narrationForStage = (step, stageIndex, item) => {
  const stage = step?.stages?.[stageIndex];
  const it = item || {};
  const ctx = contextOf(step, it);
  const isWord = stage?.kind === 'word' || it.cpa === 'word';
  let out = null;
  if (isWord) {
    const make = STORY_NARRATION[stage?.storyType || it.storyType];
    out = make ? make(unknownOf({ ...it, storyType: stage?.storyType || it.storyType }), ctx) : null;
  } else {
    const method = getMethod(it.method) || (stage?.kind === 'method' ? getMethod(stage.tool) : null);
    const n = it.numbers || {};
    const hasNumbers = isNum(n.a) && isNum(n.b);
    if (method && METHOD_NARRATION[method.id] && hasNumbers && (method.id !== 'add_three' || isNum(n.c)) && (method.id !== 'skip_count' || isNum(n.count))) {
      out = METHOD_NARRATION[method.id](n, ctx, method);
    } else if (!method) {
      const make = PACK_NARRATION[it.tool || stage?.tool];
      if (make) out = make({ ...it, task: it.task || stage?.task }, ctx, step);
    }
  }
  if (!out) return { intro: '', lines: [...FALLBACK_LINES] };
  return out;
};

const BANNED_CHILD_PHRASES = /well done|great job|your turn|now you try|next one|do it on your own|let us|let's/i;

/**
 * Problems with a narration (empty list = fine). Used by the tests and the admin preview. Pass the step (or its id or grade)
 * to check against its own cap: 5 words in Grade 1, 8 in Grades 2 and 3; without it the Grade 2 and 3 cap is used.
 */
export const narrationProblems = (nar, forStep) => {
  const out = [];
  const L = NARRATION_LIMITS;
  const cap = capFor(forStep);
  if (!nar || !Array.isArray(nar.lines)) return ['no narration'];
  if (wordsIn(nar.intro) > cap) out.push(`intro has ${wordsIn(nar.intro)} words (cap ${cap}): ${nar.intro}`);
  if (nar.lines.length < L.minLines || nar.lines.length > L.maxLines) out.push(`${nar.lines.length} lines`);
  nar.lines.forEach((l, i) => { if (wordsIn(l) > cap) out.push(`line ${i + 1} has ${wordsIn(l)} words (cap ${cap}): ${l}`); });
  if (nar.lines[0] && !/^Look at\b/.test(nar.lines[0])) out.push('line 1 must start with "Look at"');
  const all = [nar.intro, ...nar.lines].join(' ');
  if (/[{}]|undefined|NaN|null|Infinity/.test(all)) out.push('unfilled placeholder');
  if (/!/.test(all)) out.push('exclamation mark');
  if (BANNED_CHILD_PHRASES.test(all)) out.push('banned phrase');
  if (new Set(nar.lines).size !== nar.lines.length) out.push('duplicate lines');
  if (nar.intro && nar.intro === nar.lines[0]) out.push('intro repeats line 1');
  return out;
};

// ---- why: a short child version of each decision ----------------------------------------------------------------------
// p = what the child is asked (at most 5 words where a Grade 1 step uses it, else 8; same numbers as the decision's own
// question); e = said after the answer (at most 8 words, same meaning as the decision's rule). Every decision id a step uses
// in skillMap/steps.js is here.

export const WHY_TABLE = {
  sort_rule: { p: 'What was my rule?', e: 'Things that are the same go together.' },
  compare_how_check: { p: 'How can we check?', e: 'Match them up. Left over means more.' },
  order_flip: { p: 'Why does the order flip?', e: 'Same line, read from the other end.' },
  pattern_next: { p: 'What comes next?', e: 'The part that repeats comes again and again.' },
  subitise_how_many: { p: 'How many did you see?', e: 'Look for groups you know.' },
  count_touch_once: { p: 'Touch each one once.', e: 'Touch each once. Last number tells how many.' },
  count_same_moved: { p: 'Did spreading change how many?', e: 'Moving keeps the same number.' },
  build_teen: { p: 'What does \'teen\' tell us?', e: 'Break the word into parts.' },
  trade_when: { p: 'Do we have 10 sticks?', e: 'Ten ones make one ten.' },
  column_for_digit: { p: 'Where does the 7 go?', e: 'The column tells what a digit is worth.' },
  word_tricky: { p: 'Which number is \'nineteen\'?', e: 'Look at the word end: teen or ty.' },
  compare_bigger: { p: 'Which number is more?', e: 'The first place that is different decides.' },
  bond_missing: { p: '9 and what make 10?', e: 'Part and part make the whole.' },
  story_type: { p: 'Which picture fits the story?', e: 'Ask what happens to the group.' },
  count_on_start: { p: 'Where do we start?', e: 'Start at the bigger number.' },
  line_which: { p: 'Which line do we need?', e: 'The hop decides the marks on the line.' },
  add_three_pair: { p: 'Which two make 10 first?', e: 'Find two numbers making 10.' },
  ones_only_change: { p: 'Why only the ones change?', e: 'We add only ones, so only ones change.' },
  tens_only_change: { p: 'Why only the tens change?', e: 'No ones to add, so tens change.' },
  make_ten_first: { p: 'What do we do first?', e: 'Fill the ten first, then add the rest.' },
  hop_size: { p: 'How big should each hop be?', e: 'Use the biggest hop that fits.' },
  stop_at_ten: { p: 'Why stop at the ten?', e: 'Hop back to ten first, then the rest.' },
  add_finds_takeaway: { p: 'Why does counting up work?', e: 'They undo each other. Count up.' },
  chart_row: { p: 'Which row is 47 in?', e: 'The tens pick the row.' },
  chart_move: { p: 'Which way do we move for +10?', e: 'Down is ten more. Right is one more.' },
  trade_down_when: { p: 'Need 14 loose sticks, have 4. What now?', e: 'One ten is the same as ten ones.' },
  compare_place: { p: 'Which place do we look at first?', e: 'Start with the biggest place.' },
  compare_symbol: { p: 'Which sign goes here?', e: 'The sign opens towards the bigger number.' },
  chart_tens_first: { p: 'Do we move tens or ones first?', e: 'Tens first, then ones.' },
  fr_which_equal: { p: 'Which chapati is cut into two equal parts?', e: 'Equal parts are the same size.' },
  fs_tap_half: { p: 'Which part is one half?', e: 'A half is one of two equal parts.' },
  fr_name: { p: 'What is one of two equal parts called?', e: 'The number of equal parts names it.' },
  column_start: { p: 'Which column do we start with?', e: 'Always start with the ones, on the right.' },
  carry_when: { p: 'Do we need to carry?', e: 'Ten or more? Carry a bundle.' },
  tens_with_tens: { p: 'Why add tens with tens?', e: 'Tens go with tens, ones with ones.' },
  add_checks_takeaway: { p: 'Why can adding check a take-away?', e: 'Add the answer back to the start.' },
  untie_when: { p: 'Do we need to untie a ten?', e: 'Not enough? Untie one ten for 10 more.' },
  group_equal: { p: 'Are the groups equal?', e: 'Equal groups: the same number in each.' },
  times_swap_same: { p: 'Why 3 × 4 equals 4 × 3?', e: 'Turning keeps the total the same.' },
  share_fair: { p: 'To share fairly, what must be true?', e: 'Sharing fairly means every plate gets the same.' },
  sg_which: { p: 'Is this sharing or grouping?', e: 'Know the groups? Sharing. Know each group? Grouping.' },
  fam_times: { p: '4 rows of 5. 4 × 5?', e: 'Times means that many equal groups.' },
  ordinal_who: { p: 'Who is 2nd?', e: 'Start at the front. The front is 1st.' },
  chart_page: { p: 'Which page has 647?', e: 'The hundreds tell the page.' },
  zero_place: { p: 'Which column does the 0 go in?', e: 'A zero holds the place.' },
  fg_groups: { p: 'How many equal groups do we make?', e: 'Halves: 2 groups. Quarters: 4. Eighths: 8.' },
  fc_tap_bigger: { p: 'Which shaded part is bigger?', e: 'Both wholes are the same size.' },
  hundreds_with_hundreds: { p: 'Why add hundreds with hundreds?', e: 'Line up columns by worth: hundreds with hundreds.' },
  untie_zero: { p: 'No tens to untie. What now?', e: 'No tens? Untie from the next column.' },
  add_finds_gap: { p: 'Why can adding find the gap?', e: 'Count up from the small number.' },
  array_turn_answer: { p: 'Why does turning give the same answer?', e: 'Turning moves the counters. None are added.' },
  back_next: { p: 'Take away 2. Where next?', e: 'Every hop takes away the same.' },
  skip_next: { p: 'Hop 2 more. Where do we land?', e: 'Every hop is the same size.' },
};

const findDecision = (id) => registry.catalog().decisions.find((d) => d.id === id) || null;
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

// Short safe words for a step whose decision has no WHY_TABLE entry (or one that is over its cap): never a cut-off sentence.
const SAFE_PROMPT = 'Why does this work?';
const SAFE_EXPLANATION = 'Look at it again.';

/** { childPrompt, explanation } for a step's why question, from its decision's prompt and rule; null when the step has none. */
export const whyForStep = (step) => {
  const why = step?.why;
  if (!why) return null;
  const promptCap = capFor(step);
  const explanationCap = NARRATION_LIMITS.explanation;
  const entry = why.decision ? WHY_TABLE[why.decision] : null;
  if (entry && wordsIn(entry.p) <= promptCap && wordsIn(entry.e) <= explanationCap) return { childPrompt: entry.p, explanation: entry.e };
  const d = why.decision ? findDecision(why.decision) : null;
  const prompt = d?.prompt || why.text || '';
  const rule = d?.rule || '';
  return {
    childPrompt: prompt && wordsIn(prompt) <= promptCap ? prompt : SAFE_PROMPT,
    explanation: rule && wordsIn(rule) <= explanationCap ? rule : SAFE_EXPLANATION
  };
};

/** True when the explanation only repeats the decision's own rule (the player already shows the rule, so it is not said twice). */
export const explanationRepeatsRule = (step, explanation) => {
  const d = step?.why?.decision ? findDecision(step.why.decision) : null;
  return !!d && norm(d.rule) === norm(explanation);
};
