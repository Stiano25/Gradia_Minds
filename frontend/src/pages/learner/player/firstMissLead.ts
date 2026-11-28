/**
 * The handwritten "first miss" note under a typed question: names what the learner did, points at the slipped step
 * with this question's own numbers, and nudges without ever stating the final value.
 * Pure and display-only. No imports, so `node --experimental-strip-types` can run the check script.
 */

export interface LeadWorkedStep {
  stepId?: string
  title: string
  lines: string[]
}

export interface LeadInput {
  prompt: string
  /** What the learner typed. */
  wrote: string
  /** The matched mistake's `did`, already checked to use only numbers on screen. */
  did?: string | null
  /** True when the wrong input matched a known mistake. */
  matched: boolean
  /** Full id of the slipped lesson step ("POW-9.04/s2"), when known. */
  stepId: string | null
  steps: { id: string; label: string }[]
  /** Verified worked steps for this question, when they exist. */
  worked: LeadWorkedStep[] | null
}

export interface Lead {
  open: string
  /** What the learner did, or a short "let's check it together". */
  saw: string
  /** Number on the "Step N" pill, or null when the step is unknown. */
  stepNo: number | null
  nudge: string
}

const OPENERS = ['Close!', 'Nearly there!', "Hmm, let's look!", 'Good try!']

const tidy = (s: string): string => s.trim().replace(/[.\s]+$/, '')

const joinAnd = (parts: string[]): string =>
  parts.length <= 1 ? (parts[0] ?? '') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`

function didPhrase(did: string): string {
  const d = tidy(did).replace(/^./, (c) => c.toLowerCase())
  if (/^(forgot|wrote|read|used|turned|combined|added|multiplied|raised|[a-z]+ed)\b/.test(d)) {
    return 'you ' + d.replace(/^forgot (?!that\b)/, 'forgot that ')
  }
  return `that looks like a ${d}`
}

/** A nudge for the slipped worked step that stops before the value that step arrives at. */
function nudgeFor(short: string | undefined, step: LeadWorkedStep): string {
  if (short === 's1') {
    for (const l of step.lines) {
      const m = /^Bases: (.+?) — /.exec(l)
      if (m) return `Look at the bases: ${m[1]}. Are they the same?`
    }
  }
  if (short === 's2') {
    const sums = step.lines
      .map((l) => /(\d+(?: \+ \d+)+) =/.exec(l)?.[1])
      .filter((x): x is string => !!x)
    if (sums.length === 1) return `What do ${joinAnd(sums[0].split(' + '))} make together?`
    if (sums.length > 1) return 'Add the indices, one letter at a time.'
  }
  return `${tidy(step.title)}. Check it against what you wrote.`
}

/** Build the first-miss lead. Never throws; never includes the final answer. */
export function firstMissLead(i: LeadInput): Lead {
  const wrote = tidy(i.wrote ?? '')
  const open = i.matched ? OPENERS[(wrote.length + i.prompt.length) % OPENERS.length] : OPENERS[3]
  const short = i.stepId ? i.stepId.split('/').pop() : undefined

  let stepNo: number | null = null
  let nudge = ''
  const wi = i.worked && short ? i.worked.findIndex((w) => w.stepId === short) : -1
  if (i.worked && wi >= 0) {
    stepNo = wi + 1
    nudge = nudgeFor(short, i.worked[wi])
  } else {
    const li = i.stepId ? i.steps.findIndex((x) => x.id === i.stepId) : -1
    if (li >= 0) {
      stepNo = li + 1
      nudge = `${tidy(i.steps[li].label)}.`
    } else {
      nudge = 'Look again at the steps.'
    }
  }

  let saw = "Let's check it together."
  if (i.matched && wrote) {
    saw = i.did ? `I can see ${wrote} — ${didPhrase(i.did)}.` : `I can see ${wrote}.`
  }
  return { open, saw, stepNo, nudge }
}

export const leadText = (l: Lead): string =>
  [l.open, l.saw, l.stepNo !== null ? `Step ${l.stepNo}:` : '', l.nudge, 'Have another go.'].filter(Boolean).join(' ')
