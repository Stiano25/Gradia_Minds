/**
 * Canonical learner interaction types. Keep in sync with
 * frontend/src/lib/interactionTypes.ts.
 *
 * Part 2 shipped multiple_choice only. Part 7 adds drag_to_target.
 * numeric_entry is the scalar keypad for bare computation.
 */
export const DEFAULT_INTERACTION_TYPE = 'multiple_choice';

export const INTERACTION_TYPES = Object.freeze([
  'multiple_choice',
  'drag_to_target',
  'numeric_entry',
  'matching_pairs',
  'odd_one_out'
]);

const LEGACY_TYPE_MAP = Object.freeze({
  'multiple-choice': 'multiple_choice',
  multiple_choice: 'multiple_choice',
  multiplechoice: 'multiple_choice',
  'drag-to-target': 'drag_to_target',
  drag_to_target: 'drag_to_target',
  dragtotarget: 'drag_to_target',
  'numeric-entry': 'numeric_entry',
  numeric_entry: 'numeric_entry',
  numericentry: 'numeric_entry',
  free_response: 'numeric_entry',
  'free-response': 'numeric_entry',
  matching_pairs: 'matching_pairs',
  'matching-pairs': 'matching_pairs',
  matchingpairs: 'matching_pairs',
  odd_one_out: 'odd_one_out',
  'odd-one-out': 'odd_one_out',
  oddoneout: 'odd_one_out'
});

export const resolveInteractionType = (value) => {
  const raw = String(value || '')
    .trim()
    .toLowerCase();
  if (LEGACY_TYPE_MAP[raw]) return LEGACY_TYPE_MAP[raw];
  if (INTERACTION_TYPES.includes(raw)) return raw;
  return DEFAULT_INTERACTION_TYPE;
};

const numericValues = (question = {}) => {
  const values = [];
  const add = (value) => {
    if (Array.isArray(value)) value.forEach(add);
    else if (Number.isFinite(Number(value))) values.push(Math.abs(Number(value)));
  };
  add(question.params?.a);
  add(question.params?.b);
  add(question.params?.target);
  add(question.params?.objectPool);
  add(question.constraints?.target);
  add(question.constraints?.a);
  add(question.constraints?.b);
  add(question.params?.min);
  add(question.params?.max);
  return values;
};

export const validatedInteractionType = (question = {}) => {
  const interactionType = resolveInteractionType(question.interactionType || question.type);
  if (interactionType !== 'drag_to_target') return interactionType;
  const maxValue = Math.max(0, ...numericValues(question));
  if (maxValue <= 20) return interactionType;
  return Number.isFinite(Number(question.params?.target)) ||
    Number.isFinite(Number(question.params?.a)) ||
    Number.isFinite(Number(question.params?.b))
    ? 'numeric_entry'
    : 'multiple_choice';
};
