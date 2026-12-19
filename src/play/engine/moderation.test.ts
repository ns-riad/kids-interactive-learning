import { describe, expect, it } from 'vitest'
import { quizFlags, quizText } from './moderation'
import { hasBlockedWord } from './names'
import type { QuizDoc, Question } from './types'

const q = (prompt: string, extra: Partial<Question> = {}): Question =>
  ({ id: Math.random().toString(36), type: 'quiz', prompt, options: [{ text: 'A' }, { text: 'B' }], correct: [0], time: 20, points: 'standard', ...extra }) as Question
const quiz = (questions: Question[], over: Partial<QuizDoc> = {}): QuizDoc =>
  ({
    id: 'q1',
    ownerUid: 'u',
    ownerName: '',
    title: 'Logic gates',
    description: '',
    folder: '',
    status: 'published',
    lang: 'en',
    settings: {} as QuizDoc['settings'],
    questions,
    createdAt: 0,
    updatedAt: 0,
    version: 1,
    ...over,
  }) as QuizDoc

describe('moderation', () => {
  it('passes a clean quiz', () => {
    expect(quizFlags(quiz([q('What does an AND gate output for 1 and 1?'), q('NOT of 0?'), q('2 + 2 = ?')]))).toEqual([])
  })
  it('flags blocked words, links, emails and phone numbers', () => {
    const f = quizFlags(quiz([q('Visit www.example.com'), q('Write to me@example.org'), q('Call ০১৭১১ ২২৩৩৪৪'), q('You bastard')]))
    expect(f).toEqual(['words', 'link', 'email', 'phone'])
  })
  it('flags a short quiz', () => {
    expect(quizFlags(quiz([q('One')]))).toEqual(['short'])
  })
  it('does not join two words into a blocked one, and skips pictures', () => {
    expect(hasBlockedWord('Much odd')).toBe(false)
    expect(hasBlockedWord('Muchodd')).toBe(true)
    const t = quizText(quiz([q('Pick', { image: 'data:image/jpeg;base64,AAAA' })]))
    expect(t.some((x) => x.startsWith('data:'))).toBe(false)
  })
  it('reads option and explanation text', () => {
    expect(quizFlags(quiz([q('A', { explanation: 'see http://bad.example' }), q('B'), q('C')]))).toEqual(['link'])
  })
})
