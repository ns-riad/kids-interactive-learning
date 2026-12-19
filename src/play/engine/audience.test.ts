import { describe, expect, it } from 'vitest'
import { draftPrompt, DRAFT_HEADERS, readDraft } from './aiPrompt'
import {
  BRAND_LOGO_LEN,
  cleanBrand,
  cleanIdeas,
  collectIdeas,
  IDEAS_SHOWN,
  questionCount,
  questionNo,
  scaleAverage,
  scaleCounts,
  scaleProblems,
  slideProblems,
  stepsLeft,
  stepsShown,
} from './audience'
import { rowsToQuestions } from './importRows'
import { answerText, blankQuestion, correctText, evaluate, isValidAnswer, publish, validate } from './questions'
import { buildReport, maxScore } from './score'
import { defaultSettings, SCORED, type Question } from './types'

const pub = (q: Question) => publish(q, false, 1)

describe('slides', () => {
  it('need a worked example to have steps, and keep within the limits', () => {
    expect(slideProblems({ kind: 'info', body: 'Hello' })).toEqual([])
    expect(slideProblems({ kind: 'example', steps: ['', ' '] })).toHaveLength(1)
    expect(slideProblems({ kind: 'example', steps: ['a'] })).toEqual([])
    expect(slideProblems({ kind: 'info', body: 'x'.repeat(1501) })).toHaveLength(1)
    expect(slideProblems({ kind: 'example', steps: Array(9).fill('a') })).toHaveLength(1)
    expect(slideProblems(undefined)).toHaveLength(1)
  })

  it('uncover the steps of a worked example one at a time', () => {
    const s = { kind: 'example' as const, steps: ['a', 'b', '', 'c'] }
    expect(stepsShown(s, undefined)).toEqual(['a'])
    expect(stepsShown(s, 1)).toEqual(['a', 'b'])
    expect(stepsShown(s, 9)).toEqual(['a', 'b', 'c'])
    expect(stepsLeft(s, 0)).toBe(2)
    expect(stepsLeft(s, 2)).toBe(0)
    expect(stepsLeft({ kind: 'info', steps: ['a', 'b'] }, 0)).toBe(0)
  })

  it('carry no time, no points and no answers, and are left out of the numbering', () => {
    const s = { ...blankQuestion('slide'), prompt: 'Title', slide: { kind: 'info' as const, body: 'Text' }, notes: 'Say hello' }
    expect(s.time).toBeNull()
    expect(SCORED.slide).toBe(false)
    expect(validate(s)).toEqual([])
    const { pub: p, key } = pub(s)
    expect(p.slide).toEqual({ kind: 'info', body: 'Text' })
    expect('notes' in p).toBe(false)
    expect(key.notes).toBe('Say hello')
    expect(isValidAnswer(p, 1)).toBe(false)
    expect(evaluate(p, key, 1, true).correct).toBe(false)
    expect(correctText(p, key)).toBe('')
    const qs = [{ type: 'slide' }, { type: 'quiz' }, { type: 'slide' }, { type: 'poll' }]
    expect(questionCount(qs)).toBe(2)
    expect(questionNo(qs, 1)).toBe(1)
    expect(questionNo(qs, 3)).toBe(2)
    expect(maxScore([p, pub({ ...blankQuestion('quiz'), prompt: 'Q', options: [{ text: 'a' }, { text: 'b' }], correct: [0] }).pub], false)).toBe(1000)
  })
})

