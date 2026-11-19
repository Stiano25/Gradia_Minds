// Rich admin analytics. Pure: rows in, charts-ready data out (no database, no clock except `now`).
// No child names ever leave this module: learners are labelled "Child 1", "Child 2"... in a stable order.
import { computeStepState, isFinishedState, STEP_STATES } from '../../engine/rules/bktState.js';
import { updateAfterObservation, BKT_DEFAULTS } from '../../utils/bkt.js';

const DAY = 86400000;
const NAIROBI_OFFSET_H = 3;
const WHY_KEY = /^step:([^:]+):why$/;
const STEP_KEY = /^step:([^:]+)$/;
const round = (n, d = 2) => (Number.isFinite(n) ? Number(n.toFixed(d)) : null);
const pct = (a, b) => (b > 0 ? round((a / b) * 100, 1) : null);
const median = (xs) => {
  const v = xs.filter(Number.isFinite).sort((a, b) => a - b);
  if (!v.length) return null;
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
};
const dayKey = (t) => new Date(t).toISOString().slice(0, 10);
const weekStart = (t) => {
  const d = new Date(t);
  const diff = (d.getUTCDay() + 6) % 7;
  return dayKey(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - diff));
};
const T = (a) => Date.parse(a.createdAt) || 0;

/** What the database does not hold yet, so charts cannot be filtered by it. Shown on the page, never invented. */
export const MISSING_FIELDS = [
  { field: 'school', note: 'Learners have no school field yet. Add one to filter and brand reports per school.' },
  { field: 'class', note: 'Learners have no class or stream field yet.' },
  { field: 'county', note: 'Learners have no county field yet.' },
  { field: 'parentPhases', note: 'Parent help is read from the "assisted" flag on answers; separate parent phases are not stored.' },
  { field: 'whyWrong', note: 'Wrong "why" answers are not saved, so knowing-why shows reach, not accuracy.' }
];

/**
 * input: { learners:[{id,grade}], attempts:[row], mastery:[{userId,learningOutcomeKey,bktPKnow}], steps:[{id,grade,subStrand,childTitle,title}],
 *          now, filters:{grade, days} }
 */
