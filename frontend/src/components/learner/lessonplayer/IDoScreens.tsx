import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Check, CircleHelp, Eye } from 'lucide-react'
import { Dock } from './Dock'
import { MathText } from './MathText'
import { Build, Join } from './BuildJoin'
import type { StageApi } from './BuildJoin'
import { Counters } from './Counters'
import { TableCutout } from './TableCutout'
import type { TableMark } from './TableCutout'
import { NoteLayer } from './Notes'
import { MoreBelow } from './MoreBelow'
import { Hand } from './handwritten'
import { InlineYes } from './FeedbackSheet'
import type { NoteSpec } from './Notes'
import { Eq, pidOf, replay, wait } from './TileParts'
import { GlossLine, HearButton, VerbIcon, plainInstruction, verbOf } from './ReadAid'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import { Fx } from './mathFraction'
import { SLOW_LOAD_MS, currentSession, upsertRow } from '@/pages/learner/player/readLog'
import type { ReadRow } from '@/pages/learner/player/readLog'
import type { IDoScreen, ScreenPart } from '@/pages/learner/player/types'
import './tile.css'
import './player.css'
import { MainButton } from '@/components/ui/MainButton'

interface Props {
  screen: IDoScreen
  /** 1-based position, for the "n of N" label. */
  pos: number
  total: number
  /** The button on the last screen. */
  lastLabel?: string
  /** Sign-up sample: no teaching-stage tag. */
  plain?: boolean
  dockEl: HTMLElement | null
  onNext: () => void
  onBack: () => void
  /** A "Show me" replay: nothing is logged and the lesson's own counter and last button are not used. */
  replay?: boolean
  onAnswer?: (info: {
    screenId: string | undefined
    pos: number
    prompt: string
    typedAnswer: string
    result: 'correct' | 'wrong'
    attemptNumber: number
    timeMs: number
  }) => void
}

const isIdx = (p: ScreenPart) => p.role === 'index' || p.t.startsWith('^')

/** The handwritten rule: green Caveat with an underline that draws itself. */
export function Rule({ text }: { text: string }) {
  // A break in the middle of a sentence (the next line carries on in lower case) is rejoined; each sentence starts its own line.
  const lines = text.replace(/(?<=[a-z,])\n(?=[a-z])/g, ' ').split(/\n|(?<=\w{2}\.) (?=[A-Z])/)
  return (
    <div className="tl-rule">
      <span className="txt">
        {lines.map((l, i) => (
          <span key={i} className="ln">
            <Hand text={keepSums(pp(l))} />
          </span>
        ))}
        <svg className="ul" viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true">
          <path d="M4 9 C 50 3, 110 14, 196 6 M20 14 C 80 9, 140 13, 180 11" />
        </svg>
      </span>
    </div>
  )
}

/**
 * Keeps a sum such as 12 − 6 : 18 − 6 on one line: it may only break before the equals sign. A sum too long for a
 * phone may also break before an operator, never between an operator and its number.
 */
const keepSums = (t: string) => {
  // A price stays with its currency, and a times or divide stays with the words on both sides of it.
  const glued = t.replace(/KSh (?=\d)/g, 'KSh\u00a0').replace(/(?<=[a-z]) ([×÷]) (?=[a-z])/g, '\u00a0$1\u00a0').replace(/(?<=\d) (?=[−+×÷:] \d)/g, '\u00a0').replace(/(?<=\d[ \u00a0][−+×÷:]|=) (?=\d)/g, '\u00a0')
  const tooLong = glued.split(/[ \n]/).some((run) => run.length > 18)
  return tooLong ? t.replace(/(?<=\d[ \u00a0][−+×÷:]|=) (?=\d)/g, '\u00a0') : glued
}

let seq = 0
let visits = 0

/** What kind of task this screen is, for the review log. */
const kindOf = (s: IDoScreen) =>
  s.build ? 'build' : s.join ? 'join' : s.counters ? 'counters' : s.tap ? 'tap' : s.reveal ? 'reveal' : s.recap ? 'recap' : s.check ? 'check' : 'read'

