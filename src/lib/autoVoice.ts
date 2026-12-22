/**
 * Whether something is read out on its own, without a tap on Listen.
 * Pre-School and Class 1 always hear it (they cannot read yet). For Class 2 to 5, the science corner and
 * the thinking games, a grown-up chooses in the parental corner; every switch starts on.
 */
import { useProgress } from './progress/ProgressContext'
import type { Settings } from './progress/ProgressStore'

export type AutoVoiceArea = 'quiz' | 'listen' | 'science' | 'hints'

export const autoVoiceKey = {
  quiz: 'autoReadQuiz',
  listen: 'autoPlayListening',
  science: 'autoReadScience',
  hints: 'autoReadHints',
} as const satisfies Record<AutoVoiceArea, keyof Settings>

/** The class of a book, lesson or question id such as "c3-math:2" (0 for Pre-School, undefined if unknown). */
export function classOfId(id: string | undefined): number | undefined {
  if (!id) return undefined
  if (id.startsWith('pre')) return 0
  const m = id.match(/^c(\d)-/)
  return m ? Number(m[1]) : undefined
}

/** True when this area should speak on its own for a learner of this class. */
export function autoVoiceOn(settings: Settings, area: AutoVoiceArea, classNo: number | undefined): boolean {
  if (classNo !== undefined && classNo <= 1) return true
  return settings[autoVoiceKey[area]] !== false
}

export function useAutoVoice(area: AutoVoiceArea, classNo: number | undefined): boolean {
  const data = useProgress()
  return autoVoiceOn(data.settings, area, classNo)
}

/** The active learner's class (0 = Pre-School), for places that belong to no book. */
export function useLearnerClass(): number | undefined {
  const data = useProgress()
  return data.profiles.find((p) => p.id === data.activeId)?.classNo
}
