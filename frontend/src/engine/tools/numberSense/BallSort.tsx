import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { thingArtSvg, type ThingColour } from '../../things/catalog'
import { THING_COLOURS as COLOUR_DEFS } from '../../things/art'
import type { SortScene } from '../../packs/maths/numberSense/sorting'
import type { ToolEvent } from '../events'
import { Timeline } from '../../vibe/motion'
import { MiniVibe, type MiniHandle } from '../../vibe/MiniVibe'
import { Vibe, VibeDefs, type VibeHandle } from '../../vibe/Vibe'
import { BasketArt } from './art'
import { BASKET_Y, HOMES, STAR, createBallSort } from './ballSortEngine'


const BASKET_X = [250, 544]
const SLOT_X = [407, 477, 547, 617]

/** One ball, drawn from the thing catalog (thing 'ball' in the piece's colour), 92 across. */
const BallArtInner = ({ thing, colour }: { thing: string; colour: ThingColour }) => {
  const art = thingArtSvg(thing, { colour })
  const w = Number(art.viewBox.split(/\s+/)[2]) || 100
  const html = w === 100 ? art.inner : `<g transform="scale(${100 / w})">${art.inner}</g>`
  return <g transform="translate(-46 -46) scale(.92)" dangerouslySetInnerHTML={{ __html: html }} />
}

const CSS = `
.bs-pulse { animation: bsPulse 1s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes bsPulse { 0%,100% { opacity: .95; transform: scale(1); } 50% { opacity: .35; transform: scale(1.12); } }
.bs-glow.bs-glow-on { animation: bsGlow .5s ease-in-out infinite alternate; }
@keyframes bsGlow { from { opacity: .35; } to { opacity: 1; } }
.bs-ball { cursor: grab; }
.bs-ball.bs-locked { cursor: default; }
.bs-stage :focus:not(:focus-visible) { outline: none; }
.bs-stage :focus-visible { outline: 3px solid #FFC81E; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .bs-pulse, .bs-glow.bs-glow-on { animation: none; } }
`

/**
 * Grade 1 colour sorting: five recolourable balls (catalog thing 'ball') go into two coloured baskets, by tap or drag, no words.
 * One demo (Vibe), one guided turn, three on their own = 4 stars, then the ending. It reports like any tool: step_result and mistake
 * for the guided and alone balls, and `finished` after the brand wipe (the page then moves on by itself: there is no Next button).
 * The moments are in ballSortEngine.ts; Vibe is in engine/vibe; every duration is in engine/vibe/timings.ts.
 */
