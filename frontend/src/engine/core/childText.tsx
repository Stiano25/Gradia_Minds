import { createContext, useContext } from 'react'
import { maxWordsFor, shortLine } from './shortLine'

/**
 * The grade of the child who is looking at the tool. EngineLessonBlock provides it; shared text components read it
 * so every activity obeys the same word caps (decisions/DECISIONS.md, 22 Nov 2026): Grade 1 up to 5 words, Grades 2-3 up to 8.
 * Default is Grade 1, the strictest, so a tool rendered without a provider is never too wordy.
 */
export const ChildGradeContext = createContext<number>(1)

export const useChildGrade = () => useContext(ChildGradeContext)

/** The line a child sees: first idea of `text`, cut to the grade's word cap. Empty in, empty out. */
export const useChildLine = (text: string | undefined | null): string => shortLine(text, useChildGrade())

/** Grade 1 children do not read titles or labels: they get the picture and the (short) bubble only. */
export const useIsNonReader = () => useChildGrade() <= 1

export { maxWordsFor }
