import { kid, rgrad, lgrad, dots, starPath, type KidOpts } from './draw'

// "Future me" set: 12 career kids plus a parent. Each draws one 200x200 tile.
// p = unique id prefix so gradients and clips never clash between instances.

export interface DrawnAvatar {
  id: string
  label: string
  draw: (p: string, ov?: Partial<KidOpts>) => string
}

const SK = {
  umber: ['#A56B46', '#6B3F26'] as [string, string],
  deep: ['#7A4A30', '#46281A'] as [string, string],
  warm: ['#C58C5E', '#8E5A36'] as [string, string],
  tan: ['#D9A275', '#A2693F'] as [string, string],
  ebony: ['#5E3A28', '#34190F'] as [string, string],
  copper: ['#B27650', '#7B4B2E'] as [string, string],
}
const HK = {
  black: ['#3C2F3A', '#120C12'] as [string, string],
  brown: ['#6B4430', '#2E1B12'] as [string, string],
}

const build = (p: string, ov: Partial<KidOpts> | undefined, bgA: string, bgB: string, o: KidOpts) => kid(p, bgA, bgB, { ...o, ...ov })

/* ---- background scenes (tile coordinates, behind the character) ---- */

const skyline = `<g fill="#fff" opacity=".22">
  <rect x="0" y="130" width="22" height="70"/><rect x="26" y="108" width="18" height="92"/>
  <rect x="48" y="122" width="26" height="78"/>
  <rect x="150" y="116" width="20" height="84"/><rect x="172" y="96" width="14" height="104"/><rect x="188" y="124" width="14" height="76"/>
  <rect x="78" y="86" width="16" height="114" rx="3"/><circle cx="86" cy="86" r="10"/><rect x="85" y="64" width="2" height="16"/>
  <rect x="104" y="110" width="22" height="90"/></g>`

const plusMarks = `<g fill="#05BE55" opacity=".35">${[
  [36, 44, 14],
  [166, 60, 10],
  [26, 120, 8],
  [150, 28, 8],
]
  .map(([x, y, s]) => `<rect x="${x - s}" y="${y - s / 3}" width="${s * 2}" height="${(s * 2) / 3}" rx="${s / 3}"/><rect x="${x - s / 3}" y="${y - s}" width="${(s * 2) / 3}" height="${s * 2}" rx="${s / 3}"/>`)
  .join('')}</g>`

const cloud = (x: number, y: number, s: number) =>
  `<g fill="#fff" opacity=".85" transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="0" r="12"/><circle cx="14" cy="-6" r="15"/><circle cx="30" cy="0" r="12"/><rect x="-12" y="0" width="54" height="12" rx="6"/></g>`

const bracket = `<g stroke="#fff" opacity=".28" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M52 44 L26 72 L52 100"/><path d="M148 44 L174 72 L148 100"/><path d="M110 38 L92 106"/></g>`

const flask = `<g opacity=".95"><path d="M36 40 h28 v26 l24 44 q6 14 -8 14 h-60 q-14 0 -8 -14 l24 -44z" fill="#fff" opacity=".28"/>
  <path d="M30 96 h52 l12 24 q4 8 -6 8 h-64 q-10 0 -6 -8z" fill="#05BE55" opacity=".55"/>
  <circle cx="52" cy="84" r="4" fill="#fff" opacity=".6"/><circle cx="62" cy="70" r="3" fill="#fff" opacity=".6"/></g>`

