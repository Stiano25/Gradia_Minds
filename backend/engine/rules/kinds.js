// Per-kind rules for one step (B4 demo per kind, B5 difficulty ladders, B6 settings). Pure: no clock, no database, no LLM.
// A "kind" is a teaching way (A/B/C); a step with no ways data has one unnamed kind, stored under NO_KIND.
//
// Saved in the step's state JSON (all optional; missing means defaults, nothing here is needed for old states):
//   kinds: { [kind]: { rung, independent, wrongRun } }   rung = difficulty rung; independent = the child has had an unhinted right
//                                                         "you do" answer on this kind (its demo is not replayed); wrongRun = wrong "you do" in a row
//   activityCount: activities finished for this step (with saved items); lastSetting: the setting the last one used
import { waysForStep } from '../skillMap/index.js';

export const NO_KIND = '_';
const DEFAULT_RUNG_CAP = 3;
/** 2 wrong "you do" answers of one kind in a row bring that kind's demo / "we do" back. */
export const WRONG_YOU_DO_TO_RESTART_KIND = 2;

const isYouDo = (a) => a?.mode === 'alone' || a?.mode === 'youDo';
const isTeach = (a) => a?.mode === 'show' || a?.mode === 'demo' || a?.mode === 'try' || a?.mode === 'weDo';
const kindKey = (kind) => kind || NO_KIND;

/**
 * B4. Should kind K get a demo / "we do" again, given the answers so far in this activity?
 * answers: [{ kind, mode: 'show'|'try'|'alone' (or demo|weDo|youDo), correct }] in the order played.
 * True when the last 2 "you do" answers of K were both wrong. A demo or "we do" of K in between resets the count (so the
 * rescue is not repeated for the same two misses); other kinds' answers are ignored.
 */
export const needsDemoForKind = (answers, kind) => {
  const key = kindKey(kind);
  let wrong = 0;
  for (let i = (answers || []).length - 1; i >= 0; i--) {
    const a = answers[i];
    if (kindKey(a?.kind) !== key) continue;
    if (isTeach(a)) break;
    if (!isYouDo(a)) continue;
    if (a.correct) break;
    wrong += 1;
  }
  return wrong >= WRONG_YOU_DO_TO_RESTART_KIND;
};

/** B5. Highest rung: the number of rungs in the step's `hard` ladder (waysGrade1/2/3.js), 3 when it has none. */
export const rungCap = (step) => {
  const hard = waysForStep(step?.id)?.hard;
  return Array.isArray(hard) && hard.length ? hard.length : DEFAULT_RUNG_CAP;
};

const kindState = (state, kind) => {
  const k = state?.kinds?.[kindKey(kind)];
  return k && typeof k === 'object' ? k : {};
};

/** B5. The kind's current rung (0 when unknown). */
export const rungOf = (state, kind) => {
  const r = Number(kindState(state, kind).rung);
  return Number.isInteger(r) && r > 0 ? r : 0;
};

/** B4. True when the child already had an independent right answer on this kind (its demo is skipped on later activities). */
export const demoSeenFor = (state, kind) => kindState(state, kind).independent === true;

/**
 * Takes the items the player saved for one activity ({ way, mode: 'youDo'|'weDo'|..., correct, hinted }) and updates the kinds in the step state.
 * B5: a right "you do" answer without a hint moves the kind one rung up (capped by rungCap); a wrong one moves it one rung down (min 0).
 * B4: a right unhinted "you do" marks the kind independent; 2 wrong in a row (counted across activities) clears it so the demo returns.
 * Also counts the activity and remembers its setting (B6). Returns the same state object when there are no items.
 */
export const applyKindAnswers = (step, state, items) => {
  if (!state || !Array.isArray(items) || !items.some((i) => isYouDo(i) || isTeach(i))) return state;
  const cap = rungCap(step);
  const kinds = { ...(state.kinds && typeof state.kinds === 'object' ? state.kinds : {}) };
  for (const item of items) {
    if (!isYouDo(item)) continue;
    const key = kindKey(item.way);
    const cur = { rung: rungOf(state, item.way), independent: false, wrongRun: 0, ...kindState({ kinds }, item.way) };
    if (item.correct && !item.hinted) {
      cur.rung = Math.min(cap, cur.rung + 1);
      cur.independent = true;
      cur.wrongRun = 0;
    } else if (!item.correct) {
      cur.rung = Math.max(0, cur.rung - 1);
      cur.wrongRun = (Number(cur.wrongRun) || 0) + 1;
      if (cur.wrongRun >= WRONG_YOU_DO_TO_RESTART_KIND) cur.independent = false;
    }
    kinds[key] = cur;
  }
  return { ...state, kinds, activityCount: (Number(state.activityCount) || 0) + 1, lastSetting: settingFor(state) };
};

/**
 * B6. Settings. The first activity of a step is on a blank page (no object scene); later ones rotate baskets, drawer, shelf.
 * The setting depends only on how many activities the step has had, and is never the same as the last one.
 */
export const SETTINGS = ['blank', 'baskets', 'drawer', 'shelf'];
export const settingFor = (state, { activityCount, lastSetting } = {}) => {
  const count = Number.isInteger(activityCount) ? activityCount : Number(state?.activityCount) || 0;
  const last = lastSetting ?? state?.lastSetting;
  if (count <= 0) return SETTINGS[0];
  const scenes = SETTINGS.slice(1);
  let pick = scenes[(count - 1) % scenes.length];
  if (pick === last) pick = scenes[count % scenes.length];
  return pick;
};
