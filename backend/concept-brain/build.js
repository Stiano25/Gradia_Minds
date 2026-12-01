// Concept brain build script.
// Reads source/g7-9-ladders.md, source/draft-g7-9-families.md and cross-link-map.json
// and writes families.json, nodes.json, edges.json, mistake-seeds.json, word-roles.json.
// Deterministic: same input gives byte-identical output. It never guesses: every
// cross-family reference must be in cross-link-map.json, every map key must be used.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(import.meta.url);
const DIR = path.dirname(HERE);

const FAMILY_CODES = [
  'WHL', 'FRAC', 'DEC', 'INT', 'POW', 'RATIO', 'ALGEX', 'LINEQ', 'INEQ', 'GRAPH',
  'MATRIX', 'LENGTH', 'AREA', 'NETS', 'VOL', 'MOTION', 'TEMP', 'MASS', 'APPROX', 'TRADE',
  'INTEREST', 'BILLS', 'ANGLE', 'CONSTR', 'RIGHT', 'SCALE', 'SIMILAR', 'DATA', 'PROB',
];

const BANDS = {
  node: { easy: 4, standard: 5, exam: 4 },
  refresher: { easy: 4, standard: 5, exam: 3 },
  fixup: { easy: 3, standard: 4, exam: 3 },
};

// The seven agreed word-question roles (decision-g9-11-node-generation.md, section
// "Decision: word-question roles and colours", 27 Nov 2026). Copied exactly from its table.
const WORD_ROLES = [
  { id: 'asked', name: 'Asked', meaning: 'the thing to find', example: '"find the price of one book"', colour: '#D55E00', markColour: '#D55E00', mark: 'circle' },
  { id: 'given-amount', name: 'Given amount', meaning: 'a number with what it counts (units stay with it)', example: '"3 books", "2.5 m"', colour: '#0072B2', markColour: '#0072B2', mark: 'solid underline' },
  { id: 'rate', name: 'Rate', meaning: 'an amount for each one', example: '"20 shillings each", "60 km per hour"', colour: '#009E73', markColour: '#009E73', mark: 'double underline' },
  { id: 'total-or-whole', name: 'Total or whole', meaning: 'everything together', example: '"500 shillings altogether"', colour: '#E69F00', markColour: '#B36F00', mark: 'box' },
  { id: 'connecting-words', name: 'Connecting words', meaning: 'what happens or how things compare', example: '"shared equally", "15% off", "twice as many", "ratio 2:3"', colour: '#CC79A7', markColour: '#B5588A', mark: 'wavy underline' },
  { id: 'condition', name: 'Condition', meaning: 'a rule the answer must follow', example: '"at least 5", "to 2 d.p.", "shade the unwanted region"', colour: '#56B4E9', markColour: '#2B8CC4', mark: 'dashed underline' },
  { id: 'not-useful', name: 'Not useful', meaning: 'names, distractor facts', example: '"Akinyi", an extra fact', colour: '#9E9E9E', markColour: '#9E9E9E', mark: 'text greyed, no line' },
];

const REFRESHER_SUFFIX = ' (stand-in until Grade 4-6 content exists)';
const FIXUP_PREFIX = /^FIX-UP ONLY \(not on main path\):\s*/;
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function cmp(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function shortFamilyName(name) {
  return name.replace(/\s*\([^)]*\)\s*$/, '');
}

// The KICD sub-strand code a family lists for one grade, e.g. "7: 1.3 · 8: 1.2"
// gives "1.2" for grade 8. Bracketed notes are ignored, and when a grade lists
// several codes the first one is used.
function kicdCodeForGrade(kicd, grade) {
  if (typeof kicd !== 'string') return null;
  for (const seg of kicd.split('·')) {
    const m = seg.trim().match(/^(\d+):\s*(.+)$/);
    if (!m || Number(m[1]) !== grade) continue;
    const cleaned = m[2].replace(/\([^)]*\)/g, '');
    return cleaned.split(',')[0].trim();
  }
  return null;
}

