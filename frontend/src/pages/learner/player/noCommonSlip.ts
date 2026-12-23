// We do questions where the step's listed mistake cannot happen (or makes no sense) for that question, so
// "A common slip here: ..." is left out and only the step is pointed to. Keyed "lesson|prompt"; checked by hand
// on 23 Dec 2026. backend/test/no-common-slip.test.js fails when a key no longer matches a question.
export const NO_COMMON_SLIP: ReadonlySet<string> = new Set([
  "FRAC-7.02|2/5 + 1/10",
  "FRAC-7.02|5/6 + 3/8",
  "FRAC-7.07|Show that 7/10 and 10/7 are reciprocals",
  "FRAC-8.02|1 1/2 × 2/3 - 1/4",
  "FRAC-8.03|Imagine a tank holds 12 litres. Mary uses 2 1/4 litres to wash and 3/4 litre to cook. The rest is shared equally into 3 buckets. Litres in each bucket?",
  "INT-8.01|A shop cellar is 2 floors below the ground floor. Write its floor as an integer",
  "INT-8.01|Imagine a kite flies 25 m above the ground. Write its height as an integer",
  "INT-9.02|8 × (−5)",
  "INT-9.03|45 ÷ (−9)",
  "POW-7.02|(2½)²",
  "POW-7.04|√64",
  "POW-7.04|√225",
  "POW-7.05|√0.16",
  "POW-7.05|√0.0025",
  "POW-8.01|√6500",
  "POW-8.02|13.4²",
  "POW-8.02|√200 to 1 decimal place",
  "POW-9.07|(5a)⁰",
  "RATIO-8.06|The roll of a school is 450 learners. It grows in the ratio 8 : 5. How many more learners are there?",
  "WHL-7.05|Find the next term of 3, 6, 12, 24, ..",
  "WHL-7.08|Is 8 905 divisible by 2?",
])
