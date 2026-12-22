// RATIO-8.01 Express a ratio in simplest form.
// answer = divide every part by the GCD of the parts;
// check  = divide by one prime factor at a time until no factor is left over.
// Hand-written (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { gcdAll, ratioTxt, reduce, ratioKit, someone, people, pickRatioSorted } from '../lib/ratioq.js';

const N = 'RATIO-8.01';
const { M, S, answerOf, checkOf, wrongs, whyTwo, whyThree, pair } = ratioKit(N);
// A GCD with at least two proper divisors, so "not the GCD" and "stopped early" give different wrong pairs.
const GSET = [6, 8, 10, 12, 14, 15, 16, 18, 20, 24, 30, 36];
const BOX2 = 'Type the two numbers in order, with and between them.';
const BOX3 = 'Type the three numbers in order, with and between them.';

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'divided the two parts without writing them in the same unit',
      step: S(1),
      reveals: ['ROOT-grams-and-kilograms'],
      feedback: 'One part is in the small unit and one in the big one. Write the big one in the small unit first.',
    },
    [M(2)]: {
      id: M(2),
      did: 'changed the bigger unit to the wrong number of smaller units',
      step: S(1),
      reveals: ['ROOT-grams-and-kilograms'],
      feedback: 'Check how many small units make one big unit. Then work the conversion out again.',
    },
    [M(3)]: {
      id: M(3),
      did: 'divided by a common factor that is not the biggest one',
      step: S(2),
      reveals: ['WHL-7.14'],
      feedback: 'Look for the GCD of both numbers, not just any common factor.',
    },
    [M(4)]: {
      id: M(4),
      did: 'divided once and stopped before the ratio was fully simplified',
      step: S(4),
      reveals: ['WHL-7.14'],
      feedback: 'The two new numbers still share a factor. Check the two numbers again.',
    },
    [M(5)]: {
      id: M(5),
      did: 'wrote the parts in the wrong order',
      step: S(3),
      reveals: [N],
      feedback: 'The question names one amount first. Keep that order.',
    },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-pair`,
      band: 'easy',
      kind: 'plain',
      wording: 'Write a ratio in its simplest form',
      sample: (rng) => {
        const [x, y] = pair(rng);
        return { x, y, g: rng.pick(GSET) };
      },
      build({ x, y, g }) {
        const ns = [x * g, y * g];
        return {
          wording: 'Write a ratio in its simplest form',
          parts: [
            {
              prompt: `Simplify the ratio ${ratioTxt(ns)}. ${BOX2}`,
              answer: answerOf(ns),
              check: checkOf(ns),
              distractors: wrongs(ns, ['m3', 'm4', 'm5']),
              why: whyTwo(ns, g),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-easy-triple`,
      band: 'easy',
      kind: 'plain',
      wording: 'Simplify a three-part ratio',
      sample: (rng) => ({ t: pickRatioSorted(rng, 3, 7), g: rng.pick([5, 6, 8, 10, 12]) }),
      build({ t, g }) {
        const ns = t.map((n) => n * g);
        return {
          wording: 'Simplify a three-part ratio',
          parts: [
            {
              prompt: `Write the ratio ${ratioTxt(ns)} in its simplest form. ${BOX3}`,
              answer: answerOf(ns),
              check: checkOf(ns),
              distractors: wrongs(ns, ['m3', 'm4', 'm5']),
              why: whyThree(ns, g),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-easy-grams`,
      band: 'easy',
      kind: 'word',
      wording: 'Same unit first: grams and kilograms',
      sample: (rng) => ({ g: rng.pick([300, 400, 600, 800, 900, 1200, 1500]), kg: rng.int(2, 5), who: someone(rng) }),
      build({ g, kg, who }) {
        const ns = [g, kg * 1000];
        const d = gcdAll(ns);
        return {
          wording: 'Same unit first: grams and kilograms',
          context: 'rice-and-beans',
          stem: `Imagine ${who} buys ${g} g of rice and ${kg} kg of beans.`,
          parts: [
            {
              prompt: `Write the mass of rice to the mass of beans as a ratio in its simplest form. ${BOX2}`,
              answer: answerOf(ns),
              check: checkOf(ns),
              distractors: wrongs(ns, ['m1', 'm2', 'm3', 'm4', 'm5'], {
                m1: () => reduce([g, kg]),
                m2: () => reduce([g, kg * 100]),
              }),
              why: whyTwo(ns, d, `You wrote ${kg} kg as ${kg * 1000} g before dividing.`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-easy-minutes`,
      band: 'easy',
      kind: 'word',
      wording: 'Same unit first: minutes and hours',
      sample: (rng) => ({ m: rng.pick([15, 20, 30, 40, 45, 50, 90]), h: rng.int(2, 6), who: someone(rng) }),
      build({ m, h, who }) {
        const ns = [m, h * 60];
        const d = gcdAll(ns);
        return {
          wording: 'Same unit first: minutes and hours',
          context: 'homework-and-project',
          stem: `${who} spends ${m} minutes on homework and ${h} hours on a project.`,
          parts: [
            {
              prompt: `Write the time on homework to the time on the project as a ratio in its simplest form. ${BOX2}`,
              answer: answerOf(ns),
              check: checkOf(ns),
              distractors: wrongs(ns, ['m1', 'm2', 'm3', 'm4', 'm5'], {
                m1: () => reduce([m, h]),
                m2: () => reduce([m, h * 10]),
              }),
              why: whyTwo(ns, d, `You wrote ${h} hours as ${h * 60} minutes before dividing.`),
            },
          ],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-large`,
      band: 'standard',
      kind: 'plain',
      wording: 'Reduce a ratio to its lowest terms',
      sample: (rng) => {
        const [x, y] = pair(rng, 15);
        return { x, y, g: rng.pick([24, 30, 36, 40, 45, 50, 60, 72, 90, 120]) };
      },
      build({ x, y, g }) {
        const ns = [x * g, y * g];
        return {
          wording: 'Reduce a ratio to its lowest terms',
          parts: [
            {
              prompt: `Reduce the ratio ${ratioTxt(ns)} to its lowest terms. ${BOX2}`,
              answer: answerOf(ns),
              check: checkOf(ns),
              distractors: wrongs(ns, ['m3', 'm4', 'm5']),
              why: whyTwo(ns, g),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-std-table`,
      band: 'standard',
      kind: 'word',
      wording: 'Metres and centimetres in one ratio',
      sample: (rng) => {
        const cm = rng.pick([120, 150, 180, 240, 250, 350]);
        const m = rng.pick([2, 3, 4, 5].filter((x) => x * 100 !== cm));
        return { cm, m, who: someone(rng) };
      },
      build({ cm, m, who }) {
        const ns = [cm, m * 100];
        const d = gcdAll(ns);
        return {
          wording: 'Metres and centimetres in one ratio',
          context: 'table-top',
          stem: `Imagine ${who} measures a table top: it is ${cm} cm long and ${m} m wide.`,
          parts: [
            {
              prompt: `Write the length to the width as a ratio in its simplest form. ${BOX2}`,
              answer: answerOf(ns),
              check: checkOf(ns),
              distractors: wrongs(ns, ['m1', 'm2', 'm3', 'm4', 'm5'], {
                m1: () => reduce([cm, m]),
                m2: () => reduce([cm, m * 10]),
              }),
              why: whyTwo(ns, d, `You wrote ${m} m as ${m * 100} cm before dividing.`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-std-frame`,
      band: 'standard',
      kind: 'word',
      wording: 'Millimetres and centimetres in one ratio',
      sample: (rng) => {
        const mm = rng.pick([160, 200, 240, 350, 450, 600, 750]);
        const cm = rng.pick([2, 3, 4, 5, 6, 7, 8].filter((x) => x * 10 !== mm));
        return { mm, cm, who: someone(rng) };
      },
      build({ mm, cm, who }) {
        const ns = [mm, cm * 10];
        const d = gcdAll(ns);
        return {
          wording: 'Millimetres and centimetres in one ratio',
          context: 'photo-frame',
          stem: `Imagine ${who} has a photo that is ${mm} mm tall and ${cm} cm wide.`,
          parts: [
            {
              prompt: `Write the height to the width as a ratio in its simplest form. ${BOX2}`,
              answer: answerOf(ns),
              check: checkOf(ns),
              distractors: wrongs(ns, ['m1', 'm2', 'm3', 'm4', 'm5'], {
                m1: () => reduce([mm, cm]),
                m2: () => reduce([mm, cm * 100]),
              }),
              why: whyTwo(ns, d, `You wrote ${cm} cm as ${cm * 10} mm before dividing.`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-std-triple-large`,
      band: 'standard',
      kind: 'plain',
      wording: 'Three amounts reduced to simplest form',
      sample: (rng) => ({ t: pickRatioSorted(rng, 3, 9), g: rng.pick([10, 12, 15, 20, 24, 30]) }),
      build({ t, g }) {
        const ns = t.map((n) => n * g);
        return {
          wording: 'Three amounts reduced to simplest form',
          parts: [
            {
              prompt: `Write ${ratioTxt(ns)} as a ratio in its simplest form. ${BOX3}`,
              answer: answerOf(ns),
              check: checkOf(ns),
              distractors: wrongs(ns, ['m3', 'm4', 'm5']),
              why: whyThree(ns, g),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-std-litres`,
      band: 'standard',
      kind: 'word',
      wording: 'Litres and millilitres in one ratio',
      sample: (rng) => {
        const ml = rng.pick([250, 500, 750, 1200, 1500]);
        const l = rng.pick([2, 3, 4, 5, 6].filter((x) => x * 1000 !== ml));
        return { ml, l, who: people(rng, 2) };
      },
      build({ ml, l, who }) {
        const ns = [ml, l * 1000];
        const d = gcdAll(ns);
        return {
          wording: 'Litres and millilitres in one ratio',
          context: 'squash-and-water',
          stem: `Imagine ${who[0]} mixes ${ml} ml of squash with ${l} litres of water for ${who[1]}.`,
          parts: [
            {
              prompt: `Write the squash to the water as a ratio in its simplest form. ${BOX2}`,
              answer: answerOf(ns),
              check: checkOf(ns),
              distractors: wrongs(ns, ['m1', 'm2', 'm3', 'm4', 'm5'], {
                m1: () => reduce([ml, l]),
                m2: () => reduce([ml, l * 100]),
              }),
              why: whyTwo(ns, d, `You wrote ${l} litres as ${l * 1000} ml before dividing.`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-jug`,
      band: 'exam',
      kind: 'word',
      wording: 'Mixed units, then the ratio the other way round',
      sample: (rng) => ({ l: rng.int(2, 6), ml: rng.pick([250, 500, 750, 1250, 1500]), who: someone(rng) }),
      build({ l, ml, who }) {
        const ns = [l * 1000, ml];
        const rev = [ml, l * 1000];
        const d = gcdAll(ns);
        return {
          wording: 'Mixed units, then the ratio the other way round',
          context: 'jug-of-juice',
          stem: `Imagine ${who} mixes ${l} litres of juice with ${ml} ml of water in a jug.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `Write juice : water in its simplest form. ${BOX2}`,
              answer: answerOf(ns),
              check: checkOf(ns),
              distractors: wrongs(ns, ['m1', 'm2', 'm3', 'm4'], {
                m1: () => reduce([l, ml]),
                m2: () => reduce([l * 100, ml]),
              }),
              why: whyTwo(ns, d, `You wrote ${l} litres as ${l * 1000} ml first, so it was ${ns[0]} : ${ns[1]}.`),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `Write water : juice in its simplest form. ${BOX2}`,
              answer: answerOf(rev),
              check: checkOf(rev),
              distractors: wrongs(rev, ['m5', 'm3', 'm4']),
              why: whyTwo(rev, d, `You kept water first, so it was ${ml} : ${l * 1000}.`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-sacks`,
      band: 'exam',
      kind: 'word',
      wording: 'Grams and kilograms, both orders',
      sample: (rng) => ({ g: rng.pick([400, 500, 600, 750, 900, 1200]), kg: rng.int(2, 6), who: people(rng, 2) }),
      build({ g, kg, who }) {
        const ns = [g, kg * 1000];
        const rev = [kg * 1000, g];
        const d = gcdAll(ns);
        return {
          wording: 'Grams and kilograms, both orders',
          context: 'sacks-in-a-store',
          stem: `Imagine ${who[0]} stores ${g} g of maize and ${kg} kg of beans for ${who[1]}.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `Write the mass of maize to the mass of beans as a ratio in its simplest form. ${BOX2}`,
              answer: answerOf(ns),
              check: checkOf(ns),
              distractors: wrongs(ns, ['m1', 'm2', 'm3', 'm4', 'm5'], {
                m1: () => reduce([g, kg]),
                m2: () => reduce([g, kg * 100]),
              }),
              why: whyTwo(ns, d, `You wrote ${kg} kg as ${kg * 1000} g before dividing.`),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `Now write the mass of beans to the mass of maize in its simplest form. ${BOX2}`,
              answer: answerOf(rev),
              check: checkOf(rev),
              distractors: wrongs(rev, ['m5', 'm3', 'm4']),
              why: whyTwo(rev, d, `You put the beans first this time: ${kg * 1000} g to ${g} g.`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-hours`,
      band: 'exam',
      kind: 'word',
      wording: 'Minutes and hours, then swapped',
      sample: (rng) => ({ m: rng.pick([20, 30, 40, 45, 50, 90]), h: rng.int(2, 5), who: someone(rng) }),
      build({ m, h, who }) {
        const ns = [m, h * 60];
        const rev = [h * 60, m];
        const d = gcdAll(ns);
        return {
          wording: 'Minutes and hours, then swapped',
          context: 'two-rooms-to-clean',
          stem: `${who} cleans one room in ${m} minutes and washes the windows in ${h} hours.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `Write the cleaning time to the window time as a ratio in its simplest form. ${BOX2}`,
              answer: answerOf(ns),
              check: checkOf(ns),
              distractors: wrongs(ns, ['m1', 'm2', 'm3', 'm4', 'm5'], {
                m1: () => reduce([m, h]),
                m2: () => reduce([m, h * 10]),
              }),
              why: whyTwo(ns, d, `You wrote ${h} hours as ${h * 60} minutes before dividing.`),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `Now write the window time to the cleaning time in its simplest form. ${BOX2}`,
              answer: answerOf(rev),
              check: checkOf(rev),
              distractors: wrongs(rev, ['m5', 'm3', 'm4']),
              why: whyTwo(rev, d, `You put the window time first this time: ${h * 60} minutes to ${m} minutes.`),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-three`,
      band: 'exam',
      kind: 'word',
      wording: 'Three amounts, two units, both orders',
      sample: (rng) => ({
        l: rng.int(2, 5),
        ml: rng.pick([200, 250, 500, 750]),
        extra: rng.pick([100, 125, 250, 500]),
        who: people(rng, 2),
      }),
      build({ l, ml, extra, who }) {
        const ns = [l * 1000, ml, extra];
        const rev = [...ns].reverse();
        const d = gcdAll(ns);
        return {
          wording: 'Three amounts, two units, both orders',
          context: 'party-drinks',
          stem: `Imagine ${who[0]} mixes ${l} litres of juice, ${ml} ml of water and ${extra} ml of lemon for ${who[1]}.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `Write juice : water : lemon in its simplest form. ${BOX3}`,
              answer: answerOf(ns),
              check: checkOf(ns),
              distractors: wrongs(ns, ['m3', 'm4', 'm5']),
              why: whyThree(ns, d),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `Now write lemon : water : juice in its simplest form. ${BOX3}`,
              answer: answerOf(rev),
              check: checkOf(rev),
              distractors: wrongs(rev, ['m5', 'm3', 'm4']),
              why: whyThree(rev, d),
            },
          ],
        };
      },
    },

  ],
};
