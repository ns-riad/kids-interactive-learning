import { describe, expect, it } from 'vitest'
import { books } from '../../content/curriculum'
import { fromLesson, lessonsWithQuiz, picBook } from './fromAcademy'
import { cleanNickname, cleanPin, generatedName, isPin, newPin } from './names'
import { blankQuestion, evaluate, isValidAnswer, publish, seededOrder, validate } from './questions'
import { buildReport, maxPoints, maxScore, median, pointsFor, responseMs, stdDev } from './score'
import type { Answer, Player, Question } from './types'

const q = (over: Partial<Question>): Question => ({ ...blankQuestion('quiz'), prompt: 'Q', ...over })
const opts = (...t: string[]) => t.map((text) => ({ text }))

describe('publish', () => {
  it('hides the answers and keeps them in the key', () => {
    const { pub, key } = publish(q({ options: opts('a', 'b', 'c'), correct: [2], explanation: 'because' }), false, 1)
    expect(pub).not.toHaveProperty('correct')
    expect(pub).not.toHaveProperty('explanation')
    expect(key.correct).toEqual([2])
    expect(key.explanation).toBe('because')
  })

  it('moves the right answer along with a shuffle', () => {
    const { pub, key } = publish(q({ options: opts('a', 'b', 'c', 'd'), correct: [1] }), true, 42)
    expect(pub.options[key.correct[0]].text).toBe('b')
  })

  it('never shows an ordering question already in order', () => {
    for (let seed = 1; seed < 50; seed++) {
      const { pub, key } = publish(q({ type: 'order', options: opts('1', '2', '3') }), false, seed)
      expect(pub.options.map((o) => o.text)).not.toEqual(['1', '2', '3'])
      expect(key.correct.map((i) => pub.options[i].text)).toEqual(['1', '2', '3'])
    }
  })

  it('shuffles the same way for the same seed', () => {
    expect(seededOrder(6, 7)).toEqual(seededOrder(6, 7))
    expect([...seededOrder(6, 7)].sort()).toEqual([0, 1, 2, 3, 4, 5])
  })

  it('keeps the slider answer out of the public question', () => {
    const { pub, key } = publish(q({ type: 'slider', slider: { min: 0, max: 100, step: 1, answer: 40, margin: 5 } }), false, 1)
    expect(pub.slider).toEqual({ min: 0, max: 100, step: 1 })
    expect(key.slider).toEqual({ answer: 40, margin: 5 })
  })
})

describe('evaluate', () => {
  const mark = (question: Question, value: Parameters<typeof evaluate>[2], partial = true) => {
    const { pub, key } = publish(question, false, 1)
    return evaluate(pub, key, value, partial)
  }

  it('marks single choice, with several accepted answers', () => {
    const qq = q({ options: opts('a', 'b', 'c'), correct: [0, 2] })
    expect(mark(qq, 2).correct).toBe(true)
    expect(mark(qq, 1).correct).toBe(false)
    expect(mark(qq, undefined).correct).toBe(false)
    expect(mark(qq, 'a').correct).toBe(false)
  })

  it('gives partial credit for multi-select only when allowed', () => {
    const qq = q({ type: 'multi', options: opts('a', 'b', 'c', 'd'), correct: [0, 1] })
    expect(mark(qq, [1, 0])).toEqual({ correct: true, fraction: 1 })
    expect(mark(qq, [0]).fraction).toBe(0.5)
    expect(mark(qq, [0, 2]).fraction).toBe(0)
    expect(mark(qq, [0], false).fraction).toBe(0)
  })

  it('matches typed answers ignoring case, spaces and Unicode form', () => {
    const qq = q({ type: 'type', accepted: ['Dhaka', 'ঢাকা'] })
    expect(mark(qq, '  dhaka ').correct).toBe(true)
    expect(mark(qq, 'ঢাকা'.normalize('NFD')).correct).toBe(true)
    expect(mark(qq, 'Delhi').correct).toBe(false)
  })

  it('accepts slider answers within the margin and gives fading credit outside', () => {
    const qq = q({ type: 'slider', slider: { min: 0, max: 100, step: 1, answer: 50, margin: 2 } })
    expect(mark(qq, 52).correct).toBe(true)
    const near = mark(qq, 55)
    expect(near.correct).toBe(false)
    expect(near.fraction).toBeGreaterThan(0)
    expect(mark(qq, 90).fraction).toBe(0)
  })

  it('marks ordering by places right', () => {
    const qq = q({ type: 'order', options: opts('1', '2', '3', '4') })
    const { pub, key } = publish(qq, false, 3)
    expect(evaluate(pub, key, key.correct, true)).toEqual({ correct: true, fraction: 1 })
    const swapped = [...key.correct]
    ;[swapped[0], swapped[1]] = [swapped[1], swapped[0]]
    expect(evaluate(pub, key, swapped, true).fraction).toBe(0.5)
  })
})

