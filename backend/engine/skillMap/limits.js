// Optional number limits a skill-map step can state for its method stages (taken from the step's own title/outcome):
// maxAnswer / minAnswer bound method.answer(numbers); maxOperand bounds each of a, b and c ("single digits" = 9, "start up to 20" = 20).
export const LIMIT_KEYS = ['maxAnswer', 'minAnswer', 'maxOperand'];

export const hasLimits = (step) => LIMIT_KEYS.some((k) => step?.[k] !== undefined);

/** Do these numbers respect the step's limits? A step with no limits accepts everything. */
export const withinStepLimits = (step, method, numbers) => {
  if (!step || !hasLimits(step)) return true;
  const answer = method.answer(numbers);
  if (step.maxAnswer !== undefined && !(answer <= step.maxAnswer)) return false;
  if (step.minAnswer !== undefined && !(answer >= step.minAnswer)) return false;
  if (step.maxOperand !== undefined && [numbers.a, numbers.b, numbers.c].some((v) => v !== undefined && v > step.maxOperand)) return false;
  return true;
};
