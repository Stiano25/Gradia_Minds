/** Ages a child can be. The frontend has the same limits in pages/landing/onboarding/checks.ts. */
export const MIN_CHILD_AGE = 10;
export const MAX_CHILD_AGE = 18;

/** Birth month and year are optional. When given, both must make an age inside the limits. */
export const assertBirthday = (birthMonth, birthYear, today = new Date()) => {
  if (!birthMonth && !birthYear) return;
  const month = Number(birthMonth);
  const year = Number(birthYear);
  const now = today.getMonth() + 1;
  const age = today.getFullYear() - year - (now < month ? 1 : 0);
  // The day is not asked, so in the birthday month the child may still be one year younger.
  const youngest = now === month ? age - 1 : age;
  if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year) || age < MIN_CHILD_AGE || youngest > MAX_CHILD_AGE) {
    const error = new Error(`Check the birth month and year. Learners are ${MIN_CHILD_AGE} to ${MAX_CHILD_AGE} years old.`);
    error.status = 400;
    throw error;
  }
};