/** A correct first answer faster than this gets only the short reply, no extra praise. */
const FAST_MS = 4000
/** How long the gentle "read the top line again" highlight stays. */
const REREAD_MS = 5000

export function IDoScreens({ screen, pos, total, lastLabel = 'Your turn', plain, dockEl, onNext, onBack, onAnswer, replay: isReplay }: Props) {
  const stageRef = useRef<HTMLDivElement>(null)
  const tryCountRef = useRef(0)
  const checkT0Ref = useRef<number | null>(null)
  const [say, setSay] = useState(screen.instruction)
  const [tapped, setTapped] = useState<string[]>([])
  const [revealed, setRevealed] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [wrongSeen, setWrongSeen] = useState<Set<number>>(new Set())
  const [notes, setNotes] = useState<NoteSpec[]>([])
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null)
  const [hl, setHl] = useState<Record<string, 'y' | 'r'>>({})
  const [stageDone, setStageDone] = useState(false)
  const [bounced, setBounced] = useState(false)
  const [resultStage, setResultStage] = useState<0 | 1 | 2>(0)
  const [rolled, setRolled] = useState(false)
  const [ruleShown, setRuleShown] = useState(false)
  const [settled, setSettled] = useState(false)
  const [hiddenRows, setHiddenRows] = useState<Set<number>>(
    () => new Set((screen.recap ?? []).flatMap((r) => (r.show !== undefined ? [r.show] : [])))
  )
  const [fadeRows, setFadeRows] = useState<Set<number>>(new Set())
  const lastRef = useRef<HTMLDivElement>(null)
  const checkRef = useRef<HTMLDivElement>(null)
  const instrRef = useRef<HTMLDivElement>(null)
  const [reread, setReread] = useState(false)
  const rereadTimer = useRef<number | undefined>(undefined)
  const [praise, setPraise] = useState('')

  // Review log: one row for this visit to the screen. Counts and one timing only; stored in this browser.
  const rec = useRef<{ row: ReadRow; t0: number } | null>(null)
  const log = (patch: Partial<ReadRow>) => {
    const r = rec.current
    if (!r) return
    r.row = { ...r.row, ...patch, at: new Date().toISOString() }
    upsertRow(r.row)
  }
  useEffect(() => {
    const ses = isReplay ? null : currentSession()
    if (!ses) return
    if (!rec.current) {
      const row: ReadRow = {
        key: `${ses.sid}:${pos}:${++visits}`,
        sid: ses.sid,
        lesson: ses.lesson,
        screenIdx: pos - 1,
        screenId: screen.id ?? `s${pos}`,
        kind: kindOf(screen),
        lure: !!screen.lure,
        twin: !!screen.twinOf,
        firstTapMs: null,
        first: 'none',
        wrong: 0,
        rereadShown: 0,
        hear: 0,
        gloss: 0,
        hidden: false,
        slowLoad: ses.loadMs !== null && ses.loadMs > SLOW_LOAD_MS,
        at: new Date().toISOString(),
    }
    rec.current = { row, t0: performance.now() }
    upsertRow(row)
    }
    const onVis = () => {
      if (document.hidden && rec.current) log({ hidden: true })
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const firstTap = () => {
    const r = rec.current
    if (r && r.row.firstTapMs === null) log({ firstTapMs: Math.round(performance.now() - r.t0) })
  }

  const sayVerb = verbOf(say).verb
  const rows = screen.big ?? []
  const hasActivity = !!(screen.build || screen.join || screen.counters || screen.recap)
  const size = screen.size ?? (hasActivity ? 'sm' : 'lg')
  const idxPid = useMemo(() => {
    const r = rows[0] ?? []
    const i = r.findIndex(isIdx)
    return i >= 0 ? pidOf(0, i, r[i]) : null
  }, [rows])

  const tapRole = screen.tap?.role
  const tapTotal = tapRole ? rows.flat().filter((x) => x.role === tapRole).length : 0
  const tapDone = !!tapRole && tapped.length >= tapTotal
  const choiceOrder = useMemo(() => {
    const n = screen.check?.choices.length ?? 0
    const order = Array.from({ length: n }, (_, k) => k)
    let h = 2166136261
    for (const ch of `${screen.id}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
    const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5 | 0), ((h ^ (h >>> 13)) >>> 0) / 4294967296)
    for (let k = n - 1; k > 0; k--) {
      const j = Math.floor(rnd() * (k + 1))
      ;[order[k], order[j]] = [order[j], order[k]]
    }
    return order
  }, [screen.id, screen.check?.choices.length])
  const checkOk = !!screen.check && picked !== null && !!screen.check.choices[picked]?.ok
  const last = pos >= total
  /** Look-first screens: the teacher's line sits in the sheet under the instruction, the question stays alone on the card. */
  const lookLines = !!screen.lines?.length && !screen.check && !screen.mistake && !screen.tap && !screen.reveal && !hasActivity

  const addNote = (n: Omit<NoteSpec, 'key'>, replaceKey?: string) =>
    setNotes((prev) => [...prev.filter((x) => !replaceKey || !x.key.startsWith(replaceKey)), { ...n, key: `${replaceKey ?? 'n'}-${++seq}` }])
  const showToast = (text: string) => {
    const id = ++seq
    setToast({ id, text })
    window.setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), 2300)
  }
  const api: StageApi = {
    say: setSay,
    toast: showToast,
    addNote: (n) => addNote(n),
    stageRoot: () => stageRef.current,
    done: () => setStageDone(true),
  }

  /** Gentle, unscored: after a lure answer the top line is highlighted. Every time it fires is counted. */
  const showReread = () => {
    setReread(true)
    log({ rereadShown: (rec.current?.row.rereadShown ?? 0) + 1 })
    instrRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
    if (rereadTimer.current) window.clearTimeout(rereadTimer.current)
    rereadTimer.current = window.setTimeout(() => setReread(false), REREAD_MS)
  }
  const endReread = () => {
    if (rereadTimer.current) window.clearTimeout(rereadTimer.current)
    setReread(false)
  }

  // Screen start: authored notes and highlights, the rule when there is nothing to find first.
  useEffect(() => {
    const h: Record<string, 'y' | 'r'> = {}
    screen.highlights?.forEach((x) => x.targets.forEach((t) => { h[t] = x.tone === 'red' ? 'r' : 'y' }))
    if (Object.keys(h).length) setHl(h)
    let live = true
    ;(async () => {
      if (screen.notes?.length) {
        await wait(300)
        if (live) screen.notes.forEach((n) => addNote(n))
      }
      if (screen.rule && !screen.check) {
        await wait(400)
        if (live) {
          setRuleShown(true)
          if (screen.rule.say) setSay(screen.rule.say)
        }
      }
    })()
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Whichever is lower, the newest note or what it points at, is scrolled clear of the bottom sheet. */
  const showNewest = (targets: string[]) => {
    const stage = stageRef.current
    if (!stage) return
    const written = [...stage.querySelectorAll<HTMLElement>('[data-note]')].slice(-1)
    const els = [...written, ...targets.flatMap((t) => [...stage.querySelectorAll<HTMLElement>(`[data-pid="${t}"]`)])]
    if (!els.length) return
    const low = els.reduce((a, b) => (b.getBoundingClientRect().bottom > a.getBoundingClientRect().bottom ? b : a))
    // Only a sheet under the card covers it; on a wide screen the buttons sit beside the card.
    // Looked up here: the recap starts before the sheet's element has been handed down.
    const d = stage.closest('.tl-col')?.querySelector('.tl-dockbar')?.getBoundingClientRect()
    const c = stage.getBoundingClientRect()
    low.style.scrollMarginBottom = `${d && d.left < c.right - 40 && d.right > c.left + 40 ? d.height + 12 : 12}px`
    low.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }

  // Recap: write each checkpoint as a note on the maths, highlight its parts, one after another.
  useEffect(() => {
    const recap = screen.recap
    if (!recap) return
    let live = true
    ;(async () => {
      await wait(500)
      for (let k = 0; k < recap.length && live; k++) {
        const r = recap[k]
        if (r.show !== undefined) {
          setHiddenRows((p) => { const n = new Set(p); n.delete(r.show!); return n })
          setFadeRows((p) => new Set(p).add(r.show!))
          await wait(400)
        }
        if (!live) return
        const hlTone = r.tone === 'red' ? 'r' : 'y'
        setHl((p) => {
          const n = { ...p }
          ;(r.highlight ?? r.targets).forEach((t) => { n[t] = hlTone })
          return n
        })
        addNote({ text: r.text, targets: r.targets, side: r.side ?? 'above', tone: r.tone, tilt: r.tilt ?? -3, dist: 32, all: recap.map((o) => ({ targets: o.targets, side: o.side })) })
        // A tall recap runs under the sheet: bring the newest note into view by itself.
        await wait(400)
        if (!live) return
        showNewest(r.targets)
        await wait(k === recap.length - 1 ? 500 : 1300)
      }
      if (live) setStageDone(true)
    })()
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // A right check can unfold the result (the maths changes, the raised number rolls) and then write the rule.
  useEffect(() => {
    if (!checkOk) return
    let live = true
    ;(async () => {
      if (screen.result) {
        setResultStage(1)
        await wait(300)
        if (!live) return
        setResultStage(2)
        await wait(900)
        if (!live) return
        setRolled(true)
        await wait(700)
        if (!live) return
      }
      if (screen.check?.say) setSay(screen.check.say)
      if (screen.rule) {
        setRuleShown(true)
        if (screen.rule.say) setSay(screen.rule.say)
      }
      setSettled(true)
    })()
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkOk])

  const showCheckNow = !!screen.check && (!screen.join || bounced) && resultStage < 2
  useEffect(() => {
    if (showCheckNow) checkRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [showCheckNow])
  const lastRevealRef = lastRef
  useEffect(() => {
    if (revealed <= 0) return
    // After the last press the rule, when there is one, is the last thing on the card: bring that above the sheet.
    const done = revealed >= (screen.reveal?.length ?? 0)
    const el = (done && stageRef.current?.querySelector<HTMLElement>(':scope > .tl-rule')) || lastRevealRef.current
    el?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [revealed, lastRevealRef, screen.reveal])

  const onTapPart = (pid: string) => {
    if (tapped.includes(pid)) return
    setToast(null) // a right tap clears the "not that one" message
    const next = [...tapped, pid]
    setTapped(next)
    const k = next.length
    // "inside" and "outside" name one particular part each, whatever order they are tapped in.
    const placed = !!screen.tap?.notes?.every((t) => /^(inside|outside)$/i.test(t))
    const nth = placed ? rows.flatMap((r, ri) => r.map((p, i) => ({ p, id: pidOf(ri, i, p) })).filter((x) => x.p.role === tapRole)).findIndex((x) => x.id === pid) : k - 1
    const text = screen.tap?.notes?.[nth]
    // A note on fraction bottoms goes underneath, or it would land on the tops.
    const low = next.every((id) => stageRef.current?.querySelector(`[data-pid="${id}"].tl-fr-d`))
    if (text) addNote({ text, targets: placed ? [pid] : next, side: low ? 'below' : 'above', dist: k === 1 ? 44 : 50, tilt: k === 1 ? -6 : -3 }, placed ? `tap-${pid}` : 'tap')
    if (k >= tapTotal && screen.tap?.say) {
      window.setTimeout(() => setSay(screen.tap!.say!), 500)
    }
  }
  const onWrongPart = (_pid: string, el: HTMLElement) => {
    replay(el, 'tl-shake')
    showToast(screen.tap?.wrong ?? 'Not that one. Try another number.')
  }

  const resultRows = screen.result ? [screen.result] : null
  const resultVals: Record<string, string> = {}
  if (resultRows && rolled) resultRows[0].forEach((p, i) => { if (p.rollTo) resultVals[pidOf(0, i, p)] = p.rollTo })

  const needsStage = hasActivity
  const ready =
    (!screen.tap || tapDone) &&
    (!screen.reveal || revealed >= screen.reveal.length) &&
    (!screen.check || (checkOk && settled)) &&
    (!needsStage || stageDone) &&
    (!screen.rule || ruleShown)

  const showCheck = !!screen.check && (!screen.join || bounced) && resultStage < 2
  /** A check with nothing else for the card: its instruction is the question, shown on the card and not repeated in the sheet. */
  const cardInstruction =
    !!screen.check && !screen.check.question && rows.length === 0 && !screen.lines?.length &&
    !screen.build && !screen.join && !screen.counters && !screen.reveal
  const eqProps = { size, hl, tapRole, onTap: onTapPart, onWrong: onWrongPart, rings: new Set(tapped) }

  // The table is marked by the reveal buttons pressed so far, or once the check is answered right.
  const table = screen.table
  const tableMarks: TableMark[] = !table ? [] : checkOk
    ? [{ s: table.target.s, what: 'cell' }]
    : (screen.reveal ?? []).slice(0, revealed).flatMap((r) => (r.mark ? [{ s: r.part ?? table.target.s, what: r.mark }] : []))
  const cutout = table && <TableCutout table={table} marks={tableMarks} />

  useEffect(() => {
    if (showCheck && checkT0Ref.current === null) checkT0Ref.current = performance.now()
  }, [showCheck])

  return (
    <section
      className="tl-root"
      onPointerDownCapture={(e) => {
        const el = e.target as HTMLElement
        if (el.closest('[data-nolog], .tl-next, .tl-back')) return
        if (el.closest('button, .tl-base.tap, .tl-idx.tap, .tl-grp, .tl-tile, .tl-cg')) firstTap()
      }}
    >
      {pos > 1 && (
        <div className="tl-top">
          <button type="button" className="tl-back" onClick={onBack}>
            <ArrowLeft size={18} strokeWidth={2.6} aria-hidden="true" />
            Back
          </button>
        </div>
      )}
      <div ref={stageRef} className={`tl-stage ${table ? 'tl-has-cut' : ''} ${reread && !cardInstruction ? 'tl-blur' : ''} ${screen.check && ruleShown && screen.rule ? 'tl-has-rule' : ''} ${screen.mistake && checkOk ? 'tl-has-mistake' : ''} ${screen.notes?.length || screen.tap?.notes || screen.recap ? 'tl-has-notes' : ''} ${screen.check && !screen.notes?.length && !screen.tap && !screen.build && !screen.join && !screen.counters ? 'tl-stage-plain' : ''}`}>
        {(screen.check || (!isReplay && !plain)) && <span className="tl-stage-tag" data-avoid>{screen.check ? 'Quick check' : `I do · ${pos} of ${total}`}</span>}
        {!lookLines &&
          screen.lines?.map((l, i) => (
            <p key={i} className="tl-line">
              <Fx text={pp(l)} />
            </p>
          ))}

        {rows.length > 0 && resultStage < 2 && (
          <div className={screen.recap ? 'tl-recap' : undefined} style={screen.recap ? undefined : { display: 'contents' }}>
          <Eq rows={rows} hiddenRows={hiddenRows} fadeRows={fadeRows} className={resultStage === 1 ? 'fade' : ''} {...eqProps} />
          </div>
        )}
        {resultRows && resultStage === 2 && <Eq rows={resultRows} values={resultVals} size={size} hl={hl} className="pop" />}

        {tapDone && screen.tap?.done && <p className="tl-note"><Hand text={pp(screen.tap.done)} /></p>}

        {screen.reveal && cutout}

        {screen.reveal && (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {screen.reveal.slice(0, revealed).map((r, i) => (r.rows || r.lines) && (
              <div key={i} ref={i === revealed - 1 ? lastRef : undefined} className="tl-card" style={{ scrollMarginBottom: 'calc(var(--dock-h, 0px) + 12px)' }}>
                {r.rows && <Eq rows={r.rows} rowOffset={100 * (i + 1)} size="md" fresh />}
                {r.lines?.map((l, j) => (
                  <p key={j} className="tl-line">
                    <Fx text={pp(l)} />
                  </p>
                ))}
              </div>
            ))}
          </div>
        )}

        {screen.build && <Build cfg={screen.build} idxPid={idxPid} api={api} dockEl={dockEl} />}
        {screen.join && <Join cfg={screen.join} api={api} onBounced={() => setBounced(true)} />}
        {screen.counters && <Counters cfg={screen.counters} api={api} dockEl={dockEl} />}

        {showCheck && screen.check?.question && (
          <div ref={checkRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <div className="tl-qrow">
              <p className="tl-eq xs tl-qbig" style={{ textAlign: 'center', whiteSpace: 'normal', flexWrap: 'wrap' }}><span><Fx text={keepSums(pp(screen.check.question))} /></span></p>
              <HearButton text={screen.check.question} onUse={() => log({ hear: (rec.current?.row.hear ?? 0) + 1 })} label="Hear the question" />
            </div>
          </div>
        )}

        {showCheck && cardInstruction && (
          <div ref={checkRef} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <div className="tl-qrow tl-qinstr" onClick={() => reread && endReread()}>
              <GlossLine
                text={screen.instruction}
                hideVerb
                highlight={reread}
                onGloss={() => log({ gloss: (rec.current?.row.gloss ?? 0) + 1 })}
              />
              <HearButton text={plainInstruction(screen.instruction)} onUse={() => log({ hear: (rec.current?.row.hear ?? 0) + 1 })} label="Hear the question" />
            </div>
          </div>
        )}

        {!screen.reveal && cutout}

        {ruleShown && screen.rule && <Rule text={screen.rule.text} />}

        {screen.mistake && (!screen.check || checkOk) && (
          <div className="tl-mistake">
            <div className="tl-label">A common mistake</div>
            <div className="wrongtxt"><MathText text={keepSums(screen.mistake.wrong)} /></div>
            <div className="why"><MathText text={screen.mistake.note} /></div>
          </div>
        )}

        <NoteLayer stageRef={stageRef} notes={notes} fit={!!screen.recap && stageDone} />
      </div>

      <Dock el={dockEl}>
      {(!screen.recap || stageDone) && <MoreBelow stageRef={stageRef} />}
      <div ref={instrRef} className={`tl-instrrow tl-hd ${toast ? 'toasting' : ''}`} onClick={() => reread && endReread()}>
          {/* The short "not that one" message takes the top line's place, so it never covers words on the card. */}
          {toast && (
            <div key={toast.id} className="tl-toast" role="status">
              {toast.text}
            </div>
          )}
          <span className={`tl-hd-ico ${sayVerb ? 'act' : 'look'}`} aria-hidden="true">
            {sayVerb ? <VerbIcon key={sayVerb} verb={sayVerb} /> : screen.check ? <CircleHelp size={22} strokeWidth={2.4} /> : <Eye size={22} strokeWidth={2.4} />}
          </span>
          <GlossLine
            key={say}
            text={screen.check && picked === null && (/^(Quick|Last) check\.?$/.test(say) || (cardInstruction && say === screen.instruction)) ? 'Tap your answer' : say}
            animate
            hideVerb
            highlight={reread && !cardInstruction}
            onGloss={() => log({ gloss: (rec.current?.row.gloss ?? 0) + 1 })}
          />
          <HearButton text={plainInstruction(say)} onUse={() => log({ hear: (rec.current?.row.hear ?? 0) + 1 })} label="Hear the top line" />
        </div>
        {lookLines && (
          <div className="tl-sheet-lines">
            {screen.lines!.map((l, i) => (
              <p key={i}>
                <Fx text={pp(l)} />
              </p>
            ))}
          </div>
        )}
        {reread && (
          <p className="tl-readagain" role="status">
            <Eye size={20} strokeWidth={2.4} aria-hidden="true" />
            {cardInstruction ? 'Read the question again' : 'Read the top line again'}
          </p>
        )}

        {showCheck && screen.check && (
          <>
            <div className="tl-opts" role="group" aria-label="Choices">
              {choiceOrder.map((i) => {
                if (picked !== null && picked !== i) return null
                const c = screen.check!.choices[i]
                const isPicked = picked === i && !!c.ok
                const wrong = wrongSeen.has(i)
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={checkOk}
                    onClick={(e) => {
                      const r = rec.current
                      const ms = r ? Math.round(performance.now() - r.t0) : 0
                      const firstAnswer = !r || r.row.first === 'none'
                      if (r && firstAnswer) log({ first: c.ok ? 'correct' : c.lure ? 'lure' : 'other-wrong', firstTapMs: r.row.firstTapMs ?? ms })
                      setPicked(i)
                      const timeMs = Math.round(performance.now() - (checkT0Ref.current ?? performance.now()))
                      const attemptNumber = tryCountRef.current + 1
                      onAnswer?.({
                        screenId: screen.id,
                        pos,
                        prompt: screen.check?.question ?? screen.instruction,
                        typedAnswer: c.t,
                        result: c.ok ? 'correct' : 'wrong',
                        attemptNumber,
                        timeMs,
                      })
                      tryCountRef.current = attemptNumber
                      checkT0Ref.current = performance.now()
                      if (!c.ok) {
                        log({ wrong: (rec.current?.row.wrong ?? 0) + 1 })
                        setWrongSeen((w) => new Set(w).add(i))
                        replay(e.currentTarget, 'tl-shake')
                        if (c.lure) showReread()
                      } else {
                        setPraise(!firstAnswer ? 'You worked it out.' : ms < FAST_MS ? '' : screen.lure ? 'Good reading.' : 'Nice thinking.')
                      }
                    }}
                    className={`tl-chip ${c.t.length > 8 ? 'small' : ''} ${isPicked ? 'picked' : wrong && !c.ok ? 'wrong' : ''}`}
                  >
                    {/* one child: the button lays out as flex, which would swallow the spaces around a fraction */}
                    <span><Fx text={pp(c.t)} /></span>
                  </button>
                )
              })}
            </div>
            {picked !== null && checkOk && (
              <InlineYes praise={praise || undefined}>
                <Hand text={pp(screen.check.choices[picked].why)} />
              </InlineYes>
            )}
            {picked !== null && !checkOk && (
              <div role="status" className="tl-note sun panel">
                <MathText text={screen.check.choices[picked].why} />
                <span className="tl-kind">A mistake shows us what to practise.</span>
              </div>
            )}
          </>
        )}
        {screen.reveal && (
          <div className="tl-opts" role="group" aria-label="Steps to press">
            {screen.reveal.slice(0, revealed).map((r, k) => (
              <div key={k} className="tl-chip small done">
                <span><Fx text={pp(r.button)} /></span>
                <Check size={16} strokeWidth={3} aria-hidden="true" />
              </div>
            ))}
            {revealed < screen.reveal.length && (
              <button type="button" className="tl-chip small tl-chip-go" onClick={() => setRevealed((n) => n + 1)}>
                <span><Fx text={pp(screen.reveal[revealed].button)} /></span>
              </button>
            )}
          </div>
        )}
        {showCheck && screen.check && picked !== null && !checkOk ? (
          <MainButton className="tl-btn" onClick={() => setPicked(null)}>
            Try again
          </MainButton>
        ) : (
          <MainButton
           
            className={`tl-next ${ready ? 'show' : ''}`}
            disabled={!ready}
            aria-hidden={!ready}
            tabIndex={ready ? 0 : -1}
            onClick={onNext}
          >
            {last && !isReplay ? lastLabel : 'Next'}
          </MainButton>
        )}
      </Dock>
    </section>
  )
}
