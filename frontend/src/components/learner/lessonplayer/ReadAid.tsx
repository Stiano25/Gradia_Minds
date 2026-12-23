import { useEffect, useRef, useState } from 'react'
import { Grab, MousePointerClick, Pointer } from 'lucide-react'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import { Fx } from './mathFraction'

/** Plain-word notes for the words that trip up second-language readers. Matched on whole words, any case. */
const GLOSSARY: Record<string, { word: string; note: string }> = {
  not: { word: 'NOT', note: 'NOT turns the question round. Pick the opposite.' },
  each: { word: 'each', note: 'Each means every one, one at a time.' },
  same: { word: 'same', note: 'Same means just like each other.' },
  different: { word: 'different', note: 'Different means not the same.' },
  difference: { word: 'difference', note: 'The difference is how far apart two numbers are.' },
  base: { word: 'base', note: 'The base is the big number that repeats.' },
  bases: { word: 'bases', note: 'A base is the big number that repeats.' },
  simplify: { word: 'simplify', note: 'Simplify means write it in a shorter way.' },
  altogether: { word: 'altogether', note: 'Altogether means all of them added up.' },
}

export const glossKey = (w: string) => w.toLowerCase().replace(/[^a-z]/g, '')

/** Spoken form of a line: powers and signs read out in words. */
export function speakable(text: string): string {
  return text
    .replace(/([A-Za-z0-9])\^\(([^()]+)\)/g, '$1 to the power of $2')
    .replace(/([A-Za-z0-9])\^([-−]?\d+)/g, '$1 to the power of $2')
    .replace(/×/g, ' times ')
    .replace(/[−]/g, ' minus ')
    .replace(/\+/g, ' plus ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Tap-to-hear is switched off until real recorded voices exist (browser speech sounds robotic). */
export const HEAR_ENABLED = false

export const canSpeak = () => HEAR_ENABLED && typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'

/** Optional. Only ever called from a tap, never on its own. */
export function speak(text: string) {
  if (!canSpeak()) return
  try {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(speakable(text))
    u.lang = 'en-GB'
    u.rate = 0.9
    window.speechSynthesis.speak(u)
  } catch {
    /* no audio: the lesson still works */
  }
}

export function stopSpeaking() {
  if (canSpeak()) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      /* ignore */
    }
  }
}

/** A small "hear it" button. Hidden when the browser has no speech. */
export function HearButton({ text, onUse, label = 'Hear this line' }: { text: string; onUse?: () => void; label?: string }) {
  if (!canSpeak()) return null
  return (
    <button
      type="button"
      className="tl-hear"
      aria-label={label}
      data-nolog="1"
      onClick={() => {
        onUse?.()
        speak(text)
      }}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor" stroke="none" />
        <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
      </svg>
    </button>
  )
}

/**
 * The one shared "lively instruction line". Every screen that shows an instruction goes through GlossLine.
 *
 * How an instruction is authored (plain text, so it still reads fine anywhere):
 *   "@tap Make 2^3. Tap the {2} tile."   leading @tap | @point | @drag picks the verb icon (finger, pointing hand, grabbing hand)
 *   [[word]]                              green pill for an action word (at most 2 or 3 per line)
 *   {2}                                   yellow tile, ONLY for a number the learner acts on (goal numbers stay plain)
 *   NOT                                   always shown as the strong red pill, no markup needed
 * With no @verb the icon is guessed from the words (drag / pick / tap, build, press, join); none matches = no icon.
 */
export type Verb = 'tap' | 'point' | 'drag'

/** Instruction text with the markup removed (for reading aloud, logs and word counts). */
export function plainInstruction(text: string): string {
  return text
    .replace(/^@(tap|point|drag)\s+/, '')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/\{([^}]+)\}/g, '$1')
}

export function verbOf(text: string): { verb: Verb | null; body: string } {
  const m = text.match(/^@(tap|point|drag)\s+/)
  if (m) return { verb: m[1] as Verb, body: text.slice(m[0].length) }
  if (/\bdrag\b/i.test(text)) return { verb: 'drag', body: text }
  if (/\b(pick|choose)\b/i.test(text)) return { verb: 'point', body: text }
  if (/\b(tap|build|press|join)\b/i.test(text)) return { verb: 'tap', body: text }
  return { verb: null, body: text }
}

type Tok = { kind: 'plain' | 'pill' | 'num'; text: string; trail: string }