const acacia = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="#14111F" opacity=".38"><path d="M-2 0 L2 0 L4 -40 L22 -52 L4 -46 L2 -62 L-2 -62 L-4 -44 L-26 -56 L-4 -40Z"/><ellipse cx="0" cy="-66" rx="36" ry="9"/><ellipse cx="-18" cy="-60" rx="20" ry="7"/><ellipse cx="22" cy="-60" rx="18" ry="6"/></g>`

const building = `<g stroke="#fff" opacity=".4" stroke-width="3" fill="none" stroke-linejoin="round">
  <path d="M20 200 V90 L56 70 V200"/><path d="M56 70 L100 60 V200"/><path d="M96 200 V120 L140 108 V200"/>
  ${[100, 120, 140, 160, 180].map((y) => `<path d="M30 ${y} h16 M66 ${y - 6} h24"/>`).join('')}</g>`

const finish = `<g opacity=".9"><path d="M-10 52 Q100 22 210 52" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/>
  ${Array.from({ length: 12 }, (_, i) => {
    const x = i * 17 - 4
    const y = 46 - Math.sin((i / 11) * Math.PI) * 18
    return `<rect x="${x}" y="${y}" width="17" height="9" fill="${i % 2 ? '#14111F' : '#fff'}" opacity=".5"/><rect x="${x}" y="${y + 9}" width="17" height="9" fill="${i % 2 ? '#fff' : '#14111F'}" opacity=".5"/>`
  }).join('')}</g>`

const notes = `<g fill="#FFC81E" opacity=".75"><ellipse cx="38" cy="56" rx="9" ry="6.5" transform="rotate(-20 38 56)"/><rect x="44" y="26" width="3.5" height="30" rx="1.5"/><path d="M47 26 q14 4 10 18 q-2 -8 -10 -10z"/>
  <ellipse cx="164" cy="40" rx="8" ry="6" transform="rotate(-20 164 40)"/><rect x="169.5" y="12" width="3.2" height="28" rx="1.5"/>
  <ellipse cx="24" cy="116" rx="6" ry="4.5" transform="rotate(-20 24 116)"/><rect x="28.5" y="94" width="2.6" height="22" rx="1.3"/></g>`

const brush = `<g transform="rotate(35 160 80)"><rect x="152" y="14" width="10" height="84" rx="5" fill="#fff" opacity=".8"/><rect x="151" y="96" width="12" height="14" fill="#C9C5D6" opacity=".9"/><path d="M151 110 h12 q4 22 -6 30 q-10 -8 -6 -30z" fill="#FF5C7A"/></g>
  <circle cx="40" cy="64" r="9" fill="#FF5C7A" opacity=".55"/><circle cx="58" cy="40" r="6" fill="#FFC81E" opacity=".7"/><circle cx="30" cy="96" r="5" fill="#fff" opacity=".6"/>`

const waves = `<g fill="none" stroke-linecap="round"><path d="M-10 96 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0" stroke="#fff" stroke-width="5" opacity=".7"/>
  <path d="M-10 126 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0" stroke="#3F9FD0" stroke-width="5" opacity=".5"/>
  <path d="M-10 60 q20 -12 40 0 t40 0 t40 0 t40 0 t40 0" stroke="#fff" stroke-width="4" opacity=".5"/></g>
  <circle cx="40" cy="38" r="14" fill="#FFC81E" opacity=".85"/>`

/* ---- gear (character coordinates, before the shared translate) ---- */

const engineerGear = (p: string) => `
  <path d="M62 106 C62 70 90 58 112 58 C134 58 162 70 162 106Z" fill="url(#${p}hat)"/>
  <rect x="56" y="102" width="112" height="14" rx="7" fill="url(#${p}hat2)"/>
  <rect x="104" y="56" width="16" height="48" rx="6" fill="#fff" opacity=".35"/>
  <ellipse cx="88" cy="76" rx="14" ry="6" fill="#fff" opacity=".45" transform="rotate(-30 88 76)"/>`

const doctorBody = (p: string) => `
  <path d="M88 178 C84 206 98 214 112 214 C126 214 140 206 136 178" stroke="#4A465C" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="136" cy="196" r="9" fill="url(#${p}ch)"/><circle cx="136" cy="196" r="4" fill="#9A97AC"/>
  <path d="M92 178 L112 200 L132 178" stroke="#E7F9EE" stroke-width="8" fill="none" stroke-linejoin="round"/>`

const pilotGear = (p: string) => `
  <path d="M64 108 C62 76 88 64 112 64 C138 64 162 76 160 108Z" fill="url(#${p}cap)"/>
  <path d="M60 108 Q112 124 164 108 Q164 116 112 126 Q60 116 60 108Z" fill="#0D0A16"/>
  <circle cx="112" cy="82" r="9" fill="#FFC81E"/><path d="M107 84 l5 -9 l5 9 l-5 -2z" fill="#14111F"/>
  <rect x="64" y="98" width="96" height="9" rx="4" fill="#14111F" opacity=".55"/>
  <g><circle cx="90" cy="100" r="9" fill="#BFE6FF" stroke="#FFC81E" stroke-width="3"/><circle cx="134" cy="100" r="9" fill="#BFE6FF" stroke="#FFC81E" stroke-width="3"/><path d="M99 100 h26" stroke="#FFC81E" stroke-width="3"/></g>`

const astroBack = (p: string) => `
  <g transform="translate(14 6)"><circle cx="112" cy="136" r="60" fill="url(#${p}hl)"/><circle cx="112" cy="136" r="50" fill="#14111F" opacity=".35"/></g>`
const astroGear = (p: string) => `
  <path d="M60 138 A52 52 0 0 1 164 138" stroke="url(#${p}hl)" stroke-width="14" fill="none" stroke-linecap="round"/>
  <path d="M64 108 A52 52 0 0 1 160 108 L150 96 Q112 74 74 96Z" fill="url(#${p}vz)"/>
  <rect x="150" y="104" width="22" height="16" rx="5" fill="#FFC81E"/>
  <ellipse cx="86" cy="86" rx="14" ry="5" fill="#fff" opacity=".6" transform="rotate(-26 86 86)"/>`

const coderGear = (p: string) => `
  <path d="M62 132 C58 78 92 62 112 62 C136 62 166 78 162 132" stroke="#14111F" stroke-width="9" fill="none" stroke-linecap="round"/>
  <rect x="50" y="118" width="20" height="34" rx="10" fill="url(#${p}hp)"/><rect x="154" y="118" width="20" height="34" rx="10" fill="url(#${p}hp)"/>
  <path d="M60 150 Q70 170 94 168" stroke="#14111F" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="96" cy="168" r="4" fill="#14111F"/>`

const scientistGear = (p: string) => `
  <path d="M60 138 H164" stroke="#14111F" stroke-width="7" opacity=".7"/>
  <circle cx="94" cy="138" r="19" fill="#BFE6FF" opacity=".35" stroke="url(#${p}ln)" stroke-width="6"/>
  <circle cx="130" cy="138" r="19" fill="#BFE6FF" opacity=".35" stroke="url(#${p}ln)" stroke-width="6"/>
  <path d="M110 138 h4" stroke="#05BE55" stroke-width="5"/>`
const scientistBody = (p: string) => `
  <path d="M82 178 L112 214 L142 178 L128 176 L112 196 L96 176Z" fill="#F2F1F6"/>
  <path d="M96 176 L112 196 L128 176" stroke="#05BE55" stroke-width="3" fill="none"/>${p ? '' : ''}`

const rangerGear = (p: string) => `
  <ellipse cx="112" cy="104" rx="72" ry="13" fill="url(#${p}ht)"/>
  <path d="M72 104 C72 66 92 56 112 56 C132 56 152 66 152 104Z" fill="url(#${p}ht)"/>
  <path d="M72 98 Q112 110 152 98 L152 106 Q112 118 72 106Z" fill="#6B3A1E"/>
  <ellipse cx="94" cy="72" rx="12" ry="5" fill="#fff" opacity=".4" transform="rotate(-30 94 72)"/>`

const architectFront = `
  <g transform="rotate(-24 170 186)"><rect x="148" y="150" width="40" height="22" rx="11" fill="#FFF3CC"/><ellipse cx="148" cy="161" rx="5" ry="11" fill="#E8D3A0"/><rect x="164" y="150" width="9" height="22" fill="#3F7FC0"/></g>`
const architectGear = `
  <rect x="80" y="126" width="60" height="26" rx="13" fill="none" stroke="#14111F" stroke-width="0"/>
  <g stroke="#14111F" stroke-width="3" fill="none"><circle cx="94" cy="138" r="16"/><circle cx="130" cy="138" r="16"/><path d="M110 138 h4"/></g>`

const runnerGear = (p: string) => `
  <path d="M66 108 Q112 90 158 108 L158 120 Q112 102 66 120Z" fill="url(#${p}hb)"/>
  <path d="M158 112 l16 -10 l-4 18 l10 6 l-18 2z" fill="#E03A5A"/>
  <path d="M84 104 q8 -4 16 -2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`