export const buildInsights = ({ learners, attempts, mastery, steps, now = Date.now(), filters = {} }) => {
  const gradeF = filters.grade ? String(filters.grade) : null;
  const days = filters.days ? Number(filters.days) : null;
  const since = days ? now - days * DAY : 0;
  const pool = learners.filter((l) => !gradeF || String(l.grade ?? '').replace(/\D/g, '') === gradeF);
  const label = new Map(pool.map((l, i) => [l.id, `Child ${i + 1}`]));
  const stepById = new Map(steps.map((s) => [s.id, s]));
  const pKnow = new Map(mastery.map((m) => [`${m.userId}|${m.learningOutcomeKey}`, Number(m.bktPKnow)]));

  const rows = attempts
    .filter((a) => label.has(a.userId) && T(a) >= since && T(a) <= now)
    .sort((a, b) => T(a) - T(b));
  const stepRows = rows.filter((a) => STEP_KEY.test(a.learningOutcomeKey || ''));
  const whyRows = rows.filter((a) => WHY_KEY.test(a.learningOutcomeKey || ''));

  // ---- per learner-step state ----
  const pairs = new Map(); // "uid|stepKey" -> attempts
  for (const a of stepRows) {
    const k = `${a.userId}|${a.learningOutcomeKey}`;
    if (!pairs.has(k)) pairs.set(k, []);
    pairs.get(k).push(a);
  }
  const whyPairs = new Set(whyRows.map((a) => `${a.userId}|step:${a.learningOutcomeKey.match(WHY_KEY)[1]}`));
  const pairInfo = [];
  for (const [k, list] of pairs) {
    const [uid, key] = k.split('|');
    const stepId = key.match(STEP_KEY)[1];
    const p = pKnow.get(k);
    const res = computeStepState({ pKnow: p, attempts: list });
    const indep = list.filter((a) => a.independent === true);
    pairInfo.push({
      uid, stepId, key, list, indep, pKnow: p,
      state: res.available ? res.state : null,
      finished: res.available && isFinishedState(res.state),
      knowsWhy: whyPairs.has(k),
      first: T(list[0]), last: T(list[list.length - 1])
    });
  }

  // ---- 1 learning ----
  const perStep = new Map();
  for (const p of pairInfo) {
    const s = perStep.get(p.stepId) || { stepId: p.stepId, learners: 0, finished: 0, stuck: 0, answers: 0, correct: 0, finishAnswers: [], finishDays: [] };
    s.learners += 1;
    if (p.finished) {
      s.finished += 1;
      s.finishAnswers.push(p.indep.length);
      s.finishDays.push(Math.max(1, Math.round((p.last - p.first) / DAY) + 1));
    }
    if (p.state === 'Stuck' || p.state === 'Struggling') s.stuck += 1;
    s.answers += p.indep.length;
    s.correct += p.indep.filter((a) => a.correct === true).length;
    perStep.set(p.stepId, s);
  }
  const stepTable = [...perStep.values()].map((s) => {
    const meta = stepById.get(s.stepId) || {};
    return {
      stepId: s.stepId, name: meta.childTitle || meta.title || s.stepId, grade: meta.grade ?? null,
      learners: s.learners, finished: s.finished, masteryRate: pct(s.finished, s.learners),
      stuck: s.stuck, stuckRate: pct(s.stuck, s.learners), accuracy: pct(s.correct, s.answers),
      medianAnswersToFinish: median(s.finishAnswers), medianDaysToFinish: median(s.finishDays)
    };
  });
  const stateCounts = Object.fromEntries(STEP_STATES.map((n) => [n, 0]));
  for (const p of pairInfo) if (p.state) stateCounts[p.state] += 1;
  const hotspots = stepTable
    .filter((s) => s.learners >= 2 && (s.stuck > 0 || (s.accuracy !== null && s.accuracy < 60)))
    .sort((a, b) => (b.stuckRate ?? 0) - (a.stuckRate ?? 0) || (a.accuracy ?? 100) - (b.accuracy ?? 100))
    .slice(0, 10);
  const learning = {
    stateCounts, steps: stepTable.sort((a, b) => (b.learners - a.learners)).slice(0, 40), hotspots,
    medianDaysToFinish: median(stepTable.map((s) => s.medianDaysToFinish)),
    medianAnswersToFinish: median(stepTable.map((s) => s.medianAnswersToFinish))
  };

  // ---- 2 BKT probabilities and forecast ----
  const bins = Array.from({ length: 10 }, (_, i) => ({ bin: `${i * 10}-${i * 10 + 10}%`, pairs: 0 }));
  for (const p of pairInfo) if (Number.isFinite(p.pKnow)) bins[Math.min(9, Math.floor(p.pKnow * 10))].pairs += 1;
  const byLearner = new Map();
  for (const p of pairInfo) {
    const l = byLearner.get(p.uid) || { uid: p.uid, ps: [], finished: 0, started: 0, first: p.first, last: p.last };
    l.started += 1;
    if (p.finished) l.finished += 1;
    if (Number.isFinite(p.pKnow)) l.ps.push(p.pKnow);
    l.first = Math.min(l.first, p.first);
    l.last = Math.max(l.last, p.last);
    byLearner.set(p.uid, l);
  }
  const learnerTable = [...byLearner.values()].map((l) => ({
    child: label.get(l.uid),
    avgPKnow: l.ps.length ? round(l.ps.reduce((a, b) => a + b, 0) / l.ps.length, 2) : null,
    stepsStarted: l.started, stepsFinished: l.finished,
    activeSpanDays: Math.max(1, Math.round((l.last - l.first) / DAY) + 1)
  })).sort((a, b) => (b.avgPKnow ?? 0) - (a.avgPKnow ?? 0));
  // Forecast: per grade and sub-strand, steps left / class pace (finished steps per child per week).
  const finishedByLearnerStep = new Set(pairInfo.filter((p) => p.finished).map((p) => `${p.uid}|${p.stepId}`));
  const groups = new Map();
  for (const s of steps) {
    const g = groups.get(`${s.grade}|${s.subStrand}`) || { grade: s.grade, subStrand: s.subStrand, ids: [] };
    g.ids.push(s.id);
    groups.set(`${s.grade}|${s.subStrand}`, g);
  }
  const forecast = [];
  for (const g of groups.values()) {
    const kids = [...byLearner.values()].filter((l) => g.ids.some((id) => pairs.has(`${l.uid}|step:${id}`)));
    if (!kids.length) continue;
    const doneAvg = kids.reduce((n, l) => n + g.ids.filter((id) => finishedByLearnerStep.has(`${l.uid}|${id}`)).length, 0) / kids.length;
    const weeks = median(kids.map((l) => Math.max(1, (l.last - l.first) / (7 * DAY))));
    const pace = weeks ? doneAvg / weeks : 0;
    const left = Math.max(0, g.ids.length - doneAvg);
    const wk = pace > 0 ? left / pace : null;
    forecast.push({
      grade: g.grade, subStrand: g.subStrand, steps: g.ids.length, children: kids.length,
      avgStepsFinished: round(doneAvg, 1), stepsPerWeek: round(pace, 2),
      weeksToFinish: wk === null ? null : round(wk, 1),
      probFinishIn4Weeks: wk === null ? null : round(Math.min(0.99, Math.max(0.01, 1 / (1 + Math.exp((wk - 4) / (1 + wk * 0.25))))), 2),
      confidence: kids.length >= 10 ? 'higher' : kids.length >= 4 ? 'medium' : 'low'
    });
  }
  const bkt = { histogram: bins, learners: learnerTable.slice(0, 60), forecast: forecast.sort((a, b) => a.grade - b.grade) };

  // ---- 3 can-do vs knows-why ----
  const quad = { doesAndWhy: 0, doesNoWhy: 0, whyNotDoes: 0, neither: 0 };
  for (const p of pairInfo) {
    if (p.finished && p.knowsWhy) quad.doesAndWhy += 1;
    else if (p.finished) quad.doesNoWhy += 1;
    else if (p.knowsWhy) quad.whyNotDoes += 1;
    else quad.neither += 1;
  }
  const whyByStep = new Map();
  for (const p of pairInfo) {
    const w = whyByStep.get(p.stepId) || { stepId: p.stepId, learners: 0, finished: 0, why: 0 };
    w.learners += 1;
    if (p.finished) w.finished += 1;
    if (p.knowsWhy) w.why += 1;
    whyByStep.set(p.stepId, w);
  }
  const understanding = {
    quadrants: quad,
    byStep: [...whyByStep.values()].filter((w) => w.finished >= 1).map((w) => ({
      stepId: w.stepId, name: stepById.get(w.stepId)?.childTitle || w.stepId,
      canDoPct: pct(w.finished, w.learners), knowsWhyPct: pct(w.why, w.learners)
    })).slice(0, 20)
  };

  // ---- 4 retention ----
  const buckets = [
    { name: 'Same day', min: 0, max: 0 },
    { name: 'After a day', min: 1, max: 3 },
    { name: 'After a week', min: 6, max: 13 },
    { name: 'After a month', min: 28, max: 9999 }
  ].map((b) => ({ ...b, n: 0, correct: 0, kids: new Set() }));
  for (const p of pairInfo) {
    if (!p.finished || !p.indep.length) continue;
    const firstDay = Date.parse(p.indep[0].evidenceDay || dayKey(T(p.indep[0])));
    for (const a of p.indep) {
      const gap = Math.round((Date.parse(a.evidenceDay || dayKey(T(a))) - firstDay) / DAY);
      const b = buckets.find((x) => gap >= x.min && gap <= x.max);
      if (!b) continue;
      b.n += 1;
      if (a.correct === true) b.correct += 1;
      b.kids.add(p.uid);
    }
  }
  const retention = buckets.map((b) => ({ name: b.name, answers: b.n, children: b.kids.size, accuracy: pct(b.correct, b.n) }));

  // ---- 5 engagement ----
  const perDay = new Map();
  const hours = Array.from({ length: 24 }, (_, h) => ({ hour: `${String(h).padStart(2, '0')}:00`, answers: 0 }));
  for (const a of rows) {
    const d = dayKey(T(a));
    const e = perDay.get(d) || { day: d, kids: new Set(), answers: 0 };
    e.kids.add(a.userId);
    e.answers += 1;
    perDay.set(d, e);
    hours[(new Date(T(a)).getUTCHours() + NAIROBI_OFFSET_H) % 24].answers += 1;
  }
  const activeByDay = [...perDay.values()].sort((a, b) => a.day.localeCompare(b.day)).map((e) => ({ day: e.day, activeChildren: e.kids.size, answers: e.answers }));
  // Sessions: a gap over 30 minutes starts a new one.
  const sessions = [];
  const lastSeen = new Map();
  for (const a of rows) {
    const cur = lastSeen.get(a.userId);
    if (cur && T(a) - cur.end <= 30 * 60000) { cur.end = T(a); cur.n += 1; }
    else { const s = { uid: a.userId, start: T(a), end: T(a), n: 1 }; sessions.push(s); lastSeen.set(a.userId, s); }
  }
  const lenMin = sessions.filter((s) => s.n >= 2).map((s) => Math.max(1, (s.end - s.start) / 60000));
  const withAnswers = new Set(stepRows.map((a) => a.userId));
  const engagement = {
    activeByDay, hours, sessions: sessions.length,
    medianSessionMinutes: round(median(lenMin), 1),
    childrenWithActivity: withAnswers.size, childrenTotal: pool.length,
    childrenFinishedAStep: new Set(pairInfo.filter((p) => p.finished).map((p) => p.uid)).size,
    completionPct: pct(pairInfo.filter((p) => p.finished).length, pairInfo.length)
  };

  // ---- 6 parent help before/after ----
  let bn = 0, bc = 0, an = 0, ac = 0, steps6 = 0, assistedCount = 0;
  for (const p of pairInfo) {
    const firstHelp = p.list.findIndex((a) => a.assisted === true);
    assistedCount += p.list.filter((a) => a.assisted === true).length;
    if (firstHelp < 0) continue;
    const before = p.list.slice(0, firstHelp).filter((a) => a.independent === true);
    const after = p.list.slice(firstHelp).filter((a) => a.independent === true);
    if (!before.length || !after.length) continue;
    steps6 += 1;
    bn += before.length; bc += before.filter((a) => a.correct === true).length;
    an += after.length; ac += after.filter((a) => a.correct === true).length;
  }
  const parentHelp = {
    pairsWithHelp: steps6, assistedAnswers: assistedCount,
    before: { answers: bn, accuracy: pct(bc, bn) }, after: { answers: an, accuracy: pct(ac, an) }
  };

  // ---- 7 trend over time ----
  const weeks = new Map();
  for (const a of stepRows) {
    const w = weekStart(T(a));
    const e = weeks.get(w) || { week: w, kids: new Set(), n: 0, c: 0 };
    e.kids.add(a.userId);
    if (a.independent === true) { e.n += 1; if (a.correct === true) e.c += 1; }
    weeks.set(w, e);
  }
  const trend = [...weeks.values()].sort((a, b) => a.week.localeCompare(b.week)).map((e) => ({ week: e.week, activeChildren: e.kids.size, accuracy: pct(e.c, e.n) }));
  const gradeCount = {};
  for (const l of learners) { const g = String(l.grade ?? 'Unknown'); gradeCount[g] = (gradeCount[g] || 0) + 1; }

  return {
    generatedAt: new Date(now).toISOString(),
    filters: { grade: gradeF, days },
    availableGrades: Object.keys(gradeCount).sort(),
    totals: { children: pool.length, answers: stepRows.length, independentAnswers: stepRows.filter((a) => a.independent === true).length, stepsTracked: pairInfo.length },
    learning, bkt, understanding, retention, engagement, parentHelp, trend,
    missingFields: MISSING_FIELDS
  };
};

