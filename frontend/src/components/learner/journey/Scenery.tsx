const Cloud = ({ w = 110 }: { w?: number }) => (
  <svg width={w} height={w * 0.5} viewBox="0 0 110 55">
    <g fill="#FFFFFF" stroke="#F2F1F6" strokeWidth="2">
      <ellipse cx="35" cy="36" rx="26" ry="15" />
      <ellipse cx="62" cy="28" rx="26" ry="20" />
      <ellipse cx="84" cy="38" rx="20" ry="13" />
    </g>
    <rect x="22" y="34" width="70" height="16" fill="#FFFFFF" />
  </svg>
)

const Balloon = ({ color, edge }: { color: string; edge: string }) => (
  <svg width="36" height="62" viewBox="0 0 36 62">
    <ellipse cx="18" cy="19" rx="15" ry="18" fill={color} stroke={edge} strokeWidth="2" />
    <ellipse cx="12" cy="12" rx="4" ry="6" fill="#FFFFFF" opacity=".45" />
    <path d="M18 37 l-4 6 h8 z" fill={edge} />
    <path d="M18 43 C14 50 22 54 18 61" fill="none" stroke="#9D8CCB" strokeWidth="2" />
  </svg>
)

const Pinwheel = () => (
  <svg width="54" height="76" viewBox="0 0 54 76">
    <rect x="25" y="26" width="4" height="48" rx="2" fill="#B5B1C7" />
    <g className="jm-spin" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
      <path d="M27 26 L27 4 Q46 6 27 26z" fill="#FFC81E" />
      <path d="M27 26 L49 26 Q47 45 27 26z" fill="#FF7A59" />
      <path d="M27 26 L27 48 Q8 46 27 26z" fill="#3D8BDB" />
      <path d="M27 26 L5 26 Q7 7 27 26z" fill="#1FA79A" />
      <circle cx="27" cy="26" r="4" fill="#FFFFFF" />
    </g>
  </svg>
)

const Tree = () => (
  <svg width="64" height="92" viewBox="0 0 64 92" className="jm-sway">
    <rect x="28" y="50" width="8" height="40" rx="3" fill="#05BE55" />
    <circle cx="32" cy="34" r="26" fill="#1FA79A" />
    <circle cx="20" cy="46" r="16" fill="#1FA79A" />
    <circle cx="44" cy="46" r="16" fill="#1FA79A" />
    <circle cx="26" cy="26" r="6" fill="#FFFFFF" opacity=".25" />
  </svg>
)

const Ball = () => (
  <svg width="30" height="30" viewBox="0 0 30 30" className="jm-bounce">
    <circle cx="15" cy="15" r="13" fill="#FF7A59" />
    <path d="M4 12 Q15 20 26 10" fill="none" stroke="#FFFFFF" strokeWidth="3" />
    <circle cx="15" cy="15" r="13" fill="none" stroke="#FFF4CF" strokeWidth="2" />
  </svg>
)

type SceneryProps = {
  /** Pixels from the top of the parent where the sky band begins. */
  skyTop: number
  groundHeight?: number
}

/**
 * Decorative only. Everything lives in two bands (sky near the top, ground at the
 * bottom) so it never sits on stops or labels. All motion stops for reduced motion.
 */
export const Scenery = ({ skyTop, groundHeight = 56 }: SceneryProps) => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    <div className="absolute inset-x-0 bottom-0" style={{ height: groundHeight, background: '#FFF4CF', borderTop: '3px solid #FFF4CF' }} />
    <div className="absolute" style={{ left: '8%', top: skyTop }}>
      <div className="jm-drift"><Cloud /></div>
    </div>
    <div className="absolute" style={{ left: '56%', top: skyTop + 10 }}>
      <div className="jm-drift" style={{ animationDelay: '-7s' }}><Cloud w={90} /></div>
    </div>
    <div className="absolute" style={{ left: '38%', top: skyTop - 2 }}>
      <div className="jm-float"><Balloon color="#FFC81E" edge="#A8800A" /></div>
    </div>
    <div className="absolute" style={{ right: '4%', top: skyTop - 2 }}>
      <div className="jm-float" style={{ animationDelay: '-2.4s' }}><Balloon color="#FF7A59" edge="#D9573A" /></div>
    </div>
    <div className="absolute" style={{ left: '3%', bottom: groundHeight - 24, transform: 'scale(.8)', transformOrigin: 'bottom left' }}>
      <Tree />
    </div>
    <div className="absolute" style={{ left: '40%', bottom: groundHeight - 22, transform: 'scale(.8)', transformOrigin: 'bottom left' }}>
      <Pinwheel />
    </div>
    <div className="absolute" style={{ right: '24%', bottom: groundHeight - 4 }}>
      <Ball />
    </div>
  </div>
)