const musicianBack = `
  <g transform="rotate(32 150 120)"><rect x="142" y="-6" width="16" height="150" rx="5" fill="#8A5A34"/>
  ${[20, 44, 68, 92, 116].map((y) => `<rect x="142" y="${y}" width="16" height="2.5" fill="#E8D3A0"/>`).join('')}
  <rect x="138" y="-30" width="24" height="34" rx="7" fill="#14111F"/><circle cx="146" cy="-20" r="3" fill="#FFC81E"/><circle cx="154" cy="-20" r="3" fill="#FFC81E"/><circle cx="146" cy="-8" r="3" fill="#FFC81E"/><circle cx="154" cy="-8" r="3" fill="#FFC81E"/></g>`
const musicianGear = (p: string) => `
  <path d="M60 128 C58 80 90 64 112 64 C136 64 166 80 164 128" stroke="#FFC81E" stroke-width="9" fill="none" stroke-linecap="round"/>
  <rect x="48" y="112" width="22" height="38" rx="11" fill="url(#${p}hp)"/><rect x="154" y="112" width="22" height="38" rx="11" fill="url(#${p}hp)"/>`

const artistGear = (p: string) => `
  <ellipse cx="116" cy="92" rx="52" ry="20" fill="url(#${p}br)" transform="rotate(-10 116 92)"/>
  <ellipse cx="102" cy="84" rx="20" ry="7" fill="#fff" opacity=".35" transform="rotate(-18 102 84)"/>
  <circle cx="146" cy="74" r="5" fill="#C42C45"/>
  <path d="M136 152 q6 -8 14 -3" stroke="#3F7FC0" stroke-width="5" fill="none" stroke-linecap="round"/>`

