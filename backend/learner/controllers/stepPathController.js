import { getNext, getMap, submitRound, submitReview, markWhy, StepPathError } from '../services/stepPathService.js';
import { User } from '../../models/User.js';
import { parseGradeNumber } from '../../utils/complexityBands.js';
import { mistakeClass } from '../../engine/core/mistakes.js';

const getUserId = (req) => req.user?.id || null;

const getUserGrade = async (req) => {
  if (req.user?.grade) return parseGradeNumber(req.user.grade);
  try {
    const user = await User.findById(getUserId(req), true);
    return user?.grade ? parseGradeNumber(user.grade) : null;
  } catch (error) {
    if (error.code !== '22P02') console.error('Error fetching user grade:', error.message || error);
    return null;
  }
};

// Runs a handler for a signed-in learner in grades 1-3 (the only grades with a skill map).
const withLearner = (handler) => async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    const grade = await getUserGrade(req);
    if (!grade) return res.status(400).json({ error: 'Grade not set for user' });
    if (![1, 2, 3].includes(grade)) {
      return res.status(409).json({ error: 'Step path is only for Grades 1 to 3', code: 'OUT_OF_SCOPE' });
    }
    res.json(await handler({ userId, grade, body: req.body || {}, now: Date.now() }));
  } catch (error) {
    if (error instanceof StepPathError) {
      return res.status(error.code === 'UNKNOWN_STEP' ? 404 : 400).json({ error: error.message, code: error.code });
    }
    console.error('Error in step path:', error);
    res.status(500).json({ error: 'Failed to process step path request' });
  }
};

const MAX_MS = 1800000;
const cleanMs = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(Math.min(Math.max(v, 0), MAX_MS)) : undefined);
const cleanMistakes = (v) => {
  if (!Array.isArray(v)) return undefined;
  const out = v.slice(0, 20)
    .filter((m) => m && typeof m.kind === 'string' && m.kind)
    .map((m) => {
      const o = { kind: m.kind.slice(0, 40) };
      if (typeof m.itemId === 'string' && m.itemId) o.itemId = m.itemId.slice(0, 80);
      if (typeof m.value === 'number' && Number.isFinite(m.value)) o.value = m.value;
      if (typeof m.mistake === 'string' && mistakeClass(m.mistake)) {
        o.mistake = m.mistake;
        o.mistakeClass = mistakeClass(m.mistake);
      }
      return o;
    });
  return out.length ? out : undefined;
};

const cleanWay = (v) => (v === 'A' || v === 'B' || v === 'C' ? v : undefined);

const ITEM_MODES = ['demo', 'weDo', 'youDo', 'correction', 'review', 'why'];
const cleanItems = (v) => {
  if (!Array.isArray(v)) return undefined;
  return v.slice(0, 30)
    .filter((i) => i && typeof i === 'object' && ITEM_MODES.includes(i.mode))
    .map((i) => ({
      way: cleanWay(i.way),
      mode: i.mode,
      correct: i.correct === true,
      hinted: i.hinted === true,
      options: Number.isInteger(i.options) && i.options >= 0 && i.options <= 12 ? i.options : undefined,
      interactionType: typeof i.interactionType === 'string' && i.interactionType ? i.interactionType.slice(0, 40) : undefined,
      ms: cleanMs(i.ms),
      ...(i.probe === true && typeof i.fromStep === 'string' && i.fromStep ? { probe: true, fromStep: i.fromStep.slice(0, 40) } : {})
    }));
};

const resultBody = (body) => ({
  way: cleanWay(body.way),
  stepId: String(body.stepId || ''),
  correct: body.correct === true,
  hinted: body.hinted === true,
  ms: cleanMs(body.ms),
  mistakes: cleanMistakes(body.mistakes)
});

export const getPathNext = withLearner(({ userId, grade, now }) => getNext(userId, grade, now));
export const getPathMap = withLearner(({ userId, grade, now }) => getMap(userId, grade, now));
export const postPathRound = withLearner(({ userId, grade, body, now }) => submitRound(userId, grade, { ...resultBody(body), items: cleanItems(body.items) }, now));
export const postPathReview = withLearner(({ userId, grade, body, now }) => submitReview(userId, grade, { ...resultBody(body), items: cleanItems(body.items) }, now));
export const postPathWhy = withLearner(({ userId, grade, body, now }) => markWhy(userId, { stepId: String(body.stepId || ''), correct: typeof body.correct === 'boolean' ? body.correct : undefined, ms: cleanMs(body.ms) }, grade, now));
