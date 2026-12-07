import { blush, dots, eye, rgrad, ripples, starPath, tile } from './draw'
import type { DrawnAvatar } from './careers'

// The first animal set (kept so existing profiles still show their drawn avatar).
export const ANIMAL_AVATARS: DrawnAvatar[] = [
  {
    id: 'lion',
    label: 'Lion',
    draw: (p) => {
      const scal = Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2
        return `<circle cx="${(128 + 74 * Math.cos(a)).toFixed(1)}" cy="${(152 + 74 * Math.sin(a)).toFixed(1)}" r="21"/>`
      }).join('')
      return tile(
        '#3BE38A',
        '#038A43',
        `${ripples(128, 152, 72, '#fff', 0.1)}
   <g fill="url(#${p}mn)"><circle cx="128" cy="152" r="76"/>${scal}</g>
   <ellipse cx="96" cy="104" rx="20" ry="10" fill="#fff" opacity=".3" transform="rotate(-35 96 104)"/>
   <circle cx="90" cy="116" r="14" fill="#F6B13A"/><circle cx="90" cy="116" r="7" fill="#FFD9A0"/>
   <circle cx="166" cy="116" r="14" fill="#F6B13A"/><circle cx="166" cy="116" r="7" fill="#FFD9A0"/>
   <circle cx="128" cy="160" r="56" fill="url(#${p}fc)"/>
   <ellipse cx="128" cy="186" rx="27" ry="18" fill="#FFF3CC"/>
   ${eye(106, 150, 15, p)}${eye(150, 150, 15, p)}${blush(92, 172)}${blush(164, 172)}
   <path d="M119 172 Q128 166 137 172 Q131 181 128 181 Q125 181 119 172Z" fill="#6B3A1E"/>
   <path d="M128 181 v6 M128 187 q-7 5 -12 1 M128 187 q7 5 12 1" stroke="#6B3A1E" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
        rgrad(p + 'mn', '#FFB84D', '#E2700A') + rgrad(p + 'fc', '#FFE48A', '#FFC21A'),
        p,
      )
    },
  },
  {
    id: 'owl',
    label: 'Owl',
    draw: (p) =>
      tile(
        '#3A3358',
        '#14111F',
        `${dots('#fff')}${ripples(125, 175, 84, '#fff', 0.06)}
   <path d="M60 120 L68 70 L98 104Z M190 120 L182 70 L152 104Z" fill="#9C6A3E"/>
   <ellipse cx="125" cy="182" rx="80" ry="88" fill="url(#${p}bd)"/>
   <ellipse cx="96" cy="118" rx="18" ry="9" fill="#fff" opacity=".22" transform="rotate(-30 96 118)"/>
   <circle cx="101" cy="150" r="32" fill="#F4DCBC"/><circle cx="151" cy="150" r="32" fill="#F4DCBC"/>
   <circle cx="101" cy="150" r="22" fill="#FFC81E"/><circle cx="151" cy="150" r="22" fill="#FFC81E"/>
   ${eye(101, 150, 16, p)}${eye(151, 150, 16, p)}
   <path d="M118 170 L134 170 L126 185Z" fill="#FF9F1A"/>
   <g stroke="#E3BC8E" stroke-width="3" fill="none" stroke-linecap="round"><path d="M100 204 q6 6 12 0 M124 204 q6 6 12 0 M148 204 q6 6 12 0 M112 222 q6 6 12 0 M136 222 q6 6 12 0"/></g>`,
        rgrad(p + 'bd', '#D3955D', '#87522C'),
        p,
      ),
  },
  {
    id: 'dolphin',
    label: 'Dolphin',
    draw: (p) =>
      tile(
        '#F2FCF6',
        '#B5ECCC',
        `${ripples(140, 160, 72, '#9EE2BB', 0.35)}
   <path d="M128 98 Q160 52 182 86 Q170 92 162 104Z" fill="#3F7FC0"/>
   <g fill="url(#${p}dl)"><ellipse cx="142" cy="162" rx="80" ry="68" transform="rotate(-12 142 162)"/><ellipse cx="74" cy="180" rx="32" ry="17" transform="rotate(-14 74 180)"/></g>
   <ellipse cx="106" cy="196" rx="54" ry="20" fill="#DDF0FC"/>
   <ellipse cx="110" cy="116" rx="20" ry="9" fill="#fff" opacity=".35" transform="rotate(-25 110 116)"/>
   ${eye(118, 146, 14, p)}${eye(160, 140, 14, p)}${blush(104, 166)}${blush(172, 160)}
   <path d="M60 184 Q80 194 102 186" stroke="#22507E" stroke-width="3" fill="none" stroke-linecap="round"/>
   <path d="M0 196 Q25 188 50 196 T100 196 T150 196 T200 196 V200 H0Z" fill="#fff" opacity=".75"/>`,
        rgrad(p + 'dl', '#7CC3F2', '#2F72B8'),
        p,
      ),
  },
  {
    id: 'fox',
    label: 'Fox',
    draw: (p) =>
      tile(
        '#FFE47E',
        '#FFBE0B',
        `${ripples(128, 168, 66, '#fff', 0.25)}
   <path d="M66 132 L74 60 L114 110Z M190 132 L182 60 L142 110Z" fill="url(#${p}fx)"/>
   <path d="M76 120 L80 78 L102 108Z M180 120 L176 78 L154 108Z" fill="#FFE3CC"/>
   <ellipse cx="128" cy="168" rx="72" ry="62" fill="url(#${p}fx)"/>
   <ellipse cx="98" cy="124" rx="18" ry="9" fill="#fff" opacity=".3" transform="rotate(-30 98 124)"/>
   <path d="M60 176 Q92 168 128 196 Q164 168 196 176 Q190 232 128 232 Q66 232 60 176Z" fill="#FFF6EE"/>
   ${eye(105, 158, 14, p)}${eye(151, 158, 14, p)}${blush(88, 180)}${blush(168, 180)}
   <ellipse cx="128" cy="190" rx="9" ry="6.5" fill="#14111F"/>`,
        rgrad(p + 'fx', '#FFA35C', '#E2571A'),
        p,
      ),
  },
  {
    id: 'rocket',
    label: 'Rocket',
    draw: (p) =>
      tile(
        '#2EE07A',
        '#026B34',
        `${dots('#fff')}${ripples(132, 150, 70, '#fff', 0.08)}
   <g transform="rotate(18 130 150)">
   <path d="M98 150 L68 196 L102 192Z M162 150 L192 196 L158 192Z" fill="#FFC81E"/>
   <path d="M130 44 C168 74 172 134 162 220 L98 220 C88 134 92 74 130 44Z" fill="url(#${p}rk)"/>
   <path d="M130 44 C150 60 160 80 164 98 L96 98 C100 80 110 60 130 44Z" fill="#FFC81E"/>
   <ellipse cx="112" cy="90" rx="7" ry="14" fill="#fff" opacity=".5" transform="rotate(20 112 90)"/>
   ${eye(115, 134, 13, p)}${eye(145, 134, 13, p)}${blush(106, 154)}${blush(154, 154)}
   <path d="M122 158 Q130 165 138 158" stroke="#14111F" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,
        rgrad(p + 'rk', '#FFFFFF', '#CFCBDD'),
        p,
      ),
  },
  {
    id: 'star',
    label: 'Star',
    draw: (p) =>
      tile(
        '#3A3358',
        '#14111F',
        `${dots('#FFC81E')}${ripples(132, 156, 70, '#FFC81E', 0.07)}
   <path d="${starPath(132, 158, 92, 48, -10)}" fill="url(#${p}st)" stroke="url(#${p}st)" stroke-width="20" stroke-linejoin="round"/>
   <ellipse cx="104" cy="118" rx="16" ry="8" fill="#fff" opacity=".45" transform="rotate(-30 104 118)"/>
   ${eye(114, 152, 14, p)}${eye(152, 150, 14, p)}${blush(100, 174)}${blush(166, 172)}
   <path d="M122 174 Q133 183 144 174" stroke="#7A4A00" stroke-width="3" fill="none" stroke-linecap="round"/>`,
        rgrad(p + 'st', '#FFEB8A', '#FFB000'),
        p,
      ),
  },
]

/** Brand tile showing the child's first letter (fallback for retired ids with no art). */
export function letterTile(p: string, letter: string) {
  const l = (letter || '?').slice(0, 1).toUpperCase().replace(/[<>&"]/g, '?')
  return tile(
    '#3BE38A',
    '#038A43',
    `${ripples(128, 150, 62, '#fff', 0.1)}
   <text x="100" y="128" text-anchor="middle" dominant-baseline="central" font-family="Encode Sans, Lexend, system-ui, sans-serif" font-weight="700" font-size="96" fill="#fff">${l}</text>`,
    '',
    p,
  )
}

/** Neutral "not picked yet" avatar: mint tile with a plain person outline. */
export function neutralTile(p: string) {
  return tile(
    '#F2FCF6',
    '#B5ECCC',
    `${ripples(126, 150, 60, '#05BE55', 0.1)}
   <g fill="none" stroke="#038A43" stroke-width="9" stroke-linecap="round" opacity=".85">
   <circle cx="112" cy="94" r="30"/><path d="M48 206 C50 156 80 140 112 140 C144 140 174 156 176 206"/></g>`,
    '',
    p,
  )
}
