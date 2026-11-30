// Small parser for generated lessons (format fixed in ../FORMAT.md). Shared by validate.js and build-modules.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const LESSONS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BRAIN_DIR = path.join(LESSONS_DIR, '..');

export function loadBrain() {
  const rd = (f) => JSON.parse(fs.readFileSync(path.join(BRAIN_DIR, f), 'utf8'));
  return { nodes: rd('nodes.json'), edges: rd('edges.json') };
}

// lessons/<NODE>.md files (FORMAT.md and anything not .md excluded), sorted.
export function lessonFiles() {
  return fs.readdirSync(LESSONS_DIR).filter((f) => f.endsWith('.md') && f !== 'FORMAT.md' && f !== 'DECISIONS.md').sort();
}

export const NODE_ID_RE = /^(?:[A-Z]+-(?:\d\.\d{2}|R\.\d{2})|ROOT-[a-z0-9]+(?:-[a-z0-9]+)*)$/;

// Splits on "## " headings (not inside code fences). Lines carry their 1-based line number.
export function splitLesson(text) {
  const header = [];
  const sections = [];
  let cur = null;
  let fence = false;
  text.split(/\r?\n/).forEach((t, i) => {
    const line = { no: i + 1, text: t };
    if (/^\s*```/.test(t)) fence = !fence;
    const m = !fence && !/^\s*```/.test(t) ? /^##\s+(.+?)\s*$/.exec(t) : null;
    if (m) {
      cur = { name: m[1], no: line.no, lines: [] };
      sections.push(cur);
    } else if (cur) cur.lines.push(line);
    else header.push(line);
  });
  return { header, sections };
}

export const sectionText = (sec) => sec.lines.map((l) => l.text).join('\n');

// Table rows as {no, cells}; separator rows dropped; the header row is kept (first row).
export function tableRows(sec) {
  const rows = [];
  for (const l of sec.lines) {
    const t = l.text.trim();
    if (!t.startsWith('|')) continue;
    if (/^[\s|:-]+$/.test(t)) continue;
    const cells = t.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
    rows.push({ no: l.no, cells });
  }
  return rows;
}

const strip = (s) => s.replace(/`/g, '').trim();

// Step table rows (header row removed).
export function stepRows(sec) {
  return tableRows(sec).filter((r) => r.cells[0].toLowerCase() !== 'id').map((r) => ({
    no: r.no, id: strip(r.cells[0]), text: r.cells[1] || '', stepDown: strip(r.cells[2] || ''),
  }));
}

// "FRAC-7.01 (equivalent fractions), ROOT-x" -> tokens (parentheticals dropped, split on commas).
export function revealTokens(cell) {
  return strip(cell).replace(/\([^)]*\)/g, '').split(',').map((s) => s.trim()).filter(Boolean);
}
export const looksLikeId = (t) => NODE_ID_RE.test(t);

export function mistakeRows(nodeId, sec) {
  return tableRows(sec).filter((r) => r.cells[0].toLowerCase() !== 'id').map((r) => {
    const c = r.cells;
    let step = strip(c[3] || '');
    if (/^s\d+$/.test(step)) step = `${nodeId}/${step}`;
    let feedback = (c[5] || '').trim();
    feedback = feedback.replace(/^["“](.*)["”]$/s, '$1').trim();
    return { no: r.no, id: strip(c[0]), wrong: c[1] || '', did: c[2] || '', step, revealCell: c[4] || '', feedback, cols: c.length };
  });
}

export function sumsLines(sec) {
  const out = [];
  let open = false;
  let isSums = false;
  for (const l of sec.lines) {
    const m = /^\s*```(\w*)/.exec(l.text);
    if (m) {
      if (!open) { open = true; isSums = m[1] === 'sums'; } else { open = false; isSums = false; }
      continue;
    }
    if (open && isSums) out.push(l);
  }
  return out;
}