// ---------- clearly-labelled demo data (same pipeline as real data, so the charts behave the same) ----------
const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

export const buildDemoInputs = ({ steps, now = Date.now(), children = 90, days = 75 }) => {
  const r = rng(20261119);
  const learners = [];
  const attempts = [];
  const mastery = [];
  const bySubStrand = (g) => steps.filter((s) => s.grade === g).slice(0, 18);
  for (let i = 0; i < children; i++) {
    const grade = 1 + (i % 3);
    const id = `demo-${i}`;
    learners.push({ id, grade: String(grade) });
    const ability = 0.25 + r() * 0.65;
    const start = now - Math.floor(r() * days) * DAY;
    const prefersEvening = r() < 0.55;
    let t = start;
    const myStepsList = bySubStrand(grade);
    for (const s of myStepsList) {
      if (t > now) break;
      const hard = 0.12 * (s.id.length % 5);
      const pRight = Math.min(0.97, Math.max(0.15, ability - hard + 0.33));
      const helpAt = r() < 0.25 ? 3 : -1;
      let p = BKT_DEFAULTS.pL0 ?? 0.15;
      const n = 6 + Math.floor(r() * 10);
      const key = `step:${s.id}`;
      let hit = 0;
      for (let k = 0; k < n; k++) {
        const hour = prefersEvening ? 16 + Math.floor(r() * 5) : 7 + Math.floor(r() * 9);
        const base = new Date(t); base.setUTCHours(hour - NAIROBI_OFFSET_H, Math.floor(r() * 50), 0, 0);
        const ts = base.getTime() + k * 40000;
        if (ts > now) break;
        const assisted = helpAt >= 0 && k >= helpAt && k < helpAt + 3;
        const correct = r() < (assisted ? Math.min(0.98, pRight + 0.2) : pRight + k * 0.015 + (helpAt >= 0 && k >= helpAt + 3 ? 0.14 : 0) - (helpAt >= 0 && k < helpAt ? 0.12 : 0));
        if (!assisted) p = updateAfterObservation(p, correct, BKT_DEFAULTS);
        if (correct) hit += 1;
        attempts.push({ userId: id, learningOutcomeKey: key, correct, independent: !assisted, assisted, hintUsed: false, phase: 'main',
          interactionType: ['drag', 'tap', 'type'][k % 3], evidenceDay: dayKey(ts), createdAt: new Date(ts).toISOString() });
      }
      mastery.push({ userId: id, learningOutcomeKey: key, bktPKnow: p });
      if (hit / n > 0.6 && r() < 0.8) {
        const ts = t + 3600000;
        if (ts <= now) attempts.push({ userId: id, learningOutcomeKey: `${key}:why`, correct: true, independent: true, assisted: false, phase: 'main', evidenceDay: dayKey(ts), createdAt: new Date(ts).toISOString() });
      }
      // Some children come back later: retention evidence.
      for (const gap of [1, 7, 30]) {
        if (r() < 0.35 && t + gap * DAY < now) {
          const ts = t + gap * DAY + 3600000;
          const forget = gap === 1 ? 0.04 : gap === 7 ? 0.1 : 0.18;
          attempts.push({ userId: id, learningOutcomeKey: key, correct: r() < Math.max(0.2, pRight - forget), independent: true, assisted: false, phase: 'main', evidenceDay: dayKey(ts), createdAt: new Date(ts).toISOString() });
        }
      }
      t += (1 + Math.floor(r() * 3)) * DAY;
    }
  }
  return { learners, attempts, mastery };
};