describe('rating and agree or disagree', () => {
  it('checks the scale', () => {
    expect(scaleProblems({ max: 5 })).toEqual([])
    expect(scaleProblems({ max: 2 })).toHaveLength(1)
    expect(scaleProblems({ max: 11 })).toHaveLength(1)
    expect(scaleProblems({ max: 5, low: 'x'.repeat(31) })).toHaveLength(1)
  })

  it('accepts only points on the scale', () => {
    const r = pub({ ...blankQuestion('rating'), prompt: 'How sure?', scale: { max: 4, low: 'Not', high: 'Very' } }).pub
    expect(r.scale).toEqual({ max: 4, low: 'Not', high: 'Very' })
    expect(isValidAnswer(r, 1)).toBe(true)
    expect(isValidAnswer(r, 4)).toBe(true)
    expect(isValidAnswer(r, 5)).toBe(false)
    expect(isValidAnswer(r, 0)).toBe(false)
    expect(isValidAnswer(r, 2.5)).toBe(false)
    expect(answerText(r, 3)).toBe('3 / 4')
    const l = pub({ ...blankQuestion('likert'), prompt: 'Homework helps.' }).pub
    expect(isValidAnswer(l, 0)).toBe(true)
    expect(isValidAnswer(l, 4)).toBe(true)
    expect(isValidAnswer(l, 5)).toBe(false)
    expect(answerText(l, 4)).toBe('Strongly agree')
  })

  it('counts the answers and finds the average', () => {
    expect(scaleCounts([1, 2, 2, 5, 9, 'x'], 5, 1)).toEqual({ counts: [1, 2, 0, 0, 1], average: 2.5 })
    expect(scaleCounts([0, 4, 4], 5, 0)).toEqual({ counts: [1, 0, 0, 0, 2], average: 3.67 })
    expect(scaleCounts([], 5, 1).average).toBeNull()
    expect(scaleAverage([1, 2, 0, 0, 1])).toBe(2.5)
    expect(scaleAverage([0, 0, 0])).toBeUndefined()
  })

  it('never give points and stay out of the right and wrong counts', () => {
    const q = { ...blankQuestion('rating'), prompt: 'How sure?' }
    const { pub: p, key } = pub(q)
    const report = buildReport({
      questions: [p],
      keys: [key],
      settings: defaultSettings,
      players: [{ uid: 'a', nickname: 'A', studentId: '', custom: '', joinedAt: 0, approved: true, removed: false }],
      answers: [{ uid: 'a', q: 0, value: 4, at: 1000, anchor: 0, usedMs: 0 }],
      played: 1,
    })
    expect(report.players[0].score).toBe(0)
    expect(report.players[0].wrong).toBe(0)
    expect(report.questions[0].counts).toEqual([0, 0, 0, 1, 0])
  })
})

describe('brainstorming', () => {
  it('cleans a player’s ideas', () => {
    expect(cleanIdeas(['  solar   panels ', '', 'x'.repeat(50), 'a', 'b'])).toEqual(['solar panels', 'x'.repeat(40), 'a'])
  })

  it('accepts one to three short ideas', () => {
    const p = pub({ ...blankQuestion('brainstorm'), prompt: 'Ideas?' }).pub
    expect(isValidAnswer(p, ['a'])).toBe(true)
    expect(isValidAnswer(p, ['a', 'b', 'c'])).toBe(true)
    expect(isValidAnswer(p, [])).toBe(false)
    expect(isValidAnswer(p, ['a', 'b', 'c', 'd'])).toBe(false)
    expect(isValidAnswer(p, ['x'.repeat(41)])).toBe(false)
    expect(answerText(p, ['a', 'b'])).toBe('a | b')
    expect(p.time).toBeGreaterThanOrEqual(60)
  })

  it('counts alike ideas together, once per player, the most frequent first', () => {
    const ideas = collectIdeas([['Rain water', 'rain  water', 'Taps'], ['RAIN WATER'], ['taps', 'Buckets'], 'not a list', [3]])
    expect(ideas).toEqual([
      { text: 'Rain water', n: 2 },
      { text: 'Taps', n: 2 },
      { text: 'Buckets', n: 1 },
    ])
    const many = collectIdeas(Array.from({ length: 100 }, (_, i) => [`idea ${i}`]))
    expect(many).toHaveLength(IDEAS_SHOWN)
  })
})

