/**
 * What maths stories are made of: names, settings and countable things.
 * Mirrors backend/engine/packs/maths/storyContent.js. Thing ids, singular and plural must match
 * engine/things/catalog.ts (test/story-engine.test.js checks this against the server catalog).
 * No money things: coin values would clash with the story numbers.
 */

/** Kenyan first names, mixed communities, girls and boys. One word each. */
export const STORY_NAMES: string[] = [
  'Wanjiru', 'Otieno', 'Amina', 'Kiprop',
  'Achieng', 'Mutua', 'Njeri', 'Hassan',
  'Chebet', 'Kamau', 'Atieno', 'Wekesa',
  'Zawadi', 'Baraka', 'Naserian', 'Lemayian',
  'Mwende', 'Kioko', 'Halima', 'Juma',
  'Nyambura', 'Odhiambo', 'Wafula', 'Akinyi',
  'Barasa', 'Fatuma', 'Salim', 'Cherono',
  'Kibet', 'Makena', 'Gitau', 'Ayan',
  'Abdi', 'Moraa', 'Ochieng', 'Nafula',
  'Mwangi', 'Jelimo', 'Karimi', 'Omar',
  'Wambui', 'Nekesa', 'Rotich', 'Kerubo',
  'Mumbua', 'Tabitha', 'Faraja', 'Imani',
]

/** Which pronoun a name takes in a story: f = she, m = he. */
const GIRLS = new Set(['Wanjiru', 'Amina', 'Achieng', 'Njeri', 'Chebet', 'Atieno', 'Zawadi', 'Naserian', 'Mwende', 'Halima', 'Nyambura', 'Akinyi', 'Fatuma', 'Cherono', 'Makena', 'Ayan', 'Moraa', 'Nafula', 'Jelimo', 'Karimi', 'Wambui', 'Nekesa', 'Kerubo', 'Mumbua', 'Tabitha', 'Imani'])
export const nameGender = (name: string): 'f' | 'm' => (GIRLS.has(name) ? 'f' : 'm')

export type StoryThing = {
  id: string
  one: string
  many: string
  tags: string[]
  /** The most of this thing a story may have. */
  max: number
  /** A bigger most in a setting where that many is believable (a market, a big farm, the school store). */
  maxAt?: Record<string, number>
}

/** What a thing is, so stories pick verbs that fit: animals come and run, things are picked up, food is eaten. */
export type ThingKind = 'animate' | 'object' | 'food'
export const thingKind = (tags: string[]): ThingKind => (tags.includes('animal') ? 'animate' : tags.includes('food') ? 'food' : 'object')

const T = (id: string, one: string, many: string, tags: string[], max: number, maxAt?: Record<string, number>): StoryThing => ({ id, one, many, tags, max, ...(maxAt ? { maxAt } : {}) })

/** The most of a thing a story may have in a setting. Only things that come in hundreds go past 100. */
export const maxFor = (thing: StoryThing, settingId: string): number => thing.maxAt?.[settingId] ?? thing.max

const MARKET_BIG = { market: 200 }
const STORE_BIG = { school_store: 1000 }

