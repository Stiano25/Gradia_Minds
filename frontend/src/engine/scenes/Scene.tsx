import type { ReactElement } from 'react'
import { GroundShadow } from '../things/style'

/**
 * Everyday scenes for the page behind an activity: a blank page, a kitchen, a clothes line and a desk with pens.
 * Plain inline SVG (no photos, no downloads, no words, no red), each well under 15 KB, with only the props the pictures need.
 * Nothing here moves, so reduced motion is respected by default. Pieces of the activity are drawn on top by the tool.
 *
 * `setting` is the step path's page name (lessonPlan.ts): blank, baskets, drawer, shelf, plus the three scenes by name.
 * baskets shows the blank page (the baskets are drawn by the tool), drawer shows the desk, shelf shows the kitchen (its shelf).
 */
export type SceneSetting = 'blank' | 'baskets' | 'drawer' | 'shelf' | 'kitchen' | 'clothesline' | 'desk'

export type SceneName = 'blank' | 'kitchen' | 'clothesline' | 'desk'

/** The scene a setting uses. An unknown setting gives the blank page. */
export const sceneFor = (setting: string | undefined): SceneName => {
  switch (setting) {
    case 'kitchen':
    case 'shelf':
      return 'kitchen'
    case 'clothesline':
      return 'clothesline'
    case 'desk':
    case 'drawer':
      return 'desk'
    default:
      return 'blank'
  }
}

const INK = '#1E1B2E'
const PURPLE = '#5B3FA8'
const SUN = '#F5A524'

const Blank = () => (
  <>
    <rect width="400" height="240" fill="#FFFDF7" />
    <rect x="8" y="8" width="384" height="224" rx="14" fill="none" stroke="#EDE6D3" strokeWidth="3" />
  </>
)

const Kitchen = () => (
  <>
    {/* wall and floor */}
    <rect width="400" height="240" fill="#FFF3D6" />
    <rect y="172" width="400" height="68" fill="#E9D3A7" />
    <path d="M0 172 H400" stroke="#D2B67F" strokeWidth="3" />
    {/* shelf with pots */}
    <rect x="30" y="52" width="150" height="9" rx="3" fill="#B98A45" />
    <path d="M44 61 v14 M166 61 v14" stroke="#B98A45" strokeWidth="5" strokeLinecap="round" />
    <GroundShadow cx={62} cy={51} rx={18} ry={2.5} />
    <path d="M46 24 h32 l-3 26 h-26z" fill="#5B3FA8" stroke="#46308A" strokeWidth="3" strokeLinejoin="round" />
    <ellipse cx="60" cy="34" rx="6" ry="3" fill="#fff" fillOpacity=".5" />
    <GroundShadow cx={112} cy={51} rx={20} ry={2.5} />
    <rect x="96" y="30" width="32" height="20" rx="6" fill="#F5A524" stroke="#B87500" strokeWidth="3" />
    <rect x="100" y="34" width="12" height="4" rx="2" fill="#fff" fillOpacity=".55" />
    <GroundShadow cx={154} cy={51} rx={14} ry={2.5} />
    <circle cx="154" cy="38" r="12" fill="#16A34A" stroke="#14532D" strokeWidth="3" />
    <ellipse cx="149" cy="33" rx="4" ry="2" fill="#fff" fillOpacity=".5" />
    {/* window */}
    <rect x="250" y="30" width="100" height="84" rx="8" fill="#BFE3F7" stroke="#B98A45" strokeWidth="6" />
    <path d="M300 30 V114 M250 72 H350" stroke="#B98A45" strokeWidth="4" />
    <path d="M262 46 l18 -8 M262 62 l30 -14" stroke="#fff" strokeOpacity=".7" strokeWidth="5" strokeLinecap="round" />
    {/* table */}
    <rect x="40" y="150" width="320" height="16" rx="6" fill="#C58A3C" stroke="#8A5A1E" strokeWidth="3" />
    <path d="M62 166 V222 M338 166 V222" stroke="#8A5A1E" strokeWidth="9" strokeLinecap="round" />
    <path d="M52 156 H210" stroke="#fff" strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" />
    {/* cooking pot and plate on the table */}
    <GroundShadow cx={110} cy={150} rx={34} ry={4} />
    <path d="M78 116 h64 v28 a8 8 0 0 1 -8 6 h-48 a8 8 0 0 1 -8 -6z" fill="#8C95A8" stroke="#475569" strokeWidth="3" strokeLinejoin="round" />
    <path d="M70 116 h80" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
    <path d="M84 124 v14" stroke="#fff" strokeOpacity=".55" strokeWidth="5" strokeLinecap="round" />
    <GroundShadow cx={270} cy={150} rx={40} ry={4} />
    <ellipse cx="270" cy="142" rx="38" ry="9" fill="#fff" stroke="#B98A45" strokeWidth="3" />
    <ellipse cx="270" cy="141" rx="26" ry="5.5" fill="none" stroke="#E8DCC0" strokeWidth="2" />
  </>
)

