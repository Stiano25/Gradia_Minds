// Drawing helpers for the Gradia avatar tiles. Pure string builders, no React,
// so the same code can power the app and the review page.
// Style: 200x200 rounded tile, character peeks from bottom/right, big shiny eyes,
// soft top-left light, ripples behind.

export const rgrad = (id: string, a: string, b: string, cx = '35%', cy = '30%') =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="75%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`

export const lgrad = (id: string, a: string, b: string) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`

export function eye(x: number, y: number, r: number, p: string) {
  const px = x - r * 0.14
  const py = y - r * 0.16
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${p}ew)"/>
  <circle cx="${px}" cy="${py}" r="${r * 0.64}" fill="url(#${p}ep)"/>
  <circle cx="${px - r * 0.24}" cy="${py - r * 0.26}" r="${r * 0.17}" fill="#fff"/>
  <path d="M${px + r * 0.26} ${py + r * 0.06} l${r * 0.06} ${r * 0.14} l${r * 0.14} ${r * 0.06} l-${r * 0.14} ${r * 0.06} l-${r * 0.06} ${r * 0.14} l-${r * 0.06} -${r * 0.14} l-${r * 0.14} -${r * 0.06} l${r * 0.14} -${r * 0.06}z" fill="#fff"/>`
}

export const blush = (x: number, y: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="10" ry="5.5" fill="#FF7A8A" opacity=".45"/>`

export const ripples = (x: number, y: number, r: number, c: string, o: number) =>
  [r + 40, r + 22].map((R) => `<circle cx="${x}" cy="${y}" r="${R}" fill="${c}" opacity="${o}"/>`).join('')

export const dots = (c: string) =>
  [[30, 40, 2], [60, 22, 1.5], [24, 96, 1.5], [176, 30, 2], [150, 58, 1.2], [48, 64, 1]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`)
    .join('')

