// RATIO-8.04 Identify and work out rates (price per kg, km per litre).
// A rate is the amount for ONE unit: divide by the quantity that comes after per.
// answer = amt / qty (integer arithmetic);  check = the same division to 3 d.p. then reduced.
// Hand-written (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat, format } from '../lib/answers.js';
import { money, take, whys, people } from '../lib/ratioq.js';
import { aAn } from '../lib/whlkit.js';

const N = 'RATIO-8.04';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const NUM = 'Type the number only.';
const dec = (r) => format(r, { style: 'decimal' });
const plural = (w) => `${w}s`;
// "KSh 120 per kilogram", "12.5 km per litre"
const rateTxt = (v, u) => (u.top === 'KSh' ? `KSh ${v} per ${u.per}` : `${v} ${u.top} per ${u.per}`);

// The rate for ONE unit: `amt` shared by `qty` units, with the four wrong answers of the mistake map.
// u = { top: 'KSh' | 'km' | 'litres' | 'GB', per: 'kilogram' | 'litre' | ... } names the units for the why lines.
// u.one is for a question that does not use the word per ("the price of one egg").
function rateKit(qty, amt, u) {
  const answer = rat(amt, qty);
  const floor = Math.floor(amt / qty);
  return {
    answer,
    check: rat(Math.round((amt * 1000) / qty), 1000),
    distractors: take(answer, [
      { value: amt % qty === 0 ? null : rat(amt * 10, qty), mistake: M(5) }, // right digits, decimal point one place out
      { value: rat(qty, amt), mistake: M(1) }, // divided the wrong way round
      { value: rat(qty * amt), mistake: M(2) }, // multiplied instead of dividing
      { value: amt % qty === 0 ? null : rat(floor), mistake: M(3) }, // threw the remainder away
      { value: amt > qty ? rat(amt - qty) : null, mistake: M(4) }, // subtracted instead of dividing
    ], 4),
    why: whys(N, {
      s1: u.one
        ? `You want the price of ${u.one}, so you divided by ${qty}.`
        : `You found the word per: the ${plural(u.per)} go on the bottom, so you divided by ${qty}.`,
      s2: `You divided ${amt} by ${qty}: ${amt} ÷ ${qty} = ${dec(answer)}.`,
      s3: `You wrote both units: ${rateTxt(dec(answer), u)}.`,
    }),
  };
}

