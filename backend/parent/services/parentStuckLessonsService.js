// The child's actual mistakes behind each gap the Grade 7-9 weekly report names.
// Read only: it never creates a weekly action or writes anything.

import { effectiveAnswerTime, firstTryRows } from '../../learner/services/masteryLogic.js';
import { parseGradeNumber } from '../../utils/complexityBands.js';
import { getNodeParentReport } from './nodeParentReportService.js';
import { linkedChild } from './parentWeeklyReportService.js';

const PAGE_SIZE = 1000;
const MAX_MISTAKES = 3;
const MAX_EXAMPLES = 5;
const COLUMNS =
  'id,session_id,node_id,question_id,question_prompt,typed_answer,phase,slot,band,is_word_question,result,slip,mistake_id,failing_step_id,round_number,answered_at,received_at';

const loadAnswers = async (db, learnerId) => {
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await db
      .from('learner_node_answers')
      .select(COLUMNS)
      .eq('learner_id', learnerId)
      .order('answered_at', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
};

const mistakesFor = (firstTries) => {
  const byId = new Map();
  for (const row of firstTries) {
    if (row.result !== 'wrong' || !row.mistake_id) continue;
    if (!byId.has(row.mistake_id)) byId.set(row.mistake_id, []);
    byId.get(row.mistake_id).push(row);
  }
  return [...byId.entries()]
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .slice(0, MAX_MISTAKES)
    .map(([mistakeId, rows]) => ({
      mistakeId,
      count: rows.length,
      examples: rows
        .slice()
        .sort((a, b) => effectiveAnswerTime(b) - effectiveAnswerTime(a))
        .slice(0, MAX_EXAMPLES)
        .map((row) => ({
          questionId: row.question_id,
          prompt: row.question_prompt,
          typedAnswer: row.typed_answer,
          failingStepId: row.failing_step_id ?? null
        }))
    }));
};

export const getChildStuckLessons = async (parentId, childId, { db, findUser, now = new Date() } = {}) => {
  const linked = await linkedChild(parentId, childId, { db, findUser });
  const gradeNumber = parseGradeNumber(linked.child.grade);
  if (!(gradeNumber >= 7 && gradeNumber <= 9)) return { lessons: [] };

  const rows = await loadAnswers(linked.db, childId);
  const report = await getNodeParentReport(childId, { now, loadAnswers: async () => rows });
  const firstTries = firstTryRows(rows);
  const seen = new Set();
  const lessons = [];
  for (const { title, nodeId } of report.gapSources || []) {
    // The parent screen lists each gap name once. When two lessons lead to the same
    // name, keep the first one that has mistakes to show.
    if (seen.has(title)) continue;
    const own = firstTries.filter((row) => row.node_id === nodeId);
    const mistakes = mistakesFor(own);
    if (!mistakes.length) continue;
    seen.add(title);
    lessons.push({ title, nodeId, tries: { total: own.length }, mistakes });
  }
  return { lessons };
};
