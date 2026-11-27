// The engine writes the Show me words and the why words itself. Pure: no clock, no database, no AI.
// narrationForStage(step, stageIndex, item) -> { intro, lines } with the item's real numbers.
// whyForStep(step) -> { childPrompt, explanation } from the step's decision (a short child version per decision id).
// Rules (Stiano): assume the child knows nothing; line 1 starts "Look at"; 2 to 4 lines of at most 12 words, one idea each;
// a maths word is explained the first time it appears; no praise, no filler. Where a tool already says something on screen in
// show mode, the same words are used here (frontend/src/engine/methods/index.ts stageShowHead, TensOnesBlocks tensOnesSentence,
// TenFrame "Move N over", the decision rules from the catalog).
import { getMethod, threePlan } from '../methods/index.js';
import '../packs/index.js';
import { registry } from '../core/registry.js';
import { makeStory } from '../packs/maths/storyMaker.js';

export const NARRATION_LIMITS = { intro: 10, line: 12, minLines: 2, maxLines: 4, childPrompt: 10, explanation: 20 };

// ---- small helpers -----------------------------------------------------------------------------------------------

const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const nextTen = (a) => a + 10 - (a % 10);
const joinAnd = (parts) => (parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0] || '');
const isNum = (v) => Number.isFinite(v);

/** Numbers said out loud: up to four in full, longer runs as "a, b, up to z" so a line stays short. */
const say = (nums) => (nums.length > 4 ? `${nums[0]}, ${nums[1]}, up to ${nums[nums.length - 1]}` : nums.join(', '));
const run = (from, count, size, dir) => Array.from({ length: count }, (_, k) => from + dir * size * (k + 1));

/** "930 is 9 hundreds and 3 tens." Says what each digit is worth (like the tools' tensOnesSentence). */
export const placeParts = (v) => {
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
  return `${v} is ${joinAnd(parts)}.`;
};

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const numberWord = (n) => (n < 20 ? ONES[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '') : n === 100 ? 'one hundred' : String(n));
const ordinal = (k) => {
  const last = k % 100 >= 11 && k % 100 <= 13 ? 0 : k % 10;
  return `${k}${last === 1 ? 'st' : last === 2 ? 'nd' : last === 3 ? 'rd' : 'th'}`;
};

