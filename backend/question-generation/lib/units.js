// Unit metadata for typed answers: the unit the answer is in, plus 2-3 wrong units to pick from.
// One source of truth for every family: the engine attaches it to template parts, and export-player
// attaches it to the You do check and the We do lines. A template part may pass its own `unit`
// (a string or { want, choices }) to override detection. Detection only fires on an explicit cue in
// the question (in kg, per litre, percentage, KSh, ...); when it is not sure it returns null, so the
// learner is never shown a guessed unit.

const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

// ---- canonical units ----
// top: how the unit is shown on its own chip; per: how it reads after "per".
const UNITS = {
  KSh: { top: 'KSh', per: 'KSh' },
  '%': { top: '%', per: 'percent' },
  kg: { top: 'kg', per: 'kg' },
  g: { top: 'g', per: 'g' },
  tonnes: { top: 'tonnes', per: 'tonne' },
  km: { top: 'km', per: 'km' },
  m: { top: 'm', per: 'm' },
  cm: { top: 'cm', per: 'cm' },
  mm: { top: 'mm', per: 'mm' },
  litres: { top: 'litres', per: 'litre' },
  ml: { top: 'ml', per: 'ml' },
  hours: { top: 'hours', per: 'hour' },
  minutes: { top: 'minutes', per: 'minute' },
  seconds: { top: 'seconds', per: 'second' },
  days: { top: 'days', per: 'day' },
  weeks: { top: 'weeks', per: 'week' },
  months: { top: 'months', per: 'month' },
  years: { top: 'years', per: 'year' },
  '°C': { top: '°C', per: '°C' },
  'm²': { top: 'm²', per: 'm²' },
  'cm²': { top: 'cm²', per: 'cm²' },
  'mm²': { top: 'mm²', per: 'mm²' },
  'm³': { top: 'm³', per: 'm³' },
  'cm³': { top: 'cm³', per: 'cm³' },
  kWh: { top: 'kWh', per: 'kWh' },
  GB: { top: 'GB', per: 'GB' },
};

// Wrong chips for a single unit: same-dimension neighbours first, then one from another dimension.
const MATES = {
  KSh: ['kg', 'litres', 'hours'],
  '%': ['kg', 'KSh', 'cm'],
  kg: ['g', 'tonnes', 'KSh'],
  g: ['kg', 'tonnes', 'KSh'],
  tonnes: ['kg', 'g', 'KSh'],
  km: ['m', 'cm', 'hours'],
  m: ['cm', 'mm', 'km'],
  cm: ['mm', 'm', 'km'],
  mm: ['cm', 'm', 'km'],
  litres: ['ml', 'kg', 'KSh'],
  ml: ['litres', 'kg', 'KSh'],
  hours: ['minutes', 'seconds', 'days'],
  minutes: ['seconds', 'hours', 'days'],
  seconds: ['minutes', 'hours', 'days'],
  days: ['hours', 'weeks', 'months'],
  weeks: ['days', 'months', 'years'],
  months: ['days', 'weeks', 'years'],
  years: ['months', 'days', 'weeks'],
  '°C': ['KSh', 'm', 'hours'],
  'm²': ['cm²', 'm', 'cm'],
  'cm²': ['mm²', 'cm', 'm²'],
  'mm²': ['cm²', 'mm', 'm'],
  'm³': ['cm³', 'm²', 'litres'],
  'cm³': ['mm³', 'cm²', 'm³'],
  kWh: ['KSh', 'hours', 'km'],
  GB: ['km', 'hours', 'KSh'],
};

const TOP = (k) => (UNITS[k] ? UNITS[k].top : k);
const PER = (k) => (UNITS[k] ? UNITS[k].per : k);
const uniq = (xs) => [...new Set(xs)];

// The unit words a question can name, longest phrases first.
const PHRASE =
  '(square (?:metres?|meters?|centimetres?|centimeters?|millimetres?|millimeters?)|' +
  'cubic (?:metres?|meters?|centimetres?|centimeters?)|' +
  'kilowatt[- ]hours?|gigabytes?|' +
  'm\\^2|cm\\^2|mm\\^2|m\\^3|cm\\^3|m²|cm²|mm²|m³|cm³|' +
  'kilometres?|kilometers?|centimetres?|centimeters?|millimetres?|millimeters?|' +
  'kilograms?|kgs?|grams?|tonnes?|litres?|liters?|millilitres?|milliliters?|' +
  'hours?|hrs?|minutes?|mins?|seconds?|secs?|days?|weeks?|months?|years?|' +
  'shillings?|cents?|kes|kwh|gb|°c|degrees?|kg|km|cm|mm|ml|ksh|metres?|meters?|m|g)\\b';

