/**
 * Block A — Things. Every thing is stored once: its drawing (art.ts), its names,
 * what it can do (tags) and how it moves (feel). Lessons only name a thing by id.
 *
 * Kiswahili names are a first draft and should be reviewed by a Kiswahili teacher.
 */
import { COLOURABLE_ART, THING_ART, THING_COLOURS, type ThingColour } from './art'
import { FLUENT_ART } from './fluentArt'

export type { ThingColour }
export const THING_COLOUR_IDS = Object.keys(THING_COLOURS) as ThingColour[]

/** Things that can be drawn in any colour (the `colour` option of thingArtSvg). The ball is the default: sorting uses balls. */
export const COLOURABLE = new Set(Object.keys(COLOURABLE_ART))
export const isColourable = (id: string) => COLOURABLE.has(id)
/** The default colour of a colourable thing when none is asked for. */
export const DEFAULT_THING_COLOUR: ThingColour = 'red'

export type ThingCategory = 'food' | 'animals' | 'school' | 'counters' | 'money' | 'home'

export type ThingTag =
  | 'countable'
  | 'cuttable'
  | 'food'
  | 'fruit'
  | 'animal'
  | 'school'
  | 'counter'
  | 'money'
  | 'container'
  | 'round'

/**
 * How a thing moves. The same motion recipe uses these numbers, so a mango and a
 * ball bounce differently without separate animations.
 * - mass: heavier = lower, slower moves (about 0.4–1.5)
 * - spring: bounciness (about 0.5–1.7)
 * - soft: how much it squashes on landing (0 = rigid, about 0.35 = very squashy)
 */
export type ThingFeel = { mass: number; spring: number; soft: number; say: string }

export type ThingDef = {
  id: string
  category: ThingCategory
  names: { en: [string, string]; sw: [string, string] }
  tags: ThingTag[]
  feel: ThingFeel
  /** Money only: value in KSh. */
  value?: number
}

const FEEL = {
  heavySoft: { mass: 1.35, spring: 0.75, soft: 0.28, say: 'heavy and soft' },
  firm: { mass: 1.1, spring: 0.9, soft: 0.18, say: 'firm' },
  floppy: { mass: 0.9, spring: 0.7, soft: 0.26, say: 'floppy' },
  bouncy: { mass: 0.7, spring: 1.7, soft: 0.34, say: 'very bouncy' },
  light: { mass: 0.5, spring: 1.1, soft: 0.1, say: 'small and light' },
  hard: { mass: 1.45, spring: 0.5, soft: 0.05, say: 'hard and heavy' },
  flat: { mass: 0.6, spring: 0.9, soft: 0.08, say: 'flat and light' },
  hopper: { mass: 1, spring: 1, soft: 0.18, say: 'hops' },
  bigAnimal: { mass: 1.5, spring: 0.6, soft: 0.12, say: 'big and heavy' },
  flyer: { mass: 0.45, spring: 1.3, soft: 0.12, say: 'light, floats' },
  stiff: { mass: 0.7, spring: 0.8, soft: 0.04, say: 'stiff' },
  paper: { mass: 0.4, spring: 0.7, soft: 0.06, say: 'very light' },
} satisfies Record<string, ThingFeel>

const t = (
  id: string,
  category: ThingCategory,
  en: [string, string],
  sw: [string, string],
  tags: ThingTag[],
  feel: ThingFeel,
  value?: number
): ThingDef => ({ id, category, names: { en, sw }, tags: ['countable', ...tags], feel, ...(value ? { value } : {}) })

