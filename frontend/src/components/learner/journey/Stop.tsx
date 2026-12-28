import { Fx } from '@/components/learner/lessonplayer/mathFraction'
import { useId } from 'react'
import { Link } from 'react-router-dom'
import { Award, Check, Lock, Play, Star } from 'lucide-react'
import { LEARN_PATH, stopMetrics, type Box, type StopStatus } from './model'

const TEXT_FONT = { fontFamily: 'Lexend, sans-serif' }
const TITLE_FONT = { fontFamily: 'Outfit, sans-serif' }

type PlatformProps = { status: StopStatus; scale?: number; stars?: number | null }

/** A 3D platform: ellipse top over two darker side ellipses, icon centred on top. */
const Platform = ({ status, scale = 1, stars = null }: PlatformProps) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { w, topH, off, cy, h } = stopMetrics(status, scale)
  const rx = w / 2 - 1
  const ry = topH / 2
  const side = status === 'done' ? '#026B34' : status === 'current' ? '#A8800A' : '#E2E0EC'
  const midOff = status === 'current' ? 8 : 6
  const gradId = `jm-top-${uid}`
  const iconSize = Math.round(w * 0.3)
  const showStars = status === 'done' && typeof stars === 'number' && stars > 0

  return (
    <div style={{ width: w, height: h + (showStars ? 20 : 0) }} className="relative">
      <svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        style={{ filter: 'drop-shadow(0 10px 14px rgba(20,17,31,.16))', overflow: 'visible' }}
        aria-hidden="true"
      >
        <defs>
          {status === 'done' && (
            <radialGradient id={gradId} cx="40%" cy="30%" r="75%">
              <stop offset="0" stopColor="#05BE55" />
              <stop offset="1" stopColor="#038A43" />
            </radialGradient>
          )}
          {status === 'current' && (
            <radialGradient id={gradId} cx="40%" cy="30%" r="75%">
              <stop offset="0" stopColor="#FFD959" />
              <stop offset="1" stopColor="#FFC81E" />
            </radialGradient>
          )}
          {status === 'locked' && (
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#F2F1F6" />
            </linearGradient>
          )}
        </defs>
        <ellipse cx={w / 2} cy={cy + off} rx={rx} ry={ry} fill={side} />
        <ellipse cx={w / 2} cy={cy + midOff} rx={rx} ry={ry} fill={side} />
        <ellipse
          cx={w / 2}
          cy={cy}
          rx={rx}
          ry={ry}
          fill={`url(#${gradId})`}
          stroke={status === 'locked' ? '#E2E0EC' : 'none'}
          strokeWidth={status === 'locked' ? 2 : 0}
        />
        <ellipse
          cx={w / 2}
          cy={cy}
          rx={rx * 0.74}
          ry={ry * 0.74}
          fill="none"
          stroke={status === 'locked' ? '#F2F1F6' : 'rgba(255,255,255,.35)'}
          strokeWidth={3}
        />
      </svg>
      <span
        className="absolute flex items-center justify-center"
        style={{ left: 0, width: w, top: cy - iconSize / 2 - 1, height: iconSize }}
      >
        {status === 'done' && <Check size={iconSize} strokeWidth={3.2} color="#FFFFFF" />}
        {status === 'current' && <Play size={iconSize} strokeWidth={2.5} color="#14111F" fill="#14111F" />}
        {status === 'locked' && <Lock size={iconSize} strokeWidth={2.6} color="#B5B1C7" />}
      </span>
      {showStars && (
        <span className="absolute left-0 flex w-full justify-center gap-0.5" style={{ top: h + 2 }} aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <Star key={n} size={16} color="#FFC81E" fill={n <= (stars ?? 0) ? '#FFC81E' : 'none'} />
          ))}
        </span>
      )}
    </div>
  )
}

type StopProps = {
  x: number
  y: number
  status: StopStatus
  scale?: number
  title: string
  stars?: number | null
}

