/**
 * The small moving picture on the lesson card (the "first idea" of the lesson).
 * PLACEHOLDER: lessons have no preview art yet, so every lesson shows the same
 * number line with a bobbing dot and a drawn jump, plus a short handwritten note.
 */
export const LessonScreen = ({ note }: { note: string }) => {
  const ink = '#14111F'
  const ticks = Array.from({ length: 11 }, (_, i) => {
    const h = i === 0 || i === 10 ? 14 : i === 5 ? 10 : 6
    return (
      <line key={i} x1={40 + i * 44} y1={112 - h} x2={40 + i * 44} y2={112 + h} stroke={ink} strokeWidth={h > 10 ? 3 : 2} strokeLinecap="round" />
    )
  })
  return (
    <div className="lh-vis" aria-hidden>
      <svg viewBox="0 0 520 165">
        <line x1="40" y1="112" x2="480" y2="112" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        {ticks}
        <path className="dr" pathLength={1} d="M216 98 Q326 20 436 98" stroke="#05BE55" strokeWidth="4" fill="none" strokeLinecap="round" />
        <text className="cv ap" x="326" y="44" textAnchor="middle" fontSize="27" fill="#038A43" style={{ animationDelay: '.3s' }}>
          {note}
        </text>
        <g className="bob">
          <circle cx="216" cy="112" r="11" fill="#FFC81E" stroke={ink} strokeWidth="3" />
        </g>
      </svg>
    </div>
  )
}
