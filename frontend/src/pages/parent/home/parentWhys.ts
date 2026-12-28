/**
 * The lesson's `whys` sentences are written to the child ("You multiplied the tops: ...").
 * This rewords them as instructions for the parent to read ("Multiply the tops: ...").
 * Pure, and checked against every sentence in /player-data by scripts/check-parent-words.mjs.
 */

/** Every past-tense verb that follows "You" in the lesson files, with its instruction form. */
export const BASE: Record<string, string> = {
  added: 'add', asked: 'ask', bracketed: 'bracket', called: 'call', cancelled: 'cancel', changed: 'change',
  checked: 'check', circled: 'circle', climbed: 'climb', compared: 'compare', counted: 'count', cubed: 'cube',
  cut: 'cut', did: 'do', dived: 'dive', divided: 'divide', drew: 'draw', dropped: 'drop', finished: 'finish',
  flipped: 'flip', found: 'find', gave: 'give', joined: 'join', kept: 'keep', landed: 'land', left: 'leave',
  listed: 'list', looked: 'look', matched: 'match', moved: 'move', multiplied: 'multiply', named: 'name',
  picked: 'pick', placed: 'place', put: 'put', read: 'read', rewrote: 'rewrite', rounded: 'round',
  ruled: 'rule', said: 'say', shared: 'share', simplified: 'simplify', solved: 'solve', split: 'split',
  squared: 'square', started: 'start', stepped: 'step', stopped: 'stop', subtracted: 'subtract',
  swapped: 'swap', tested: 'test', took: 'take', turned: 'turn', underlined: 'underline', used: 'use',
  went: 'go', worked: 'work', wrote: 'write',
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
const keepCase = (from: string, to: string) => (/^[A-Z]/.test(from) ? capital(to) : to)

/** Phrases that do not turn into an instruction by changing the verb alone. */
const PHRASES: [RegExp, string][] = [
  [/\b(you) only need\b/gi, 'it only needs'],
  [/\b(you) need\b/gi, 'it needs'],
  [/\b(you) did not\b/gi, 'do not'],
  [/\b(you) want\b/gi, 'the question wants'],
  [/\bwhen you divide\b/gi, 'when dividing'],
  [/\b(primes|number|one) you divide by\b/gi, '$1 to divide by'],
  [/\b(digits|ones) you can see\b/gi, '$1 that can be seen'],
  [/\b(the amount|what) you started with\b/gi, '$1 at the start'],
  [/\bthe size you expect\b/gi, 'the size to expect'],
  [/\byou get\b/gi, 'this gives'],
  [/\byou already have\b/gi, 'the sum already has'],
  [/\byou just found\b/gi, 'just found'],
  [/\bmoved you (right|left)\b/gi, 'moves $1'],
  [/\bwhile you worked\b/gi, 'while working'],
]

/** "You knew 11 was greatest" keeps only the fact. */
const FACT = /^You (?:knew|saw) /

const verbs = Object.keys(BASE).join('|')
const LATER = new RegExp(`(,\\s+(?:and\\s+)?(?:then\\s+)?|\\s+and\\s+(?:then\\s+)?|\\s+then\\s+|\\s+but\\s+)(${verbs})\\b`, 'g')
const YOU_VERB = new RegExp(`\\b(you)\\s+(only\\s+|then\\s+|also\\s+|first\\s+)?(${verbs}|expected)\\b`, 'gi')

const sentenceForParent = (sentence: string) => {
  let text = sentence
  const fact = FACT.test(text)
  if (fact) text = capital(text.replace(FACT, ''))
  // "You did ..." and "so you ..." alike: later verbs in the same sentence follow the first one.
  const toChild = new RegExp(YOU_VERB.source, 'i').test(text) || /\bYou did not\b/.test(text)
  for (const [from, to] of PHRASES) {
    text = text.replace(from, (match: string, ...groups: unknown[]) =>
      keepCase(match, to.replace('$1', typeof groups[0] === 'string' ? groups[0] : '')))
  }
  text = text.replace(YOU_VERB, (_match, you: string, adverb: string | undefined, verb: string) => {
    const base = verb.toLowerCase() === 'expected' ? 'expect' : BASE[verb.toLowerCase()]
    return keepCase(you, `${adverb || ''}${base}`)
  })
  if (toChild) text = text.replace(LATER, (_match, lead: string, verb: string) => `${lead}${BASE[verb]}`)
  return text.replace(/\bYour\b/g, 'The').replace(/\byour\b/g, 'the')
}

export const whyForParent = (why: string) => why.split(/(?<=[.?!])\s+/).map(sentenceForParent).join(' ')