describe('validate and isValidAnswer', () => {
  it('finds missing parts', () => {
    expect(validate(blankQuestion('quiz'))).not.toEqual([])
    expect(validate(q({ options: opts('a', 'b'), correct: [1] }))).toEqual([])
    expect(validate(q({ type: 'type', accepted: [''] }))).not.toEqual([])
    expect(validate(q({ time: 2, options: opts('a', 'b') }))).not.toEqual([])
  })

  it('rejects malformed answers', () => {
    const { pub } = publish(q({ options: opts('a', 'b') }), false, 1)
    expect(isValidAnswer(pub, 1)).toBe(true)
    expect(isValidAnswer(pub, 5)).toBe(false)
    expect(isValidAnswer(pub, [0])).toBe(false)
  })
})

describe('points', () => {
  const pub = publish(q({ options: opts('a', 'b'), time: 20 }), false, 1).pub
  const s = { scoring: 'speed' as const, negative: 0 }

  it('gives 1000 for an instant answer and 500 at the buzzer', () => {
    expect(pointsFor(pub, 1, true, true, 0, s)).toBe(1000)
    expect(pointsFor(pub, 1, true, true, 20000, s)).toBe(500)
    expect(pointsFor(pub, 1, true, true, 10000, s)).toBe(750)
  })

  it('ignores time with accuracy scoring or no time limit', () => {
    expect(pointsFor(pub, 1, true, true, 19000, { scoring: 'accuracy', negative: 0 })).toBe(1000)
    expect(pointsFor({ ...pub, time: null }, 1, true, true, 999999, s)).toBe(1000)
  })

  it('handles double, none, custom and negative marking', () => {
    expect(maxPoints({ ...pub, points: 'double' })).toBe(2000)
    expect(maxPoints({ ...pub, points: 'none' })).toBe(0)
    expect(maxPoints({ ...pub, points: 'custom', customPoints: 300 })).toBe(300)
    expect(pointsFor(pub, 0, false, true, 0, { scoring: 'speed', negative: 0.25 })).toBe(-250)
    expect(pointsFor(pub, 0, false, false, 0, { scoring: 'speed', negative: 0.25 })).toBe(0)
  })

  it('measures response time from server times', () => {
    expect(responseMs({ at: 10_500, anchor: 10_000, usedMs: 2000 })).toBe(2500)
  })
})

describe('buildReport', () => {
  const questions: Question[] = [
    q({ options: opts('a', 'b'), correct: [0], time: 20 }),
    q({ type: 'multi', options: opts('a', 'b', 'c'), correct: [0, 1], time: 20 }),
    q({ type: 'poll', options: opts('x', 'y'), points: 'none', time: 20 }),
  ]
  const pubs = questions.map((x) => publish(x, false, 1))
  const player = (uid: string, over: Partial<Player> = {}): Player => ({ uid, nickname: uid, studentId: '', custom: '', joinedAt: 0, approved: true, removed: false, ...over })
  const ans = (uid: string, qi: number, value: Answer['value'], ms: number): Answer => ({ uid, q: qi, value, at: 1000 + ms, anchor: 1000, usedMs: 0 })
  const input = {
    questions: pubs.map((p) => p.pub),
    keys: pubs.map((p) => p.key),
    settings: { scoring: 'speed' as const, negative: 0, partial: true, streak: false, passPercent: 50 },
    players: [player('ana'), player('bo'), player('cy'), player('gone', { removed: true })],
    answers: [ans('ana', 0, 0, 0), ans('ana', 1, [0, 1], 0), ans('ana', 2, 1, 0), ans('bo', 0, 0, 20000), ans('bo', 1, [0], 10000), ans('cy', 0, 1, 1000), ans('gone', 0, 0, 0)],
    played: 3,
  }
  const r = buildReport(input)

  it('scores and ranks players from the stored answers', () => {
    const by = Object.fromEntries(r.players.map((p) => [p.uid, p]))
    expect(by.ana.score).toBe(2000)
    expect(by.bo.score).toBe(500 + 375) // late right answer + half of a half-time answer
    expect(by.cy.score).toBe(0)
    expect([by.ana.rank, by.bo.rank, by.cy.rank]).toEqual([1, 2, 3])
    expect(by.ana.correct).toBe(2)
    expect(by.bo.wrong).toBe(1)
    expect(by.cy.unanswered).toBe(1)
    expect(by.ana.passed).toBe(true)
    expect(by.cy.passed).toBe(false)
  })

  it('leaves removed players out of rankings and statistics', () => {
    expect(r.summary.players).toBe(3)
    expect(r.players.at(-1)?.uid).toBe('gone')
    expect(r.players.at(-1)?.rank).toBe(0)
  })

  it('counts answers per option and per question', () => {
    expect(r.questions[0].counts).toEqual([2, 1])
    expect(r.questions[0].correctCount).toBe(2)
    expect(r.questions[1].unanswered).toBe(1)
    expect(r.questions[2].counts).toEqual([0, 1])
    expect(r.questions[2].difficulty).toBe('n/a')
  })

  it('summarises scores', () => {
    expect(r.summary.highScore).toBe(2000)
    expect(r.summary.lowScore).toBe(0)
    expect(r.summary.medianScore).toBe(875)
    expect(r.summary.passed).toBe(1)
  })

  it('gives equal scores the same rank', () => {
    const tie = buildReport({ ...input, answers: [ans('ana', 0, 0, 0), ans('bo', 0, 0, 0)], played: 1 })
    const ranks = Object.fromEntries(tie.players.map((p) => [p.uid, p.rank]))
    expect(ranks.ana).toBe(1)
    expect(ranks.bo).toBe(1)
    expect(ranks.cy).toBe(3)
  })

  it('adds streak bonuses when switched on', () => {
    const st = buildReport({ ...input, settings: { ...input.settings, streak: true } })
    expect(st.players.find((p) => p.uid === 'ana')!.score).toBe(2100)
  })

  it('counts the streak bonus in the maximum, so a perfect game is 100%', () => {
    const st = buildReport({ ...input, settings: { ...input.settings, streak: true } })
    const ana = st.players.find((p) => p.uid === 'ana')!
    expect(ana.max).toBe(2100)
    expect(ana.percent).toBe(100)
    expect(maxScore(input.questions, false)).toBe(2000)
  })
})

