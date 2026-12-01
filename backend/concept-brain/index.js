// Concept brain: read-only query API. Loads the JSON files once; every function is pure.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));

function load(name) {
  return JSON.parse(fs.readFileSync(path.join(DIR, name), 'utf8'));
}

function deepFreeze(x) {
  if (x && typeof x === 'object' && !Object.isFrozen(x)) {
    Object.freeze(x);
    for (const k of Object.keys(x)) deepFreeze(x[k]);
  }
  return x;
}

const FAMILIES = deepFreeze(load('families.json'));
const NODES = deepFreeze(load('nodes.json'));
const EDGES = deepFreeze(load('edges.json'));
const SEEDS = deepFreeze(load('mistake-seeds.json'));
const ROLES = deepFreeze(load('word-roles.json'));

const familyById = new Map(FAMILIES.map((f) => [f.id, f]));
const nodeById = new Map(NODES.map((n) => [n.id, n]));
const incoming = new Map(); // node id -> edges where to === id
const outgoing = new Map(); // node id -> edges where from === id
for (const e of EDGES) {
  if (!incoming.has(e.to)) incoming.set(e.to, []);
  incoming.get(e.to).push(e);
  if (!outgoing.has(e.from)) outgoing.set(e.from, []);
  outgoing.get(e.from).push(e);
}

function byLevel(a, b) {
  return a.grade - b.grade || a.order - b.order || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

function getNode(id) {
  return nodeById.get(id) || null;
}

function getFamily(id) {
  return familyById.get(id) || null;
}

// Nodes of one family, sorted by grade then order (the refresher, grade 6, comes first).
function ladder(familyId) {
  return NODES.filter((n) => n.familyId === familyId).sort(byLevel);
}

// Every node in file order (nodes.json is generated already sorted). Used as the
// placeholder "school order" until Stiano adds a real school-order number.
function allNodes() {
  return NODES.slice();
}

function filterType(list, opts) {
  const type = opts && opts.type;
  return type ? list.filter((e) => e.type === type) : list.slice();
}

// Edges that point INTO this node. edge.from is the prerequisite.
function prerequisites(id, opts) {
  return filterType(incoming.get(id) || [], opts);
}

// Edges that point OUT of this node. edge.to is the dependent.
function dependents(id, opts) {
  return filterType(outgoing.get(id) || [], opts);
}

function hardPrereqIds(id) {
  return (incoming.get(id) || []).filter((e) => e.type === 'hard').map((e) => e.from);
}

// All hard prerequisites, transitively, in topological order (a node always comes after
// its own prerequisites). The node itself is not included.
function allPrerequisites(id) {
  if (!nodeById.has(id)) return [];
  const seen = new Set([id]);
  const order = [];
  const visit = (u) => {
    const parents = hardPrereqIds(u)
      .filter((p) => nodeById.has(p))
      .sort((a, b) => byLevel(nodeById.get(a), nodeById.get(b)));
    for (const p of parents) {
      if (seen.has(p)) continue;
      seen.add(p);
      visit(p);
      order.push(p);
    }
  };
  visit(id);
  return order;
}

// The hard prerequisites a learner would fall back to, nearest first (breadth first by
// number of hard steps; inside one distance the higher level comes first). Roots are included
// as the last steps; filter on node.kind if you only want ladder nodes.
function stepDownPath(id) {
  if (!nodeById.has(id)) return [];
  const seen = new Set([id]);
  const out = [];
  let layer = [id];
  while (layer.length) {
    const next = [];
    for (const u of layer) {
      for (const p of hardPrereqIds(u)) {
        if (!seen.has(p) && nodeById.has(p)) {
          seen.add(p);
          next.push(p);
        }
      }
    }
    next.sort((a, b) => byLevel(nodeById.get(b), nodeById.get(a)));
    out.push(...next);
    layer = next;
  }
  return out;
}

function mistakeSeeds(familyId) {
  return SEEDS.filter((s) => s.familyId === familyId);
}

function wordRoles() {
  return ROLES.slice();
}

export {
  getNode,
  getFamily,
  ladder,
  allNodes,
  prerequisites,
  dependents,
  allPrerequisites,
  stepDownPath,
  mistakeSeeds,
  wordRoles,
};