const SIMPLE = [
  [/^(?:ksh|kes|shs?|shillings?|cents?)$/i, 'KSh'],
  [/^(?:%|percent|per cent)$/i, '%'],
  [/^(?:kg|kgs|kilograms?)$/i, 'kg'],
  [/^(?:g|grams?)$/i, 'g'],
  [/^(?:tonnes?|tons?)$/i, 'tonnes'],
  [/^(?:km|kilometres?|kilometers?)$/i, 'km'],
  [/^(?:m|metres?|meters?)$/i, 'm'],
  [/^(?:cm|centimetres?|centimeters?)$/i, 'cm'],
  [/^(?:mm|millimetres?|millimeters?)$/i, 'mm'],
  [/^(?:litres?|liters?)$/i, 'litres'],
  [/^(?:ml|millilitres?|milliliters?)$/i, 'ml'],
  [/^(?:hours?|hrs?)$/i, 'hours'],
  [/^(?:minutes?|mins?)$/i, 'minutes'],
  [/^(?:seconds?|secs?)$/i, 'seconds'],
  [/^days?$/i, 'days'],
  [/^weeks?$/i, 'weeks'],
  [/^months?$/i, 'months'],
  [/^years?$/i, 'years'],
  [/^(?:°c|degrees?(?: celsius)?)$/i, '°C'],
  [/^(?:m\^2|m²|square metres?|square meters?)$/i, 'm²'],
  [/^(?:cm\^2|cm²|square centimetres?|square centimeters?)$/i, 'cm²'],
  [/^(?:mm\^2|mm²|square millimetres?|square millimeters?)$/i, 'mm²'],
  [/^(?:m\^3|m³|cubic metres?|cubic meters?)$/i, 'm³'],
  [/^(?:cm\^3|cm³|cubic centimetres?|cubic centimeters?)$/i, 'cm³'],
  [/^(?:kwh|kilowatt[- ]hours?)$/i, 'kWh'],
  [/^(?:gb|gigabytes?)$/i, 'GB'],
];

/** Canonical unit for a word or phrase, or null. "degrees" only counts when the question is about temperature. */
function canon(word, full = '') {
  const w = norm(word).toLowerCase();
  for (const [re, c] of SIMPLE) {
    if (!re.test(w)) continue;
    if (c === '°C' && /^degrees?/i.test(w) && !/temperature|°c|thermometer/i.test(full)) return null;
    return c;
  }
  return null;
}

function simpleSpec(c) {
  const want = TOP(c);
  return { want, choices: uniq([want, ...(MATES[c] || []).map((x) => TOP(x))]).slice(0, 4) };
}

// A rate "A per B": the right way round, the other way round, then each unit on its own.
function rateSpec(topKey, bottomKey) {
  const want = `${TOP(topKey)} per ${PER(bottomKey)}`;
  const swap = `${TOP(bottomKey)} per ${PER(topKey)}`;
  const choices = uniq([want, swap, TOP(topKey), TOP(bottomKey)]).slice(0, 4);
  return { want, choices };
}

/** A full spec for a hand-written unit string ("KSh per kg", "m²", "litres"). */
export function specFor(text) {
  const want = norm(text);
  if (want.includes(' per ')) {
    const [a, b] = want.split(' per ').map((x) => x.trim());
    return rateSpec(canon(a) || a.toLowerCase(), canon(b) || b.toLowerCase());
  }
  const c = canon(want);
  return c ? simpleSpec(c) : { want, choices: [want] };
}

// Units a question already names, used to fill the wrong chips of a hand-written count unit ("bags").
const CTX_UNITS = [
  ['m²', /\b(?:m\^2|m²|square metres?)\b/i],
  ['cm²', /\b(?:cm\^2|cm²|square centimetres?)\b/i],
  ['kg', /\b(?:kg|kilograms?)\b/i],
  ['g', /\bgrams?\b/i],
  ['KSh', /\b(?:KSh|KES|shillings?)\b/i],
  ['litres', /\b(?:litres?|liters?)\b/i],
  ['ml', /\b(?:ml|millilitres?)\b/i],
  ['km', /\b(?:km|kilometres?)\b/i],
  ['m', /\bmetres?\b/i],
  ['cm', /\bcm\b/i],
  ['mm', /\bmm\b/i],
  ['hours', /\b(?:hours?|hrs?)\b/i],
  ['minutes', /\b(?:minutes?|mins?)\b/i],
  ['seconds', /\b(?:seconds?|secs?)\b/i],
  ['days', /\bdays?\b/i],
  ['weeks', /\bweeks?\b/i],
  ['months', /\bmonths?\b/i],
  ['years', /\byears?\b/i],
  ['°C', /°c/i],
  ['%', /%/],
];