export const STORY_THINGS: StoryThing[] = [
  T('mango', 'mango', 'mangoes', ['food'], 100, { market: 1000 }),
  T('orange', 'orange', 'oranges', ['food'], 100, { market: 1000 }),
  T('apple', 'apple', 'apples', ['food'], 100, MARKET_BIG),
  T('banana', 'banana', 'bananas', ['food'], 100, MARKET_BIG),
  T('avocado', 'avocado', 'avocados', ['food'], 100, MARKET_BIG),
  T('pawpaw', 'pawpaw', 'pawpaws', ['food'], 60, MARKET_BIG),
  T('pineapple', 'pineapple', 'pineapples', ['food'], 60, MARKET_BIG),
  T('watermelon', 'watermelon slice', 'watermelon slices', ['food'], 60),
  T('maize', 'maize cob', 'maize cobs', ['food'], 100, MARKET_BIG),
  T('egg', 'egg', 'eggs', ['food'], 100, { market: 1000, shamba: 1000 }),
  T('mandazi', 'mandazi', 'mandazis', ['food'], 100),
  T('chapati', 'chapati', 'chapatis', ['food'], 100),
  T('sweet_potato', 'sweet potato', 'sweet potatoes', ['food'], 100, MARKET_BIG),
  T('tomato', 'tomato', 'tomatoes', ['food'], 100, MARKET_BIG),
  T('hen', 'hen', 'hens', ['animal'], 100),
  T('chick', 'chick', 'chicks', ['animal'], 100),
  T('goat', 'goat', 'goats', ['animal'], 60, { shamba: 200 }),
  T('cow', 'cow', 'cows', ['animal'], 60, { shamba: 200 }),
  T('sheep', 'sheep', 'sheep', ['animal'], 60, { shamba: 200 }),
  T('fish', 'fish', 'fish', ['animal'], 100),
  T('bird', 'bird', 'birds', ['animal'], 30),
  T('butterfly', 'butterfly', 'butterflies', ['animal'], 30),
  T('dog', 'dog', 'dogs', ['animal'], 10),
  T('cat', 'cat', 'cats', ['animal'], 10),
  T('pencil', 'pencil', 'pencils', ['school'], 100, STORE_BIG),
  T('crayon', 'crayon', 'crayons', ['school'], 100, STORE_BIG),
  T('book', 'exercise book', 'exercise books', ['school'], 100, STORE_BIG),
  T('ruler', 'ruler', 'rulers', ['school'], 100, STORE_BIG),
  T('eraser', 'eraser', 'erasers', ['school'], 100, STORE_BIG),
  T('school_bag', 'school bag', 'school bags', ['school'], 60),
  T('chalk', 'piece of chalk', 'pieces of chalk', ['school'], 100, STORE_BIG),
  T('bottle_top', 'bottle top', 'bottle tops', ['counter'], 1000),
  T('stick', 'stick', 'sticks', ['counter'], 1000),
  T('stone', 'stone', 'stones', ['counter'], 1000),
  T('bead', 'bead', 'beads', ['counter'], 1000),
  T('bean', 'bean', 'beans', ['counter'], 1000),
  T('shell', 'shell', 'shells', ['counter'], 1000),
  T('block', 'block', 'blocks', ['counter'], 100),
  T('ball', 'ball', 'balls', [], 30),
  T('star', 'star', 'stars', [], 100),
  T('cup', 'cup', 'cups', [], 30),
  T('jug', 'jug', 'jugs', [], 30),
  T('spoon', 'spoon', 'spoons', [], 30),
]

export type StorySetting = { id: string; label: string; phrase: string; thingIds: string[]; grades: number[] }

const S = (id: string, label: string, phrase: string, thingIds: string[]): StorySetting => ({ id, label, phrase, thingIds, grades: [1, 2, 3] })

export const STORY_SETTINGS: StorySetting[] = [
  S('market', 'Market', 'at the market', ['mango', 'orange', 'apple', 'banana', 'avocado', 'pawpaw', 'pineapple', 'watermelon', 'tomato', 'egg', 'maize', 'sweet_potato']),
  S('shamba', 'Shamba', 'on the shamba', ['hen', 'chick', 'goat', 'cow', 'sheep', 'maize', 'sweet_potato', 'tomato', 'bird', 'egg']),
  S('school', 'School', 'at school', ['pencil', 'crayon', 'book', 'ruler', 'eraser', 'school_bag', 'chalk']),
  S('school_store', 'School store', 'in the school store', ['pencil', 'crayon', 'book', 'ruler', 'eraser', 'chalk']),
  S('home', 'Home', 'at home', ['cup', 'jug', 'spoon', 'egg', 'mandazi', 'chapati', 'cat', 'dog', 'orange']),
  S('community', 'Community hall', 'at the village hall', ['mandazi', 'chapati', 'cup', 'jug', 'banana', 'apple', 'chalk', 'book']),
  S('bus', 'Bus or matatu', 'at the bus stage', ['orange', 'mango', 'banana', 'pawpaw', 'school_bag', 'book', 'mandazi', 'maize']),
  S('playground', 'Playground', 'at the playground', ['ball', 'bottle_top', 'stone', 'stick', 'block', 'bead', 'star']),
  S('river', 'River', 'by the river', ['fish', 'bird', 'butterfly', 'stone', 'shell', 'stick']),
  S('kitchen', 'Kitchen', 'in the kitchen', ['egg', 'tomato', 'banana', 'mandazi', 'chapati', 'cup', 'spoon', 'jug', 'bean', 'sweet_potato']),
]