function tokenize(body: string): Tok[] {
  const out: Tok[] = []
  // A mixed number (2 1/2) and a bracketed power with spaces (a^(m × n)) stay one word, so they can be drawn whole.
  const re = /\[\[([^\]]+)\]\](\S*)|\{([^}]+)\}(\S*)|\d{1,4}\/\d{1,3}(?:[ \u00a0]\d{3})+(?!\d)\S*|\d{1,3} \d{1,4}\/\d{1,4}(?![\w/])\S*|[^\s[{]*\^\((?:[^()]|\([^()]*\))*\)\S*|\S+/g
  let m: RegExpExecArray | null
  while ((m = re.exec(body))) {
    if (m[1] !== undefined) out.push({ kind: 'pill', text: m[1], trail: m[2] })
    else if (m[3] !== undefined) out.push({ kind: 'num', text: m[3], trail: m[4] })
    else out.push({ kind: 'plain', text: m[0], trail: '' })
  }
  return out
}

const ICON_PROPS = { strokeWidth: 2.2, 'aria-hidden': true } as const
const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** The verb icon. Acts out the verb about half a second after the line appears, again every 4.5 s while idle, and stops at the first touch. */
export function VerbIcon({ verb }: { verb: Verb }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (reducedMotion()) return
    const el = ref.current
    let iv: number | undefined
    const play = () => {
      if (!el) return
      el.classList.remove('play')
      void el.offsetWidth
      el.classList.add('play')
    }
    const t0 = window.setTimeout(play, 500)
    iv = window.setInterval(play, 4500)
    const stop = () => {
      window.clearTimeout(t0)
      window.clearInterval(iv)
      el?.classList.remove('play')
    }
    document.addEventListener('pointerdown', stop, true)
    return () => {
      stop()
      document.removeEventListener('pointerdown', stop, true)
    }
  }, [])
  const Icon = verb === 'tap' ? MousePointerClick : verb === 'point' ? Pointer : Grab
  return (
    <span ref={ref} className={`tl-act ${verb}`}>
      <Icon {...ICON_PROPS} />
    </span>
  )
}

/**
 * A line of words where the key words can be tapped for a one-line explanation.
 * `animate` adds the word-by-word entrance. See the markup notes above.
 */
export function GlossLine({
  text,
  animate,
  onGloss,
  className,
  highlight,
  hideVerb,
}: {
  text: string
  animate?: boolean
  onGloss?: () => void
  className?: string
  highlight?: boolean
  /** The caller shows the verb icon itself (for example in a chip beside the line). */
  hideVerb?: boolean
}) {
  const [open, setOpen] = useState<string | null>(null)
  const { verb, body } = verbOf(text)
  const toks = tokenize(body)
  const note = open ? GLOSSARY[open] : null
  return (
    <div className="tl-instrwrap">
      <h2 className={`tl-instr ${highlight ? 'tl-reread' : ''} ${className ?? ''}`} aria-live="polite">
        {verb && !hideVerb && <VerbIcon key={verb} verb={verb} />}
        {toks.map((t, i) => {
          const shown = pp(t.text)
          const k = glossKey(t.text)
          const g = GLOSSARY[k]
          const isNot = t.kind === 'plain' && t.text.replace(/[^A-Za-z]/g, '') === 'NOT'
          const pill = t.kind === 'pill' || isNot
          const style = animate ? { animationDelay: `${i * 45}ms` } : undefined
          const cls = [animate ? 'w' : '', pill ? (isNot ? 'tl-pill tl-pill-red' : 'tl-pill') : '', t.kind === 'num' ? 'tl-num' : ''].filter(Boolean).join(' ')
          const trail = t.kind === 'plain' ? '' : t.trail
          const tail = isNot ? t.text.replace(/^[A-Za-z]+/, '') : trail
          const label = isNot ? 'NOT' : shown
          return (
            <span key={i}>
              {g && t.kind !== 'num' ? (
                <button
                  type="button"
                  className={`w tl-key ${cls} ${open === k ? 'open' : ''}`}
                  style={style}
                  aria-expanded={open === k}
                  aria-label={`${label}. Tap to see what it means`}
                  data-nolog="1"
                  onClick={() => {
                    onGloss?.()
                    setOpen((o) => (o === k ? null : k))
                  }}
                >
                  <Fx text={label} />
                </button>
              ) : (
                <span className={cls || undefined} style={style}>
                  <Fx text={t.kind === 'plain' ? shown : label} />
                </span>
              )}
              {tail}{' '}
            </span>
          )
        })}
      </h2>
      {note && (
        <p className="tl-gloss" role="status">
          <b>{note.word}:</b> {note.note}
        </p>
      )}
    </div>
  )
}