/** What the step is about, from its id and title (the same item can sit in different steps). */
const contextOf = (step) => {
  const title = String(step?.title || '').toLowerCase();
  const id = String(step?.id || '');
  return { add: /^\dA/.test(id), sub: /^\dS/.test(id), missing: /missing/.test(title), tens: /multiples of 10/.test(title), title };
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
const stageLine = (s, first, lead = '') => `${lead}${first ? hopHead(s, true) : lowerFirst(hopHead(s, false))}: ${say(run(s.from, s.hops, s.size, dirOf(s) === 'on' ? 1 : -1))}.`;

const fin = (intro, lines) => {
  const seen = new Set();
  const out = lines.filter((l) => l && !seen.has(l) && seen.add(l));
  return { intro: intro === out[0] ? '' : intro, lines: out };
};

// ---- the 12 methods -----------------------------------------------------------------------------------------------

const lineMethod = (m, n, { intro, look, closing, firstLead = '' }) => {
  const stages = m.stages(n);
  const lines = [look];
  if (stages.length <= 2) stages.forEach((s, i) => lines.push(stageLine(s, i === 0, i === 0 ? firstLead : 'Then ')));
  else {
    lines.push(stageLine(stages[0], true, firstLead));
    lines.push(`Then ${stages.slice(1).map((s) => lowerFirst(hopHead(s, false))).join(', then ')}.`);
  }
  lines.push(closing);
  return fin(intro, lines);
};

const METHOD_NARRATION = {
  count_all: (n) => fin('Adding means putting groups together.', [
    `Look at the first group. It has ${n.a}.`,
    `Now look at the second group. It has ${n.b}.`,
    'Count all of them, starting from one.',
    `There are ${n.a + n.b} altogether. ${n.a} + ${n.b} = ${n.a + n.b}.`
  ]),
  take_away: (n) => fin('Taking away means some go.', [
    `Look at the group. It has ${n.a}.`,
    `Take away ${n.b} of them.`,
    'Count the ones that are left.',
    `${n.a - n.b} ${n.a - n.b === 1 ? 'is' : 'are'} left. ${n.a} − ${n.b} = ${n.a - n.b}.`
  ]),
  count_on: (n) => {
    const big = Math.max(n.a, n.b);
    const small = Math.min(n.a, n.b);
    return fin('Count on from the bigger number.', [
      `Look at ${n.a} and ${n.b}. The bigger number is ${big}.`,
      `Start on ${big}. Count on means say the next numbers.`,
      `Hop on ${small}: say ${say(run(big, small, 1, 1))}.`,
      `You land on ${big + small}. ${n.a} + ${n.b} = ${n.a + n.b}.`
    ]);
  },
  count_back: (n) => fin('Count back from the start number.', [
    `Look at ${n.a}. Start on ${n.a}.`,
    'Count back means say the numbers before it.',
    `Hop back ${n.b}: say ${say(run(n.a, n.b, 1, -1))}.`,
    `You land on ${n.a - n.b}. ${n.a} − ${n.b} = ${n.a - n.b}.`
  ]),
  make_ten: (n) => {
    const need = 10 - n.a;
    const rest = n.b - need;
    return fin('Fill the ten frame first.', [
      `Look at the first frame. It has ${n.a}.`,
      `It needs ${need} more to make ten.`,
      `Move ${need} from the ${n.b} over. ${rest} ${rest === 1 ? 'is' : 'are'} left.`,
      `Ten and ${rest} more is ${n.a + n.b}. ${n.a} + ${n.b} = ${n.a + n.b}.`
    ]);
  },
  add_three: (n) => {
    const p = threePlan(n);
    const word = p.target === 5 ? 'five' : 'ten';
    return fin('Add three numbers, two at a time.', [
      `Look at ${n.a}, ${n.b} and ${n.c}.`,
      p.makes ? `${p.first} and ${p.second} make ${word}, so add them first.` : `Add two of them first: ${p.first} + ${p.second} = ${p.first + p.second}.`,
      `Then add ${p.third}: ${p.first + p.second} + ${p.third} = ${p.total}.`,
      `So ${n.a} + ${n.b} + ${n.c} = ${p.total}.`
    ]);
  },
  jump_forward_to_ten: (n, ctx, m) => lineMethod(m, n, {
    intro: 'Hop to the next ten first.',
    look: `Look at the number line. Start at ${n.a}.`,
    closing: `You land on ${n.a + n.b}. ${n.a} + ${n.b} = ${n.a + n.b}.`
  }),
  jump_back_to_ten: (n, ctx, m) => lineMethod(m, n, {
    intro: 'Hop back to the ten first.',
    look: `Look at the number line. Start at ${n.a}.`,
    closing: `You land on ${n.a - n.b}. ${n.a} − ${n.b} = ${n.a - n.b}.`
  }),
  count_up_missing: (n, ctx, m) => lineMethod(m, n, {
    intro: 'Count up to find the missing number.',
    look: `Look at ${n.a} and ${n.b}. Start at ${n.a}, count up to ${n.b}.`,
    closing: `The hops add up to ${n.b - n.a}. ${n.a} + ${n.b - n.a} = ${n.b}.`
  }),
  skip_count: (n, ctx) => {
    const count = n.count ?? 0;
    const end = n.a + n.b * count;
    return fin('Skip counting means counting in equal jumps.', [
      `Look at the number line. Start at ${n.a}.`,
      `Every jump is the same size, ${n.b}.`,
      `Count by ${n.b}s: ${say(run(n.a, count, n.b, 1))}.`,
      ctx.missing ? `We land on ${end}. A missing number fits the same jumps.` : `We counted ${count} jumps of ${n.b}. We land on ${end}.`
    ]);
  },
  add_tens_ones: (n, ctx, m) => {
    const stages = m.stages(n);
    const lines = [`Look at ${n.b}. ${placeParts(n.b)}`];
    stages.forEach((s, i) => lines.push(i === 0 ? stageLine(s, true, `Start at ${n.a}. `) : stageLine(s, false, 'Then ')));
    lines.push(`You land on ${n.a + n.b}. ${n.a} + ${n.b} = ${n.a + n.b}.`);
    return fin('Add the tens first, then the ones.', lines);
  },
  sub_tens_ones: (n, ctx, m) => {
    const lines = [`Look at ${n.b}. ${placeParts(n.b)}`];
    m.stages(n).forEach((s, i) => lines.push(i === 0 ? stageLine(s, true, `Start at ${n.a}. `) : stageLine(s, false, 'Then ')));
    lines.push(`You land on ${n.a - n.b}. ${n.a} − ${n.b} = ${n.a - n.b}.`);
    return fin('Take away the tens first, then the ones.', lines);
  }
};

// ---- word stages: one template per story type -------------------------------------------------------------------

// Each takes the unknown the item asks for (result, change, start, whole, part, diff, each) and says what the child finds.
const STORY_NARRATION = {
  joining: (u) => fin('Joining means some are there, then more come.', [
    'Look at the story. Some are there at the start.',
    u === 'start' ? 'Then more come. We know how many there are now.' : 'Then more come.',
    u === 'change' ? 'Now there are more than at the start.' : 'Adding puts the groups together.',
    u === 'change' ? 'Find how many came to make the total.'
      : u === 'start' ? 'Find how many there were at the start.'
        : 'Add the two numbers to find how many altogether.'
  ]),
  taking_away: (u) => fin('Taking away means some go.', [
    'Look at the story. Some are there at the start.',
    u === 'start' ? 'Then some go away. We know how many are left.' : 'Then some go away.',
    'Taking away makes the group smaller.',
    u === 'change' ? 'Find how many went away from the start.'
      : u === 'start' ? 'Find how many there were at the start.'
        : 'Take the ones that go from the start. Count what is left.'
  ]),
  part_whole: (u) => fin('Parts make a whole.', u === 'part' ? [
    'Look at the story. Find the whole and one part.',
    'The whole is all of the things together.',
    'Part and part make the whole.',
    'Find the other part, the one that is missing.'
  ] : [
    'Look at the story. Find the two parts.',
    'The whole is all of the things together.',
    'Part and part make the whole.',
    'Add the parts to find the whole.'
  ]),
  comparing: () => fin('Comparing means finding which has more or fewer.', [
    'Look at the two groups in the story.',
    'Find the bigger group and the smaller group.',
    'Take the smaller number from the bigger number.',
    'The answer tells how many more the bigger group has.'
  ]),
  equal_groups: () => fin('Equal groups have the same number in each.', [
    'Look at the story. Find how many groups there are.',
    'Find how many are in each group.',
    'Add the same number once for each group.',
    'The answer is how many there are altogether.'
  ]),
  sharing: () => fin('Sharing means everyone gets the same.', [
    'Look at the story. Find the total to share.',
    'Find how many children share it.',
    'Give one each, again and again, until none are left.',
    'Count how many each one gets.'
  ])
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

const chartMissing = (ctx) => fin('Fill the empty squares by the pattern.', [
  'Look at the hundred chart. Some squares are empty.',
  `Find how much each number ${ctx.sub ? 'goes down' : 'goes up'} by.`,
  `${ctx.sub ? 'Take that away from' : 'Add that to'} the number before the empty square.`,
  'Find the missing number that fits the empty square.'
]);

const HUNDRED_CHART = {
  find: (item) => {
    const a = item.numbers?.a;
    return fin('Find a number on the chart.', [
      'Look at the hundred chart. Each row has ten numbers.',
      isNum(a) ? `Find ${a}. Find the row by the tens, then count along.` : 'Find the row by the tens, then count along.',
      isNum(a) ? `Put your finger on ${a}.` : 'Put your finger on the number.',
      'Numbers go up by one as you go right.'
    ]);
  },
  move: () => fin('Move on the hundred chart.', [
    'Look at the hundred chart. Each row has ten numbers.',
    'Down is ten more. Up is ten less.',
    'Right is one more. Left is one less.'
  ]),
  chart_add: (item) => {
    const { a, b } = item.numbers;
    const t = Math.floor(b / 10);
    const o = b % 10;
    return fin('Add by moving: tens first, then ones.', [
      `Look at ${a} on the chart. Start there.`,
      t > 0 ? `Add ${plural(t, 'ten', 'tens')}: move down ${plural(t, 'row', 'rows')}.` : '',
      o > 0 ? `Add ${plural(o, 'one', 'ones')}: move right ${o}.` : '',
      `You land on ${a + b}. ${a} + ${b} = ${a + b}.`
    ]);
  },
  chart_subtract: (item) => {
    const { a, b } = item.numbers;
    const t = Math.floor(b / 10);
    const o = b % 10;
    return fin('Take away by moving: tens first, then ones.', [
      `Look at ${a} on the chart. Start there.`,
      t > 0 ? `Take away ${plural(t, 'ten', 'tens')}: move up ${plural(t, 'row', 'rows')}.` : '',
      o > 0 ? `Take away ${plural(o, 'one', 'ones')}: move left ${o}.` : '',
      `You land on ${a - b}. ${a} − ${b} = ${a - b}.`
    ]);
  }
};

const hundredChart = (item, ctx) => {
  if (ctx.missing || item.task === 'missing') return chartMissing(ctx);
  const a = item.numbers?.a;
  if (ctx.tens && ['find', 'move'].includes(item.task)) {
    const down = !ctx.sub;
    if (isNum(a) && (down ? a + 10 <= 100 : a > 10)) {
      return fin(down ? 'Add ten by moving down one row.' : 'Take away ten by moving up one row.', [
        'Look at the hundred chart. Each row has ten numbers.',
        `Start on ${a}. ${down ? 'Down one row is ten more.' : 'Up one row is ten less.'}`,
        `Move ${down ? 'down' : 'up'} one row. You land on ${down ? a + 10 : a - 10}.`,
        'A multiple of ten only changes the tens.'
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
    ? fin('Order means putting things in a line by size.', [
      'Look at the things. Find the smallest one.',
      'Put it first. Then put the next smallest.',
      'Smallest to biggest: each one is bigger than the one before.',
      'Read the line backwards to go biggest to smallest.'
    ])
    : fin('Sorting means putting things that are alike together.', [
      'Look at all the things. Find one way they are alike.',
      'Put the things that are alike in the same group.',
      'That way is your rule, like colour, shape or size.'
    ])),
  compare_sets: (item) => (item.task === 'compare_match'
    ? fin('Matching means pairing one with one.', [
      'Look at the two sets of things.',
      'Join one thing from each set with a line.',
      'Look at what is left over.',
      'The set with things left over has more.'
    ])
    : fin('Count each set, then compare.', [
      'Look at the two sets of things.',
      'Count the first set. Touch each thing once.',
      'Count the second set the same way.',
      'The bigger number is the set with more.'
    ])),
  patterns: (item, ctx) => (ctx.add
    ? fin('A pattern changes the same way each time.', [
      'Look at the numbers in a row.',
      'Find how much each number goes up by.',
      'Add that to the last number to get the next.',
      'Keep going to make your own pattern.'
    ])
    : fin('A pattern is something that repeats.', [
      'Look at the things in a row.',
      'Find the part that repeats.',
      'Say the part again and again.',
      'Say what comes next in the part.'
    ])),
  quick_looks: (item) => {
    const last = item.task === 'look_frame' ? 'A full row of the frame is five.' : item.task === 'look_scatter' ? 'Dots can be anywhere. Group them in your head.' : 'A dice pattern shows the same number every time.';
    return fin('Seeing a number without counting.', [
      'Look at the dots for a moment.',
      'Find small groups you already know, like two or three.',
      'Say the groups together. Do not count one by one.',
      last
    ]);
  },
  counting: (item) => {
    const n = item.n;
    const scattered = item.task === 'count_scattered';
    return fin('Counting means touching each one once.', [
      isNum(n) ? `Look at the ${n} things.` : scattered ? 'Look at the things. They are not in a row.' : 'Look at the things.',
      scattered ? 'Touch each one once. Mark it so you know.' : 'Touch each thing once, and say a number.',
      'Say the numbers in order: 1, 2, 3.',
      isNum(n) ? `The last number you say is ${n}. That tells how many.` : 'The last number you say tells how many.'
    ]);
  },
  bundles: (item) => {
    const a = item.numbers?.a;
    if (item.task === 'trade_up') {
      return fin('Ten ones make one ten.', [
        isNum(a) ? `Look at the ${a} loose sticks.` : 'Look at the loose sticks.',
        'Ten loose sticks tie into one bundle of ten.',
        isNum(a) && a < 100 ? `Tie them: ${plural(Math.floor(a / 10), 'bundle', 'bundles')} and ${a % 10} loose.` : 'Tie every ten into a bundle.',
        isNum(a) ? placeParts(a) : 'Count the bundles, then the loose sticks.'
      ]);
    }
    if (item.task === 'trade_down') {
      return fin('One ten is the same as ten ones.', [
        'Look at the bundle of ten sticks.',
        'Untie it. Now there are ten loose sticks.',
        'One ten is the same as ten ones.',
        'Now there are more loose sticks to take from.'
      ]);
    }
    return fin('Make a number with bundles of ten.', [
      isNum(a) ? `Look at ${a}. ${placeParts(a)}` : 'Look at the number to make.',
      isNum(a) && a < 100 ? `Tie ${plural(Math.floor(a / 10), 'bundle', 'bundles')} of ten sticks.` : 'Make each part with its own pieces.',
      isNum(a) && a < 100 && a % 10 ? `Add ${a % 10} loose ${a % 10 === 1 ? 'stick' : 'sticks'}.` : '',
      isNum(a) && a >= 100 ? 'Count the hundreds first, then the tens, then the ones.' : 'Count the bundles by tens, then the loose ones.'
    ]);
  },
  base_ten: (item) => {
    const { a, b } = item.numbers || {};
    if (item.task === 'compare' && isNum(a) && isNum(b)) {
      const hi = Math.max(a, b);
      return fin('Compare numbers using blocks.', [
        `Look at ${a} and ${b} built with blocks.`,
        hi >= 1000 ? 'Compare the thousands first. A thousand is a big cube.' : hi >= 100 ? 'Compare the hundreds first.' : 'Compare the tens first. A ten is a long block.',
        'The first place that is different decides.',
        `${hi} is bigger. ${Math.min(a, b)} is smaller.`
      ]);
    }
    if (isNum(a) && a >= 1000) {
      return fin('Make a number with blocks.', [
        `Look at ${a}.`,
        'A big cube is a thousand. A flat is a hundred.',
        'Take the blocks for each place.',
        'Count the thousands first, then the hundreds, tens and ones.'
      ]);
    }
    return fin('Make a number with blocks.', [
      isNum(a) ? `Look at ${a}. ${placeParts(a)}` : 'Look at the number to make.',
      'A long block is a ten. A small block is a one.',
      isNum(a) && a < 100 ? `Take ${joinAnd([plural(Math.floor(a / 10), 'long block', 'long blocks'), ...(a % 10 ? [plural(a % 10, 'small block', 'small blocks')] : [])])}.` : 'Take the blocks for each place.',
      isNum(a) && a >= 100 ? 'Count the hundreds first, then the tens, then the ones.' : 'Count the long blocks by tens, then the small ones.'
    ]);
  },
  place_value_chart: (item) => {
    const { a, b } = item.numbers || {};
    // Compare stops at 1000 (one thousand and nothing else): say the general words. Other tasks read a thousands column.
    if (!isNum(a) || a > 9999 || (a >= 1000 && item.task === 'compare')) return fin('Use the place value chart.', ['Look at the chart.', 'Each column tells what a digit is worth.']);
    if (a >= 1000) {
      const th = Math.floor(a / 1000);
      const [h, t, o] = digitsOf(a);
      if (item.task === 'read') {
        return fin('Read a number from the chart.', [
          'Look at the chart. Read each column.',
          `The thousands column has ${th}. The hundreds column has ${h}.`,
          `The tens column has ${t}. The ones column has ${o}.`,
          `So the number is ${a}.`
        ]);
      }
      if (item.task === 'expanded') {
        const parts = [th * 1000, h * 100, t * 10, o].filter((x) => x > 0);
        return fin('Write a number in parts.', [
          `Look at ${a}. Split it by its places.`,
          `${a} = ${parts.join(' + ')}.`,
          `The ${th} in the thousands place is ${th * 1000}.`,
          'Add the parts back to get the number.'
        ]);
      }
      return fin('Show a number in the chart.', [
        'Look at the chart. It has a thousands column.',
        `Put ${th} in the thousands column. Put ${h} in the hundreds column.`,
        `Put ${t} in the tens column. Put ${o} in the ones column.`,
        'A zero holds the place when a column has none.'
      ]);
    }
    const [h, t, o] = digitsOf(a);
    const big = a >= 100;
    if (item.task === 'read') {
      return fin('Read a number from the chart.', [
        'Look at the chart. Read each column.',
        big ? `The hundreds column has ${h}. The tens column has ${t}.` : `The tens column has ${t}. The ones column has ${o}.`,
        big ? `The ones column has ${o}.` : placeParts(a),
        `So the number is ${a}.`
      ]);
    }
    if (item.task === 'expanded') {
      const parts = [h * 100, t * 10, o].filter((x) => x > 0);
      const first = [[h, 'hundreds', 100], [t, 'tens', 10], [o, 'ones', 1]].find((p) => p[0] > 0);
      return fin('Write a number in parts.', [
        `Look at ${a}. Split it by its places.`,
        `${a} = ${parts.join(' + ')}.`,
        `The ${first[0]} in the ${first[1]} place is ${first[0] * first[2]}.`,
        'Add the parts back to get the number.'
      ]);
    }
    if (item.task === 'compare' && isNum(b)) {
      const da = digitsOf(a);
      const db = digitsOf(b);
      const k = da.findIndex((d, i) => d !== db[i]);
      const hi = Math.max(a, b);
      const lo = Math.min(a, b);
      return fin('Compare numbers by their places.', [
        `Look at ${a} and ${b} in the chart.`,
        k >= 0 ? `Start with the ${PLACE_NAMES[k]} place. The first place that differs decides.` : 'Start with the biggest place.',
        k >= 0 ? `${Math.max(da[k], db[k])} is more than ${Math.min(da[k], db[k])}, so ${hi} is bigger.` : `${hi} is bigger.`,
        `${hi} > ${lo}. The sign opens towards the bigger number.`
      ]);
    }
    const hasZero = big ? t === 0 || o === 0 : o === 0;
    const last = hasZero ? 'A zero holds the place when a column has none.' : 'The column tells what the digit is worth.';
    return fin('Show a number in the chart.', [
      `Look at the chart. It shows ${big ? 'hundreds, tens and ones' : 'tens and ones'}.`,
      big ? `Put ${h} in the hundreds column.` : `Put ${t} in the tens column. Put ${o} in the ones column.`,
      big ? `Put ${t} in the tens column. Put ${o} in the ones column.` : last,
      big ? last : ''
    ]);
  },
  number_words: (item) => {
    const n = item.n;
    return fin('Number words are made of parts.', [
      isNum(n) ? `Look at ${n}. We say it as ${numberWord(n)}.` : 'Look at the number word.',
      'Teen is a ten and some ones. Ty is tens.',
      'Say each part, then put the parts together.',
      item.task === 'words_match' ? 'Pick the number that matches the word.' : 'Build the word by choosing its parts.'
    ]);
  },
  number_bonds: (item) => fin('A number bond shows two parts and a whole.', [
    'Look at the two parts and the whole.',
    'Part and part make the whole.',
    item.task === 'bond_missing' ? 'Take the part you know from the whole.' : item.task === 'bond_ways' ? 'Find other pairs of parts that make the same whole.' : 'Add the two parts to find the whole.',
    'Check: put the parts together again.'
  ]),
  hundred_chart: hundredChart,
  column_board: (item, ctx) => {
    const { a, b } = item.numbers || {};
    const sub = item.task === 'column_subtract';
    const sign = sub ? '−' : '+';
    const res = isNum(a) ? (sub ? a - b : a + b) : null;
    const regroup = /regroup/.test(ctx.title) && !/no regroup/.test(ctx.title);
    const tensOnly = ctx.tens || (isNum(a) && a % 10 === 0 && b % 10 === 0);
    return fin(sub ? 'Take away one column at a time.' : 'Add one column at a time.', [
      isNum(a) ? `Look at ${a} and ${b}. Put each digit in its column.` : 'Look at the columns. Each digit goes in its column.',
      tensOnly ? 'Both numbers have 0 ones. Only the tens change.' : 'Always start with the ones, on the right.',
      regroup && !tensOnly ? (sub ? 'Not enough ones? Untie one ten to get ten more ones.' : 'Ten or more ones? Tie a bundle, move it to the tens.') : tensOnly ? `${sub ? 'Take away' : 'Add'} the tens column.` : `${sub ? 'Take away' : 'Add'} the ones. Then ${sub ? 'take away' : 'add'} the tens${isNum(a) && a >= 100 ? ' and hundreds' : ''}.`,
      isNum(a) ? `${a} ${sign} ${b} = ${res}.` : 'Read the answer from the columns.'
    ]);
  },
  ten_frame: undefined,
  skip_line: (item) => {
    const { n, b } = item;
    if (item.task === 'skip_times') {
      return fin('Times means that many hops of the same size.', [
        'Look at the hops on the number line.',
        isNum(n) && isNum(b) ? `Count the hops: ${n}. Each hop is ${b}.` : 'Count how many hops. Count the size of each hop.',
        isNum(n) && isNum(b) ? `${n} hops of ${b} is ${n * b}.` : 'Add the same size hop again and again.',
        isNum(n) && isNum(b) ? `${n} × ${b} = ${n * b}.` : 'The total is where you land.'
      ]);
    }
    return fin('Skip counting means hopping in equal jumps.', [
      'Look at the number line with equal hops.',
      isNum(n) && isNum(b) ? `Hop by ${b}, ${n} times: ${say(run(0, n, b, 1))}.` : 'Every hop is the same size.',
      'Say the number you land on each time.',
      isNum(n) && isNum(b) ? `${n} hops of ${b} land on ${n * b}.` : 'The last number is where you land.'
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
      return fin('Repeated adding means adding the same number again and again.', [
        'Look at the groups. Each has the same number.',
        'Count the groups. Then count what is in each.',
        'Add the groups together to find the total.',
        'Counting equal groups is repeated adding.'
      ]);
    }
    return fin('Equal groups have the same number in each.', [
      'Look at the groups.',
      'Count how many are in each group.',
      'If every group has the same number, they are equal.',
      'If one group is different, they are not equal.'
    ]);
  },
  arrays: (item) => (item.task === 'array_turn'
    ? fin('Turning an array does not change the total.', [
      'Look at the array. Count the rows and columns.',
      'Turn it. Rows become columns.',
      'Count again. The total is the same.',
      'Turning moves the counters. It never adds or takes any away.'
    ])
    : fin('An array is things in rows and columns.', [
      'Look at the rows. A row goes across.',
      'Look at the columns. A column goes down.',
      isNum(item.n) && isNum(item.b) ? `There are ${item.n} rows with ${item.b} in each row.` : 'Count the things in one row.',
      isNum(item.n) && isNum(item.b) ? `${item.n} × ${item.b} = ${item.n * item.b}.` : 'Add every row to find the total.'
    ])),
  times_ten: (item) => {
    const n = item.n;
    return fin('Times ten means that many bundles of ten.', [
      isNum(n) ? `Look at the ${n} bundles of ten sticks.` : 'Look at the bundles of ten sticks.',
      'Count in tens: 10, 20, 30.',
      isNum(n) ? `${n} tens is ${n * 10}.` : 'Each bundle adds one ten.',
      isNum(n) ? `${n} × 10 = ${n * 10}.` : 'Times ten is tens counted that many times.'
    ]);
  },
  sharing_plates: (item) => {
    const { n, b } = item;
    const known = isNum(n) && isNum(b);
    if (item.task === 'share_groups') {
      return fin('Making groups means putting the same number in each.', [
        known ? `Look at the ${n * b} things.` : 'Look at the things.',
        known ? `Make groups of ${b} until none are left.` : 'Make groups of the same size until none are left.',
        'Count the groups.',
        known ? `${n * b} ÷ ${b} = ${n}.` : 'The number of groups is the answer.'
      ]);
    }
    return fin('Sharing means every plate gets the same.', [
      known ? `Look at the ${n * b} things and ${n} plates.` : 'Look at the things and the plates.',
      'Put one thing on each plate. Go round again.',
      'Keep going until none are left.',
      known ? `Each plate has ${b}. ${n * b} ÷ ${n} = ${b}.` : 'Count what is on one plate.'
    ]);
  },
  share_or_group: () => fin('Share or group? Look at what we know.', [
    'Look at what the question tells us.',
    'Sharing: we know how many groups.',
    'Grouping: we know how many in each group.',
    'Decide which one this question is.'
  ]),
  fact_family: (item) => {
    const { n, b } = item;
    return fin('Times and divide go together.', [
      isNum(n) && isNum(b) ? `Look at the array: ${n} rows of ${b}.` : 'Look at the array. It shows one fact family.',
      isNum(n) && isNum(b) ? `${n} × ${b} = ${n * b} and ${b} × ${n} = ${n * b}.` : 'Rows times columns gives the total.',
      isNum(n) && isNum(b) ? `${n * b} ÷ ${b} = ${n} and ${n * b} ÷ ${n} = ${b}.` : 'The total divided by one side gives the other.',
      'One array gives two times facts and two divide facts.'
    ]);
  },
  fair_shares: () => fin('Fair shares are equal parts.', [
    'Look at the whole shape.',
    'Cut it into parts the same size.',
    'Shade one part.',
    'Parts that are not the same size are not fair.'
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
      'Look at the strips. Every strip is the same length.',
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
  ordinals: (item) => {
    const { n, b } = item;
    return fin('Ordinal numbers tell the place in a line.', [
      isNum(n) ? `Look at the line of ${n} children.` : 'Look at the line of children.',
      'Start at the front. The front is 1st.',
      isNum(b) ? `Count along to ${ordinal(b)}: ${say(Array.from({ length: b }, (_, k) => ordinal(k + 1)))}.` : 'Count along to the place you want.',
      '1st, 2nd, 3rd: say each place in order.'
    ]);
  },
  divide_ways: (item) => {
    const { n, b } = item;
    const known = isNum(n) && isNum(b);
    if (item.task === 'divide_tiles') {
      return fin('Division can be written with number tiles.', [
        known ? `Look at the ${n * b} things in ${n} equal groups.` : 'Look at the things in equal groups.',
        known ? `Touch the tiles in order: ${n * b}, ÷, ${n}, =, ${b}.` : 'Touch the tiles in order.',
        '÷ means share into equal groups.',
        known ? `${n * b} ÷ ${n} = ${b}.` : 'Read the sentence you made.'
      ]);
    }
    if (item.task === 'divide_bar') {
      return fin('A bar can show division.', [
        known ? `Look at the bar. It is all ${n * b}.` : 'Look at the bar. It is all of them.',
        known ? `Cut the bar into ${n} equal parts.` : 'Cut the bar into equal parts.',
        known ? `Each part is ${b}.` : 'Every part is the same.',
        known ? `${n * b} ÷ ${n} = ${b}.` : 'The whole, ÷, the parts, =, one part.'
      ]);
    }
    return fin('Division means sharing into equal groups.', [
      known ? `Look at the ${n * b} things in ${n} equal groups.` : 'Look at the things in equal groups.',
      known ? `Each group has ${b}.` : 'Count one group.',
      '÷ means share into equal groups.',
      known ? `${n * b} ÷ ${n} = ${b}.` : 'We write the whole, ÷, the groups, =, and the answer.'
    ]);
  },
  repeated_subtraction: (item) => {
    const { n, b } = item;
    const known = isNum(n) && isNum(b);
    return fin('Repeated subtraction means taking away again and again.', [
      known ? `Look at the number line. Start on ${n * b}.` : 'Look at the number line. Start on the total.',
      known ? `Hop back ${b} each time: ${say(run(n * b, n, b, -1))}.` : 'Hop back the same size each time.',
      'Count the hops until you reach 0.',
      known ? `${n} hops, so ${n * b} ÷ ${b} = ${n}.` : 'The number of hops is the answer.'
    ]);
  }
};
delete PACK_NARRATION.ten_frame;

// ---- the entry point ------------------------------------------------------------------------------------------------

const wordsIn = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;

/**
 * Show me words for one stage of a step, from that item's own numbers. Always returns { intro, lines } (2 to 4 lines,
 * line 1 starts "Look at"). The same tool says different things in different steps, so the step decides the wording
 * (a hundred chart in a "missing numbers" step is about the pattern, in an "add multiples of 10" step about rows).
 */
export const narrationForStage = (step, stageIndex, item) => {
  const stage = step?.stages?.[stageIndex];
  const ctx = contextOf(step);
  const it = item || {};
  const isWord = stage?.kind === 'word' || it.cpa === 'word';
  let out = null;
  if (isWord) {
    const make = STORY_NARRATION[stage?.storyType || it.storyType];
    out = make ? make(unknownOf({ ...it, storyType: stage?.storyType || it.storyType })) : null;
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
  if (!out) return { intro: '', lines: ['Look at the screen.', 'Watch what happens, one step at a time.'] };
  return out;
};

/** True if a narration is within the limits (used by the tests and the admin preview). */
export const narrationProblems = (nar) => {
  const out = [];
  const L = NARRATION_LIMITS;
  if (!nar || !Array.isArray(nar.lines)) return ['no narration'];
  if (wordsIn(nar.intro) > L.intro) out.push(`intro has ${wordsIn(nar.intro)} words`);
  if (nar.lines.length < L.minLines || nar.lines.length > L.maxLines) out.push(`${nar.lines.length} lines`);
  nar.lines.forEach((l, i) => { if (wordsIn(l) > L.line) out.push(`line ${i + 1} has ${wordsIn(l)} words: ${l}`); });
  if (nar.lines[0] && !/^Look at\b/.test(nar.lines[0])) out.push('line 1 must start with "Look at"');
  const all = [nar.intro, ...nar.lines].join(' ');
  if (/[{}]|undefined|NaN|null|Infinity/.test(all)) out.push('unfilled placeholder');
  if (/!/.test(all)) out.push('exclamation mark');
  if (new Set(nar.lines).size !== nar.lines.length) out.push('duplicate lines');
  if (nar.intro && nar.intro === nar.lines[0]) out.push('intro repeats line 1');
  return out;
};

// ---- why: a short child version of each decision ----------------------------------------------------------------------
// p = what the child is asked (at most 10 words, same numbers as the decision's own question); e = said after the answer
// (at most 20 words, same meaning as the decision's rule). Every decision id a step uses in skillMap/steps.js is here.

export const WHY_TABLE = {
  sort_rule: { p: 'What was my rule? How did I sort?', e: 'Things that are the same go together.' },
  compare_how_check: { p: 'How can we check which has more?', e: 'Match them up. What is left over has more.' },
  order_flip: { p: 'Why does the order flip when you go back?', e: 'Smallest to biggest and biggest to smallest use the same line, read from opposite ends.' },
  pattern_next: { p: 'What comes next?', e: 'The part that repeats comes again and again.' },
  subitise_how_many: { p: 'How many did you see?', e: 'Look for groups you know.' },
  count_touch_once: { p: 'Touch each one once.', e: 'Touch each one once. The last number tells how many.' },
  count_same_moved: { p: 'Did the number change when we spread them out?', e: 'Moving things around does not change how many there are.' },
  build_teen: { p: 'What does \'teen\' tell us?', e: 'Break the word into parts. Each part has a value.' },
  trade_when: { p: 'Do we have 10 loose sticks?', e: 'Ten ones make one ten.' },
  column_for_digit: { p: 'Which column does the 7 go in?', e: 'The column tells what a digit is worth.' },
  word_tricky: { p: 'Which number is \'nineteen\'?', e: 'Look at the end of the word. Teen is a ten and some ones. Ty is tens.' },
  compare_bigger: { p: 'Which number is more?', e: 'The first place that is different decides.' },
  bond_missing: { p: 'Whole is 10, one part is 9. Other part?', e: 'Part and part make the whole.' },
  story_type: { p: 'Which picture fits the story?', e: 'Ask what happens: more come, some go, two parts, a compare, equal groups, or sharing.' },
  count_on_start: { p: 'Where do we start?', e: 'Start at the bigger number, then count on the smaller one.' },
  line_which: { p: 'Which line do we need now?', e: 'Hops of one need a line in ones. Hops of ten need tens. Hops of a hundred need hundreds.' },
  add_three_pair: { p: 'Which two make 10 first?', e: 'Look for two that make 10. Add them first, then add the third.' },
  ones_only_change: { p: 'Why only the ones change?', e: 'Ones go with ones. If we add only ones, only the ones column changes.' },
  tens_only_change: { p: 'Why do only the tens change?', e: 'Multiples of 10 have 0 ones, so only the tens column changes.' },
  make_ten_first: { p: 'What do we do first?', e: 'Fill the ten first, then add the rest.' },
  hop_size: { p: 'How big should each hop be?', e: 'Use the biggest hop that fits, then smaller hops to finish.' },
  stop_at_ten: { p: 'Why stop at the ten first?', e: 'Hop back to the ten first, then take away what is left.' },
  add_finds_takeaway: { p: 'Why can adding find a take-away answer?', e: 'Adding and taking away undo each other. Count up to find what was taken away.' },
  chart_row: { p: 'Which row is 47 in?', e: 'Find the row by the tens, then count along by the ones.' },
  chart_move: { p: 'Which way do we move for +10?', e: 'Down is ten more. Up is ten less. Right is one more. Left is one less.' },
  trade_down_when: { p: 'Need 14 loose sticks, have 4. What now?', e: 'One ten is the same as ten ones.' },
  compare_place: { p: 'Which place do we look at first?', e: 'Start with the biggest place.' },
  compare_symbol: { p: 'Which sign goes between 345 and 354?', e: 'The sign opens towards the bigger number.' },
  chart_tens_first: { p: 'What do we move first, the tens or the ones?', e: 'Tens first, then ones. It is the same as the hops on the number line.' },
  fr_which_equal: { p: 'Which chapati is cut into two equal parts?', e: 'Halves are equal parts. They must be the same size.' },
  fs_tap_half: { p: 'Which part is one half?', e: 'A half is one of two equal parts.' },
  fr_name: { p: 'One of two equal parts. What is it called?', e: 'Equal parts give the name: 2 is halves, 4 is quarters.' },
  column_start: { p: 'Which column do we start with?', e: 'Always start with the ones, on the right.' },
  carry_when: { p: 'Do we need to carry?', e: '10 or more? Tie a bundle and move it to the next column.' },
  tens_with_tens: { p: 'Why add tens with tens?', e: 'Add things that are worth the same: tens with tens, ones with ones.' },
  add_checks_takeaway: { p: 'Why can adding check a take-away?', e: 'Take away, then add the answer back. Back at the start means it is right.' },
  untie_when: { p: 'Do we need to untie a ten?', e: 'Not enough? Untie one from the next column: 10 more here.' },
  group_equal: { p: 'Are the groups equal?', e: 'Equal groups have the same number in each group.' },
  times_swap_same: { p: 'Why does 3 × 4 equal 4 × 3?', e: 'Turn an array and the total stays the same.' },
  share_fair: { p: 'We want to share fairly. What must be true?', e: 'Sharing fairly means every plate gets the same.' },
  sg_which: { p: 'Is this sharing or grouping?', e: 'Sharing: we know how many groups. Grouping: we know how many in each group.' },
  fam_times: { p: '4 rows of 5. 4 × 5 = ?', e: 'Times means that many groups of the same size.' },
  ordinal_who: { p: 'Who is 2nd?', e: 'Start at the front. The front is 1st.' },
  chart_page: { p: 'Which page has 647?', e: 'The hundreds tell the page.' },
  zero_place: { p: 'Which column does the 0 go in?', e: 'A zero holds the place when a column has none.' },
  fg_groups: { p: 'For half of 14, how many equal groups?', e: 'Half is 2 equal groups. A quarter is 4. An eighth is 8.' },
  fc_tap_bigger: { p: 'Which shaded part is bigger?', e: 'Look at the two shaded parts. They come from wholes of the same size.' },
  hundreds_with_hundreds: { p: 'Why add hundreds with hundreds?', e: 'Line up the columns: hundreds with hundreds, tens with tens, ones with ones.' },
  untie_zero: { p: 'There are no tens to untie. What do we do?', e: 'No tens to untie? Untie from the next column up first.' },
  add_finds_gap: { p: 'Why can adding find the gap?', e: 'The gap is how far we count up from the small number to the big one.' },
  array_turn_answer: { p: 'Why does turning the array give the same answer?', e: 'Turning an array moves the counters but never adds or takes any away.' },
  back_next: { p: 'Take away 2 more. Where do we land?', e: 'Every hop takes away the same. Take it away again.' },
  skip_next: { p: 'Hop 2 more. Where do we land?', e: 'Every hop is the same size. Add it on.' },
};

const findDecision = (id) => registry.catalog().decisions.find((d) => d.id === id) || null;
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

/** { childPrompt, explanation } for a step's why question, from its decision's prompt and rule; null when the step has none. */
export const whyForStep = (step) => {
  const why = step?.why;
  if (!why) return null;
  const entry = why.decision ? WHY_TABLE[why.decision] : null;
  if (entry) return { childPrompt: entry.p, explanation: entry.e };
  const d = why.decision ? findDecision(why.decision) : null;
  const prompt = d?.prompt || why.text || '';
  const rule = d?.rule || '';
  const cut = (s, k) => String(s).trim().split(/\s+/).slice(0, k).join(' ');
  return { childPrompt: cut(prompt, NARRATION_LIMITS.childPrompt), explanation: cut(rule, NARRATION_LIMITS.explanation) };
};

/** True when the explanation only repeats the decision's own rule (the player already shows the rule, so it is not said twice). */
export const explanationRepeatsRule = (step, explanation) => {
  const d = step?.why?.decision ? findDecision(step.why.decision) : null;
  return !!d && norm(d.rule) === norm(explanation);
};