describe('statistics', () => {
  it('works out median and standard deviation', () => {
    expect(median([3, 1, 2])).toBe(2)
    expect(median([1, 2, 3, 4])).toBe(2.5)
    expect(stdDev([2, 4, 4, 4, 5, 5, 7, 9])).toBe(2)
  })
})

describe('names and PINs', () => {
  it('makes 6-digit PINs and cleans typed ones', () => {
    for (let i = 0; i < 100; i++) expect(isPin(newPin())).toBe(true)
    expect(cleanPin('১২৩ ৪৫৬')).toBe('123456')
    expect(cleanPin('12-34-56-78')).toBe('123456')
  })

  it('blocks rude names but not real ones', () => {
    expect(cleanNickname('Iqbal')).toBe('Iqbal')
    expect(cleanNickname('ইনায়া')).toBe('ইনায়া')
    expect(cleanNickname('fuckface')).toBeNull()
    expect(cleanNickname(' a ')).toBeNull()
    expect(generatedName()).toMatch(/^\w+ \w+ \d\d$/)
  })
})

describe('academy content', () => {
  it('turns lesson quizzes into valid live questions that keep their source', () => {
    const book = books.find((b) => lessonsWithQuiz(b).length)!
    const lesson = lessonsWithQuiz(book)[0]
    const qs = fromLesson(lesson, 'bn', 20)
    expect(qs.length).toBe(lesson.content!.quiz!.length)
    for (const x of qs) {
      expect(validate(x)).toEqual([])
      expect(x.source?.lessonId).toBe(lesson.id)
      expect(picBook(x)).toBe(book.id)
    }
  })
})

describe('spreadsheet import', async () => {
  const { parseCsv, rowsToQuestions, templateCsv } = await import('./importRows')

  it('reads quoted CSV cells with commas and new lines', () => {
    expect(parseCsv('﻿a,"b, c","d ""e"""\r\n1,"x\ny",3\n')).toEqual([
      ['a', 'b, c', 'd "e"'],
      ['1', 'x\ny', '3'],
    ])
  })

  it('turns the template into valid questions of every kind', () => {
    const { questions, problems } = rowsToQuestions(parseCsv(templateCsv()), 20)
    expect(problems).toEqual([])
    expect(questions.map((q) => q.type)).toEqual([
      'quiz',
      'multi',
      'truefalse',
      'type',
      'slider',
      'order',
      'poll',
      'blanks',
      'number',
      'match',
      'classify',
      'pin',
      'audio',
      'open',
      'expr',
      'truth',
      'truth',
      'numline',
      'code',
      'slide',
      'slide',
      'rating',
      'likert',
      'brainstorm',
      'code',
    ])
    expect(questions[1].correct).toEqual([0, 2])
    expect(questions[1].points).toBe('double')
    expect(questions[3].accepted).toEqual(['ঢাকা', 'Dhaka'])
    expect(questions[4].slider).toEqual({ min: 0, max: 12, step: 1, answer: 8, margin: 0 })
  })

  it('reports bad rows by their row number', () => {
    const { problems } = rowsToQuestions(
      [
        ['Type', 'Question', 'Option 1', 'Correct'],
        ['quiz', 'Q', 'only one', '1'],
        ['dance', 'Q2'],
      ],
      20,
    )
    expect(problems.map((p) => p.row)).toEqual([2, 3])
  })
})
