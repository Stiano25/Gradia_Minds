import { useState } from 'react'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'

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
 * A line of words where the key words can be tapped for a one-line explanation.
 * `render` turns the plain text into what is shown (for powers); `animate` adds the word-by-word entrance.
 */
export function GlossLine({
  text,
  animate,
  onGloss,
  className,
  highlight,
}: {
  text: string
  animate?: boolean
  onGloss?: () => void
  className?: string
  highlight?: boolean
}) {
  const [open, setOpen] = useState<string | null>(null)
  const words = pp(text).split(' ')
  const note = open ? GLOSSARY[open] : null
  return (
    <div className="tl-instrwrap">
      <h2 className={`tl-instr ${highlight ? 'tl-reread' : ''} ${className ?? ''}`} aria-live="polite">
        {words.map((w, i) => {
          const k = glossKey(w)
          const g = GLOSSARY[k]
          const style = animate ? { animationDelay: `${i * 45}ms` } : undefined
          return (
            <span key={i}>
              {g ? (
                <button
                  type="button"
                  className={`w tl-key ${open === k ? 'open' : ''}`}
                  style={style}
                  aria-expanded={open === k}
                  aria-label={`${w}. Tap to see what it means`}
                  data-nolog="1"
                  onClick={() => {
                    onGloss?.()
                    setOpen((o) => (o === k ? null : k))
                  }}
                >
                  {w}
                </button>
              ) : (
                <span className={animate ? 'w' : undefined} style={style}>
                  {w}
                </span>
              )}{' '}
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
