const AUTH_LOCAL_STORAGE_KEYS = ['accountToken', 'accountUser', 'token']
const AUTH_SESSION_STORAGE_KEYS = ['profileToken', 'user', 'userId', 'token']

export const clearLearnerLocalState = (localStorage) => {
  const keys = Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index));
  keys.filter(Boolean).forEach((key) => {
    if (
      key.startsWith('quiz_answers_') ||
      key.startsWith('quiz_results_') ||
      key.startsWith('quiz_show_results_') ||
      key.startsWith('failed_lesson_id') ||
      key.startsWith('failed_lesson_title') ||
      key.startsWith('failed_lesson_subject_id')
    ) {
      localStorage.removeItem(key)
    }
  })
}

export const clearAuthSessionStorage = (localStorage, sessionStorage) => {
  for (const key of AUTH_LOCAL_STORAGE_KEYS) localStorage.removeItem(key)
  for (const key of AUTH_SESSION_STORAGE_KEYS) sessionStorage.removeItem(key)
  clearLearnerLocalState(localStorage)
}
