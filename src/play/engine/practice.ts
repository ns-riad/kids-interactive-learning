/**
 * Solo practice: a quiz played alone on one device, marked at once. Pure functions, no Firebase:
 * the same publishing, marking and report code as a live game.
 */
import { evaluate, partMarks, publish, seededOrder, validate } from './questions'
import type { AnswerValue, KeyEntry, PublicQuestion, QuizDoc, Reveal } from './types'
import { collectIdeas, scaleCounts } from './audience'

export type Round = { questions: PublicQuestion[]; keys: KeyEntry[] }

/** The finished questions of a quiz, in the order and number the quiz settings ask for. */
export function practiceRound(quiz: Pick<QuizDoc, 'questions' | 'settings'>, seed: number): Round {
  let qs = quiz.questions.filter((q) => validate(q).length === 0)
  if (quiz.settings.randomQuestions || quiz.settings.pool > 0) qs = seededOrder(qs.length, seed).map((i) => qs[i])
  if (quiz.settings.pool > 0) qs = qs.slice(0, quiz.settings.pool)
  const parts = qs.map((q, i) => publish(q, quiz.settings.randomAnswers, seed + i))
  return { questions: parts.map((p) => p.pub), keys: parts.map((p) => p.key) }
}

/** What the host screen would reveal, for one player's own answer: the right answer and their choice. */
export function practiceReveal(q: PublicQuestion, key: KeyEntry, i: number, value: AnswerValue | undefined): Reveal {
  const options = q.type === 'truefalse' ? 2 : q.options.length
  const counts =
    q.type === 'quiz' || q.type === 'truefalse' || q.type === 'audio' || q.type === 'poll'
      ? Array.from({ length: options }, (_, o) => (value === o ? 1 : 0))
      : q.type === 'multi'
        ? Array.from({ length: options }, (_, o) => (Array.isArray(value) && (value as number[]).includes(o) ? 1 : 0))
        : [value !== undefined && evaluate(q, key, value, true).correct ? 1 : 0]
  const parts = partMarks(q, key, value)
  const scale = q.type === 'rating' ? scaleCounts([value], q.scale?.max ?? 5, 1) : q.type === 'likert' ? scaleCounts([value], 5, 0) : null
  return {
    q: i,
    correct: key.correct,
    accepted: key.accepted,
    ...(key.slider ? { sliderAnswer: key.slider.answer } : {}),
    ...(key.explanation ? { explanation: key.explanation } : {}),
    counts,
    answered: value === undefined ? 0 : 1,
    ...(q.type === 'wordcloud' && typeof value === 'string' ? { words: [{ text: value, n: 1 }] } : {}),
    ...(key.blanks ? { blanks: key.blanks } : {}),
    ...(key.table ? { table: key.table } : {}),
    ...(key.number ? { number: key.number } : {}),
    ...(key.target ? { target: key.target } : {}),
    ...(q.type === 'pin' && Array.isArray(value) && value.length === 2 ? { pins: [{ x: Number(value[0]), y: Number(value[1]) }] } : {}),
    ...(q.type === 'numline' && typeof value === 'number' ? { placed: [value] } : {}),
    ...(parts ? { parts: parts.map((p) => (p ? 100 : 0)) } : {}),
    ...(scale ? { counts: scale.counts, ...(scale.average !== null ? { average: scale.average } : {}) } : {}),
    ...(q.type === 'brainstorm' ? { ideas: collectIdeas([value]) } : {}),
  }
}