describe('branding', () => {
  it('keeps a clean name, a known colour and a small picture only', () => {
    expect(cleanBrand(undefined)).toBeUndefined()
    expect(cleanBrand({ name: '  ', color: 2 })).toBeUndefined()
    expect(cleanBrand({ name: ' Lab ', color: 99 })).toEqual({ name: 'Lab', color: 0 })
    expect(cleanBrand({ name: 'Lab', color: 3, logo: 'data:image/png;base64,AAAA' })).toEqual({ name: 'Lab', color: 3, logo: 'data:image/png;base64,AAAA' })
    expect(cleanBrand({ name: 'Lab', color: 1, logo: 'https://example.com/x.png' })).toEqual({ name: 'Lab', color: 1 })
    expect(cleanBrand({ name: 'Lab', color: 1, logo: 'data:image/svg+xml;base64,AAAA' })).toEqual({ name: 'Lab', color: 1 })
    expect(cleanBrand({ name: 'Lab', color: 1, logo: 'data:image/png;base64,' + 'A'.repeat(BRAND_LOGO_LEN) })).toEqual({ name: 'Lab', color: 1 })
    expect(cleanBrand({ name: 'x'.repeat(60), color: 0 })!.name).toHaveLength(40)
  })
})

describe('drafting questions with an assistant', () => {
  it('writes a request with the header, the rules and an example per chosen type', () => {
    const p = draftPrompt({ topic: 'Logic gates', count: 50, level: 'university', lang: 'en', types: ['quiz', 'truefalse', 'open'] })
    expect(p).toContain('Write 30 quiz items about: Logic gates.')
    expect(p).toContain('university students')
    expect(p).toContain(DRAFT_HEADERS.join(','))
    expect(p).toContain('- quiz:')
    expect(p).toContain('- truefalse:')
    expect(p).not.toContain('- open:')
    expect(p).not.toContain('material only')
    const withText = draftPrompt({ topic: '', material: 'The sun is a star.', count: 5, level: 'primary', lang: 'bn', types: [] })
    expect(withText).toContain('the material below')
    expect(withText).toContain('Bangla')
    expect(withText).toContain('The sun is a star.')
    expect(withText).toContain('- quiz:')
  })

  it('reads an answer with chatter and code fences around the table', () => {
    const answer = [
      'Sure! Here are your questions:',
      '```csv',
      DRAFT_HEADERS.join(','),
      'quiz,"What is 2 + 2?",3,4,5,,2,,,,,,"Two and two make four.",',
      'truefalse,The sun is a star.,,,,,true,,,,,,,',
      'number,How many legs does a spider have?,,,,,,,8,0,legs,,,',
      'slide,Adding fractions,Find a common denominator,Add the numerators,,,,,,,example,"First, make the denominators equal.",,Ask why.',
      '```',
      'Let me know, if you need more.',
    ].join('\n')
    const rows = readDraft(answer)!
    expect(rows[0]).toEqual(DRAFT_HEADERS)
    const { questions, problems } = rowsToQuestions(rows, 20)
    expect(problems).toEqual([])
    expect(questions.map((q) => q.type)).toEqual(['quiz', 'truefalse', 'number', 'slide'])
    expect(questions[0].correct).toEqual([1])
    expect(questions[0].explanation).toBe('Two and two make four.')
    expect(questions[2].number).toEqual({ answer: 8, tolerance: 0, unit: 'legs' })
    expect(questions[3].slide).toEqual({ kind: 'example', body: 'First, make the denominators equal.', steps: ['Find a common denominator', 'Add the numerators'] })
    expect(questions[3].notes).toBe('Ask why.')
    expect(questions.every((q) => validate(q).length === 0)).toBe(true)
  })

  it('drops a line of prose after a table with no fences', () => {
    const rows = readDraft([DRAFT_HEADERS.join(','), 'truefalse,Ice is cold.,,,,,true,,,,,,,', '', 'Hope this helps'].join('\n'))!
    expect(rows).toHaveLength(2)
  })

  it('finds no table in a plain reply', () => {
    expect(readDraft('I cannot help with that.')).toBeNull()
    expect(readDraft('')).toBeNull()
  })

  it('has example rows that import cleanly', () => {
    const p = draftPrompt({ topic: 't', count: 10, level: 'secondary', lang: 'en', types: ['quiz', 'multi', 'truefalse', 'type', 'number', 'order', 'match', 'slide'] })
    const examples = p.slice(p.indexOf('Example rows'))
    const { questions, problems } = rowsToQuestions(readDraft(examples)!, 20)
    expect(problems).toEqual([])
    expect(questions).toHaveLength(8)
  })
})