// A hand-written unit that is a count noun ("bags", "pumps") or rate ("km/h") still needs wrong chips.
function completeSpec(spec, full = '') {
  if (!spec || (Array.isArray(spec.choices) && spec.choices.length >= 2)) return spec;
  const want = spec.want;
  const extra = CTX_UNITS.filter(([, re]) => re.test(full)).map(([u]) => TOP(u));
  extra.push('kg', 'KSh', 'hours');
  return { want, choices: uniq([want, ...extra.filter((x) => x !== want)]).slice(0, 4) };
}

/** Template overrides may be a string ("km per litre") or { want, choices }. */
export function specFrom(unit) {
  if (!unit) return null;
  if (typeof unit === 'string') return specFor(unit);
  if (typeof unit !== 'object' || !unit.want) return null;
  return { want: String(unit.want), choices: Array.isArray(unit.choices) ? unit.choices.map(String) : specFor(unit.want).choices };
}


// ---- question text helpers ----
// Drop the typing instruction so "what is asked" is left.
function questionOnly(prompt) {
  return norm(prompt)
    .replace(/\(?\s*leave out[^)]*\)?/gi, ' ')
    .replace(/\btype\s+(?:the\s+)?(?:number only|number of [a-z]+ only|answer(?: in [a-z^²³\s]+)?|a fraction[^.]*|two numbers[^.]*|three numbers[^.]*|four numbers[^.]*|the product|the temperature[^.]*|the number of [a-z]+[^.]*|it as an integer[^.]*)[.!]?/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const temperature = (full) => /temperature|°c|thermometer|degrees\s+(?:celsius|colder|higher|above|below)/i.test(full);

// "in kg", "in metres", "in square metres", "as a fraction of a metre", "to the nearest cent", "Type the number of degrees".
function explicitRule(raw, full) {
  // "in week 4" is when, not what unit: the unit cannot be followed by a number.
  let m = new RegExp(`\\b(?:in|into)\\s+(${PHRASE})(?!\\s*\\d)`, 'i').exec(raw);
  if (m) { const c = canon(m[1], full); if (c) return simpleSpec(c); }
  m = /\b(?:fraction|decimal)\s+of\s+a\s+(kilogram|gram|kilometre|metre|litre|mm|cm|kg)\b/i.exec(raw);
  if (m) { const c = canon(m[1], full); if (c) return simpleSpec(c); }
  m = /\bnearest\s+(?:\d+\s+)?(cent|shilling|metre|kilometre|cm|mm|kg|gram|tonne|litre|hour|minute)\b/i.exec(raw);
  if (m) { const c = canon(m[1], full); if (c) return simpleSpec(c); }
  m = new RegExp(`\\btype\\s+the\\s+(?:number of\\s+|answer in\\s+)?(${PHRASE})`, 'i').exec(raw);
  if (m) { const c = canon(m[1], full); if (c) return simpleSpec(c); }
  // "Type the temperature, without the units." / "Type the number of degrees."
  if (/\btype the (?:number of degrees|temperature|new temperature)\b/i.test(raw) && temperature(full)) return simpleSpec('°C');
  if (/\btype the number of (?:degrees|shillings)\b/i.test(raw)) return simpleSpec(/\bshillings?\b/i.test(raw) ? 'KSh' : '°C');
  // "Find the number of hours", "find the litres from 10 times as many cows"
  m = /\bnumber of\s+(hours?|days?|minutes?|seconds?|weeks?|months?|years?|kg|kilograms?|litres?|metres?|km|degrees?)\b/i.exec(raw);
  if (m) { const c = canon(m[1], full); if (c) return simpleSpec(c); }
  m = /\b(?:find|work out|hence find)\s+the\s+(litres?|kilograms?|kg|km|metres?|hours?|days?|minutes?|seconds)\b/i.exec(raw);
  if (m) { const c = canon(m[1], full); if (c) return simpleSpec(c); }
  // "Work out the litres of milk", "the kilograms of ..." (not "square metres of", nor "the second ...")
  m = /(?<!square )(?<!cubic )\bthe\s+(litres?|kilograms?|grams?|tonnes?|km|kilometres?|metres?|hours?|minutes?|seconds?|days?)\s+of\b/i.exec(raw);
  if (m) { const c = canon(m[1], full); if (c) return simpleSpec(c); }
  return null;
}

// "price per kg", "price of 1 kg", "price of one egg"
function priceRateRule(raw, full) {
  const m = /\b(?:price|cost|charge)\s+(?:of\s+(?:1|one|a|an)\s+([a-z]+)|per\s+([a-z]+))/i.exec(raw);
  if (!m) return null;
  const word = (m[1] || m[2]).toLowerCase();
  const c = canon(word, full);
  return rateSpec('KSh', c || word);
}

// "How many km does it travel per litre?", "How many litres per minute does tap A give?", "How many kilometres each day?"
function howManyRateRule(raw, full) {
  // "Find the change each hour" on a temperature or a bank fee: a rate of change, in °C or KSh per hour.
  const ch = /\b(?:change|fall|rise|drop)\s+(?:each|per)\s+(hour|minute|day|week|month|year)\b/i.exec(raw);
  if (ch && temperature(full)) return rateSpec('°C', canon(ch[1]));
  if (ch && MONEY_EVIDENCE.test(full)) return rateSpec('KSh', canon(ch[1]));
  const m = new RegExp(`\\bhow many\\s+(${PHRASE})`, 'i').exec(raw);
  if (!m) return null;
  const top = canon(m[1], full);
  if (!top) return null;
  const later = raw.slice(m.index + m[0].length);
  const per = /\b(per|each)\s+([a-z]+)\b/i.exec(later);
  if (!per) return null;
  const word = per[2].toLowerCase();
  const c = canon(word, full);
  // "each jug" is a container, not a rate: only a time unit can follow "each".
  if (per[1].toLowerCase() === 'each' && !(c && ['hours', 'minutes', 'seconds', 'days', 'weeks', 'months', 'years'].includes(c))) return null;
  return rateSpec(top, c || word);
}

// "How many litres are in the bottles altogether?"
function howManyUnitRule(raw, full) {
  const m = new RegExp(`\\bhow many\\s+(${PHRASE})`, 'i').exec(raw);
  if (!m) return null;
  const c = canon(m[1], full);
  return c ? simpleSpec(c) : null;
}

// Real things a question can ask "How many ..." of: the thing counted is the unit ("39 packets",
// "5 1/3 bags", "196 sheep"). Only concrete nouns belong here. Arithmetic counts (halves, times,
// primes, steps, numbers, groups, units of power) are not units and must stay off the list.
const COUNT_NOUNS = [
  'battery packs', 'exercise books', 'pairs of shoes',
  'acres', 'bags', 'bananas', 'baskets', 'batches', 'batteries', 'books', 'bottles', 'boxes',
  'boys', 'bracelets', 'bricks', 'buns', 'cans', 'cartons', 'chairs', 'chickens', 'children',
  'containers', 'cows', 'crates', 'cups', 'desks', 'dots', 'dresses', 'drivers', 'eggs',
  'farmers', 'floors', 'girls', 'glasses', 'goats', 'guests', 'jars', 'jugs', 'laps', 'learners',
  'loaves', 'mandazi', 'mangoes', 'men', 'mugs', 'onions', 'oranges', 'packs', 'packets',
  'panels', 'passengers', 'pencils', 'pens', 'people', 'pieces', 'plants', 'plots', 'poles',
  'portions', 'pumps', 'robots', 'rolls', 'rows', 'sacks', 'seedlings', 'seats', 'sheep',
  'shifts', 'slices', 'students', 'tables', 'tanks', 'tiles', 'tins', 'tomatoes', 'tools',
  'trays', 'trees', 'trips', 'women', 'workers',
];

const COUNT_LIST = [...COUNT_NOUNS].sort((a, b) => b.length - a.length);
// Up to two words may sit between "how many" and the noun ("how many full shifts").
const COUNT_RE = new RegExp(`\\bhow many\\s+(?:[a-z]+\\s+){0,2}?(${COUNT_LIST.join('|')})\\b`, 'i');

function howManyCountRule(raw, full) {
  const m = COUNT_RE.exec(raw);
  if (!m) return null;
  const want = m[1].toLowerCase();
  return completeSpec({ want, choices: [want] }, full);
}

function percentRule(raw) {
  if (/\bpercentage\b/i.test(raw)) return simpleSpec('%');
  if (/%\s*sign|leave out the %|without the %/i.test(raw)) return simpleSpec('%');
  if (/\bwhat percent(?:age)?\b/i.test(raw)) return simpleSpec('%');
  return null;
}


// The length unit named in the text (for "how much cloth", "the area", rounding lines).
function lengthFromText(text, square = false) {
  if (square) {
    if (/\b(?:cm\^2|cm²|square centimetres?|square centimeters?)\b/i.test(text)) return 'cm²';
    if (/\b(?:m\^2|m²|square metres?|square meters?)\b/i.test(text)) return 'm²';
    if (/\b(?:mm|millimetres?|millimeters?)\b/i.test(text)) return 'mm²';
    if (/\b(?:cm|centimetres?|centimeters?)\b/i.test(text)) return 'cm²';
    if (/\b(?:km|kilometres?|kilometers?)\b/i.test(text)) return 'km²';
    if (/\b(?:m|metres?|meters?)\b/i.test(text)) return 'm²';
    return null;
  }
  if (/\b(?:km|kilometres?|kilometers?)\b/i.test(text)) return 'km';
  if (/\b(?:mm|millimetres?|millimeters?)\b/i.test(text)) return 'mm';
  if (/\b(?:cm|centimetres?|centimeters?)\b/i.test(text)) return 'cm';
  if (/\b(?:m|metres?|meters?)\b/i.test(text)) return 'm';
  return null;
}

function volumeFromText(text) {
  if (/\b(?:cm\^3|cm³|cubic centimetres?)\b/i.test(text)) return 'cm³';
  if (/\b(?:m\^3|m³|cubic metres?)\b/i.test(text)) return 'm³';
  if (/\b(?:mm|millimetres?|millimeters?)\b/i.test(text)) return 'mm³';
  if (/\b(?:cm|centimetres?|centimeters?)\b/i.test(text)) return 'cm³';
  if (/\b(?:m|metres?|meters?)\b/i.test(text)) return 'm³';
  return null;
}

function timeFromText(text) {
  if (/\b(?:seconds?|secs?)\b/i.test(text)) return 'seconds';
  if (/\b(?:minutes?|mins?)\b/i.test(text)) return 'minutes';
  if (/\b(?:hours?|hrs?)\b/i.test(text)) return 'hours';
  if (/\bdays?\b/i.test(text)) return 'days';
  if (/\bweeks?\b/i.test(text)) return 'weeks';
  if (/\bmonths?\b/i.test(text)) return 'months';
  if (/\byears?\b/i.test(text)) return 'years';
  return null;
}

// "How much cloth/milk/maize ...", "What is the total mass ...", "How far ...", "How much more maize ..."
function measureNounRule(q, full) {
  if (/\b(?:area|volume|perimeter)\b/i.test(q)) return null; // shapeRule handles these
  const ask = /\b(?:how much|how far|how long|how big|how heavy|total|work out|find|what is|what was)\b/i.test(q);
  if (!ask) return null;

  if (/\bhow much\s+(?:more\s+)?(?:maize|beans|rice|sugar|flour|tea|salt|fertiliser|fertilizer)\b/i.test(q) || /\b(?:total\s+mass|mass\s+of|weight\s+of|how heavy)\b/i.test(q)) {
    if (/\b(?:kg|kilograms?)\b/i.test(full)) return simpleSpec('kg');
    if (/\bgrams?\b/i.test(full)) return simpleSpec('g');
    if (/\btonnes?\b/i.test(full)) return simpleSpec('tonnes');
    return null;
  }
  if (/\bhow much\s+(?:more\s+)?(?:fuel|petrol|water|milk|juice|oil|paint|paraffin|ink)\b/i.test(q) || /\btotal\s+capacity\b/i.test(q)) {
    if (/\b(?:litres?|liters?)\b/i.test(full)) return simpleSpec('litres');
    if (/\b(?:ml|millilitres?)\b/i.test(full)) return simpleSpec('ml');
    return null;
  }
  if (/\bhow much\s+(?:range|distance)\b/i.test(q) || /\bhow far\b/i.test(q)) {
    if (/\b(?:km|kilometres?|kilometers?)\b/i.test(full)) return simpleSpec('km');
    const l = lengthFromText(full);
    return l ? simpleSpec(l) : null;
  }
  if (/\b(?:how much\s+(?:cloth|ribbon|wire|rope|wood)|total\s+length|length\s+of\s+(?:the\s+)?(?:one\s+)?(?:piece|ribbon|cloth|rope|wall|room|field|side))\b/i.test(q)) {
    const u = lengthFromText(full);
    return u ? simpleSpec(u) : null;
  }
  if (/\bhow much\s+(?:energy|electricity)\b/i.test(q)) {
    return /\bkwh\b/i.test(full) ? simpleSpec('kWh') : null;
  }
  if (/\bhow long\b/i.test(q)) {
    if (/\b(?:take|takes|taking|last|needs?)\b/i.test(q)) {
      const t = timeFromText(full);
      if (t) return simpleSpec(t);
    }
    if (/\b(?:piece|ribbon|cloth|rope|wall|room|field|side|line|arm|journey)\b/i.test(q)) {
      const u = lengthFromText(full);
      if (u) return simpleSpec(u);
    }
  }
  if (/\bhow much is in each\s+(?:bottle|cup|glass|jug|container|packet|tin|can)\b/i.test(q)) {
    if (/\b(?:litres?|liters?)\b/i.test(full)) return simpleSpec('litres');
    if (/\b(?:ml|millilitres?)\b/i.test(full)) return simpleSpec('ml');
  }
  if (/\bshares?\b/i.test(q)) {
    if (/\b(?:kg|kilograms?)\b/i.test(full)) return simpleSpec('kg');
    if (/\b(?:litres?|liters?)\b/i.test(full)) return simpleSpec('litres');
  }
  if (/\bheight\b/i.test(q)) {
    const u = lengthFromText(full);
    if (u) return simpleSpec(u);
  }
  if (/\bhow much\b.*\bgrow(?:s)?\b/i.test(q)) {
    const u = lengthFromText(full);
    if (u) return simpleSpec(u);
  }
  // "How much bigger/smaller ..." (a difference of two measurements): the unit the question keeps using.
  if (/\bhow much\s+(?:bigger|smaller|longer|shorter|higher|lower)\b/i.test(q)) {
    if (/\b(?:kg|kilograms?)\b/i.test(full)) return simpleSpec('kg');
    if (/\bgrams?\b/i.test(full) && !/\bkg\b/i.test(full)) return simpleSpec('g');
    const sq = lengthFromText(full, true);
    if (/\b(?:area|square)\b/i.test(full) && sq) return simpleSpec(sq);
    const l = lengthFromText(full);
    if (l) return simpleSpec(l);
    if (temperature(full)) return simpleSpec('°C');
  }
  return null;
}

// "What is the area of the mat?", "Find the volume ..." (an explicit "in m^2" was caught earlier).
function shapeRule(q, full) {
  // "How many times bigger is the area" is a count of times, not an area.
  if (/\bhow many times\b/i.test(q)) return null;
  if (/\b(?:area|surface area)\b/i.test(q) && !/\b(?:below the surface|as a power|as a product|in terms of|as a fraction of|fraction of an?)\b/i.test(q)) {
    const u = lengthFromText(full, true);
    if (u) return simpleSpec(u);
  }
  if (/\bvolume\b/i.test(q)) {
    if (/\b(?:as a power|as a product|in terms of|as a fraction of)\b/i.test(q)) return null;
    const u = volumeFromText(full);
    if (u) return simpleSpec(u);
  }
  if (/\bperimeter\b/i.test(q)) {
    const u = lengthFromText(full);
    if (u) return simpleSpec(u);
  }
  return null;
}


const MONEY_EVIDENCE = /\bKSh\b|\bKES\b|\bshillings?\b|\bcents?\b|\b(?:price|cost|costs|fare|bill|profit|loss|discount|salary|wage|money|balance|debts?|owes?|earns?|spends?|paid|pays?|savings?|budget)\b/i;
const MONEY_Q = /\b(?:how much|price|cost|costs|profit|loss|discount|bill|fare|salary|wage|balance|money|shillings?|savings?|earn|earns|spend|spends|paid|pays|cents?|amount|cheque|shares?)\b/i;

function moneyRule(q, full) {
  if (!MONEY_EVIDENCE.test(full)) return null;
  if (MONEY_Q.test(q)) return simpleSpec('KSh');
  // A signed money position asked without the word "money" in the question itself.
  if (/\b(?:integer|position|balance)\b/i.test(q) && /\b(?:money|owes?|debt|purse|account|balance|KSh|shillings?)\b/i.test(full)) return simpleSpec('KSh');
  return null;
}

// Integer work: a temperature, a depth/height in metres, a money position or a number of hours.
function signedRule(q, full) {
  // "How many steps ... from the coldest temperature to ..." is a count, not a temperature.
  if (/\bhow many\s+(?!degrees?\b|shillings?\b|metres?\b|hours?\b|days?\b|litres?\b|kg\b|minutes?\b|seconds?\b)/i.test(q)) return null;
  const temp = temperature(full);
  const depth = /\b(?:sea level|dives?|depth|altitude)\b/i.test(full);
  const money = MONEY_EVIDENCE.test(full);
  if (/\b(?:temperatures?|degrees?)\b/i.test(q) && temp) return simpleSpec('°C');
  if (/\b(?:depth|altitude|sea level|height)\b/i.test(q) && depth && /\b(?:m|metres?|meters?)\b/i.test(full)) return simpleSpec('m');
  if (/\b(?:money position|money|balance|debts?|profit|loss|shillings?)\b/i.test(q) && money) return simpleSpec('KSh');
  // "Write it as an integer." / "Represent her new position ..." / "What number shows ..."
  if (/\b(?:as an integer|positive or negative number|number shows|represent|write (?:it|her|his)|find (?:her|his))\b/i.test(q)) {
    if (/\b(?:temperature|degrees?)\b/i.test(q) && temp) return simpleSpec('°C');
    if (/\b(?:position|depth|altitude)\b/i.test(q) && depth) return simpleSpec('m');
    if (/\b(?:money|owes?|debt|purse|account|balance|KSh)\b/i.test(full) && money && !depth && !temp) return simpleSpec('KSh');
  }
  return null;
}

// A follow-up like "Write your answer to (b) correct to 2 significant figures": the unit is the one the
// rest of the question already uses.
function roundingRule(q, full, prev) {
  if (!/\b(?:correct to|to)\s+(?:\d+|one|two|three|four)\s+(?:decimal places?|d\.?p\.?|significant figures?|s\.?f\.?)\b|\bto the nearest\b/i.test(q)) return null;
  // "Write your answer to (b) correct to 2 s.f." rounds the previous part's quantity: keep its unit.
  if (prev && /\b(?:your answer|answer to\s*\([a-o]\)|hence)\b/i.test(q)) return prev;
  if (MONEY_EVIDENCE.test(full) && /\b(?:price|cost|bill|amount|budget|salary|wage|money|fare|KSh)\b/i.test(full)) return simpleSpec('KSh');
  if (temperature(full) && /\btemperature\b/i.test(full)) return simpleSpec('°C');
  if (/\b(?:area|surface)\b/i.test(full + ' ' + q) && !/\b(?:as a power|as a product)\b/i.test(q)) {
    const u = lengthFromText(full, true);
    if (u) return simpleSpec(u);
  }
  if (/\bvolume\b/i.test(full + ' ' + q)) {
    const u = volumeFromText(full);
    if (u) return simpleSpec(u);
  }
  if (/\b(?:mass|weight)\b/i.test(full) && /\b(?:kg|kilograms?)\b/i.test(full)) return simpleSpec('kg');
  if (/\b(?:litres?|liters?)\b/i.test(full)) return simpleSpec('litres');
  if (/\b(?:seconds?|secs?)\b/i.test(full)) return simpleSpec('seconds');
  const t = timeFromText(full);
  if (t) return simpleSpec(t);
  const l = lengthFromText(full);
  if (l) return simpleSpec(l);
  return null;
}

/**
 * Detect the unit for one typed question. Returns { want, choices } or null.
 * prompt: the part's question (without the stem); stem: shared context above the parts; nodeId: e.g. "RATIO-8.04".
 */
export function detectUnit({ prompt = '', stem = '', nodeId = '', unit = null, prev = null } = {}) {
  const raw = norm(prompt);
  if (!raw) return null;
  const full = norm(`${stem} ${prompt}`);
  if (unit) return completeSpec(specFrom(unit), full);
  // A logarithm is a pure number, even when the question names the unit of the quantity inside it.
  if (/\blog(?:arithm)?\b/i.test(raw)) return null;
  const q = questionOnly(raw);
  void nodeId;

  // 1. The question says the unit outright ("in kg", "Type the answer in litres", "nearest cent").
  let spec = explicitRule(raw, full);
  if (spec) return spec;

  // 2. A percentage is asked for.
  spec = percentRule(raw);
  if (spec) return spec;

  // 3. A rate: price per kg, km per litre, litres per minute.
  spec = priceRateRule(raw, full);
  if (spec) return spec;
  spec = howManyRateRule(raw, full);
  if (spec) return spec;

  // 4. "How many litres ..." and other explicit unit questions.
  spec = howManyUnitRule(raw, full);
  if (spec) return spec;

  // 4b. "How many bags/cups/sheep ...": a real count noun is the unit of the answer.
  spec = howManyCountRule(raw, full);
  if (spec) return spec;

  // 5. A measure noun fixes the unit ("How much milk", "the total mass", "How far").
  spec = measureNounRule(q, full);
  if (spec) return spec;

  // 6. Area, volume, perimeter.
  spec = shapeRule(q, full);
  if (spec) return spec;

  // 7. Money.
  spec = moneyRule(q, full);
  if (spec) return spec;

  // 8. Signed numbers: temperature, depth, money position.
  spec = signedRule(q, full);
  if (spec) return spec;

  // 9. A rounding follow-up of the same quantity.
  spec = roundingRule(q, full, prev);
  if (spec) return spec;

  return null;
}


// ---- ordering: the right chip is not always the first one ----
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Shuffle the choices the same way for the same question, so the right chip is not always first. */
export function orderChoices(spec, seed) {
  if (!spec || !Array.isArray(spec.choices) || spec.choices.length < 2) return spec;
  const arr = [...spec.choices];
  let h = hash(String(seed));
  for (let i = arr.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    const j = h % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return { want: spec.want, choices: arr };
}

// ---- export validation ----
const EVIDENCE = {
  KSh: ['ksh', 'kes', 'shilling', 'shillings', 'cent', 'cents'],
  '%': ['%', 'percent', 'per cent', 'percentage'],
  '°C': ['°c', 'degree', 'degrees', 'temperature'],
  'm²': ['m^2', 'm²', 'square metre', 'square metres', 'square meter', 'square meters', 'metre', 'metres', 'meter', 'meters', 'm'],
  'cm²': ['cm^2', 'cm²', 'square centimetre', 'square centimetres', 'square centimeter', 'square centimeters', 'centimetre', 'centimetres', 'centimeter', 'centimeters', 'cm'],
  'mm²': ['mm^2', 'mm²', 'square millimetre', 'square millimetres', 'millimetre', 'millimetres', 'millimeter', 'millimeters', 'mm'],
  'm³': ['m^3', 'm³', 'cubic metre', 'cubic metres', 'cubic meter', 'cubic meters', 'metre', 'metres', 'meter', 'meters', 'm'],
  'cm³': ['cm^3', 'cm³', 'cubic centimetre', 'cubic centimetres', 'cubic centimeter', 'cubic centimeters', 'centimetre', 'centimetres', 'centimeter', 'centimeters', 'cm'],
  kg: ['kg', 'kgs', 'kilogram', 'kilograms'],
  g: ['gram', 'grams', 'g'],
  tonnes: ['tonne', 'tonnes', 'ton'],
  km: ['km', 'kilometre', 'kilometres', 'kilometer', 'kilometers'],
  m: ['metre', 'metres', 'meter', 'meters', 'm'],
  cm: ['cm', 'centimetre', 'centimetres', 'centimeter', 'centimeters'],
  mm: ['mm', 'millimetre', 'millimetres', 'millimeter', 'millimeters'],
  litres: ['litre', 'litres', 'liter', 'liters'],
  ml: ['ml', 'millilitre', 'millilitres', 'milliliter', 'milliliters'],
  hours: ['hour', 'hours', 'hr', 'hrs'],
  minutes: ['minute', 'minutes', 'min', 'mins'],
  seconds: ['second', 'seconds', 'sec', 'secs'],
  days: ['day', 'days'],
  weeks: ['week', 'weeks'],
  months: ['month', 'months'],
  years: ['year', 'years'],
  kWh: ['kwh', 'kilowatt'],
  GB: ['gb', 'gigabyte', 'gigabytes'],
};

const hasWord = (text, w) => {
  const esc = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`, 'i').test(text);
};

/** The unit's words must actually be in the question text: catches a unit attached to the wrong question. */
export function unitInPrompt(spec, prompt) {
  if (!spec || !spec.want) return false;
  const text = ` ${norm(prompt).toLowerCase()} `;
  return spec.want.split(' per ').every((part) => {
    const c = canon(part) || part.trim().toLowerCase();
    const words = EVIDENCE[c] || [c, `${c}s`];
    return words.some((w) => hasWord(text, w));
  });
}

/** Problems with a unit spec, for the export gate. Empty array: good. */
export function unitErrors(spec, prompt) {
  const errs = [];
  if (!spec || typeof spec !== 'object') return ['unit must be an object'];
  if (typeof spec.want !== 'string' || !spec.want.trim()) errs.push('unit.want must be text');
  if (!Array.isArray(spec.choices)) errs.push('unit.choices must be a list');
  else {
    if (spec.choices.length < 2 || spec.choices.length > 4) errs.push(`unit.choices needs 2 to 4 chips (got ${spec.choices.length})`);
    if (spec.choices.some((c) => typeof c !== 'string' || !c.trim())) errs.push('unit.choices must be non-empty text');
    if (new Set(spec.choices).size !== spec.choices.length) errs.push('unit.choices repeats a chip');
    if (typeof spec.want === 'string' && !spec.choices.includes(spec.want)) errs.push(`unit.choices must include the right unit "${spec.want}"`);
  }
  if (prompt !== undefined && typeof spec.want === 'string' && spec.want && !unitInPrompt(spec, prompt)) errs.push(`unit "${spec.want}" does not appear in the question`);
  return errs;
}

/** A typed answer that is only a number (or a fraction, a list, a power): only these can carry a unit chip. */
export const unitAnswerOk = (answer) => typeof answer === 'string' && answer.length > 0 && !/[a-z%°]/i.test(answer);

// Template-specific overrides, for questions where the wording misleads detection.
// Key: template id (all parts) or `templateId#partIndex`; value: unit string, { want, choices }, or null = no unit.
export const UNIT_OVERRIDES = {
  // WHL-7.12 divisibility story: "the number of kilograms" is 48,904 being tested, not a mass.
  'WHL-7.12/t-exam-story#0': null,
  'WHL-7.12/t-exam-story#1': null,
};

/** The unit spec for template part `i`: an explicit template unit, an override, then detection. */
export function unitFor(templateId, i, ctx = {}) {
  const byPart = UNIT_OVERRIDES[`${templateId}#${i}`];
  const o = byPart !== undefined ? byPart : UNIT_OVERRIDES[templateId];
  if (o === null) return null;
  if (o !== undefined) return completeSpec(specFrom(o), norm(`${ctx.stem ?? ''} ${ctx.prompt ?? ''}`));
  return detectUnit({ ...ctx, prompt: ctx.prompt ?? '', unit: ctx.unit });
}