export const BallSort = ({ scene, itemKey, seed, toolLevel, onEvent, replay = false }: { scene: SortScene; itemKey: string; seed: number; toolLevel: number; onEvent?: (e: ToolEvent) => void; replay?: boolean }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const svgRef = useRef<SVGSVGElement>(null)
  const vibeRef = useRef<VibeHandle>(null)
  const minisRef = useRef<(MiniHandle | null)[]>([])
  const tl = useMemo(() => new Timeline(), [])
  const emit = useRef(onEvent)
  emit.current = onEvent
  const game = useRef<ReturnType<typeof createBallSort> | null>(null)
  const [ended, setEnded] = useState(false)
  const clipIds = scene.boxes.map((b) => `${uid}clip${b.id}`)

  useEffect(() => {
    const svg = svgRef.current
    const vibe = vibeRef.current
    const minis = minisRef.current.filter((m): m is MiniHandle => !!m)
    if (!svg || !vibe || minis.length < 3) return
    const g = createBallSort({
      svg, scene, vibe, minis, timeline: tl, itemKey, seed, toolLevel,
      emit: (e) => emit.current?.(e),
      onEnd: () => {
        setEnded(true)
        emit.current?.({ type: 'step_done', step: 0, helped: false })
        emit.current?.({ type: 'finished', mode: 'alone' })
      },
    })
    game.current = g
    g.start()
    return () => {
      g.destroy()
      game.current = null
    }
  }, [scene, itemKey, seed, toolLevel, tl])

  return (
    <div className="bs-stage relative w-full" style={{ background: '#E7F9EE', aspectRatio: '1024 / 768', maxHeight: '100%' }}>
      <style>{CSS}</style>
      <svg ref={svgRef} viewBox="0 0 1024 768" className="block h-full w-full select-none" style={{ touchAction: 'none' }} role="application" aria-label="Colour sorting game: put each ball in the basket of the same colour">
        <defs>
          <clipPath id={`${uid}stage`}>
            <rect width={1024} height={768} />
          </clipPath>
          <VibeDefs />
          {scene.boxes.map((b, i) => (
            <clipPath key={b.id} id={clipIds[i]}>
              {/* shows a sorted ball only above the basket's front rim (y 62), so it sits inside the basket */}
              <rect x={-400} y={-400} width={1200} height={462} />
            </clipPath>
          ))}
        </defs>
        <g clipPath={`url(#${uid}stage)`}>
          <rect width={1024} height={768} fill="#E7F9EE" />
          <g aria-hidden="true" transform="translate(674 -70) scale(1.05)">
            <path d="M60 120 C 160 104, 250 88, 330 66" fill="none" stroke="#D2F0DF" strokeWidth={34} strokeLinecap="round" />
            <path d="M60 220 C 170 186, 260 140, 330 70" fill="none" stroke="#D2F0DF" strokeWidth={34} strokeLinecap="round" />
            <path d="M150 290 C 230 220, 290 150, 330 74" fill="none" stroke="#D2F0DF" strokeWidth={34} strokeLinecap="round" />
            <circle cx={345} cy={52} r={40} fill="#FCE6C2" />
          </g>
          <rect y={150} width={1024} height={618} fill="#FCF1DE" />
          <rect x={172} y={190} width={680} height={290} rx={145} fill="#F6DFB6" />
          <rect x={188} y={206} width={648} height={258} rx={129} fill="none" stroke="#EBC88C" strokeWidth={4} strokeDasharray="14 10" />
          <path data-road-geom d="M0 0" fill="none" stroke="none" aria-hidden="true" />
          <g data-layer="road" />
          <g data-layer="trail" />
          <g data-layer="shadows">
            {scene.pieces.map((p, i) => (
              <ellipse key={p.id} data-shadow={p.id} cx={HOMES[i].x} cy={HOMES[i].y + 44} rx={34} ry={9} fill="#14111F" fillOpacity={0.16} />
            ))}
          </g>
          <g data-layer="baskets">
            {scene.boxes.map((b, i) => {
              const c = COLOUR_DEFS[(b.colour ?? 'red') as ThingColour]
              return (
                <g key={b.id} data-basket={b.id} data-clip={clipIds[i]} transform={`translate(${BASKET_X[i]} ${BASKET_Y})`} tabIndex={0} role="button" aria-label={`${b.colour ?? b.label} basket`} className="cursor-pointer">
                  <BasketArt fill={c.fill} shade={c.shade} />
                </g>
              )
            })}
          </g>
          <Vibe ref={vibeRef} timeline={tl} x={20} y={586} scale={0.55} />
          <g data-layer="minis" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <MiniVibe key={i} ref={(h) => { minisRef.current[i] = h }} />
            ))}
          </g>
          <g data-layer="balls">
            {scene.pieces.map((p) => (
              <g key={p.id} data-wrap={p.id}>
                <g data-ball={p.id} className="bs-ball" tabIndex={0} role="button" aria-label={p.name}>
                  <circle data-b="ring" r={60} fill="none" stroke="#FFC81E" strokeWidth={7} opacity={0} />
                  <circle data-b="sel" r={57} fill="none" stroke="#FFFFFF" strokeWidth={7} opacity={0} />
                  <g data-b="spin">
                    <BallArtInner thing={p.thing ?? 'ball'} colour={(p.colour ?? 'red') as ThingColour} />
                  </g>
                </g>
              </g>
            ))}
          </g>
          <g data-layer="fx" />
          <g data-layer="stars">
            {SLOT_X.map((x, i) => (
              <g key={x} data-slot={i} transform={`translate(${x} 54)`}>
                <circle r={28} cy={3} fill="#D2F0DF" opacity={0.6} />
                <circle r={28} fill="#FFFFFF" />
                <g data-s="inner">
                  <path data-s="star" d={STAR} transform="translate(-19 -19) scale(1.6)" fill="#E7F9EE" stroke="#D2F0DF" strokeWidth={1.6} strokeLinejoin="round" />
                </g>
              </g>
            ))}
          </g>
          <g data-hand opacity={0} aria-hidden="true">
            <path d="M38 10 a10 10 0 0 1 20 0 v34 h4 a9 9 0 0 1 9 9 v2 a9 9 0 0 1 9 9 v14 c0 14 -10 24 -26 24 h-10 c-12 0 -20 -6 -26 -16 l-12 -20 a8 8 0 0 1 13 -9 l9 10 z" fill="#FFFFFF" stroke="#14111F" strokeWidth={4} strokeLinejoin="round" />
          </g>
          <g data-layer="confetti" aria-hidden="true" />
          <g data-layer="endCard" opacity={0} transform="translate(512 326) scale(0.8)" role="status" aria-label="You did it" />
          <g data-layer="transition" opacity={0} style={{ pointerEvents: 'none' }} aria-hidden="true" />
        </g>
      </svg>
      {replay && ended ? (
        <div className="absolute inset-x-0 bottom-3 flex justify-center">
          <button type="button" onClick={() => { setEnded(false); game.current?.start() }} aria-label="Play again" className="min-h-14 min-w-14 rounded-full bg-[#FFC81E] px-6 font-encode font-bold text-[#14111F] shadow-[0_4px_0_#C97F08]">
            <svg viewBox="0 0 24 24" className="mx-auto h-8 w-8" aria-hidden="true">
              <path d="M5 12a7 7 0 1 0 2.2-5.1" fill="none" stroke="#14111F" strokeWidth={2.6} strokeLinecap="round" />
              <path d="M3.5 4.5 L7.5 7.5 L3.8 9.6 Z" fill="#14111F" stroke="#14111F" strokeWidth={1.4} strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      ) : null}
    </div>
  )
}