/**
 * Equal groups: what the things sit in, by thing id (one, many). Only things listed here can be used in an equal-groups story.
 * Every story has 2 or more groups, so the plural is always shown.
 */
export const GROUP_CONTAINERS: Record<string, { one: string; many: string }> = {
  mango: { one: 'basket', many: 'baskets' },
  orange: { one: 'basket', many: 'baskets' },
  apple: { one: 'bag', many: 'bags' },
  banana: { one: 'bunch', many: 'bunches' },
  avocado: { one: 'bag', many: 'bags' },
  pawpaw: { one: 'box', many: 'boxes' },
  tomato: { one: 'box', many: 'boxes' },
  maize: { one: 'sack', many: 'sacks' },
  egg: { one: 'tray', many: 'trays' },
  mandazi: { one: 'plate', many: 'plates' },
  chapati: { one: 'plate', many: 'plates' },
  sweet_potato: { one: 'bag', many: 'bags' },
  hen: { one: 'pen', many: 'pens' },
  goat: { one: 'pen', many: 'pens' },
  sheep: { one: 'pen', many: 'pens' },
  cow: { one: 'shed', many: 'sheds' },
  pencil: { one: 'packet', many: 'packets' },
  crayon: { one: 'box', many: 'boxes' },
  book: { one: 'pile', many: 'piles' },
  ruler: { one: 'packet', many: 'packets' },
  eraser: { one: 'box', many: 'boxes' },
  chalk: { one: 'box', many: 'boxes' },
  stick: { one: 'bundle', many: 'bundles' },
  bead: { one: 'string', many: 'strings' },
  bottle_top: { one: 'bag', many: 'bags' },
  stone: { one: 'pile', many: 'piles' },
  bean: { one: 'bowl', many: 'bowls' },
  ball: { one: 'bag', many: 'bags' },
  cup: { one: 'tray', many: 'trays' },
}

/**
 * Sharing: who gets the things (one, many). Every story has 2 or more, so the plural is always shown.
 */
export const SHARE_RECIPIENTS: { one: string; many: string }[] = [
  { one: 'friend', many: 'friends' },
  { one: 'cousin', many: 'cousins' },
  { one: 'classmate', many: 'classmates' },
  { one: 'child', many: 'children' },
  { one: 'neighbour', many: 'neighbours' },
]

/** Things that can be shared out in a story (not animals, and not things that are not handed out). */
export const SHAREABLE_THINGS: Set<string> = new Set([
  'mango', 'orange', 'apple', 'banana', 'avocado', 'maize', 'sweet_potato', 'tomato', 'mandazi', 'chapati', 'egg',
  'pencil', 'crayon', 'book', 'ruler', 'eraser', 'chalk', 'bead', 'bottle_top', 'ball',
])

/** An extra number a harder story may mention. It is about something clearly different (children, days), so it is a fair extra. */
export const DISTRACTOR_TEMPLATES: string[] = [
  'There are {d} children {place}.',
  'It rained for {d} days last month.',
  'The class has {d} children.',
  'The next school term starts in {d} days.',
]
