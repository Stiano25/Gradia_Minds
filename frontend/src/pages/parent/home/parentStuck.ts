/**
 * Joins the child's saved mistakes (stuck-lessons endpoint) to the lesson files the learner player
 * loads. Anything the files cannot back up is left out; nothing is made up.
 */
import type { ParentStuckLesson } from '@/lib/api'
import { composePrompt } from '@/pages/learner/player/parts'
import { oneLine } from '@/pages/learner/player/oneLine'
import { shownEarlier, shownPrompt, shownWrote } from '@/pages/learner/player/answerBoxes'
import { prettyPowers } from '@/pages/learner/player/prettyPowers'
import type { PlayerNode, PQ } from '@/pages/learner/player/types'
import type { WalkthroughData } from './parentSample'
import { whyForParent } from './parentWhys'

type Example = ParentStuckLesson['mistakes'][number]['examples'][number]

const files = new Map<string, Promise<PlayerNode | null>>()
export const loadLessonFile = (nodeId: string): Promise<PlayerNode | null> => {
  let file = files.get(nodeId)
  if (!file) {
    file = fetch(`/player-data/${nodeId}.json`)
      .then((response) => (response.ok ? (response.json() as Promise<PlayerNode>) : null))
      .catch(() => null)
    files.set(nodeId, file)
    // A failed load is tried again next time.
    void file.then((node) => { if (!node) files.delete(nodeId) })
  }
  return file
}

/** The question behind a saved answer: only when the id is found and the saved prompt matches the file. */
const findQuestion = (node: PlayerNode, example: Example): { answer: string; whys?: Record<string, string>; shown?: string } | null => {
  const { questionId: id, prompt } = example
  if (id === `${node.nodeId}/check`) {
    return node.youDoCheck.prompt === prompt ? { answer: node.youDoCheck.answer } : null
  }
  const together = node.weDo.find((_, i) => id === `${node.nodeId}/we-${i + 1}`)
  if (together) return together.prompt === prompt && together.answer !== null ? { answer: together.answer } : null
  // Ids repeat across bands, so the prompt picks the right one.
  const banded: PQ[] = [...Object.values(node.bands).flat(), ...Object.values(node.partners ?? {}).flat()]
  const q = banded.find((item) => item.id === id && (composePrompt(item) === prompt || item.prompt === prompt))
  if (!q) return null
  // The saved prompt carries earlier parts' answers as typed; the screen words ratios and shares.
  const shown = prompt === q.prompt ? prompt : composePrompt(q, undefined, (v, e) => shownEarlier(v, e, q.stem))
  return { answer: q.answer, whys: (q as PQ & { whys?: Record<string, string> }).whys, shown }
}

interface MistakeWords {
  did: string
  why: string
  listen: string
}

/** Every mistake in the lesson files, worded for parents. Loaded only when a parent screen needs it. */
const loadWords = (): Promise<Record<string, MistakeWords>> => import('./parentMistakeWords.json').then((file) => file.default)

const resolved = (node: PlayerNode, examples: Example[]) => {
  for (const example of examples) {
    const question = findQuestion(node, example)
    if (question) return { example, question }
  }
  return null
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** The grouped mistakes shown on the subject screen, per gap name, and the lesson they were seen on. */
export const mistakeLists = async (lessons: ParentStuckLesson[]) => {
  const lists: Record<string, { label: string; count: number }[]> = {}
  const from: Record<string, string> = {}
  const words = await loadWords()
  await Promise.all(lessons.map(async (lesson) => {
    const node = await loadLessonFile(lesson.nodeId)
    if (!node) return
    const counts = new Map<string, number>()
    for (const mistake of lesson.mistakes) {
      const entry = words[mistake.mistakeId]
      if (!entry || !node.mistakes.some((item) => item.id === mistake.mistakeId)) continue
      const label = capital(entry.did)
      counts.set(label, (counts.get(label) || 0) + mistake.count)
    }
    if (!counts.size) return
    lists[lesson.title] = [...counts].map(([label, count]) => ({ label, count }))
    if (node.title !== lesson.title) from[lesson.title] = node.title
  }))
  return { lists, from }
}

/** The walk-through for the top mistake with a question we can show, or null (the two-step version). */
export const buildWalkthrough = async (childName: string, lesson: ParentStuckLesson): Promise<WalkthroughData | null> => {
  const node = await loadLessonFile(lesson.nodeId)
  if (!node) return null
  const words = await loadWords()
  for (const mistake of [...lesson.mistakes].sort((a, b) => b.count - a.count)) {
    const entry = words[mistake.mistakeId]
    const hit = resolved(node, mistake.examples)
    if (!entry || !hit || !node.mistakes.some((item) => item.id === mistake.mistakeId)) continue
    const next = node.nextNodeId ? await loadLessonFile(node.nextNodeId) : null
    const whys = node.steps.map((item) => hit.question.whys?.[item.id]).filter((line): line is string => !!line).map(whyForParent)
    return {
      lessonTitle: node.title,
      needFor: next?.prereqNodeId === node.nodeId ? `${childName} needs this for the next lesson, ${next.title}.` : undefined,
      // A parent types nothing, so the typing instructions go too.
      question: oneLine(prettyPowers(shownPrompt(hit.question.shown ?? hit.example.prompt, hit.question.answer, true, hit.example.prompt))),
      tries: { wrong: mistake.count, total: lesson.tries.total },
      listenFor: entry.listen,
      askLine: 'Show me how you work this one out.',
      real: {
        typedAnswer: prettyPowers(shownWrote(hit.example.typedAnswer, hit.example.prompt, hit.question.answer)),
        did: capital(entry.did),
        reason: entry.why,
        why: [...new Set(whys.length ? whys : node.steps.map((item) => item.label))].map(prettyPowers),
        answer: prettyPowers(shownWrote(hit.question.answer, hit.example.prompt, hit.question.answer)),
        gapTitle: node.title === lesson.title ? null : lesson.title,
      },
    }
  }
  return null
}
