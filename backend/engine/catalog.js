/**
 * Server view of the engine's things: ids, English names and tags only (no art).
 * Source of truth for drawings and feel is frontend/src/engine/things/catalog.ts;
 * test/engine.test.js checks both lists have the same ids.
 */
const T = (id, one, many, tags) => ({ id, names: { en: [one, many] }, tags: ['countable', ...tags] });

export const ENGINE_THINGS = [
  T('mango', 'mango', 'mangoes', ['food', 'fruit', 'cuttable']),
  T('orange', 'orange', 'oranges', ['food', 'fruit', 'cuttable', 'round']),
  T('apple', 'apple', 'apples', ['food', 'fruit', 'cuttable', 'round']),
  T('banana', 'banana', 'bananas', ['food', 'fruit', 'cuttable']),
  T('avocado', 'avocado', 'avocados', ['food', 'fruit', 'cuttable']),
  T('pawpaw', 'pawpaw', 'pawpaws', ['food', 'fruit', 'cuttable']),
  T('pineapple', 'pineapple', 'pineapples', ['food', 'fruit', 'cuttable']),
  T('watermelon', 'watermelon slice', 'watermelon slices', ['food', 'fruit']),
  T('maize', 'maize cob', 'maize cobs', ['food']),
  T('egg', 'egg', 'eggs', ['food']),
  T('mandazi', 'mandazi', 'mandazis', ['food', 'cuttable']),
  T('chapati', 'chapati', 'chapatis', ['food', 'cuttable', 'round']),
  T('sweet_potato', 'sweet potato', 'sweet potatoes', ['food', 'cuttable']),
  T('tomato', 'tomato', 'tomatoes', ['food', 'cuttable', 'round']),
  T('hen', 'hen', 'hens', ['animal']),
  T('chick', 'chick', 'chicks', ['animal']),
  T('goat', 'goat', 'goats', ['animal']),
  T('cow', 'cow', 'cows', ['animal']),
  T('sheep', 'sheep', 'sheep', ['animal']),
  T('fish', 'fish', 'fish', ['animal']),
  T('bird', 'bird', 'birds', ['animal']),
  T('butterfly', 'butterfly', 'butterflies', ['animal']),
  T('dog', 'dog', 'dogs', ['animal']),
  T('cat', 'cat', 'cats', ['animal']),
  T('pencil', 'pencil', 'pencils', ['school']),
  T('crayon', 'crayon', 'crayons', ['school']),
  T('book', 'exercise book', 'exercise books', ['school']),
  T('ruler', 'ruler', 'rulers', ['school']),
  T('eraser', 'eraser', 'erasers', ['school']),
  T('school_bag', 'school bag', 'school bags', ['school']),
  T('chalk', 'piece of chalk', 'pieces of chalk', ['school']),
  T('bottle_top', 'bottle top', 'bottle tops', ['counter', 'round']),
  T('stick', 'stick', 'sticks', ['counter']),
  T('stone', 'stone', 'stones', ['counter']),
  T('bead', 'bead', 'beads', ['counter', 'round']),
  T('bean', 'bean', 'beans', ['counter', 'food']),
  T('shell', 'shell', 'shells', ['counter']),
  T('block', 'block', 'blocks', ['counter']),
  T('counter', 'counter', 'counters', ['counter', 'round']),
  T('coin_1', '1-shilling coin', '1-shilling coins', ['money', 'round']),
  T('coin_5', '5-shilling coin', '5-shilling coins', ['money', 'round']),
  T('coin_10', '10-shilling coin', '10-shilling coins', ['money', 'round']),
  T('coin_20', '20-shilling coin', '20-shilling coins', ['money', 'round']),
  T('note_50', '50-shilling note', '50-shilling notes', ['money']),
  T('note_100', '100-shilling note', '100-shilling notes', ['money']),
  T('ball', 'ball', 'balls', ['round']),
  T('star', 'star', 'stars', []),
  T('cup', 'cup', 'cups', ['container']),
  T('jug', 'jug', 'jugs', ['container']),
  T('spoon', 'spoon', 'spoons', [])
];

const BY_ID = new Map(ENGINE_THINGS.map((t) => [t.id, t]));

export const isEngineThing = (id) => typeof id === 'string' && BY_ID.has(id);
export const getEngineThing = (id) => BY_ID.get(id) || null;
