import { useCallback, useSyncExternalStore } from 'react'

export type ReportLanguage = 'en' | 'sw'

const KEY = 'parent-report-language'
const EVENT = 'parent-report-language-change'

const read = (): ReportLanguage => {
  if (typeof window === 'undefined') return 'en'
  return localStorage.getItem(KEY) === 'sw' ? 'sw' : 'en'
}

const subscribe = (callback: () => void) => {
  window.addEventListener(EVENT, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

/** The English / Kiswahili choice for parent pages, shared so the bottom bar and other pages follow the report switch. */
export const useReportLanguage = (): [ReportLanguage, (language: ReportLanguage) => void] => {
  const language = useSyncExternalStore(subscribe, read, () => 'en' as ReportLanguage)
  const setLanguage = useCallback((next: ReportLanguage) => {
    localStorage.setItem(KEY, next)
    window.dispatchEvent(new Event(EVENT))
  }, [])
  return [language, setLanguage]
}
