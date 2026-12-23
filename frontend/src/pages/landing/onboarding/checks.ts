/** Checks shared by sign-up and the add-learner wizard. */

/** Ages a child can be. The server has the same limits in backend/family/services/childAge.js. */
export const MIN_CHILD_AGE = 10
export const MAX_CHILD_AGE = 18

/** Age from month and year; the birthday month counts as already had. */
export const childAge = (month: number, year: number, today = new Date()) =>
  today.getFullYear() - year - (today.getMonth() + 1 < month ? 1 : 0)

/** The day is not asked, so in the birthday month the child may still be one year younger. */
const ageFits = (month: number, year: number, today = new Date()) => {
  const age = childAge(month, year, today)
  const youngest = today.getMonth() + 1 === month ? age - 1 : age
  return age >= MIN_CHILD_AGE && youngest <= MAX_CHILD_AGE
}

export const birthdayProblem = (month: number | '', year: number | ''): string => {
  if (!month && !year) return ''
  if (!month || !year) return 'Please choose both the month and the year.'
  return ageFits(month, year) ? '' : `Learners are ${MIN_CHILD_AGE} to ${MAX_CHILD_AGE} years old. Check the month and year.`
}

/** Youngest first; only years with at least one month that fits. */
export const BIRTH_YEARS = (() => {
  const now = new Date().getFullYear()
  return Array.from({ length: MAX_CHILD_AGE - MIN_CHILD_AGE + 2 }, (_, i) => now - MIN_CHILD_AGE - i).filter((y) =>
    Array.from({ length: 12 }, (_, m) => m + 1).some((m) => ageFits(m, y)),
  )
})()

/** The same numbers M-Pesa payments accept (backend/payments/services/mpesaService.js). */
export const phoneProblem = (phone: string): string => {
  const digits = phone.replace(/[+\s()-]/g, '')
  if (!digits) return 'Please enter your M-Pesa phone number.'
  if (/^0[17]\d{8}$/.test(digits) || /^254[17]\d{8}$/.test(digits)) return ''
  const want = digits.startsWith('254') ? 12 : 10
  const count = /^\d+$/.test(digits) && digits.length !== want ? ` This one has ${digits.length} digits, not ${want}.` : ''
  return `Check your M-Pesa number. It should look like 0712\u00a0345\u00a0678.${count}`
}

export type SignupField = 'email' | 'phone' | 'password'

/** Which sign-up field a server refusal is about, with words the parent can act on. */
export const serverFieldProblem = (message: string): { field: SignupField; text: string } | null => {
  if (/email already exists/i.test(message)) return { field: 'email', text: 'This email already has an account. Use another email, or log in.' }
  if (/phone number/i.test(message)) return { field: 'phone', text: 'Check your M-Pesa number. It should look like 0712\u00a0345\u00a0678.' }
  if (/^password/i.test(message)) return { field: 'password', text: message }
  return null
}
