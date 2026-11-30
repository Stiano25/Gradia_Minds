/**
 * Grade 7-9 next-task recommender, built on concept-brain nodes.
 *
 * Picks one node for a learner using these rules, in order, and returns the
 * first that fits:
 *   1. Continue  — a node the learner started but has not Learned.
 *   2. Fix a gap — placeholder (returns nothing until Stiano's level data exists).
 *   3. Refresh   — placeholder (returns nothing for now).
 *   4. Next new  — the first node of the learner's grade that is not Learned,
 *                  in school order, skipping nodes without a playable lesson.
 *
 * All progress is read through getNodeLevels() so that, when server-side level
 * data lands, only that function changes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { allNodes, getNode, getFamily } from '../../concept-brain/index.js';
import { parseGradeNumber } from '../../utils/complexityBands.js';
import { getNodeLevels as defaultGetNodeLevels } from './nodeLevelsService.js';

const DIR = path.dirname(fileURLToPath(import.meta.url));
// The lessons the player can actually open (written by `npm run player:export`).
const PLAYER_INDEX = path.join(
  DIR,
  '..',
  '..',
  '..',
  'frontend',
  'public',
  'player-data',
  'index.json'
);

// node id -> index in nodes.json. The placeholder "school order" sorts by this.
const nodeIndexById = new Map(allNodes().map((n, i) => [n.id, i]));

function playableNodeIds() {
  const list = JSON.parse(fs.readFileSync(PLAYER_INDEX, 'utf8'));
  return new Set((list || []).map((entry) => entry && entry.nodeId).filter(Boolean));
}

/**
 * Placeholder school order: grade first, then the node's position in nodes.json.
 * Stiano will add a real school-order number; keep this in one place so it can
 * be swapped in one line.
 */
export const sortBySchoolOrder = (nodes = []) =>
  [...nodes].sort((a, b) => {
    const byGrade = (a?.grade ?? 0) - (b?.grade ?? 0);
    if (byGrade !== 0) return byGrade;
    const ai = nodeIndexById.get(a?.id) ?? Number.MAX_SAFE_INTEGER;
    const bi = nodeIndexById.get(b?.id) ?? Number.MAX_SAFE_INTEGER;
    return ai - bi;
  });

// level 1..5 = Learned..Mastered; level 0 = started, not yet Learned.
const isLearned = (entry) => !!entry && typeof entry?.level === 'number' && entry.level >= 1;
const isStartedNotLearned = (entry) =>
  !!entry && typeof entry?.level === 'number' && entry.level < 1;

// Rule 2 — placeholder. Stiano's level data will point to the earlier node a
// learner's mistakes reveal. Returns nothing for now.
const findFixGap = async () => null;

// Rule 3 — placeholder. A node in "Needs refresh" once level data exists.
const findRefresh = async () => null;

const toResponse = (node, reason) => {
  const family = getFamily(node.familyId);
  return {
    nodeId: node.id,
    title: node.name,
    familyId: node.familyId,
    familyName: family ? family.name : null,
    grade: node.grade,
    reason,
    step: null,
    estimatedMinutes: null,
    href: `/learner/player/${node.id}`
  };
};

export const recommendNodeTask = async (learnerId, grade, options = {}) => {
  const getLevels = options.getLevels || defaultGetNodeLevels;
  const levels = await getLevels(learnerId);
  const targetGrade = parseGradeNumber(grade);
  const playable = playableNodeIds();

  // Only nodes a learner may open, of their grade, on the main path.
  const candidates = [];
  for (const id of playable) {
    const node = getNode(id);
    if (!node) continue;
    if (node.kind !== 'node' && node.kind !== 'refresher') continue;
    if (!node.onMainPath) continue;
    if (node.grade !== targetGrade) continue;
    candidates.push(node);
  }

  const ordered = sortBySchoolOrder(candidates);

  // 1. Continue a started, not-yet-Learned node.
  const started = ordered.find((n) => isStartedNotLearned(levels[n.id]));
  if (started) return toResponse(started, 'continue');

  // 2. Fix a gap.
  const gap = await findFixGap(learnerId, ordered, levels);
  if (gap) return toResponse(gap, 'fix_gap');

  // 3. Refresh.
  const refresh = await findRefresh(learnerId, ordered, levels);
  if (refresh) return toResponse(refresh, 'refresh');

  // 4. Next new.
  const nextNew = ordered.find((n) => !isLearned(levels[n.id]));
  if (nextNew) return toResponse(nextNew, 'next_new');

  return { nodeId: null, reason: 'none' };
};
