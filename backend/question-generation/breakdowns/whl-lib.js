// Small helpers shared by the whole-number "Show me" recipes. The checker must not import this.
import { mark, asks, key, check, work, finish, num, mineFor } from './lib.js';

export { mark, asks, key, check, work, num, mineFor };
export const list = (xs) => (xs.length < 2 ? xs.map(num).join('') : `${xs.slice(0, -1).map(num).join(', ')} and ${num(xs.at(-1))}`);
export const digits = (n) => String(n).split('').map(Number);
export const digitLine = (n) => `Digits of ${num(n)}: ${digits(n).join(', ')}`;
export const yn = (ins, yes, ok, no, extra = {}) => check(ins, ['Yes', 'No'], yes ? 'Yes' : 'No', ok, no, extra);
// The mistake numbers of a served question's wrong answers that have a line to say.
export const notes = (served, lines) => mineFor(served, lines);
// The breakdown: `shown` is the question, `marks` its tap phrases, `short` the essentials for a long one.
export const build = ({ part, shown, marks, short, s, lines, sub }) => finish({ part, shown, marks, short: short ?? [shown.slice(0, 90)], s, lines, sub });
