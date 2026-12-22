// Display only: stops a typed We do / You do question showing twice (once big, once in the line under it).
// Never used for marking. No imports, so `node --experimental-strip-types` can run it.

export interface SplitQuestion {
  /** A short verb above the big text ("Simplify" over "8 : 20"). */
  lead: string
  /** The big text. */
  big: string
  /** The line under it: hints and how to type the answer. */
  under: string
}

const SUP: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', 'ˣ': 'x' }
const LEADS = /^(Simplify|Work out|Find|Calculate|Write|Round|Multiply|Add|Subtract|Divide)( the)?$/i
/** A sentence with one of these may only go if the big text itself asks for something. */
const COMMAND = /\b(find|write|work out|calculate)\b/i
const ASKS = /\?|\b(find|write|rewrite|express|work out|calculate|simplify|round|order|show|share|increase|decrease|how|what|which)\b/i
const EXPRESSION = /^[\d\s.,:+\-−×÷/()√∛½¼¾%^⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+$/
/** Words that add nothing when the rest of a sentence is already in the big question. */
const FILLER = new Set(['a', 'an', 'the', 'is', 'are', 'of', 'in', 'to', 'find', 'write', 'work', 'out', 'calculate'])

const plain = (s: string) => s.replace(/^@(tap|point|drag)\s+/, '').replace(/\[\[([^\]]+)\]\]/g, '$1').replace(/\{([^}]+)\}/g, '$1')

const words = (s: string): string[] =>
  (plain(s)
    .replace(/[⁰¹²³⁴-⁹⁻]+/g, (m) => '^' + [...m].map((c) => SUP[c] ?? c).join(''))
    .replace(/ˣ/g, '^x')
    .replace(/−/g, '-')
    .toLowerCase()
    .replace(/(\d)[ ,](?=\d{3}(?!\d))/g, '$1')
    .replace(/\bs\.\s?f\b\.?/g, 'significant figures')
    .replace(/\bd\.\s?p\b\.?/g, 'decimal places')
    .replace(/(\d) ?l\b/g, '$1 litre')
    .match(/\d+(?:\.\d+)?|\p{L}+|[:+×÷√∛/^%■-]/gu) ?? []
  ).map((w) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w))

const sentences = (s: string) => s.split(/(?<=(?<!\b[sd]\.)[.?!])\s+(?=[^a-z])|:\s+(?=type\b)/).filter(Boolean)
const isTyping = (s: string) => /\btype\b/i.test(plain(s))
const trimEnd = (s: string) => s.replace(/[\s.]+$/, '')
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function splitQuestion(prompt: string, instruction: string): SplitQuestion {
  const asIs = { lead: '', big: prompt, under: instruction }

  // How to type, written at the end of the question itself: it moves under the big text.
  const asked = sentences(prompt.trim())
  const fromPrompt: string[] = []
  while (asked.length > 1 && /^type\b/i.test(asked[asked.length - 1])) fromPrompt.unshift(asked.pop() as string)
  let big = fromPrompt.length ? asked.join(' ') : prompt
  const bigWords = words(big)
  const has = new Set([...bigWords])
  const typed = new Set(words(fromPrompt.join(' ')))

  const marker = instruction.match(/^@(tap|point|drag)\s+/)?.[0] ?? ''
  const parts = sentences(instruction.slice(marker.length))
  const typingWords = new Set([...typed, ...words(parts.filter(isTyping).join(' '))])
  // A question with parts ("(a) ... (b)", "then ...") may be asked one part at a time: keep every word then.
  const manyParts = /\([a-h]\)|, then\b/i.test(big)

  let lead = ''
  let dropped = false
  const kept = parts.filter((part) => {
    const w = words(part)
    // The same typing line as in the question.
    if (fromPrompt.length && isTyping(part) && w.every((x) => typed.has(x))) { dropped = true; return false }
    if (manyParts) return true
    // "<verb> <question>", for example "Work out 0.7 × 5": the verb goes on top.
    const extra = w.length - bigWords.length
    if (extra > 0 && w.slice(extra).join(' ') === bigWords.join(' ')) {
      const head = plain(part).split(/\s+/).slice(0, extra).join(' ')
      if (LEADS.test(head)) { lead = head; dropped = true; return false }
    }
    if (isTyping(part)) return true
    // Nothing but words already on screen.
    const rest = w.filter((x) => !FILLER.has(x))
    if (COMMAND.test(part) && !ASKS.test(big)) return true
    if (rest.length && rest.every((x) => has.has(x) || typingWords.has(x))) { dropped = true; return false }
    return true
  })
  if (!dropped && !fromPrompt.length) return asIs

  // A lone verb left over ("Simplify.") goes on top.
  const verb = kept.findIndex((s) => LEADS.test(trimEnd(plain(s))))
  if (!lead && verb >= 0) {
    // Over a bare sum it reads as the heading; over a sentence it only repeats it.
    if (EXPRESSION.test(trimEnd(big))) lead = trimEnd(plain(kept.splice(verb, 1)[0]))
    else if (/^simplify/i.test(plain(kept[verb])) && /simplest/i.test(big)) kept.splice(verb, 1)
  }

  // "Simplify 8 : 20" becomes a small "Simplify" over a big "8 : 20".
  const own = trimEnd(big).match(/^(Simplify|Work out|Find|Calculate)\s+(.+)$/)
  if (own && EXPRESSION.test(own[2])) {
    lead = own[1]
    big = own[2]
  }
  // Keep the question's own typing line first (it is the fuller one).
  const under = [...fromPrompt, ...kept].map((s) => capital(trimEnd(s)) + (/[?!]$/.test(s) ? '' : '.')).join(' ')
  return { lead, big, under: under && marker + under }
}

/** A short bare sum, shown extra large. */
export const isShortSum = (s: string) => s.length <= 12 && EXPRESSION.test(s)