export const THINGS: ThingDef[] = [
  // Food
  t('mango', 'food', ['mango', 'mangoes'], ['embe', 'maembe'], ['food', 'fruit', 'cuttable'], FEEL.heavySoft),
  t('orange', 'food', ['orange', 'oranges'], ['chungwa', 'machungwa'], ['food', 'fruit', 'cuttable', 'round'], FEEL.firm),
  t('apple', 'food', ['apple', 'apples'], ['tufaha', 'matufaha'], ['food', 'fruit', 'cuttable', 'round'], FEEL.firm),
  t('banana', 'food', ['banana', 'bananas'], ['ndizi', 'ndizi'], ['food', 'fruit', 'cuttable'], FEEL.floppy),
  t('avocado', 'food', ['avocado', 'avocados'], ['parachichi', 'maparachichi'], ['food', 'fruit', 'cuttable'], FEEL.heavySoft),
  t('pawpaw', 'food', ['pawpaw', 'pawpaws'], ['papai', 'mapapai'], ['food', 'fruit', 'cuttable'], FEEL.heavySoft),
  t('pineapple', 'food', ['pineapple', 'pineapples'], ['nanasi', 'mananasi'], ['food', 'fruit', 'cuttable'], FEEL.firm),
  t('watermelon', 'food', ['watermelon slice', 'watermelon slices'], ['kipande cha tikiti', 'vipande vya tikiti'], ['food', 'fruit'], FEEL.floppy),
  t('maize', 'food', ['maize cob', 'maize cobs'], ['hindi', 'mahindi'], ['food'], FEEL.firm),
  t('egg', 'food', ['egg', 'eggs'], ['yai', 'mayai'], ['food'], FEEL.stiff),
  t('mandazi', 'food', ['mandazi', 'mandazis'], ['andazi', 'maandazi'], ['food', 'cuttable'], FEEL.floppy),
  t('chapati', 'food', ['chapati', 'chapatis'], ['chapati', 'chapati'], ['food', 'cuttable', 'round'], FEEL.flat),
  t('sweet_potato', 'food', ['sweet potato', 'sweet potatoes'], ['kiazi kitamu', 'viazi vitamu'], ['food', 'cuttable'], FEEL.hard),
  t('tomato', 'food', ['tomato', 'tomatoes'], ['nyanya', 'nyanya'], ['food', 'cuttable', 'round'], FEEL.heavySoft),
  // Animals
  t('hen', 'animals', ['hen', 'hens'], ['kuku', 'kuku'], ['animal'], FEEL.hopper),
  t('chick', 'animals', ['chick', 'chicks'], ['kifaranga', 'vifaranga'], ['animal'], FEEL.light),
  t('goat', 'animals', ['goat', 'goats'], ['mbuzi', 'mbuzi'], ['animal'], FEEL.hopper),
  t('cow', 'animals', ['cow', 'cows'], ["ng'ombe", "ng'ombe"], ['animal'], FEEL.bigAnimal),
  t('sheep', 'animals', ['sheep', 'sheep'], ['kondoo', 'kondoo'], ['animal'], FEEL.heavySoft),
  t('fish', 'animals', ['fish', 'fish'], ['samaki', 'samaki'], ['animal'], FEEL.floppy),
  t('bird', 'animals', ['bird', 'birds'], ['ndege', 'ndege'], ['animal'], FEEL.flyer),
  t('butterfly', 'animals', ['butterfly', 'butterflies'], ['kipepeo', 'vipepeo'], ['animal'], FEEL.flyer),
  t('dog', 'animals', ['dog', 'dogs'], ['mbwa', 'mbwa'], ['animal'], FEEL.hopper),
  t('cat', 'animals', ['cat', 'cats'], ['paka', 'paka'], ['animal'], FEEL.hopper),
  // School
  t('pencil', 'school', ['pencil', 'pencils'], ['penseli', 'penseli'], ['school'], FEEL.stiff),
  t('crayon', 'school', ['crayon', 'crayons'], ['kalamu ya rangi', 'kalamu za rangi'], ['school'], FEEL.stiff),
  t('book', 'school', ['exercise book', 'exercise books'], ['daftari', 'madaftari'], ['school'], FEEL.flat),
  t('ruler', 'school', ['ruler', 'rulers'], ['rula', 'rula'], ['school'], FEEL.stiff),
  t('eraser', 'school', ['eraser', 'erasers'], ['kifutio', 'vifutio'], ['school'], FEEL.firm),
  t('school_bag', 'school', ['school bag', 'school bags'], ['mkoba wa shule', 'mikoba ya shule'], ['school'], FEEL.heavySoft),
  t('chalk', 'school', ['piece of chalk', 'pieces of chalk'], ['chaki', 'chaki'], ['school'], FEEL.stiff),
  // Counters
  t('bottle_top', 'counters', ['bottle top', 'bottle tops'], ['kifuniko cha chupa', 'vifuniko vya chupa'], ['counter', 'round'], FEEL.flat),
  t('stick', 'counters', ['stick', 'sticks'], ['kijiti', 'vijiti'], ['counter'], FEEL.stiff),
  t('stone', 'counters', ['stone', 'stones'], ['jiwe', 'mawe'], ['counter'], FEEL.hard),
  t('bead', 'counters', ['bead', 'beads'], ['shanga', 'shanga'], ['counter', 'round'], FEEL.light),
  t('bean', 'counters', ['bean', 'beans'], ['haragwe', 'maharagwe'], ['counter', 'food'], FEEL.light),
  t('shell', 'counters', ['shell', 'shells'], ['kombe', 'makombe'], ['counter'], FEEL.stiff),
  t('block', 'counters', ['block', 'blocks'], ['kitofali', 'vitofali'], ['counter'], FEEL.hard),
  t('counter', 'counters', ['counter', 'counters'], ['kihesabu', 'vihesabu'], ['counter', 'round'], FEEL.flat),
  // Money
  t('coin_1', 'money', ['1-shilling coin', '1-shilling coins'], ['sarafu ya shilingi moja', 'sarafu za shilingi moja'], ['money', 'round'], FEEL.stiff, 1),
  t('coin_5', 'money', ['5-shilling coin', '5-shilling coins'], ['sarafu ya shilingi tano', 'sarafu za shilingi tano'], ['money', 'round'], FEEL.stiff, 5),
  t('coin_10', 'money', ['10-shilling coin', '10-shilling coins'], ['sarafu ya shilingi kumi', 'sarafu za shilingi kumi'], ['money', 'round'], FEEL.stiff, 10),
  t('coin_20', 'money', ['20-shilling coin', '20-shilling coins'], ['sarafu ya shilingi ishirini', 'sarafu za shilingi ishirini'], ['money', 'round'], FEEL.stiff, 20),
  t('note_50', 'money', ['50-shilling note', '50-shilling notes'], ['noti ya shilingi hamsini', 'noti za shilingi hamsini'], ['money'], FEEL.paper, 50),
  t('note_100', 'money', ['100-shilling note', '100-shilling notes'], ['noti ya shilingi mia moja', 'noti za shilingi mia moja'], ['money'], FEEL.paper, 100),
  // Home and play
  t('ball', 'home', ['ball', 'balls'], ['mpira', 'mipira'], ['round'], FEEL.bouncy),
  t('star', 'home', ['star', 'stars'], ['nyota', 'nyota'], [], { mass: 0.6, spring: 1.25, soft: 0.12, say: 'light and springy' }),
  t('cup', 'home', ['cup', 'cups'], ['kikombe', 'vikombe'], ['container'], FEEL.stiff),
  t('jug', 'home', ['jug', 'jugs'], ['jagi', 'jagi'], ['container'], FEEL.firm),
  t('spoon', 'home', ['spoon', 'spoons'], ['kijiko', 'vijiko'], [], FEEL.stiff),
]