// "1.3" -> [1, 3]; null when the code is not two dotted numbers.
function subStrandParts(code) {
  const m = /^(\d+)\.(\d+)$/.exec(code);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

// Split on a separator character at parenthesis depth 0.
function splitTopLevel(text, sep) {
  const parts = [];
  let depth = 0;
  let cur = '';
  for (const ch of text) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === sep && depth === 0) {
      parts.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  parts.push(cur);
  return parts;
}

function lastTopLevelIndex(text, sepChar) {
  let depth = 0;
  let found = -1;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (ch === sepChar && depth === 0) found = i;
  }
  return found;
}

function parseFamilyList(md, errors) {
  const lines = md.split(/\r?\n/);
  const start = lines.findIndex((l) => /^## Proposed families/.test(l));
  if (start < 0) {
    errors.push('draft-g7-9-families.md: section "## Proposed families" not found');
    return [];
  }
  const out = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (/^## /.test(lines[i])) break;
    const m = lines[i].match(/^\|\s*(\d+)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*$/);
    if (m) out.push({ order: Number(m[1]), name: m[2], kicdTable: m[3] });
  }
  if (out.length !== 29) errors.push(`family list: expected 29 families, found ${out.length}`);
  out.forEach((f, i) => {
    if (f.order !== i + 1) errors.push(`family list: expected family number ${i + 1}, found ${f.order}`);
  });
  return out;
}

// Split a markdown file into family sections. A section starts at "## N. Name" (or the
// draft's "## Worked example: Family N, Name") and ends at the next heading of any level.
function splitSections(md) {
  const sections = [];
  let cur = null;
  for (const line of md.split(/\r?\n/)) {
    let m = line.match(/^## (\d+)\. (.+?)\s*$/);
    if (m) {
      cur = { number: Number(m[1]), name: m[2], worked: false, lines: [] };
      sections.push(cur);
      continue;
    }
    m = line.match(/^## Worked example: Family (\d+), (.+?)\s*$/);
    if (m) {
      cur = { number: Number(m[1]), name: m[2], worked: true, lines: [] };
      sections.push(cur);
      continue;
    }
    if (/^#/.test(line)) {
      cur = null;
      continue;
    }
    if (cur) cur.lines.push(line);
  }
  return sections;
}

function classifySegment(seg) {
  if (seg === 'none') return { kind: 'none' };
  let m = seg.match(/^(\d+\.\d+(?:\s*,\s*\d+\.\d+)*)(?:\s+([A-Za-z][A-Za-z ]*?))?\s*\(([HS])(?:,\s*([^)]*))?\)$/);
  if (m) {
    const extra = [m[2], m[4]].filter(Boolean).map((s) => s.trim());
    return { kind: 'levels', levels: m[1].split(/\s*,\s*/), type: m[3] === 'H' ? 'hard' : 'soft', note: extra.length ? extra.join('; ') : null };
  }
  m = seg.match(/^(.+?) \((G1-6 roots?),\s*([HS])\)$/);
  if (m) {
    return { kind: 'ref', key: `${m[1]} (${m[2]})`, type: m[3] === 'H' ? 'hard' : 'soft', note: null };
  }
  m = seg.match(/^(.+?)\s*\(([HS])(?:,\s*([^)]*))?\)$/);
  if (m && m[1].includes(': ')) {
    return { kind: 'ref', key: m[1].trim(), type: m[2] === 'H' ? 'hard' : 'soft', note: m[3] ? m[3].trim() : null };
  }
  if (/\([HS][,)]/.test(seg)) return { kind: 'bad' };
  return { kind: 'free', text: seg };
}

function normaliseName(raw, level, where, errors) {
  if (/^Refresher:/.test(raw)) {
    const body = raw.replace(/^Refresher:\s*/, '');
    if (!body.endsWith(REFRESHER_SUFFIX)) errors.push(`${where}: refresher name does not end with "${REFRESHER_SUFFIX.trim()}": ${raw}`);
    return { name: body.endsWith(REFRESHER_SUFFIX) ? body.slice(0, -REFRESHER_SUFFIX.length) : body, kind: 'refresher', onMainPath: true };
  }
  if (FIXUP_PREFIX.test(raw)) {
    return { name: raw.replace(FIXUP_PREFIX, ''), kind: 'fixup', onMainPath: false };
  }
  return { name: raw, kind: 'node', onMainPath: true };
}

function build() {
  const errors = [];
  const log = [];
  const laddersMd = fs.readFileSync(path.join(DIR, 'source', 'g7-9-ladders.md'), 'utf8');
  const draftMd = fs.readFileSync(path.join(DIR, 'source', 'draft-g7-9-families.md'), 'utf8');
  const mapRaw = JSON.parse(fs.readFileSync(path.join(DIR, 'cross-link-map.json'), 'utf8'));

  const rootAliases = Array.isArray(mapRaw.rootAliases) ? mapRaw.rootAliases : [];
  const crossMap = {};
  for (const k of Object.keys(mapRaw)) if (k !== 'rootAliases') crossMap[k] = mapRaw[k];
  const usedKeys = new Set();
  const missingKeys = new Set();

  // ---- families ----
  const list = parseFamilyList(draftMd, errors);
  const families = list.map((f) => ({
    id: FAMILY_CODES[f.order - 1],
    code: FAMILY_CODES[f.order - 1],
    name: f.name,
    order: f.order,
    kicd: f.kicdTable,
    notAppTestable: null,
    notes: [],
  }));
  const famByOrder = new Map(families.map((f) => [f.order, f]));
  const famByName = new Map();
  for (const f of families) {
    famByName.set(f.name, f);
    famByName.set(shortFamilyName(f.name), f);
  }

  // ---- parse ladders ----
  const sections = splitSections(laddersMd).concat(splitSections(draftMd).filter((s) => s.worked));
  const rowsByFam = new Map();
  const seedTextByFam = new Map();
  const seen = new Set();
  for (const sec of sections) {
    let fam = famByName.get(sec.name);
    if (!fam) {
      errors.push(`section "${sec.name}": no family of that name in the family list`);
      continue;
    }
    if (fam.order !== sec.number) {
      log.push(`note: section heading says family ${sec.number} but "${sec.name}" is family ${fam.order} in the list; matched by name`);
    }
    if (seen.has(fam.id)) {
      errors.push(`family ${fam.id} has more than one ladder section`);
      continue;
    }
    seen.add(fam.id);
    const rows = [];
    const notes = [];
    for (const line of sec.lines) {
      const t = line.trim();
      if (!t) continue;
      if (t.startsWith('|')) {
        const m = t.match(/^\|\s*((?:R|\d+)\.\d+)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|$/);
        if (m) rows.push({ level: m[1], nameRaw: m[2], linksRaw: m[3] });
        else if (!/^\|\s*(Level|-)/.test(t)) errors.push(`${fam.id}: cannot parse table row: ${t}`);
        continue;
      }
      let m = t.match(/^(?:KICD|Sub-strands):\s*(.*)$/);
      if (m) {
        const idx = m[1].search(/\.\s+(?=[A-Z])/);
        let first = idx >= 0 ? m[1].slice(0, idx + 1) : m[1];
        const rest = idx >= 0 ? m[1].slice(idx + 1).trim() : '';
        fam.kicd = first.replace(/\.$/, '').trim();
        if (rest) notes.push(rest);
        continue;
      }
      m = t.match(/^Mistake map samples[^:]*:\s*(.*)$/);
      if (m) {
        seedTextByFam.set(fam.id, m[1]);
        continue;
      }
      m = t.match(/^Not app-testable:\s*(.*)$/);
      if (m) {
        fam.notAppTestable = m[1].replace(/\.$/, '').trim();
        continue;
      }
      notes.push(t);
    }
    fam.notes = notes;
    rowsByFam.set(fam.id, rows);
  }
  for (const f of families) if (!rowsByFam.has(f.id)) errors.push(`family ${f.id} (${f.name}): no ladder section found`);

  // ---- nodes (first pass) ----
  const nodes = [];
  const nodeById = new Map();
  const levelToId = new Map(); // `${famId}|${level}` -> id
  for (const fam of families) {
    for (const row of rowsByFam.get(fam.id) || []) {
      const where = `${fam.id} ${row.level}`;
      const { name, kind, onMainPath } = normaliseName(row.nameRaw, row.level, where, errors);
      let grade;
      let order;
      let id;
      if (/^R\.\d+$/.test(row.level)) {
        if (kind !== 'refresher') errors.push(`${where}: level R.n but the name has no "Refresher:" prefix`);
        grade = 6;
        order = 0;
        id = `${fam.code}-R.${pad2(Number(row.level.slice(2)))}`;
      } else {
        const m = row.level.match(/^(\d+)\.(\d+)$/);
        grade = Number(m[1]);
        order = Number(m[2]);
        id = `${fam.code}-${grade}.${pad2(order)}`;
        if (![7, 8, 9].includes(grade)) errors.push(`${where}: grade ${grade} is not 7, 8 or 9`);
        if (kind === 'refresher') errors.push(`${where}: "Refresher:" name on a non-R level`);
      }
      if (nodeById.has(id)) {
        errors.push(`${where}: duplicate node id ${id}`);
        continue;
      }
      const unchecked =
        (fam.code === 'POW' && grade === 9 && order >= 7 && order <= 10) ||
        (['MATRIX', 'GRAPH', 'INEQ'].includes(fam.code) && grade === 9);
      const node = {
        id,
        kind,
        familyId: fam.id,
        grade,
        order,
        level: row.level,
        name,
        onMainPath,
        sourceCheck: unchecked ? 'innodems-unchecked' : 'kicd',
        schoolOrder: null,
        bands: { ...BANDS[kind] },
        status: 'draft',
      };
      nodes.push(node);
      nodeById.set(id, node);
      levelToId.set(`${fam.id}|${row.level}`, id);
    }
  }

  // ---- school order (KICD sub-strand order within each grade) ----
  // The number restarts in each grade: sub-strand 1.1, then 1.2, and so on.
  // Inside one sub-strand, families break ties by family order, then node order
  // (level order), so a family's nodes in a grade always stay in level order.
  {
    const famById = new Map(families.map((f) => [f.id, f]));
    const schoolKey = new Map(); // node id -> { strand, sub, famOrder, nodeOrder }
    for (const n of nodes) {
      if (n.grade === 6) continue; // Grade 6 refreshers keep schoolOrder null.
      const fam = famById.get(n.familyId);
      const code = kicdCodeForGrade(fam.kicd, n.grade);
      if (!code) {
        errors.push(`${n.id}: family ${fam.id} (${fam.name}) has no KICD sub-strand code for grade ${n.grade}`);
        continue;
      }
      const parts = subStrandParts(code);
      if (!parts) {
        errors.push(`${n.id}: cannot read KICD sub-strand code "${code}" for grade ${n.grade}`);
        continue;
      }
      schoolKey.set(n.id, { strand: parts[0], sub: parts[1], famOrder: fam.order, nodeOrder: n.order });
    }
    if (!errors.length) {
      const byGrade = new Map();
      for (const n of nodes) if (schoolKey.has(n.id)) {
        if (!byGrade.has(n.grade)) byGrade.set(n.grade, []);
        byGrade.get(n.grade).push(n);
      }
      for (const list of byGrade.values()) {
        list.sort((a, b) => {
          const ka = schoolKey.get(a.id);
          const kb = schoolKey.get(b.id);
          return ka.strand - kb.strand || ka.sub - kb.sub || ka.famOrder - kb.famOrder || ka.nodeOrder - kb.nodeOrder;
        });
        list.forEach((n, i) => { n.schoolOrder = i + 1; });
      }
    }
  }

  // ---- reference resolution (cross-link map) ----
  const stubs = new Map(); // slug -> { slug, claimedFamilyId, gap, keys:Set }
  function prefixOf(key) {
    const i = key.indexOf(': ');
    return i >= 0 ? key.slice(0, i) : null;
  }
  function registerStub(slug, key, where) {
    if (!SLUG_RE.test(slug)) {
      errors.push(`${where}: map value "STUB:${slug}" for "${key}" is not a kebab-case slug`);
      return;
    }
    let claimed = null;
    let gap = false;
    const prefix = prefixOf(key);
    if ((prefix && prefix === 'G1-6 root') || /\(G1-6 roots?\)$/.test(key) || rootAliases.some((a) => a.key === key && a.mergedInto === slug)) {
      claimed = null;
      gap = false;
    } else if (prefix && famByName.has(prefix)) {
      claimed = famByName.get(prefix).id;
      gap = true;
    } else {
      errors.push(`${where}: STUB for "${key}" but its prefix is neither "G1-6 root" nor a family name`);
      return;
    }
    const existing = stubs.get(slug);
    if (existing) {
      if (existing.claimedFamilyId !== claimed || existing.gap !== gap) {
        errors.push(`${where}: STUB:${slug} is used with different claimed family / gap values (${existing.claimedFamilyId}/${existing.gap} vs ${claimed}/${gap}); use different slugs`);
      }
      existing.keys.add(key);
    } else {
      stubs.set(slug, { slug, claimedFamilyId: claimed, gap, keys: new Set([key]) });
    }
  }
  function resolveRef(key, where) {
    if (!Object.prototype.hasOwnProperty.call(crossMap, key)) {
      missingKeys.add(key);
      return [];
    }
    usedKeys.add(key);
    const val = crossMap[key];
    const items = Array.isArray(val) ? val : [val];
    const ids = [];
    for (const item of items) {
      if (typeof item !== 'string') {
        errors.push(`${where}: map value for "${key}" must be a string or an array of strings`);
        continue;
      }
      if (item.startsWith('STUB:')) {
        const slug = item.slice(5);
        registerStub(slug, key, where);
        ids.push(`ROOT-${slug}`);
      } else if (nodeById.has(item)) {
        const target = nodeById.get(item);
        const prefix = prefixOf(key);
        if (prefix && famByName.has(prefix) && famByName.get(prefix).id !== target.familyId) {
          errors.push(`${where}: map sends "${key}" to ${item}, which is not in the family named by its prefix`);
        }
        ids.push(item);
      } else {
        errors.push(`${where}: map value ${item} for "${key}" is not an existing node id`);
      }
    }
    return ids;
  }

  // ---- edges ----
  const edges = [];
  const edgeKeys = new Map();
  function addEdge(from, to, type, note, where) {
    if (from === to) {
      errors.push(`${where}: edge from ${from} to itself`);
      return null;
    }
    const k = `${from}>${to}`;
    if (edgeKeys.has(k)) {
      errors.push(`${where}: duplicate edge ${from} -> ${to} (already ${edgeKeys.get(k).type}${edgeKeys.get(k).note ? ' with a note' : ''})`);
      return null;
    }
    const e = { from, to, type, note: note || null };
    edgeKeys.set(k, e);
    edges.push(e);
    return e;
  }
  for (const fam of families) {
    for (const row of rowsByFam.get(fam.id) || []) {
      const to = levelToId.get(`${fam.id}|${row.level}`);
      if (!to) continue;
      const where = `${fam.id} ${row.level}`;
      let prev = null;
      for (const segRaw of row.linksRaw.split(';')) {
        const seg = segRaw.trim();
        if (!seg) {
          errors.push(`${where}: empty link segment in "${row.linksRaw}"`);
          continue;
        }
        const c = classifySegment(seg);
        if (c.kind === 'none') {
          prev = null;
        } else if (c.kind === 'levels') {
          prev = [];
          for (const lv of c.levels) {
            const from = levelToId.get(`${fam.id}|${lv}`);
            if (!from) {
              errors.push(`${where}: same-family link to level ${lv}, which does not exist in ${fam.id}`);
              continue;
            }
            const e = addEdge(from, to, c.type, c.note, where);
            if (e) prev.push(e);
          }
        } else if (c.kind === 'ref') {
          prev = [];
          for (const from of resolveRef(c.key, where)) {
            const e = addEdge(from, to, c.type, c.note, where);
            if (e) prev.push(e);
          }
        } else if (c.kind === 'free') {
          if (!prev) {
            errors.push(`${where}: free-text segment "${seg}" has no link before it to attach to`);
          } else {
            for (const e of prev) e.note = e.note ? `${e.note}; ${c.text}` : c.text;
          }
        } else {
          errors.push(`${where}: cannot parse link segment "${seg}"`);
        }
      }
    }
  }

  // ---- mistake seeds ----
  const seeds = [];
  for (const fam of families) {
    const text = seedTextByFam.get(fam.id);
    if (text === undefined) continue;
    const items = splitTopLevel(text, ';').map((s) => s.trim()).filter(Boolean);
    items.forEach((itemRaw, idx) => {
      const where = `${fam.id} mistake seed ${idx + 1}`;
      let raw = itemRaw;
      if (idx === items.length - 1 && raw.endsWith('.')) raw = raw.slice(0, -1).trim();
      const ai = lastTopLevelIndex(raw, '→');
      if (ai < 0) {
        errors.push(`${where}: no "→" in "${raw}"`);
        return;
      }
      const wrong = raw.slice(0, ai).trim();
      const right = raw.slice(ai + 1).trim().replace(/^points to\s+/, '');
      if (!wrong || !right) {
        errors.push(`${where}: empty wrong answer or target in "${raw}"`);
        return;
      }
      const reveals = [];
      for (const tokRaw of splitTopLevel(right, '/')) {
        const tok = tokRaw.trim();
        let refs = [];
        let m = tok.match(/^((?:R|\d+)\.\d+)$/);
        if (m) {
          refs.push({ level: m[1] });
        } else if ((m = tok.match(/^((?:R|\d+)\.\d+)\s*\((.+)\)$/))) {
          refs.push({ level: m[1] }, { ref: m[2].trim() });
        } else {
          refs.push({ ref: tok });
        }
        for (const r of refs) {
          let ids = [];
          if (r.level) {
            const id = levelToId.get(`${fam.id}|${r.level}`);
            if (id) ids = [id];
            else errors.push(`${where}: level ${r.level} does not exist in ${fam.id}`);
          } else {
            ids = resolveRef(r.ref, where);
          }
          for (const id of ids) if (!reveals.includes(id)) reveals.push(id);
        }
      }
      seeds.push({ familyId: fam.id, wrong, reveals, raw });
    });
  }

  // ---- root stub nodes ----
  const aliasKeys = new Set(rootAliases.map((a) => a.key));
  for (const a of rootAliases) {
    if (!Object.prototype.hasOwnProperty.call(crossMap, a.key)) {
      errors.push(`rootAliases: key "${a.key}" is not in the map`);
      continue;
    }
    const items = [].concat(crossMap[a.key]);
    if (!items.includes(`STUB:${a.mergedInto}`)) errors.push(`rootAliases: "${a.key}" does not map to STUB:${a.mergedInto}`);
    if (!a.reason) errors.push(`rootAliases: "${a.key}" has no reason`);
  }
  const rootNodes = [];
  for (const stub of stubs.values()) {
    const solo = Object.keys(crossMap)
      .filter((k) => crossMap[k] === `STUB:${stub.slug}` && !aliasKeys.has(k))
      .sort(cmp);
    let name;
    const g16 = solo.find((k) => k.startsWith('G1-6 root: '));
    if (stub.gap && solo.length) name = solo[0];
    else if (g16) name = g16.slice('G1-6 root: '.length);
    else if (solo.length) name = solo[0];
    else name = stub.slug.replace(/-/g, ' ');
    rootNodes.push({
      id: `ROOT-${stub.slug}`,
      kind: 'root',
      familyId: null,
      claimedFamilyId: stub.claimedFamilyId,
      grade: 0,
      order: 0,
      level: null,
      name,
      onMainPath: true,
      sourceCheck: null,
      schoolOrder: null,
      gap: stub.gap,
      status: 'draft',
    });
  }
  rootNodes.sort((a, b) => cmp(a.id, b.id));

  // ---- reference reporting ----
  const unusedKeys = Object.keys(crossMap).filter((k) => !usedKeys.has(k));
  if (missingKeys.size) {
    errors.unshift(
      `References not in cross-link-map.json (${missingKeys.size}):\n` + [...missingKeys].sort(cmp).map((k) => `  - ${k}`).join('\n'),
    );
  }
  if (unusedKeys.length) {
    errors.unshift(`Keys in cross-link-map.json that nothing uses (${unusedKeys.length}):\n` + unusedKeys.sort(cmp).map((k) => `  - ${k}`).join('\n'));
  }

  const allNodes = nodes.concat(rootNodes);
  const famOrder = new Map(families.map((f) => [f.id, f.order]));
  allNodes.sort((a, b) => {
    if (a.kind === 'root' && b.kind !== 'root') return 1;
    if (b.kind === 'root' && a.kind !== 'root') return -1;
    if (a.kind === 'root') return cmp(a.id, b.id);
    return famOrder.get(a.familyId) - famOrder.get(b.familyId) || a.grade - b.grade || a.order - b.order;
  });
  edges.sort((a, b) => cmp(a.to, b.to) || cmp(a.from, b.from));

  return { errors, log, families, nodes: allNodes, edges, seeds, roles: WORD_ROLES, stubs: rootNodes };
}

function json(x) {
  return JSON.stringify(x, null, 2) + '\n';
}

function gapReport(r) {
  const byId = new Map(r.nodes.map((n) => [n.id, n]));
  const famName = new Map(r.families.map((f) => [f.id, f.name]));
  const L = [];
  L.push('# Gap stubs (generated by build.js, do not edit)');
  L.push('');
  L.push('Skills that Grade 7-9 nodes rely on but no node teaches. Each needs Grade 4-6 content or a new node.');
  L.push('');
  L.push('| Stub | Missing from family | Skill | Needed by |');
  L.push('|---|---|---|---|');
  const gaps = r.nodes.filter((n) => n.kind === 'root' && n.gap === true);
  for (const g of gaps) {
    const users = r.edges.filter((e) => e.from === g.id).map((e) => `${e.to} (${e.type === 'hard' ? 'H' : 'S'})`);
    L.push(`| ${g.id} | ${famName.get(g.claimedFamilyId) || g.claimedFamilyId} | ${g.name} | ${users.join(', ')} |`);
  }
  L.push('');
  L.push(`Total: ${gaps.length}`);
  void byId;
  return L.join('\n') + '\n';
}

function main() {
  const r = build();
  for (const l of r.log) console.log(l);
  if (r.errors.length) {
    console.error('BUILD FAILED. Nothing was written.\n');
    for (const e of r.errors) console.error(e.startsWith('References') || e.startsWith('Keys') ? e : `- ${e}`);
    process.exit(1);
  }
  fs.writeFileSync(path.join(DIR, 'families.json'), json(r.families));
  fs.writeFileSync(path.join(DIR, 'nodes.json'), json(r.nodes));
  fs.writeFileSync(path.join(DIR, 'edges.json'), json(r.edges));
  fs.writeFileSync(path.join(DIR, 'mistake-seeds.json'), json(r.seeds));
  fs.writeFileSync(path.join(DIR, 'word-roles.json'), json(r.roles));
  fs.writeFileSync(path.join(DIR, 'gap-stubs-report.md'), gapReport(r));
  const byKind = {};
  for (const n of r.nodes) byKind[n.kind] = (byKind[n.kind] || 0) + 1;
  const byType = { hard: 0, soft: 0 };
  for (const e of r.edges) byType[e.type]++;
  console.log(
    `Built ${r.families.length} families, ${r.nodes.length} nodes (${Object.entries(byKind).map(([k, v]) => `${k} ${v}`).join(', ')}), ` +
      `${r.edges.length} edges (hard ${byType.hard}, soft ${byType.soft}), ${r.seeds.length} mistake seeds, ${r.roles.length} word roles.`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === HERE) main();

export { build };