const Clothesline = () => (
  <>
    <rect width="400" height="240" fill="#DDF1FB" />
    <ellipse cx="338" cy="44" rx="26" ry="26" fill="#FDE68A" />
    <ellipse cx="330" cy="36" rx="9" ry="5" fill="#fff" fillOpacity=".6" transform="rotate(-25 330 36)" />
    <path d="M70 70 q40 -14 70 -2 q40 -14 80 0" fill="#fff" fillOpacity=".85" />
    <rect y="196" width="400" height="44" fill="#9ED36A" />
    <path d="M0 196 H400" stroke="#6FB03A" strokeWidth="3" />
    {/* two poles and the line */}
    <path d="M32 200 V70 M368 200 V70" stroke="#8A5A1E" strokeWidth="9" strokeLinecap="round" />
    <path d="M32 78 Q200 112 368 78" fill="none" stroke={INK} strokeOpacity=".7" strokeWidth="2.5" />
    <GroundShadow cx={32} cy={199} rx={14} ry={2.5} />
    <GroundShadow cx={368} cy={199} rx={14} ry={2.5} />
    {/* a shirt, a cloth and a sock, pegged on */}
    <path d="M70 92 l16 -6 q10 8 20 0 l16 6 l-10 16 l-8 -4 v36 h-26 v-36 l-8 4z" fill="#5B3FA8" stroke="#46308A" strokeWidth="3" strokeLinejoin="round" />
    <path d="M90 100 q4 14 4 30" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="4" strokeLinecap="round" />
    <path d="M178 98 h58 v52 h-58z" fill="#F5A524" stroke="#B87500" strokeWidth="3" strokeLinejoin="round" />
    <path d="M186 106 h24" stroke="#fff" strokeOpacity=".6" strokeWidth="5" strokeLinecap="round" />
    <path d="M300 100 h22 v34 q0 10 -12 12 h-18 q-12 0 -4 -10 l10 -8z" fill="#16A34A" stroke="#14532D" strokeWidth="3" strokeLinejoin="round" />
    {[[80, 90], [104, 88], [184, 98], [228, 98], [304, 100], [318, 100]].map(([x, y]) => (
      <rect key={`${x}-${y}`} x={x - 3} y={y - 8} width="6" height="14" rx="2" fill="#E9D3A7" stroke="#8A5A1E" strokeWidth="1.5" />
    ))}
    {/* a basket on the grass */}
    <GroundShadow cx={200} cy={218} rx={46} ry={5} />
    <path d="M154 190 h92 l-8 28 h-76z" fill="#C58A3C" stroke="#8A5A1E" strokeWidth="3" strokeLinejoin="round" />
    <path d="M160 200 h80 M162 209 h76" stroke="#8A5A1E" strokeOpacity=".6" strokeWidth="2" />
  </>
)