export const THING_CATEGORIES: { id: ThingCategory; label: string }[] = [
  { id: 'food', label: 'Food' },
  { id: 'animals', label: 'Animals' },
  { id: 'school', label: 'School' },
  { id: 'counters', label: 'Counters' },
  { id: 'money', label: 'Money' },
  { id: 'home', label: 'Home and play' },
]

const BY_ID = new Map(THINGS.map((thing) => [thing.id, thing]))

export const THING_IDS = THINGS.map((thing) => thing.id)

export const isThingId = (id: unknown): id is string => typeof id === 'string' && BY_ID.has(id)

export const getThing = (id: string): ThingDef => {
  const thing = BY_ID.get(id)
  if (!thing) throw new Error(`Unknown engine thing: ${id}`)
  return thing
}

export type EngineLang = 'en' | 'sw'

/** "12 mangoes" / "1 mango" / "maembe 12". */
export const thingName = (id: string, count = 1, lang: EngineLang = 'en') => {
  const [one, many] = getThing(id).names[lang]
  return count === 1 ? one : many
}

export const countPhrase = (id: string, count: number, lang: EngineLang = 'en') =>
  lang === 'sw' ? `${thingName(id, count, lang)} ${count}` : `${count} ${thingName(id, count, lang)}`

export type ThingArtSource = 'fluent' | 'eduvibe'

/**
 * Drawing for a thing. Common things use Fluent Emoji (Microsoft, MIT); things the
 * emoji set doesn't have (KSh money, mandazi, pawpaw, bottle top…) use our own code drawings.
 */
export const thingArtSvg = (id: string, opts?: { colour?: ThingColour }): { viewBox: string; inner: string; source: ThingArtSource } => {
  // a colour is only honoured for colourable things (the ball); everything else keeps its own drawing
  if (opts?.colour && isColourable(id)) return { viewBox: '0 0 100 100', inner: COLOURABLE_ART[id](THING_COLOURS[opts.colour] ?? THING_COLOURS[DEFAULT_THING_COLOUR]), source: 'eduvibe' }
  const fluent = FLUENT_ART[id]
  if (fluent) return { viewBox: fluent.viewBox, inner: fluent.inner, source: 'fluent' }
  return { viewBox: '0 0 48 48', inner: THING_ART[id] ?? THING_ART.bead, source: 'eduvibe' }
}

/** Inner SVG markup scaled into a 48 × 48 box, for embedding inside other SVGs. */
export const thingArt = (id: string, opts?: { colour?: ThingColour }) => {
  const art = thingArtSvg(id, opts)
  const w = Number(art.viewBox.split(/\s+/)[2]) || 48
  return w === 48 ? art.inner : `<g transform="scale(${48 / w})">${art.inner}</g>`
}

/** Dev check: every thing has art, every art entry has a thing, and every colourable thing exists. */
export const catalogProblems = () => {
  const problems: string[] = []
  for (const thing of THINGS) if (!THING_ART[thing.id]) problems.push(`No art for ${thing.id}`)
  for (const id of Object.keys(THING_ART)) if (!BY_ID.has(id)) problems.push(`Art without thing: ${id}`)
  for (const id of COLOURABLE) if (!BY_ID.has(id)) problems.push(`Colourable thing not in catalog: ${id}`)
  if (new Set(THING_IDS).size !== THING_IDS.length) problems.push('Duplicate thing ids')
  return problems
}