/** Positions a platform so the centre of its top face sits on road point (x, y). */
export const JourneyStop = ({ x, y, status, scale = 1, title, stars }: StopProps) => {
  const m = stopMetrics(status, scale)
  const style = { left: x - m.w / 2, top: y - m.cy, width: m.w }
  if (status === 'current') {
    return (
      <Link
        to={LEARN_PATH}
        data-current-stop
        aria-label={`Continue: ${title}`}
        className="absolute block rounded-[50%] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#038A43]/50"
        style={style}
      >
        {[0, 1].map((n) => (
          <span
            key={n}
            aria-hidden="true"
            className={`jm-ring ${n ? 'jm-ring-2' : ''} pointer-events-none absolute rounded-[50%]`}
            style={{ left: 0, top: 1, width: m.w, height: m.topH, border: '4px solid #FFC81E' }}
          />
        ))}
        <span
          aria-hidden="true"
          className="jm-hop pointer-events-none absolute left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#14111F] px-2.5 py-1 text-[12px] font-semibold text-white"
          style={{ ...TEXT_FONT, bottom: m.h + 6 }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: '#FFC81E' }} />
          You're here
          <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-[#14111F]" />
        </span>
        <Platform status="current" scale={scale} />
      </Link>
    )
  }
  return (
    <div
      className="absolute"
      style={style}
      role="img"
      aria-label={`${title}, ${status === 'done' ? 'done' : 'not open yet'}`}
    >
      <Platform status={status} scale={scale} stars={stars} />
    </div>
  )
}

/** The badge spot at the end of a section: dashed lock, or a shining sticker once earned. */
export const BadgeSpot = ({ x, y, size = 84, earned }: { x: number; y: number; size?: number; earned: boolean }) => (
  <div
    className="absolute flex items-center justify-center rounded-full"
    style={{
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      ...(earned
        ? { background: 'radial-gradient(circle at 40% 30%, #FFD959, #FFC81E)', boxShadow: '0 0 0 5px #FFF4CF, 0 10px 14px rgba(20,17,31,.16)' }
        : { border: '3px dashed #B5B1C7', background: '#F2F1F6' }),
    }}
    role="img"
    aria-label={earned ? 'Badge earned' : 'Badge not earned yet'}
  >
    {earned ? (
      <span className="absolute inset-0 overflow-hidden rounded-full" aria-hidden="true">
        <span
          className="jm-sheen absolute inset-y-0 w-1/3"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.75), transparent)' }}
        />
      </span>
    ) : null}
    {earned ? (
      <Award size={size * 0.46} color="#14111F" strokeWidth={2.4} className="relative" />
    ) : (
      <Lock size={size * 0.32} color="#B5B1C7" strokeWidth={2.6} />
    )}
  </div>
)

type LabelProps = { box: Box; text: string; status: StopStatus | 'badge'; interactive?: boolean }

export const LabelPill = ({ box, text, status, interactive }: LabelProps) => {
  const cls =
    'absolute flex items-center justify-center overflow-hidden rounded-md bg-white/85 px-2 py-1 text-center text-[13px] leading-tight shadow-sm backdrop-blur-sm'
  const color = status === 'done' ? '#038A43' : status === 'current' ? '#14111F' : status === 'badge' ? '#A8800A' : '#6C727F'
  const style = {
    ...TEXT_FONT,
    left: box.x,
    top: box.y,
    width: box.w,
    height: box.h,
    color,
    fontWeight: status === 'current' ? 700 : 600,
  }
  const inner = <span className="line-clamp-3 block max-w-full"><Fx text={text} /></span>
  if (interactive) {
    return (
      <Link
        to={LEARN_PATH}
        title={text}
        className={`${cls} focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#038A43]/50`}
        style={style}
      >
        {inner}
      </Link>
    )
  }
  return (
    <div className={cls} style={style} title={text}>
      {inner}
    </div>
  )
}

export { TITLE_FONT, TEXT_FONT }