const marineGear = (p: string) => `
  <path d="M60 106 H164" stroke="#14111F" stroke-width="6" opacity=".6"/>
  <rect x="74" y="86" width="76" height="30" rx="14" fill="url(#${p}mk)"/>
  <rect x="82" y="92" width="60" height="18" rx="9" fill="#BFE6FF" opacity=".75"/>
  <ellipse cx="96" cy="97" rx="9" ry="3" fill="#fff" opacity=".8" transform="rotate(-10 96 97)"/>
  <path d="M158 100 C176 88 176 52 164 40" stroke="#FFC81E" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M158 100 C170 94 172 86 172 80" stroke="#14111F" stroke-width="2" fill="none" opacity=".4"/>`

const parentBody = (p: string) => `
  <path d="M92 176 L112 196 L132 176Z" fill="#F2F1F6"/>${p ? '' : ''}`
const parentFront = (p: string) => `
  <g transform="translate(150 30)"><path d="M0 -26 L24 -17 V6 C24 20 12 28 0 33 C-12 28 -24 20 -24 6 V-17Z" fill="url(#${p}sd)" stroke="#fff" stroke-width="3"/>
  <path d="M-10 4 L-3 11 L11 -6" stroke="#14111F" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`
const parentGear = `
  <path d="M68 128 C66 96 92 84 112 84 C134 84 158 96 156 128 C148 110 132 104 112 104 C92 104 76 110 68 128Z" fill="none"/>`

/* ---- the 13 ---- */

