// Concept brain validator.
//   node concept-brain/validate.js [--json]
// Exit code 1 when there is at least one ERROR. Warnings never fail.
// This file does NOT import build.js: it parses source/*.md with its own small parser.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(import.meta.url);
const DIR = path.dirname(HERE);

const EXPECTED_CODES = [
  'WHL', 'FRAC', 'DEC', 'INT', 'POW', 'RATIO', 'ALGEX', 'LINEQ', 'INEQ', 'GRAPH',
  'MATRIX', 'LENGTH', 'AREA', 'NETS', 'VOL', 'MOTION', 'TEMP', 'MASS', 'APPROX', 'TRADE',
  'INTEREST', 'BILLS', 'ANGLE', 'CONSTR', 'RIGHT', 'SCALE', 'SIMILAR', 'DATA', 'PROB',
];
const KINDS = ['node', 'refresher', 'fixup', 'root'];
const REFRESHER_TAIL = ' (stand-in until Grade 4-6 content exists)';

function pad2(n) {
  return String(n).padStart(2, '0');
}
function codeCmp(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function loadData(dir) {
  const d = dir || DIR;
  const rd = (f) => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'));
  return {
    families: rd('families.json'),
    nodes: rd('nodes.json'),
    edges: rd('edges.json'),
    seeds: rd('mistake-seeds.json'),
    roles: rd('word-roles.json'),
    gapReport: fs.existsSync(path.join(DIR, 'gap-stubs-report.md')) ? fs.readFileSync(path.join(DIR, 'gap-stubs-report.md'), 'utf8') : null,
    exceptions: rd('validation-exceptions.json'),
    crossMap: rd('cross-link-map.json'),
    sources: {
      ladders: fs.readFileSync(path.join(d, 'source', 'g7-9-ladders.md'), 'utf8'),
      draft: fs.readFileSync(path.join(d, 'source', 'draft-g7-9-families.md'), 'utf8'),
    },
  };
}

// ---------------------------------------------------------------------------
// Independent source parser
// ---------------------------------------------------------------------------

function parseSource(laddersMd, draftMd) {
  const out = { families: [], sections: {}, problems: [] };

  // family list
  const draftLines = draftMd.split(/\r?\n/);
  const stop = draftLines.findIndex((l) => /^##\s+Worked example/.test(l));
  for (const line of draftLines.slice(0, stop < 0 ? draftLines.length : stop)) {
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length >= 2 && /^\d+$/.test(cells[0])) out.families.push({ number: Number(cells[0]), name: cells[1] });
  }
  const shortName = (n) => n.replace(/\s*\([^)]*\)\s*$/, '');
  const byName = new Map();
  for (const f of out.families) {
    byName.set(f.name, f.number);
    byName.set(shortName(f.name), f.number);
  }

  function scan(md) {
    let cur = null;
    for (const line of md.split(/\r?\n/)) {
      if (/^##\s+/.test(line) || /^#\s+/.test(line)) {
        cur = null;
        const m = line.match(/^##\s+(?:Worked example:\s*Family\s*\d+,\s*|(\d+)\.\s*)(.+?)\s*$/);
        if (m) {
          const num = byName.get(m[2]);
          if (num === undefined) {
            out.problems.push(`source heading "${line}" does not name a family in the list`);
          } else if (out.sections[num]) {
            out.problems.push(`family ${num} has two sections in the source`);
          } else {
            cur = { number: num, rows: [], hasMistakeParagraph: false, seedItems: 0 };
            out.sections[num] = cur;
          }
        }
        continue;
      }
      if (!cur) continue;
      if (line.startsWith('|')) {
        const cells = line.split('|').slice(1, -1).map((c) => c.trim());
        if (cells.length >= 3 && /^(R|\d+)\.\d+$/.test(cells[0])) cur.rows.push({ level: cells[0], name: cells[1], links: cells[2] });
        continue;
      }
      if (/^Mistake map samples/.test(line)) {
        cur.hasMistakeParagraph = true;
        const body = line.slice(line.indexOf(':') + 1);
        cur.seedItems = body.split(';').filter((s) => s.trim()).length;
      }
    }
  }
  scan(laddersMd);
  scan(draftMd);

  // classify links in each row
  for (const sec of Object.values(out.sections)) {
    for (const row of sec.rows) {
      row.sameLevels = 0;
      row.refKeys = [];
      for (const raw of row.links.split(';')) {
        const seg = raw.trim();
        if (!seg || seg === 'none') continue;
        if (/^\d+\.\d+/.test(seg)) {
          const head = seg.split('(')[0];
          row.sameLevels += (head.match(/\d+\.\d+/g) || []).length;
        } else if (/\((G1-6 roots?), [HS]\)$/.test(seg)) {
          row.refKeys.push(seg.replace(/, [HS]\)$/, ')'));
        } else if (/\([HS](,[^)]*)?\)$/.test(seg) && seg.includes(': ')) {
          row.refKeys.push(seg.replace(/\s*\([HS](?:,[^)]*)?\)$/, ''));
        }
        // anything else is free text attached to the previous link: no edge of its own
      }
    }
  }
  return out;
}