const PENS: [number, string, string][] = [
  [146, '#5B3FA8', '#46308A'],
  [164, '#F5A524', '#B87500'],
  [182, '#16A34A', '#14532D'],
  [200, '#0EA5E9', '#0369A1'],
]

const Desk = () => (
  <>
    <rect width="400" height="240" fill="#EFE9FB" />
    <rect y="150" width="400" height="90" fill="#C58A3C" />
    <path d="M0 150 H400" stroke="#8A5A1E" strokeWidth="4" />
    <path d="M20 168 H380 M20 196 H380" stroke="#8A5A1E" strokeOpacity=".25" strokeWidth="3" />
    {/* an exercise book lying flat */}
    <GroundShadow cx={96} cy={206} rx={74} ry={7} />
    <path d="M30 160 L150 156 L162 204 L36 208z" fill="#fff" stroke="#B9AEDD" strokeWidth="3" strokeLinejoin="round" />
    <path d="M44 174 L148 171 M46 184 L152 181 M48 194 L155 191" stroke="#C9BFE9" strokeWidth="2" />
    {/* pen pot */}
    <GroundShadow cx={174} cy={150} rx={34} ry={4} />
    {PENS.map(([x, fill, edge], i) => (
      <g key={x} transform={`rotate(${(i - 1.5) * 9} ${x + 40} 150)`}>
        <rect x={x + 33} y="84" width="9" height="62" rx="4" fill={fill} stroke={edge} strokeWidth="2.5" />
        <rect x={x + 35.5} y="90" width="2.5" height="36" rx="1.2" fill="#fff" fillOpacity=".55" />
        <path d={`M${x + 33} 84 l4.5 -10 l4.5 10z`} fill="#FDE3B5" stroke={edge} strokeWidth="2" strokeLinejoin="round" />
      </g>
    ))}
    <path d="M150 118 h48 l-4 32 a6 6 0 0 1 -6 5 h-28 a6 6 0 0 1 -6 -5z" fill="#BFE3F7" fillOpacity=".92" stroke="#0369A1" strokeWidth="3" strokeLinejoin="round" />
    <path d="M158 126 v20" stroke="#fff" strokeOpacity=".7" strokeWidth="5" strokeLinecap="round" />
    {/* a lamp and a few pens lying flat */}
    <GroundShadow cx={330} cy={150} rx={30} ry={4} />
    <path d="M300 148 h60" stroke={PURPLE} strokeWidth="9" strokeLinecap="round" />
    <path d="M330 144 L318 96 L352 70" fill="none" stroke={PURPLE} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M340 62 l24 10 l-14 16z" fill={SUN} stroke="#B87500" strokeWidth="3" strokeLinejoin="round" />
    <path d="M240 190 L300 176" stroke="#0EA5E9" strokeWidth="8" strokeLinecap="round" />
    <path d="M246 204 L312 196" stroke="#16A34A" strokeWidth="8" strokeLinecap="round" />
  </>
)

const SCENES: Record<SceneName, () => ReactElement> = { blank: Blank, kitchen: Kitchen, clothesline: Clothesline, desk: Desk }

/** The scene's svg fragment (400 by 240 units), for drawing inside another svg. */
export const SceneArt = ({ name }: { name: SceneName }) => {
  const Art = SCENES[name]
  return <Art />
}

const SCENE_LABEL: Record<SceneName, string> = {
  blank: 'A blank page',
  kitchen: 'A kitchen with a table and a shelf',
  clothesline: 'A clothes line in the garden',
  desk: 'A desk with pens',
}

/**
 * The page behind an activity. Fills the width it is given (400 by 240 picture). Decorative by default (the words say what to do);
 * pass `label` to describe it to a screen reader.
 */
export const Scene = ({ setting = 'blank', className = '', label }: { setting?: SceneSetting | string; className?: string; label?: string }) => {
  const name = sceneFor(setting)
  const Art = SCENES[name]
  return (
    <svg
      viewBox="0 0 400 240"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <title>{label ?? SCENE_LABEL[name]}</title>
      <Art />
    </svg>
  )
}
