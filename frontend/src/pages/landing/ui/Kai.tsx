import { forwardRef, useCallback, useImperativeHandle, useRef } from 'react'

export type KaiState = 'idle' | 'greeting' | 'happy' | 'thinking' | 'encouraging' | 'proud'
// The rig names its clips differently from our states.
const CLIP: Record<KaiState, string> = { idle: 'idle', greeting: 'greeting', happy: 'correct', thinking: 'thinking', encouraging: 'encouraging', proud: 'proud' }

export type KaiHandle = { play: (s: KaiState) => void }
const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Kai from the existing rig (same-origin iframe). Starts idle; optionally plays one state once loaded.
export const Kai = forwardRef<KaiHandle, { initial?: KaiState; delay?: number; className?: string; title: string; waitForPlay?: boolean }>(
  ({ initial = 'idle', delay = 350, className = '', title, waitForPlay }, handle) => {
    const frame = useRef<HTMLIFrameElement>(null)
    const loaded = useRef(false)
    const queued = useRef<KaiState | null>(null)

    const play = useCallback((s: KaiState) => {
      const k = (frame.current?.contentWindow as any)?.kai
      if (!loaded.current || !k) { queued.current = s; return }
      if (reduced()) return
      try { k.play(CLIP[s]) } catch { /* rig not ready */ }
    }, [])
    useImperativeHandle(handle, () => ({ play }), [play])

    const onLoad = () => {
      loaded.current = true
      if (queued.current) { const q = queued.current; queued.current = null; window.setTimeout(() => play(q), 150) }
      else if (initial !== 'idle' && !waitForPlay) window.setTimeout(() => play(initial), delay)
    }

    return (
      <div className={`g-kai-stage ${className}`}>
        <iframe ref={frame} src="/kai/kai-states-v4.html?bare=1" title={title} aria-hidden="true" tabIndex={-1} onLoad={onLoad} />
      </div>
    )
  },
)