function stripName(raw) {
  if (/^Refresher:/.test(raw)) {
    let b = raw.replace(/^Refresher:\s*/, '');
    if (b.endsWith(REFRESHER_TAIL)) b = b.slice(0, -REFRESHER_TAIL.length);
    return { name: b, kind: 'refresher' };
  }
  if (/^FIX-UP ONLY \(not on main path\):/.test(raw)) {
    return { name: raw.replace(/^FIX-UP ONLY \(not on main path\):\s*/, ''), kind: 'fixup' };
  }
  return { name: raw, kind: 'node' };
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

function luminance(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function validate(data) {
  const errors = [];
  const warnings = [];
  const info = [];
  const err = (code, message, ids) => errors.push({ code, message, ids: ids || [] });
  const warn = (code, message, ids) => warnings.push({ code, message, ids: ids || [] });

  const families = Array.isArray(data.families) ? data.families : [];
  const nodes = Array.isArray(data.nodes) ? data.nodes : [];
  const edges = Array.isArray(data.edges) ? data.edges : [];
  const seeds = Array.isArray(data.seeds) ? data.seeds : [];
  const roles = Array.isArray(data.roles) ? data.roles : [];
  const exceptions = Array.isArray(data.exceptions) ? data.exceptions : [];
  const crossMap = data.crossMap || {};

  const isStr = (x) => typeof x === 'string' && x.length > 0;
  const isInt = (x) => Number.isInteger(x);

  // ---- 1. schema ---------------------------------------------------------
  const famById = new Map();
  if (families.length !== 29) err('families-count', `expected 29 families, found ${families.length}`);
  families.forEach((f, i) => {
    const w = `family #${i + 1}`;
    if (!f || typeof f !== 'object') return err('schema', `${w} is not an object`);
    for (const k of ['id', 'code', 'name', 'kicd']) if (!isStr(f[k])) err('schema', `${w} (${f.id}): "${k}" must be a non-empty string`, [f.id]);
    if (!isInt(f.order)) err('schema', `${w} (${f.id}): "order" must be an integer`, [f.id]);
    if (f.notAppTestable !== null && typeof f.notAppTestable !== 'string') err('schema', `${w} (${f.id}): "notAppTestable" must be a string or null`, [f.id]);
    if (!Array.isArray(f.notes)) err('schema', `${w} (${f.id}): "notes" must be an array`, [f.id]);
    if (f.id !== f.code) err('schema', `${w}: id "${f.id}" and code "${f.code}" differ`, [f.id]);
    if (f.order !== i + 1) err('schema', `${w} (${f.id}): order ${f.order} is not ${i + 1} (families must be in order 1-29)`, [f.id]);
    if (EXPECTED_CODES[i] && f.id !== EXPECTED_CODES[i]) err('schema', `${w}: expected code ${EXPECTED_CODES[i]}, found ${f.id}`, [f.id]);
    if (famById.has(f.id)) err('duplicate-id', `duplicate family id ${f.id}`, [f.id]);
    famById.set(f.id, f);
  });

  const nodeById = new Map();
  const idCount = new Map();
  for (const n of nodes) idCount.set(n && n.id, (idCount.get(n && n.id) || 0) + 1);
  for (const [id, c] of idCount) if (c > 1) err('duplicate-id', `node id ${id} appears ${c} times`, [id]);

  const levelsSeen = new Set();
  const ID_NODE = /^([A-Z]+)-(\d)\.(\d{2})$/;
  const ID_REFRESHER = /^([A-Z]+)-R\.(\d{2})$/;
  const ID_ROOT = /^ROOT-[a-z0-9]+(-[a-z0-9]+)*$/;
  nodes.forEach((n, i) => {
    const w = `node #${i + 1} (${n && n.id})`;
    if (!n || typeof n !== 'object') return err('schema', `${w} is not an object`);
    if (!nodeById.has(n.id)) nodeById.set(n.id, n);
    if (!isStr(n.id)) return err('schema', `${w}: id must be a non-empty string`);
    if (!KINDS.includes(n.kind)) return err('schema', `${w}: kind "${n.kind}" is not one of ${KINDS.join(', ')}`, [n.id]);
    if (!isStr(n.name)) err('schema', `${w}: name must be a non-empty string`, [n.id]);
    if (typeof n.onMainPath !== 'boolean') err('schema', `${w}: onMainPath must be a boolean`, [n.id]);
    if ((n.kind === 'fixup') !== (n.onMainPath === false)) err('schema', `${w}: onMainPath must be false exactly for fixup nodes`, [n.id]);
    if (n.status !== 'draft') err('schema', `${w}: status must be "draft"`, [n.id]);
    if (!isInt(n.grade)) err('schema', `${w}: grade must be an integer`, [n.id]);
    if (!isInt(n.order)) err('schema', `${w}: order must be an integer`, [n.id]);

    if (n.kind === 'root') {
      if (!ID_ROOT.test(n.id)) err('schema', `${w}: root id must match ROOT-<kebab-slug>`, [n.id]);
      if (n.familyId !== null) err('schema', `${w}: root familyId must be null`, [n.id]);
      if (n.claimedFamilyId !== null && !famById.has(n.claimedFamilyId)) err('schema', `${w}: claimedFamilyId "${n.claimedFamilyId}" is not a family`, [n.id]);
      if (typeof n.gap !== 'boolean') err('schema', `${w}: gap must be a boolean`, [n.id]);
      if (n.gap === true && n.claimedFamilyId === null) err('schema', `${w}: a gap stub must name the family it is missing from`, [n.id]);
      if (n.grade !== 0) err('schema', `${w}: root grade must be 0`, [n.id]);
      if (n.level !== null) err('schema', `${w}: root level must be null`, [n.id]);
      if (n.sourceCheck !== null) err('schema', `${w}: root sourceCheck must be null`, [n.id]);
      if ('bands' in n) err('schema', `${w}: roots have no bands`, [n.id]);
      return;
    }

    if (!famById.has(n.familyId)) err('schema', `${w}: familyId "${n.familyId}" is not a family`, [n.id]);
    if ('claimedFamilyId' in n || 'gap' in n) err('schema', `${w}: claimedFamilyId/gap are for roots only`, [n.id]);
    if (!['kicd', 'innodems-unchecked'].includes(n.sourceCheck)) err('schema', `${w}: sourceCheck must be "kicd" or "innodems-unchecked"`, [n.id]);
    if (!isStr(n.level)) err('schema', `${w}: level must be a non-empty string`, [n.id]);

    if (n.kind === 'refresher') {
      const m = ID_REFRESHER.exec(n.id);
      if (!m) err('schema', `${w}: refresher id must look like FAM-R.01`, [n.id]);
      else if (m[1] !== n.familyId) err('schema', `${w}: id prefix ${m[1]} does not match familyId ${n.familyId}`, [n.id]);
      if (n.grade !== 6) err('schema', `${w}: refresher grade must be 6`, [n.id]);
      if (n.order !== 0) err('schema', `${w}: refresher order must be 0`, [n.id]);
      if (m && n.level !== `R.${Number(m[2])}`) err('schema', `${w}: level "${n.level}" does not match id`, [n.id]);
    } else {
      const m = ID_NODE.exec(n.id);
      if (!m) err('schema', `${w}: id must look like FAM-9.04`, [n.id]);
      else {
        if (m[1] !== n.familyId) err('schema', `${w}: id prefix ${m[1]} does not match familyId ${n.familyId}`, [n.id]);
        if (Number(m[2]) !== n.grade) err('schema', `${w}: grade ${n.grade} does not match id`, [n.id]);
        if (Number(m[3]) !== n.order) err('schema', `${w}: order ${n.order} does not match id`, [n.id]);
      }
      if (![7, 8, 9].includes(n.grade)) err('schema', `${w}: grade must be 7, 8 or 9`, [n.id]);
      if (n.order < 1) err('schema', `${w}: order must be 1 or more`, [n.id]);
      if (n.level !== `${n.grade}.${n.order}`) err('schema', `${w}: level "${n.level}" does not match grade.order`, [n.id]);
    }
    const lk = `${n.familyId}|${n.level}`;
    if (levelsSeen.has(lk)) err('schema', `level ${n.level} is used twice in family ${n.familyId}`, [n.id]);
    levelsSeen.add(lk);

    // bands
    const b = n.bands;
    if (!b || typeof b !== 'object' || !['easy', 'standard', 'exam'].every((k) => Number.isInteger(b[k]) && b[k] >= 0)) {
      err('bands', `${w}: bands must be {easy, standard, exam} with non-negative integers`, [n.id]);
    } else {
      const total = b.easy + b.standard + b.exam;
      if (n.kind === 'fixup') {
        if (total < 1 || total > 12) err('bands', `${w}: fix-up band total ${total} is outside 1-12`, [n.id]);
      } else if (total < 12 || total > 15) {
        err('bands', `${w}: band total ${total} is outside 12-15`, [n.id]);
      }
      if (total > 0) {
        const share = b.exam / total;
        if (share < 0.3 - 1e-9 || share > 0.4 + 1e-9) warn('exam-share', `${n.id}: exam share ${(share * 100).toFixed(1)}% is outside 30-40%`, [n.id]);
      }
    }
  });

  // sort order of nodes
  {
    const famOrder = new Map(families.map((f) => [f.id, f.order]));
    let bad = null;
    for (let i = 1; i < nodes.length && !bad; i++) {
      const a = nodes[i - 1];
      const c = nodes[i];
      if (!a || !c) continue;
      if (a.kind === 'root' && c.kind !== 'root') bad = [a.id, c.id];
      else if (a.kind !== 'root' && c.kind !== 'root') {
        const ka = [famOrder.get(a.familyId), a.grade, a.order];
        const kc = [famOrder.get(c.familyId), c.grade, c.order];
        for (let j = 0; j < 3; j++) {
          if (ka[j] < kc[j]) break;
          if (ka[j] > kc[j]) {
            bad = [a.id, c.id];
            break;
          }
        }
      } else if (a.kind === 'root' && c.kind === 'root' && codeCmp(a.id, c.id) > 0) bad = [a.id, c.id];
    }
    if (bad) err('order', `nodes.json is not sorted (family, grade, order, roots last): ${bad[0]} before ${bad[1]}`, bad);
  }

  // school order (KICD sub-strand order within each grade)
  {
    const byGrade = new Map(); // grade -> Map(schoolOrder -> node id)
    const byFamGrade = new Map(); // `${familyId}|${grade}` -> nodes[]
    for (const n of nodes) {
      if (!n || typeof n !== 'object' || !isStr(n.id)) continue;
      if (n.kind === 'root') continue;
      if (n.grade >= 7 && n.grade <= 9) {
        if (!isInt(n.schoolOrder) || n.schoolOrder < 1) {
          err('school-order', `${n.id}: grade ${n.grade} node has no valid schoolOrder`, [n.id]);
          continue;
        }
        if (!byGrade.has(n.grade)) byGrade.set(n.grade, new Map());
        const m = byGrade.get(n.grade);
        if (m.has(n.schoolOrder)) {
          err('school-order', `grade ${n.grade}: schoolOrder ${n.schoolOrder} is shared by ${m.get(n.schoolOrder)} and ${n.id}`, [m.get(n.schoolOrder), n.id]);
        } else {
          m.set(n.schoolOrder, n.id);
        }
        const fg = `${n.familyId}|${n.grade}`;
        if (!byFamGrade.has(fg)) byFamGrade.set(fg, []);
        byFamGrade.get(fg).push(n);
      } else if (n.grade === 6) {
        if (n.schoolOrder !== null) err('school-order', `${n.id}: a refresher must have schoolOrder null`, [n.id]);
      }
    }
    for (const list of byFamGrade.values()) {
      const sorted = [...list].sort((a, b) => a.order - b.order);
      for (let i = 1; i < sorted.length; i++) {
        const a = sorted[i - 1];
        const b = sorted[i];
        if (a.schoolOrder >= b.schoolOrder) {
          err('school-order', `${b.id}: schoolOrder goes against level order in family ${b.familyId} grade ${b.grade}`, [a.id, b.id]);
          break;
        }
      }
    }
  }

  // edge schema
  edges.forEach((e, i) => {
    const w = `edge #${i + 1}`;
    if (!e || typeof e !== 'object') return err('schema', `${w} is not an object`);
    if (!isStr(e.from) || !isStr(e.to)) return err('schema', `${w}: from and to must be non-empty strings`);
    if (!['hard', 'soft'].includes(e.type)) err('edge-type', `${w} ${e.from} -> ${e.to}: type "${e.type}" is not hard or soft`, [e.from, e.to]);
    if (e.note !== null && typeof e.note !== 'string') err('schema', `${w} ${e.from} -> ${e.to}: note must be a string or null`, [e.from, e.to]);
  });
  for (let i = 1; i < edges.length; i++) {
    const a = edges[i - 1];
    const c = edges[i];
    if (a && c && (codeCmp(a.to, c.to) > 0 || (a.to === c.to && codeCmp(a.from, c.from) > 0))) {
      err('order', `edges.json is not sorted by to then from: ${a.from}->${a.to} before ${c.from}->${c.to}`, [a.to, c.to]);
      break;
    }
  }

  // ---- 2. matches the ladders -------------------------------------------
  let sourceNodeCount = null;
  if (data.sources && isStr(data.sources.ladders) && isStr(data.sources.draft)) {
    const src = parseSource(data.sources.ladders, data.sources.draft);
    for (const p of src.problems) err('source', p);
    if (src.families.length !== 29) err('source', `source family list has ${src.families.length} families, expected 29`);
    sourceNodeCount = 0;
    let expectedTotalEdges = 0;
    let missingKeys = new Set();
    const expectedSeedItems = new Map();
    for (const sf of src.families) {
      const fam = families[sf.number - 1];
      if (!fam) continue;
      if (fam.name !== sf.name) err('source-mismatch', `family ${fam.id}: name "${fam.name}" differs from the family list "${sf.name}"`, [fam.id]);
      const sec = src.sections[sf.number];
      if (!sec) {
        err('source-mismatch', `family ${fam.id} (${sf.name}) has no ladder section in the source`, [fam.id]);
        continue;
      }
      sourceNodeCount += sec.rows.length;
      const own = nodes.filter((n) => n.familyId === fam.id);
      if (own.length !== sec.rows.length) {
        err('source-mismatch', `family ${fam.id}: ${own.length} nodes but the source has ${sec.rows.length} rows`, [fam.id]);
      }
      const n = Math.min(own.length, sec.rows.length);
      for (let i = 0; i < n; i++) {
        const row = sec.rows[i];
        const node = own[i];
        const { name, kind } = stripName(row.name);
        if (node.level !== row.level) err('source-mismatch', `${fam.id}: node ${node.id} has level ${node.level}, source row ${i + 1} has level ${row.level}`, [node.id]);
        if (node.name !== name) err('source-mismatch', `${node.id}: name "${node.name}" differs from source "${name}"`, [node.id]);
        if (node.kind !== kind) err('source-mismatch', `${node.id}: kind "${node.kind}" differs from the source (${kind})`, [node.id]);
      }
      // same-family link counts
      let sameLinks = 0;
      let crossIntoSame = 0;
      let crossAll = 0;
      for (const row of sec.rows) {
        sameLinks += row.sameLevels;
        for (const key of row.refKeys) {
          if (!Object.prototype.hasOwnProperty.call(crossMap, key)) {
            missingKeys.add(key);
            continue;
          }
          const val = [].concat(crossMap[key]);
          for (const v of val) {
            crossAll++;
            const target = nodeById.get(v);
            if (target && target.familyId === fam.id) crossIntoSame++;
          }
        }
      }
      expectedTotalEdges += sameLinks + crossAll;
      const actualSame = edges.filter((e) => {
        const a = nodeById.get(e.from);
        const b = nodeById.get(e.to);
        return a && b && a.familyId === fam.id && b.familyId === fam.id;
      }).length;
      if (actualSame !== sameLinks + crossIntoSame) {
        err(
          'source-mismatch',
          `family ${fam.id}: ${actualSame} same-family edges, but the source has ${sameLinks} same-family links` +
            (crossIntoSame ? ` plus ${crossIntoSame} cross references that the map sends back into this family` : ''),
          [fam.id],
        );
      }
      expectedSeedItems.set(fam.id, sec.hasMistakeParagraph ? sec.seedItems : 0);
      sec.famId = fam.id;
    }
    if (missingKeys.size) err('source-mismatch', `cross references missing from cross-link-map.json: ${[...missingKeys].join(' | ')}`);
    if (nodes.filter((n) => n.kind !== 'root').length !== sourceNodeCount) {
      err('source-mismatch', `${nodes.filter((n) => n.kind !== 'root').length} non-root nodes but the source has ${sourceNodeCount} rows`);
    }
    if (edges.length !== expectedTotalEdges) {
      err('source-mismatch', `${edges.length} edges but the source and map imply ${expectedTotalEdges}`);
    }
    // seeds: family with a paragraph needs a seed; count equals number of items
    for (const [fid, items] of expectedSeedItems) {
      const have = seeds.filter((s) => s && s.familyId === fid).length;
      if (items > 0 && have === 0) err('seed-missing', `family ${fid} has a "Mistake map samples" paragraph but no seed`, [fid]);
      else if (have !== items) err('source-mismatch', `family ${fid}: ${have} mistake seeds but the source paragraph has ${items} items`, [fid]);
    }
  } else {
    warn('source', 'no source text supplied; the ladder-match checks were skipped');
  }

  // ---- 3. edges ----------------------------------------------------------
  const seenEdge = new Set();
  const goodEdges = [];
  for (const e of edges) {
    if (!e || !isStr(e.from) || !isStr(e.to)) continue;
    const a = nodeById.get(e.from);
    const b = nodeById.get(e.to);
    if (!a) err('edge-endpoint', `edge ${e.from} -> ${e.to}: "from" node does not exist`, [e.from, e.to]);
    if (!b) err('edge-endpoint', `edge ${e.from} -> ${e.to}: "to" node does not exist`, [e.from, e.to]);
    if (e.from === e.to) err('self-loop', `edge ${e.from} -> ${e.to} is a self loop`, [e.from]);
    const k = `${e.from}>${e.to}`;
    if (seenEdge.has(k)) err('duplicate-edge', `duplicate edge ${e.from} -> ${e.to}`, [e.from, e.to]);
    seenEdge.add(k);
    if (a && b && e.from !== e.to && ['hard', 'soft'].includes(e.type)) goodEdges.push(e);
  }

  // exceptions
  const rising = new Map(); // key -> exception
  const cycleEx = new Map();
  const usedEx = new Set();
  exceptions.forEach((x, i) => {
    const w = `validation-exceptions #${i + 1}`;
    if (!x || typeof x !== 'object' || !isStr(x.from) || !isStr(x.to)) return err('exception', `${w}: needs rule, from, to and reason`);
    if (!isStr(x.reason)) err('exception', `${w} (${x.from} -> ${x.to}): a reason is required`, [x.from, x.to]);
    if (x.rule !== 'rising' && x.rule !== 'cycle') return err('exception', `${w}: rule must be "rising" or "cycle"`, [x.from, x.to]);
    if (!seenEdge.has(`${x.from}>${x.to}`)) err('exception', `${w}: no edge ${x.from} -> ${x.to} exists`, [x.from, x.to]);
    (x.rule === 'rising' ? rising : cycleEx).set(`${x.from}>${x.to}`, x);
  });

  // rising rule
  for (const e of goodEdges) {
    const a = nodeById.get(e.from);
    const b = nodeById.get(e.to);
    let bad = null;
    if (a.grade > b.grade) bad = `grade ${a.grade} -> grade ${b.grade}`;
    else if (a.grade === b.grade && a.familyId !== null && a.familyId === b.familyId && !(a.order < b.order)) bad = `same family, grade ${a.grade}, order ${a.order} -> ${b.order}`;
    if (bad) {
      const ex = rising.get(`${e.from}>${e.to}`);
      if (ex) usedEx.add(ex);
      else err('rising', `rising rule broken by ${e.type} edge ${e.from} -> ${e.to} (${bad})`, [e.from, e.to]);
    }
  }

  // cycle check over all edges (hard and soft), minus cycle exceptions
  const adj = new Map();
  for (const e of goodEdges) {
    const ex = cycleEx.get(`${e.from}>${e.to}`);
    if (ex) {
      usedEx.add(ex);
      continue;
    }
    if (!adj.has(e.from)) adj.set(e.from, []);
    adj.get(e.from).push(e.to);
  }
  for (const list of adj.values()) list.sort(codeCmp);
  {
    const color = new Map();
    const stack = [];
    let found = null;
    const visit = (u) => {
      color.set(u, 1);
      stack.push(u);
      for (const v of adj.get(u) || []) {
        if (found) return;
        const c = color.get(v) || 0;
        if (c === 1) {
          found = stack.slice(stack.indexOf(v)).concat(v);
          return;
        }
        if (c === 0) visit(v);
      }
      stack.pop();
      color.set(u, 2);
    };
    for (const id of [...nodeById.keys()].sort(codeCmp)) {
      if (found) break;
      if (!color.get(id)) visit(id);
    }
    if (found) err('cycle', `the graph has a cycle: ${found.join(' -> ')}`, [...new Set(found)]);
  }
  for (const x of exceptions) {
    if (x && !usedEx.has(x) && seenEdge.has(`${x.from}>${x.to}`)) warn('exception-unused', `exception ${x.rule} ${x.from} -> ${x.to} is not needed any more`, [x.from, x.to]);
  }

  // ---- 4. orphans and reachability ---------------------------------------
  const inHard = new Map();
  const outAny = new Map();
  const outHard = new Map();
  const hardAdj = new Map();
  for (const e of goodEdges) {
    if (e.type === 'hard') {
      inHard.set(e.to, (inHard.get(e.to) || 0) + 1);
      outHard.set(e.from, (outHard.get(e.from) || 0) + 1);
      if (!hardAdj.has(e.from)) hardAdj.set(e.from, []);
      hardAdj.get(e.from).push(e.to);
    }
    outAny.set(e.from, (outAny.get(e.from) || 0) + 1);
  }
  const reach = new Set();
  {
    const queue = nodes.filter((n) => n && (n.kind === 'root' || n.kind === 'refresher')).map((n) => n.id);
    for (const q of queue) reach.add(q);
    while (queue.length) {
      const u = queue.shift();
      for (const v of hardAdj.get(u) || []) {
        if (!reach.has(v)) {
          reach.add(v);
          queue.push(v);
        }
      }
    }
  }
  for (const n of nodes) {
    if (!n || !isStr(n.id)) continue;
    if (n.kind === 'node' || n.kind === 'fixup') {
      if (!inHard.get(n.id)) err('orphan', `${n.id} has no incoming hard edge`, [n.id]);
      if (!reach.has(n.id)) err('unreachable', `${n.id} cannot be reached from any root or refresher through hard edges`, [n.id]);
    }
    if ((n.kind === 'root' || n.kind === 'refresher') && !outAny.get(n.id)) err('root-unused', `${n.kind} ${n.id} has no outgoing edge`, [n.id]);
    if (n.kind === 'fixup') {
      if (outHard.get(n.id)) err('fixup', `fix-up node ${n.id} is a hard prerequisite of another node`, [n.id]);
      else if (outAny.get(n.id)) warn('fixup', `fix-up node ${n.id} has outgoing soft edges (expected a dead end)`, [n.id]);
      if (n.onMainPath !== false) err('fixup', `fix-up node ${n.id} must have onMainPath false`, [n.id]);
    }
  }
  {
    const memo = new Map();
    const inAdj = new Map();
    for (const e of goodEdges) {
      if (e.type !== 'hard') continue;
      if (!inAdj.has(e.to)) inAdj.set(e.to, []);
      inAdj.get(e.to).push(e.from);
    }
    const reachesRoot = (id, trail) => {
      if (memo.has(id)) return memo.get(id);
      if (trail.has(id)) return false;
      const node = nodeById.get(id);
      if (node && node.kind === 'root') return true;
      trail.add(id);
      let r = false;
      for (const p of inAdj.get(id) || []) if (reachesRoot(p, trail)) r = true;
      trail.delete(id);
      memo.set(id, r);
      return r;
    };
    for (const f of families) {
      const own = nodes.filter((n) => n && n.familyId === f.id);
      if (own.length && !own.some((n) => reachesRoot(n.id, new Set()))) err('family-no-root', `no node of family ${f.id} reaches a root through hard edges`, [f.id]);
    }
  }
  const tops = nodes.filter((n) => n && n.kind === 'node' && !outAny.get(n.id)).map((n) => n.id);
  info.push(`Ladder tops (nodes nothing depends on): ${tops.length}`);
  info.push(...wrap(tops.join(' '), 100).map((l) => `  ${l}`));

  // ---- 5. mistake seeds --------------------------------------------------
  if (seeds.length === 0) err('seed-empty', 'mistake-seeds.json is empty');
  seeds.forEach((s, i) => {
    const w = `seed #${i + 1}`;
    if (!s || typeof s !== 'object') return err('seed-schema', `${w} is not an object`);
    if (!famById.has(s.familyId)) err('seed-schema', `${w}: familyId "${s.familyId}" is not a family`, [s.familyId]);
    if (!isStr(s.wrong)) err('seed-schema', `${w} (${s.familyId}): wrong must be a non-empty string`, [s.familyId]);
    if (!isStr(s.raw)) err('seed-schema', `${w} (${s.familyId}): raw must be a non-empty string`, [s.familyId]);
    if (!Array.isArray(s.reveals) || s.reveals.length === 0) return err('seed-schema', `${w} (${s.familyId}): reveals must be a non-empty array`, [s.familyId]);
    for (const id of s.reveals) {
      if (!nodeById.has(id)) err('seed-target', `${w} (${s.familyId}, "${s.wrong}"): reveals unknown node id ${id}`, [id]);
    }
  });

  // ---- gap stub report ----------------------------------------------------
  {
    const gaps = nodes.filter((n) => n && n.kind === 'root' && n.gap === true).map((n) => n.id);
    if (!data.gapReport) err('gap-report', 'gap-stubs-report.md is missing (run build.js)');
    else {
      const listed = new Set([...data.gapReport.matchAll(/^\| (ROOT-[^ ]+) \|/gm)].map((m) => m[1]));
      for (const g of gaps) if (!listed.has(g)) err('gap-report', `gap stub ${g} is not in gap-stubs-report.md`, [g]);
      for (const g of listed) if (!gaps.includes(g)) err('gap-report', `gap-stubs-report.md lists ${g}, which is not a gap stub`, [g]);
    }
  }

  // ---- 6. word roles -----------------------------------------------------
  if (roles.length !== 7) err('word-roles', `expected 7 word roles, found ${roles.length}`);
  {
    const colours = new Set();
    const marks = new Set();
    const ids = new Set();
    roles.forEach((r, i) => {
      const w = `word role #${i + 1}`;
      for (const k of ['id', 'name', 'meaning', 'example', 'colour', 'mark']) if (!r || !isStr(r[k])) err('word-roles', `${w}: "${k}" must be a non-empty string`);
      if (!r) return;
      if (isStr(r.colour) && !/^#[0-9A-Fa-f]{6}$/.test(r.colour)) err('word-roles', `${w} (${r.id}): colour "${r.colour}" is not a valid #RRGGBB hex`);
      if (isStr(r.id) && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.id)) err('word-roles', `${w}: id "${r.id}" is not kebab-case`);
      if (r.id !== 'not-useful') {
        if (!isStr(r.markColour) || !/^#[0-9A-Fa-f]{6}$/.test(r.markColour)) err('word-roles', `${w} (${r.id}): markColour must be a #RRGGBB hex`);
        else {
          for (const [bg, label] of [['#FFFFFF', 'white'], ['#FAF7F0', 'cream']]) {
            const cr = contrast(r.markColour, bg);
            if (cr < 3) err('word-roles', `${r.id}: markColour ${r.markColour} has contrast ${cr.toFixed(2)}:1 on ${label}, below the WCAG 3:1 needed for marks`);
          }
        }
      }
      const c = isStr(r.colour) ? r.colour.toUpperCase() : null;
      if (c) {
        if (colours.has(c)) err('word-roles', `duplicate colour ${c}`);
        colours.add(c);
      }
      if (isStr(r.mark)) {
        if (marks.has(r.mark)) err('word-roles', `duplicate mark "${r.mark}"`);
        marks.add(r.mark);
      }
      if (isStr(r.id)) {
        if (ids.has(r.id)) err('word-roles', `duplicate role id ${r.id}`);
        ids.add(r.id);
      }
    });
  }

  // ---- warnings: duplicate names inside a family -------------------------
  {
    const names = new Map();
    for (const n of nodes) {
      if (!n || n.kind === 'root') continue;
      const k = `${n.familyId}|${n.name}`;
      if (names.has(k)) warn('duplicate-name', `${n.familyId}: nodes ${names.get(k)} and ${n.id} have the same name "${n.name}"`, [names.get(k), n.id]);
      else names.set(k, n.id);
    }
  }

  // ---- 7. summary --------------------------------------------------------
  const countBy = (arr, f) => {
    const o = {};
    for (const x of arr) {
      const k = f(x);
      o[k] = (o[k] || 0) + 1;
    }
    return o;
  };
  const real = nodes.filter((n) => n && n.kind !== 'root');
  const summary = {
    families: families.length,
    nodes: nodes.length,
    sourceNodes: sourceNodeCount,
    nodesByFamily: countBy(real, (n) => n.familyId),
    nodesByGrade: countBy(nodes, (n) => String(n.grade)),
    nodesByKind: countBy(nodes, (n) => n.kind),
    edges: edges.length,
    edgesByType: countBy(edges, (e) => e.type),
    gapStubs: nodes.filter((n) => n && n.kind === 'root' && n.gap === true).map((n) => n.id),
    exceptionsUsed: exceptions.filter((x) => usedEx.has(x)).map((x) => ({ rule: x.rule, from: x.from, to: x.to, reason: x.reason })),
    seeds: seeds.length,
    ladderTops: tops,
  };
  return { ok: errors.length === 0, errors, warnings, info, summary };
}

function wrap(text, width) {
  const words = text.split(' ').filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > width) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

function formatReport(result) {
  const s = result.summary;
  const L = [];
  L.push('Concept brain validation');
  L.push('========================');
  L.push(`Families: ${s.families} (expected 29)`);
  L.push(`Nodes: ${s.nodes} in nodes.json; source ladders have ${s.sourceNodes === null ? 'n/a' : s.sourceNodes} rows`);
  L.push(`By kind: ${Object.entries(s.nodesByKind).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  L.push(`By grade (0 = roots, 6 = refreshers): ${Object.entries(s.nodesByGrade).sort().map(([k, v]) => `${k}: ${v}`).join(', ')}`);
  L.push(`By family: ${Object.entries(s.nodesByFamily).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  L.push(`Edges: ${s.edges} (${Object.entries(s.edgesByType).map(([k, v]) => `${k} ${v}`).join(', ')})`);
  L.push(`Mistake seeds: ${s.seeds}`);
  L.push(`Gap stubs (Grade 7+ skills missing from their family): ${s.gapStubs.length}`);
  for (const g of s.gapStubs) L.push(`  ${g}`);
  L.push(`Exceptions used: ${s.exceptionsUsed.length}`);
  for (const x of s.exceptionsUsed) L.push(`  [${x.rule}] ${x.from} -> ${x.to}: ${x.reason}`);
  for (const line of result.info) L.push(line);
  L.push('');
  L.push(`WARNINGS (${result.warnings.length})`);
  for (const w of result.warnings) L.push(`  - [${w.code}] ${w.message}`);
  L.push('');
  L.push(`ERRORS (${result.errors.length})`);
  for (const e of result.errors) L.push(`  - [${e.code}] ${e.message}`);
  L.push('');
  L.push(result.ok ? 'RESULT: OK' : 'RESULT: FAILED');
  return L.join('\n');
}

function main() {
  const json = process.argv.includes('--json');
  let result;
  try {
    result = validate(loadData(DIR));
  } catch (e) {
    result = { ok: false, errors: [{ code: 'load', message: `could not load the data: ${e.message}`, ids: [] }], warnings: [], info: [], summary: null };
    if (json) console.log(JSON.stringify(result, null, 2));
    else console.log(`ERRORS (1)\n  - [load] ${e.message}\n\nRESULT: FAILED`);
    process.exit(1);
  }
  if (json) console.log(JSON.stringify(result, null, 2));
  else console.log(formatReport(result));
  process.exit(result.ok ? 0 : 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === HERE) main();

export { validate, loadData, parseSource, formatReport };