export const CAREER_AVATARS: DrawnAvatar[] = [
  {
    id: 'engineer',
    label: 'Engineer',
    draw: (p, ov) =>
      build(p, ov, '#3BE38A', '#038A43', {
        skin: SK.umber, shirt: ['#FFD54A', '#E0A400'], hair: 'short', hairCol: HK.black,
        back: skyline, gear: engineerGear(p), mouth: 'grin',
        defs: rgrad(p + 'hat', '#FFE063', '#F2A900') + rgrad(p + 'hat2', '#FFD54A', '#D99600'),
      }),
  },
  {
    id: 'doctor',
    label: 'Doctor',
    draw: (p, ov) =>
      build(p, ov, '#F2FCF6', '#B5ECCC', {
        skin: SK.warm, shirt: ['#FFFFFF', '#DAD7E6'], hair: 'braids', hairCol: HK.black,
        back: plusMarks, bodyGear: doctorBody(p), rip: ['#05BE55', 0.12],
        defs: rgrad(p + 'ch', '#E8E6F0', '#8D8AA2'),
      }),
  },
  {
    id: 'pilot',
    label: 'Pilot',
    draw: (p, ov) =>
      build(p, ov, '#BFE6FF', '#6FB6EC', {
        skin: SK.deep, shirt: ['#3A4F8A', '#1E2C5C'], hair: 'none', hairCol: HK.black,
        back: cloud(20, 60, 1) + cloud(120, 36, 0.8) + cloud(150, 120, 0.6),
        gear: pilotGear(p), defs: rgrad(p + 'cap', '#2C3566', '#14111F'), rip: ['#fff', 0.2],
      }),
  },
  {
    id: 'astronaut',
    label: 'Astronaut',
    draw: (p, ov) =>
      build(p, ov, '#3A3358', '#14111F', {
        skin: SK.copper, shirt: ['#FFFFFF', '#CFCBDD'], hair: 'none', hairCol: HK.black,
        back: dots('#FFC81E') + `<path d="${starPath(160, 50, 12, 5, 0)}" fill="#FFC81E" opacity=".8"/><path d="${starPath(34, 120, 8, 3.5, 10)}" fill="#fff" opacity=".7"/>` + astroBack(p),
        gear: astroGear(p), rip: ['#FFC81E', 0.07],
        defs: rgrad(p + 'hl', '#FFFFFF', '#BDB9CE') + lgrad(p + 'vz', '#FFE08A', '#B8860B'),
      }),
  },
  {
    id: 'coder',
    label: 'Coder',
    draw: (p, ov) =>
      build(p, ov, '#2EE07A', '#026B34', {
        skin: SK.ebony, shirt: ['#3A3358', '#14111F'], hair: 'locs', hairCol: HK.black,
        back: bracket, gear: coderGear(p), mouth: 'grin',
        defs: rgrad(p + 'hp', '#FFE063', '#F2A900'),
      }),
  },
  {
    id: 'scientist',
    label: 'Scientist',
    draw: (p, ov) =>
      build(p, ov, '#FFE47E', '#FFBE0B', {
        skin: SK.tan, shirt: ['#FFFFFF', '#DAD7E6'], hair: 'afro', hairCol: HK.brown,
        back: flask, gear: scientistGear(p), bodyGear: scientistBody(p), rip: ['#fff', 0.25],
        defs: lgrad(p + 'ln', '#05BE55', '#038A43'),
      }),
  },
  {
    id: 'ranger',
    label: 'Wildlife ranger',
    draw: (p, ov) =>
      build(p, ov, '#FFD27A', '#F59A23', {
        skin: SK.deep, shirt: ['#7E9A4A', '#4D6A28'], hair: 'none', hairCol: HK.black,
        back: acacia(46, 200, 1.1) + acacia(160, 200, 0.8), gear: rangerGear(p), rip: ['#fff', 0.22],
        defs: rgrad(p + 'ht', '#D9B77A', '#9A7436'),
      }),
  },
  {
    id: 'architect',
    label: 'Architect',
    draw: (p, ov) =>
      build(p, ov, '#3BE38A', '#038A43', {
        skin: SK.warm, shirt: ['#E7F9EE', '#B5ECCC'], hair: 'scarf', hairCol: HK.black, scarfCol: ['#FF9AA8', '#D2455F'],
        back: building, gear: architectGear, front: architectFront,
      }),
  },
  {
    id: 'runner',
    label: 'Marathon runner',
    draw: (p, ov) =>
      build(p, ov, '#FFE47E', '#FFBE0B', {
        skin: SK.umber, shirt: ['#05BE55', '#038A43'], hair: 'puffs', hairCol: HK.black,
        back: finish, gear: runnerGear(p), mouth: 'grin', rip: ['#fff', 0.25],
        defs: lgrad(p + 'hb', '#FF6B8A', '#E03A5A'),
      }),
  },
  {
    id: 'musician',
    label: 'Musician',
    draw: (p, ov) =>
      build(p, ov, '#3A3358', '#14111F', {
        skin: SK.ebony, shirt: ['#FF6B8A', '#C93A55'], hair: 'afro', hairCol: HK.black,
        back: notes + musicianBack, gear: musicianGear(p), mouth: 'grin', rip: ['#FFC81E', 0.07],
        defs: rgrad(p + 'hp', '#2EE07A', '#038A43'),
      }),
  },
  {
    id: 'artist',
    label: 'Artist',
    draw: (p, ov) =>
      build(p, ov, '#E7F9EE', '#9EE2BB', {
        skin: SK.copper, shirt: ['#FFC81E', '#E0A400'], hair: 'braids', hairCol: HK.brown,
        back: brush, gear: artistGear(p), rip: ['#fff', 0.35],
        defs: rgrad(p + 'br', '#FF6B8A', '#B8243F'),
      }),
  },
  {
    id: 'marine',
    label: 'Marine biologist',
    draw: (p, ov) =>
      build(p, ov, '#BFEFFF', '#3FB7D8', {
        skin: SK.umber, shirt: ['#2F9FD0', '#1E6FA0'], hair: 'short', hairCol: HK.black,
        back: waves, gear: marineGear(p), mouth: 'grin', rip: ['#fff', 0.25],
        defs: lgrad(p + 'mk', '#1FB5A8', '#0C7A70'),
      }),
  },
  {
    id: 'parent',
    label: 'Parent',
    draw: (p, ov) =>
      build(p, ov, '#3A3358', '#14111F', {
        skin: SK.warm, shirt: ['#2EE07A', '#038A43'], hair: 'short', hairCol: HK.black,
        back: dots('#FFC81E'), bodyGear: parentBody(p), gear: parentGear, front: parentFront(p),
        rip: ['#FFC81E', 0.07], defs: rgrad(p + 'sd', '#FFE063', '#F2A900'),
      }),
  },
]

