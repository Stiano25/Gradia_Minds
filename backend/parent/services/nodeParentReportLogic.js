// Pure logic for the Grade 7-9 parent weekly report. No database, no clock:
// `now` and `weekStart` are passed in. It turns saved learner_node_answers rows
// into the report shape, reusing computeNodeSummaries so no mastery rule is
// duplicated here.
//
// Nothing in the returned shape carries a level number, an estimate, a count of
// answers, a score or any check-schedule date (the schedule is secret). Only
// `latestActivityAt` carries a date, as the report already does today. The one
// count it does carry is `slips` per lesson: how many "So close" answers were a
// sign slip and how many a rounding slip.

import { computeNodeSummaries, effectiveAnswerTime, firstTryScores } from '../../learner/services/masteryLogic.js';
import { getNode, getFamily } from '../../concept-brain/index.js';
import { nairobiDateKey } from './parentWeeklyReportLogic.js';
import { swahiliFamilyLabel } from './parentWeeklyReportShape.js';
import { findGapTarget } from '../../learner/services/gapTarget.js';
import { playableNodeIds, sortBySchoolOrder } from '../../learner/services/nodeRecommenderService.js';
import { masteryConfig } from '../../config/mastery.js';
import { parentReportMasteryConfig } from '../../config/parentReportMastery.js';
import mistakePrereqs from '../../learner/data/mistake-prereqs.json' with { type: 'json' };

const toMs = (value) => (value instanceof Date ? value.getTime() : new Date(value).getTime());

// Plain word for the "See more" report. Needs refresh wins over the level number.
const stageFor = (summary) => {
  if (summary && summary.needsRefresh) return 'needs_refresh';
  const level = summary && typeof summary.level === 'number' ? summary.level : 0;
  switch (level) {
    case 0: return 'started';
    case 1: return 'learned';
    case 2: return 'remembering';
    case 3: return 'holding';
    case 4: return 'strong';
    default: return 'mastered';
  }
};

const familyNameOf = (node) => {
  const family = getFamily(node.familyId);
  return family ? family.name : node.familyId;
};

// A "So close" answer (result 'close') is a miss for mastery, but a parent wants
// the detail: which small slip keeps coming back. Only the two kinds the report
// names are counted apart; any other slip ('places'), a null slip or a missing
// slip adds to the total only.
const emptySlips = () => ({ sign: 0, rounding: 0, total: 0 });

// Slips per node, over every saved close answer for that node (all time, like
// `stage`), whatever the slot.
function countSlipsByNode(rows) {
  const byNode = new Map();
  for (const row of rows) {
    if (row.result !== 'close') continue;
    let slips = byNode.get(row.node_id);
    if (!slips) {
      slips = emptySlips();
      byNode.set(row.node_id, slips);
    }
    slips.total += 1;
    if (row.slip === 'sign') slips.sign += 1;
    else if (row.slip === 'rounding') slips.rounding += 1;
  }
  return byNode;
}

