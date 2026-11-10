/**
 * Turns a child's learner data into plain words for parents.
 * Pure functions, so they can be tested without a database.
 */

export const PLAIN_WORDS = {
  mastered: 'Knows it',
  developing: 'Getting there',
  struggling: 'Needs help',
  scaffolding: 'Needs help',
  unknown: 'Not started'
};

export const BUCKET_ORDER = ['Needs help', 'Getting there', 'Knows it'];

export const plainWordsFor = (status) => PLAIN_WORDS[status] || PLAIN_WORDS.unknown;

const DAY_MS = 24 * 60 * 60 * 1000;

const prettySkill = (row) => {
  const raw = row.skillFocus || row.learningOutcomeKey || 'A skill';
  const text = String(raw).replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** One sentence a parent can read at a glance. */
export const headlineFor = ({ name, counts, activeDaysThisWeek }) => {
  const first = String(name || 'Your child').split(/\s+/)[0];
  const total = counts['Knows it'] + counts['Getting there'] + counts['Needs help'];
  if (!total) return `${first} has not started any skills yet.`;
  const parts = [];
  if (counts['Knows it']) parts.push(`knows ${counts['Knows it']} skill${counts['Knows it'] === 1 ? '' : 's'}`);
  if (counts['Getting there']) parts.push(`is getting there on ${counts['Getting there']}`);
  if (counts['Needs help']) parts.push(`needs help with ${counts['Needs help']}`);
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0];
  const days = activeDaysThisWeek
    ? ` Practised on ${activeDaysThisWeek} day${activeDaysThisWeek === 1 ? '' : 's'} this week.`
    : ' Has not practised this week.';
  return `${first} ${list}.${days}`;
};

/**
 * @param {object} args
 * @param {{id,name,grade}} args.child
 * @param {Array} args.mastery SkillMastery models
 * @param {Array} args.progress lesson_progress rows (snake_case)
 * @param {Map<string,string>} args.lessonTitles
 * @param {Date} [args.now]
 */
export const buildChildSummary = ({ child, mastery = [], progress = [], lessonTitles = new Map(), now = new Date() }) => {
  const skills = mastery
    .map((row) => ({
      skill: prettySkill(row),
      label: plainWordsFor(row.status),
      updatedAt: row.updatedAt || null
    }))
    .filter((s) => s.label !== PLAIN_WORDS.unknown);

  const counts = { 'Knows it': 0, 'Getting there': 0, 'Needs help': 0 };
  for (const s of skills) counts[s.label] += 1;

  skills.sort(
    (a, b) =>
      BUCKET_ORDER.indexOf(a.label) - BUCKET_ORDER.indexOf(b.label) ||
      a.skill.localeCompare(b.skill)
  );

  const weekAgo = now.getTime() - 7 * DAY_MS;
  const activeDays = new Set();
  for (const row of progress) {
    const t = Date.parse(row.updated_at || row.completed_at || '');
    if (Number.isFinite(t) && t >= weekAgo) activeDays.add(new Date(t).toISOString().slice(0, 10));
  }
  for (const row of mastery) {
    const t = Date.parse(row.updatedAt || '');
    if (Number.isFinite(t) && t >= weekAgo) activeDays.add(new Date(t).toISOString().slice(0, 10));
  }

  const lessons = progress
    .filter((row) => row.lesson_id)
    .map((row) => ({
      title: lessonTitles.get(row.lesson_id) || 'Lesson',
      bestScore: row.progress == null ? null : Math.round(Number(row.progress)),
      done: Boolean(row.completed),
      lastPlayed: row.updated_at || row.completed_at || null
    }))
    .sort((a, b) => String(b.lastPlayed || '').localeCompare(String(a.lastPlayed || '')))
    .slice(0, 8);

  return {
    id: child.id,
    name: child.name,
    grade: child.grade ?? null,
    headline: headlineFor({ name: child.name, counts, activeDaysThisWeek: activeDays.size }),
    counts,
    activeDaysThisWeek: activeDays.size,
    skills,
    recentLessons: lessons
  };
};