export function tile(bgA: string, bgB: string, body: string, defs: string, p: string) {
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" aria-hidden="true">
  <defs>${lgrad(p + 'bg', bgA, bgB)}${rgrad(p + 'ew', '#ffffff', '#E4E1EE', '40%', '35%')}${rgrad(p + 'ep', '#3A3360', '#0E0B18', '40%', '35%')}
  <linearGradient id="${p}gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <clipPath id="${p}c"><rect width="200" height="200" rx="52"/></clipPath>${defs}</defs>
  <g clip-path="url(#${p}c)"><rect width="200" height="200" fill="url(#${p}bg)"/>${body}<rect width="200" height="200" fill="url(#${p}gl)"/></g></svg>`
}

export function starPath(cx: number, cy: number, R: number, r: number, rot: number) {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const a = ((rot - 90 + i * 36) * Math.PI) / 180
    const rr = i % 2 ? r : R
    d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1)
  }
  return d + 'Z'
}

/* ---------------- Kid character builder ---------------- */

export type Hair = 'fade' | 'short' | 'puffs' | 'afro' | 'braids' | 'locs' | 'scarf' | 'none'

export interface KidOpts {
  skin: [string, string]
  shirt: [string, string]
  hair: Hair
  hairCol: [string, string]
  scarfCol?: [string, string]
  /** drawn behind the character (after ripples) */
  back?: string
  /** drawn on the character, after hair (hats, glasses, headphones...) */
  gear?: string
  /** drawn on the body, before the head (collar, stethoscope) */
  bodyGear?: string
  /** drawn above everything else (e.g. held items) */
  front?: string
  /** extra gradient defs */
  defs?: string
  mouth?: 'smile' | 'grin'
  /** small lashes at the outer eye corners */
  lashes?: boolean
  /** ripple colour/opacity */
  rip?: [string, number]
}

const cap = 'M67 128 C62 88 92 80 112 80 C134 80 162 90 157 128 C150 108 134 102 112 102 C92 102 76 108 67 128Z'

function hairParts(h: Hair, p: string, scarf?: [string, string]) {
  const f = `url(#${p}hr)`
  const braid = (x: number) =>
    `<path d="M${x} 118 Q${x - 3} 150 ${x} 186" stroke="${f}" stroke-width="10" fill="none" stroke-linecap="round"/>` +
    [140, 156, 172].map((y) => `<circle cx="${x - 1}" cy="${y}" r="3" fill="#FFC81E"/>`).join('')
  switch (h) {
    case 'short':
      return { back: '', front: `<path d="${cap}" fill="${f}"/>` }
    case 'fade':
      return { back: '', front: `<path d="M72 122 C70 92 94 84 112 84 C132 84 154 92 152 122 C146 106 132 100 112 100 C92 100 78 106 72 122Z" fill="${f}"/>` }
    case 'puffs':
      return {
        back: `<circle cx="66" cy="90" r="19" fill="${f}"/><circle cx="158" cy="90" r="19" fill="${f}"/>`,
        front: `<path d="${cap}" fill="${f}"/>`,
      }
    case 'afro':
      return { back: `<circle cx="112" cy="108" r="58" fill="${f}"/>`, front: `<path d="${cap}" fill="${f}"/>` }
    case 'braids':
      return { back: '', front: `<path d="${cap}" fill="${f}"/>${braid(62)}${braid(162)}` }
    case 'locs': {
      const loc = (x: number, y2: number) =>
        `<path d="M${x} 96 L${x} ${y2}" stroke="${f}" stroke-width="12" stroke-linecap="round"/>`
      return {
        back: [58, 70, 154, 166].map((x, i) => loc(x, 150 + (i % 2) * 22)).join(''),
        front:
          `<path d="${cap}" fill="${f}"/>` +
          [82, 98, 114, 130, 146].map((x) => `<circle cx="${x}" cy="88" r="9" fill="${f}"/>`).join(''),
      }
    }
    case 'scarf': {
      const s = scarf ?? ['#FF7A8A', '#C93A55']
      void s
      return {
        back: `<path d="M56 140 C50 78 86 66 112 66 C140 66 176 78 168 140 C168 176 150 200 112 204 C74 200 56 176 56 140Z" fill="url(#${p}sc)"/>`,
        front: `<path d="M67 140 A45 45 0 0 1 157 140" stroke="url(#${p}sc)" stroke-width="13" fill="none" stroke-linecap="round"/>
        <ellipse cx="96" cy="86" rx="16" ry="6" fill="#fff" opacity=".25" transform="rotate(-20 96 86)"/>`,
      }
    }
    default:
      return { back: '', front: '' }
  }
}

export function kid(p: string, bgA: string, bgB: string, o: KidOpts) {
  const hp = hairParts(o.hair, p, o.scarfCol)
  const sc = o.scarfCol ?? ['#FF7A8A', '#C93A55']
  const [rc, ro] = o.rip ?? ['#fff', 0.12]
  const defs =
    rgrad(p + 'sk', o.skin[0], o.skin[1]) +
    rgrad(p + 'sh', o.shirt[0], o.shirt[1], '35%', '20%') +
    rgrad(p + 'hr', o.hairCol[0], o.hairCol[1]) +
    rgrad(p + 'sc', sc[0], sc[1]) +
    (o.defs ?? '')
  const mouth =
    o.mouth === 'grin'
      ? `<path d="M102 154 Q112 168 122 154 Z" fill="#7A2230"/><path d="M102 154 Q112 168 122 154" stroke="#4A1018" stroke-width="2" fill="none" stroke-linejoin="round"/>`
      : `<path d="M103 156 Q112 164 121 156" stroke="#4A1F14" stroke-width="3" fill="none" stroke-linecap="round"/>`
  const char = `
  ${hp.back}
  <ellipse cx="112" cy="218" rx="78" ry="46" fill="url(#${p}sh)"/>
  <ellipse cx="82" cy="190" rx="22" ry="8" fill="#fff" opacity=".25" transform="rotate(-20 82 190)"/>
  <rect x="98" y="164" width="28" height="22" rx="10" fill="url(#${p}sk)"/>
  ${o.bodyGear ?? ''}
  <circle cx="68" cy="138" r="8" fill="url(#${p}sk)"/><circle cx="156" cy="138" r="8" fill="url(#${p}sk)"/>
  <circle cx="112" cy="134" r="44" fill="url(#${p}sk)"/>
  <ellipse cx="90" cy="108" rx="14" ry="7" fill="#fff" opacity=".28" transform="rotate(-30 90 108)"/>
  ${eye(94, 138, 11, p)}${eye(130, 138, 11, p)}${o.lashes ? '<path d="M83 134 l-5 -3 M84 129 l-4 -5 M141 134 l5 -3 M140 129 l4 -5" stroke="#1A1220" stroke-width="2.4" stroke-linecap="round" fill="none"/>' : ''}${blush(82, 154)}${blush(142, 154)}
  <ellipse cx="112" cy="148" rx="3.5" ry="2.5" fill="#000" opacity=".16"/>
  ${mouth}
  ${hp.front}
  ${o.gear ?? ''}
  ${o.front ?? ''}`
  const body = `${ripples(126, 150, 60, rc, ro)}${o.back ?? ''}<g transform="translate(14 6)">${char}</g>`
  return tile(bgA, bgB, body, defs, p)
}