export function buildNodeParentReport(
  rows,
  { now, weekStart, config = parentReportMasteryConfig, mastery = masteryConfig } = {}
) {
  const nowMs = toMs(now);
  const weekStartMs = toMs(weekStart);

  const summaries = computeNodeSummaries(rows || [], { now, config: mastery });
  const hasData = Object.keys(summaries).length > 0;
  const slipsByNode = countSlipsByNode(rows || []);
  const scoresByNode = firstTryScores(rows || []);
  // Same percentage the learner's Recent scores chart shows for a lesson.
  const isLowScore = (nodeId) => {
    const score = scoresByNode.get(nodeId);
    return Boolean(score && score.total > 0 &&
      Math.round((score.correct / score.total) * 100) < config.lowScorePercent);
  };

  // This week: any saved answer counts as a practice day; only node and review
  // answers mark a node as "worked on" (probes never do).
  const practiceDays = new Set();
  // A round is one sitting of 5 questions: count each (lesson, round number, day) once.
  const roundKeys = new Set();
  const workedOn = new Map(); // nodeId -> latest effective time (ms) this week
  for (const row of rows || []) {
    const t = effectiveAnswerTime(row);
    if (t < weekStartMs || t > nowMs) continue;
    practiceDays.add(nairobiDateKey(new Date(t)));
    if (row.slot === 'node' && row.round_number != null) {
      roundKeys.add(`${row.node_id}|${row.round_number}|${nairobiDateKey(new Date(t))}`);
    }
    if (row.slot === 'node' || row.slot === 'review') {
      const prev = workedOn.get(row.node_id);
      if (prev === undefined || t > prev) workedOn.set(row.node_id, t);
    }
  }

  const isPlayable = (id) => playableNodeIds.has(id);

  const workedNodes = [];
  for (const [nodeId, latestMs] of workedOn) {
    const node = getNode(nodeId);
    if (!node) continue;
    const summary = summaries[nodeId] || {
      level: 0,
      needsRefresh: false,
      stuck: false,
      nextCheckAt: null,
      recentMistakes: []
    };
    workedNodes.push({ node, summary, latestMs });
  }
  const entryByNodeId = new Map(workedNodes.map((entry) => [entry.node.id, entry]));
  const orderedNodes = sortBySchoolOrder(workedNodes.map((entry) => entry.node));

  // Group worked-on nodes by family, in school order inside each family.
  const familyMap = new Map();
  for (const node of orderedNodes) {
    const entry = entryByNodeId.get(node.id);
    const familyId = node.familyId;
    if (!familyMap.has(familyId)) {
      const familyName = familyNameOf(node);
      familyMap.set(familyId, {
        familyId,
        familyName,
        familyNameSw: swahiliFamilyLabel(familyId, familyName),
        nodes: []
      });
    }
    familyMap.get(familyId).nodes.push(entry);
  }

  const families = [];
  const lessons = [];
  // For each gap name listed: the worked-on lesson whose answers put it there.
  const gapSources = [];
  for (const family of familyMap.values()) {
    const entries = family.nodes;
    const latestMs = Math.max(...entries.map((entry) => entry.latestMs));
    // A low score only blocks "on track": a lesson that would have counted as on track
    // becomes a gap instead. A lesson with too little evidence stays "not enough data".
    const isGapEntry = (entry) => entry.summary.stuck || entry.summary.needsRefresh ||
      ((entry.summary.level ?? 0) >= config.onTrackMinLevel && isLowScore(entry.node.id));
    const hasGap = entries.some(isGapEntry);
    const hasOnTrack = entries.some((entry) => (entry.summary.level ?? 0) >= config.onTrackMinLevel);
    const status = hasGap ? 'likely_gap' : hasOnTrack ? 'on_track' : 'not_enough_data';

    const gapSkills = [];
    const gapNodes = entries.filter(isGapEntry);
    for (const entry of gapNodes) {
      if (gapSkills.length >= config.gapMaxListed) break;
      // Only a stuck lesson follows its gap target; a Needs-refresh lesson is
      // refreshed as itself, so the report names the lesson itself.
      let title = entry.node.name;
      if (entry.summary.stuck) {
        const targetId = findGapTarget(entry.node.id, { summaries, isPlayable, mistakePrereqs });
        const targetNode = targetId ? getNode(targetId) : null;
        if (targetNode) title = targetNode.name;
      }
      if (!gapSkills.includes(title)) {
        gapSkills.push(title);
        gapSources.push({ title, nodeId: entry.node.id });
      }
    }

    families.push({
      familyId: family.familyId,
      familyName: family.familyName,
      familyNameSw: family.familyNameSw,
      status,
      gapSkills,
      latestActivityAt: new Date(latestMs).toISOString()
    });

    for (const entry of entries) {
      lessons.push({
        familyId: family.familyId,
        nodeId: entry.node.id,
        title: entry.node.name,
        stage: stageFor(entry.summary),
        slips: slipsByNode.get(entry.node.id) || emptySlips()
      });
    }
  }
  families.sort((a, b) => b.latestActivityAt.localeCompare(a.latestActivityAt));

  // The highlighted parent action comes from the gap the app is working on:
  // the target of the first stuck node (school order), or the stuck node itself
  // when it has no target, else the first Needs refresh node, else the most
  // recently worked-on node.
  let focus = null;
  const firstStuck = orderedNodes.find((node) => entryByNodeId.get(node.id).summary.stuck);
  if (firstStuck) {
    const targetId = findGapTarget(firstStuck.id, { summaries, isPlayable, mistakePrereqs });
    const targetNode = targetId ? getNode(targetId) : null;
    const focusNode = targetNode || firstStuck;
    focus = {
      kind: 'outcome',
      key: focusNode.id,
      name: focusNode.name,
      isGap: true,
      familyId: focusNode.familyId,
      familyName: familyNameOf(focusNode)
    };
  }
  if (!focus) {
    const firstRefresh = orderedNodes.find((node) => entryByNodeId.get(node.id).summary.needsRefresh);
    if (firstRefresh) {
      focus = {
        kind: 'outcome',
        key: firstRefresh.id,
        name: firstRefresh.name,
        isGap: true,
        familyId: firstRefresh.familyId,
        familyName: familyNameOf(firstRefresh)
      };
    }
  }
  if (!focus) {
    const latest = workedNodes.slice().sort((a, b) => b.latestMs - a.latestMs)[0];
    if (latest) {
      focus = {
        kind: 'outcome',
        key: latest.node.id,
        name: latest.node.name,
        isGap: false,
        familyId: latest.node.familyId,
        familyName: familyNameOf(latest.node)
      };
    }
  }

  return {
    hasData,
    practiceDays: practiceDays.size,
    roundsThisWeek: roundKeys.size,
    families,
    lessons,
    gapSources,
    focus
  };
}