/* ---- two looks for every career, so each child can find one that looks like them ----
   Same job, same gear and tile; the hair, face and skin tone change.
   Ids: `engineer-m` and `engineer-f`. Old ids like `engineer` map to the look first drawn. */

type G = 'm' | 'f'
const FIRST: Record<string, G> = {
  engineer: 'm', doctor: 'f', pilot: 'm', astronaut: 'm', coder: 'm', scientist: 'm', ranger: 'm',
  architect: 'f', runner: 'f', musician: 'm', artist: 'f', marine: 'm', parent: 'm',
}
const ALT: Record<string, Partial<KidOpts>> = {
  engineer: { hair: 'braids', skin: SK.warm, lashes: true },
  doctor: { hair: 'fade', skin: SK.deep },
  pilot: { hair: 'braids', skin: SK.tan, lashes: true },
  astronaut: { hair: 'braids', skin: SK.ebony, lashes: true },
  coder: { hair: 'puffs', skin: SK.umber, lashes: true },
  scientist: { hair: 'braids', skin: SK.copper, lashes: true },
  ranger: { hair: 'braids', skin: SK.ebony, lashes: true },
  architect: { hair: 'fade', skin: SK.deep },
  runner: { hair: 'fade', skin: SK.deep },
  musician: { hair: 'puffs', skin: SK.warm, lashes: true },
  artist: { hair: 'fade', skin: SK.tan },
  marine: { hair: 'braids', skin: SK.warm, lashes: true },
  parent: { hair: 'braids', skin: SK.deep, shirt: ['#FF9AA8', '#D2455F'], lashes: true },
}
const FIRST_OV: Record<string, Partial<KidOpts>> = {
  doctor: { lashes: true },
  architect: { lashes: true },
  runner: { lashes: true },
  artist: { lashes: true },
}

export interface CareerGroup {
  career: string
  label: string
  options: DrawnAvatar[]
}

const other = (g: G): G => (g === 'm' ? 'f' : 'm')

/** Every career with its m and f look, in picker order (m first). */
export const CAREER_GROUPS: CareerGroup[] = CAREER_AVATARS.map((a) => {
  const g = FIRST[a.id]
  const first: DrawnAvatar = { id: `${a.id}-${g}`, label: a.label, draw: (p) => a.draw(p, FIRST_OV[a.id]) }
  const second: DrawnAvatar = { id: `${a.id}-${other(g)}`, label: a.label, draw: (p) => a.draw(p, ALT[a.id]) }
  const options = g === 'm' ? [first, second] : [second, first]
  return { career: a.id, label: a.label, options }
})

export const ALL_CAREERS: DrawnAvatar[] = CAREER_GROUPS.flatMap((g) => g.options)

/** Old/short ids (`engineer`) resolve to the look first drawn for that career. */
export const CAREER_ALIASES: Record<string, string> = Object.fromEntries(
  CAREER_AVATARS.map((a) => [a.id, `${a.id}-${FIRST[a.id]}`]),
)