// qty x rate, both whole numbers: the rate comes out exact
function wholeRate(rng, qLo, qHi, rLo, rHi, step = 1) {
  const qty = rng.int(qLo, qHi);
  const rate = rng.int(rLo, rHi) * step;
  return { qty, amt: qty * rate };
}
// qty x rate and a half: the rate ends in .5
function halfRate(rng, qLo, qHi, rLo, rHi) {
  const qty = rng.int(qLo, qHi) * 2;
  const rate = rng.int(rLo, rHi);
  return { qty, amt: qty * rate + qty / 2 };
}
// qty x rate and a quarter: the rate ends in .25 or .5
function quarterRate(rng, rLo, rHi) {
  const qty = rng.int(1, 3) * 4;
  const rate = rng.int(rLo, rHi) * 5;
  return { qty, amt: qty * rate + qty / 4 };
}
export default {
  nodeId: N,
  displayStyle: 'decimal',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'divided the wrong way round, so it came out per the other quantity',
      step: S(1),
      reveals: [N],
      feedback: 'The word per says which quantity goes on the bottom. Divide the amount by the quantity that comes after per.',
    },
    [M(2)]: {
      id: M(2),
      did: 'multiplied the two numbers instead of dividing',
      step: S(2),
      reveals: ['ROOT-whole-numbers-multiply-and-divide'],
      feedback: 'A rate is the amount for ONE unit, so divide. Check by multiplying your answer back by the number of units.',
    },
    [M(3)]: {
      id: M(3),
      did: 'divided and threw the remainder away',
      step: S(2),
      reveals: ['ROOT-long-division'],
      feedback: 'The division does not come out whole. Share the remainder too, and write it as a decimal.',
    },
    [M(4)]: {
      id: M(4),
      did: 'subtracted one number from the other instead of dividing',
      step: S(2),
      reveals: ['ROOT-whole-numbers-subtract'],
      feedback: 'Per unit means sharing equally, not taking away. At that rate the units would come to far more than the whole amount.',
    },
    [M(5)]: {
      id: M(5),
      did: 'got the right digits but put the decimal point in the wrong place',
      step: S(2),
      reveals: [N],
      feedback: 'The digits are right. Check the size: the rate for one unit is about the amount divided by the number of units, so estimate first, then place the point.',
    },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-flour`,
      band: 'easy',
      kind: 'word',
      wording: 'Price per kg',
      sample: (rng) => wholeRate(rng, 2, 6, 2, 9, 10),
      build({ qty, amt }) {
        return {
          wording: 'Price per kg',
          context: 'maize-flour-shelf',
          stem: `Imagine ${qty} kg of maize flour cost ${money(amt)}.`,
          parts: [{ prompt: `What is the price of 1 kg? ${NUM}`, ...rateKit(qty, amt, { top: 'KSh', per: 'kilogram', one: '1 kg' }) }],
        };
      },
    },
    {
      id: `${N}/t-easy-eggs`,
      band: 'easy',
      kind: 'word',
      wording: 'Price of one item',
      sample: (rng) => wholeRate(rng, 4, 12, 2, 9, 5),
      build({ qty, amt }) {
        return {
          wording: 'Price of one item',
          context: 'eggs-in-a-tray',
          stem: `Imagine ${qty} eggs cost ${money(amt)}.`,
          parts: [{ prompt: `What is the price of one egg? ${NUM}`, ...rateKit(qty, amt, { top: 'KSh', per: 'egg', one: 'one egg' }) }],
        };
      },
    },
    {
      id: `${N}/t-easy-tap`,
      band: 'easy',
      kind: 'word',
      wording: 'Litres per minute',
      sample: (rng) => wholeRate(rng, 2, 9, 2, 9),
      build({ qty, amt }) {
        return {
          wording: 'Litres per minute',
          context: 'tap-filling-a-tank',
          stem: `A tap fills ${amt} litres in ${qty} minutes.`,
          parts: [
            { prompt: `How many litres does it give per minute? ${NUM}`, ...rateKit(qty, amt, { top: 'litres', per: 'minute' }) },
          ],
        };
      },
    },
    {
      id: `${N}/t-easy-boda`,
      band: 'easy',
      kind: 'word',
      wording: 'Kilometres per litre',
      sample: (rng) => wholeRate(rng, 2, 6, 8, 15),
      build({ qty, amt }) {
        return {
          wording: 'Kilometres per litre',
          context: 'boda-on-a-trip',
          stem: `Imagine a boda boda travels ${amt} km on ${qty} litres of petrol.`,
          parts: [{ prompt: `How many km does it travel per litre? ${NUM}`, ...rateKit(qty, amt, { top: 'km', per: 'litre' }) }],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-cloth`,
      band: 'standard',
      kind: 'word',
      wording: 'Price per metre',
      sample: (rng) => wholeRate(rng, 3, 9, 2, 9, 50),
      build({ qty, amt }) {
        return {
          wording: 'Price per metre',
          context: 'cloth-in-a-shop',
          stem: `Imagine ${qty} m of cloth cost ${money(amt)}.`,
          parts: [{ prompt: `Find the price per metre. ${NUM}`, ...rateKit(qty, amt, { top: 'KSh', per: 'metre' }) }],
        };
      },
    },
    {
      id: `${N}/t-std-petrol`,
      band: 'standard',
      kind: 'word',
      wording: 'Kilometres per litre',
      sample: (rng) => halfRate(rng, 2, 6, 6, 18),
      build({ qty, amt }) {
        return {
          wording: 'Kilometres per litre',
          context: 'car-on-a-journey',
          stem: `Imagine a car travels ${amt} km on ${qty} litres of petrol.`,
          parts: [{ prompt: `How many km per litre does it travel? ${NUM}`, ...rateKit(qty, amt, { top: 'km', per: 'litre' }) }],
        };
      },
    },
    {
      id: `${N}/t-std-charge`,
      band: 'standard',
      kind: 'word',
      wording: 'Kilometres per unit',
      sample: (rng) => wholeRate(rng, 2, 8, 15, 30),
      build({ qty, amt }) {
        return {
          wording: 'Kilometres per unit',
          context: 'electric-bus',
          stem: `Imagine an electric bus travels ${amt} km on ${qty} units of charge.`,
          parts: [{ prompt: `How many km does it travel per unit? ${NUM}`, ...rateKit(qty, amt, { top: 'km', per: 'unit' }) }],
        };
      },
    },
    {
      id: `${N}/t-std-data`,
      band: 'standard',
      kind: 'word',
      wording: 'Amount per month',
      sample: (rng) => wholeRate(rng, 2, 9, 10, 60, 5),
      build({ qty, amt }) {
        return {
          wording: 'Amount per month',
          context: 'phone-data-plan',
          stem: `Imagine a phone plan uses ${amt} GB in ${qty} months.`,
          parts: [{ prompt: `How many GB does it use per month? ${NUM}`, ...rateKit(qty, amt, { top: 'GB', per: 'month' }) }],
        };
      },
    },
    {
      id: `${N}/t-std-price`,
      band: 'standard',
      kind: 'word',
      wording: 'Price per kg',
      sample: (rng) => quarterRate(rng, 20, 40),
      build({ qty, amt }) {
        return {
          wording: 'Price per kg',
          context: 'sugar-on-a-scale',
          stem: `Imagine ${qty} kg of sugar cost ${money(amt)}.`,
          parts: [{ prompt: `Calculate the unit price per kg. ${NUM}`, ...rateKit(qty, amt, { top: 'KSh', per: 'kilogram' }) }],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-shops`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: price per kg at two shops',
      sample: (rng) => {
        for (;;) {
          const a = wholeRate(rng, 2, 6, 2, 9, 10), b = wholeRate(rng, 3, 7, 2, 9, 5);
          if (a.amt / a.qty !== b.amt / b.qty) return { a, b };
        }
      },
      build({ a, b }) {
        return {
          wording: 'Exam: price per kg at two shops',
          context: 'two-flour-shops',
          stem: `Imagine shop A sells ${a.qty} kg of flour for ${money(a.amt)} and shop B sells ${b.qty} kg of flour for ${money(b.amt)}.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `Find the price per kg at shop A. ${NUM}`, ...rateKit(a.qty, a.amt, { top: 'KSh', per: 'kilogram' }) },
            { label: '(b)', marks: 1, prompt: `Find the price per kg at shop B. ${NUM}`, ...rateKit(b.qty, b.amt, { top: 'KSh', per: 'kilogram' }) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-trips`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: km per litre on two trips',
      sample: (rng) => {
        for (;;) {
          const a = halfRate(rng, 2, 4, 6, 16), b = wholeRate(rng, 3, 9, 4, 12);
          if (a.amt / a.qty !== b.amt / b.qty) return { a, b };
        }
      },
      build({ a, b }) {
        return {
          wording: 'Exam: km per litre on two trips',
          context: 'two-vehicles-on-a-trip',
          stem: `Imagine a matatu used ${a.qty} litres of petrol on ${aAn(a.amt)} ${a.amt} km trip and a lorry used ${b.qty} litres on ${aAn(b.amt)} ${b.amt} km trip.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `How many km per litre did the matatu travel? ${NUM}`, ...rateKit(a.qty, a.amt, { top: 'km', per: 'litre' }) },
            { label: '(b)', marks: 2, prompt: `How many km per litre did the lorry travel? ${NUM}`, ...rateKit(b.qty, b.amt, { top: 'km', per: 'litre' }) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-cloth`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: price per metre of two cloths',
      sample: (rng) => {
        for (;;) {
          const a = wholeRate(rng, 3, 8, 4, 9, 50), b = wholeRate(rng, 3, 8, 4, 9, 50);
          if (a.amt / a.qty !== b.amt / b.qty) return { a, b };
        }
      },
      build({ a, b }) {
        return {
          wording: 'Exam: price per metre of two cloths',
          context: 'two-cloths-in-a-shop',
          stem: `Imagine ${a.qty} m of cloth A cost ${money(a.amt)} and ${b.qty} m of cloth B cost ${money(b.amt)}.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `Find the price per metre of cloth A. ${NUM}`, ...rateKit(a.qty, a.amt, { top: 'KSh', per: 'metre' }) },
            { label: '(b)', marks: 1, prompt: `Find the price per metre of cloth B. ${NUM}`, ...rateKit(b.qty, b.amt, { top: 'KSh', per: 'metre' }) },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-taps`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: litres per minute from two taps',
      sample: (rng) => {
        for (;;) {
          const a = wholeRate(rng, 2, 8, 8, 25), b = halfRate(rng, 2, 4, 8, 20);
          if (a.amt / a.qty !== b.amt / b.qty) return { a, b };
        }
      },
      build({ a, b }) {
        return {
          wording: 'Exam: litres per minute from two taps',
          context: 'two-taps-and-a-tank',
          stem: `Imagine tap A fills ${a.amt} litres in ${a.qty} minutes and tap B fills ${b.amt} litres in ${b.qty} minutes.`,
          parts: [
            { label: '(a)', marks: 1, prompt: `How many litres per minute does tap A give? ${NUM}`, ...rateKit(a.qty, a.amt, { top: 'litres', per: 'minute' }) },
            { label: '(b)', marks: 2, prompt: `How many litres per minute does tap B give? ${NUM}`, ...rateKit(b.qty, b.amt, { top: 'litres', per: 'minute' }) },
          ],
        };
      },
    },

  ],
};
