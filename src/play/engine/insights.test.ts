import { describe, expect, it } from 'vitest'
import { gameSummary, hardQuestions, learners, lessonsWeak, overview, pickGames, quizRuns, readSummary, slope, type GameSummary, type SummaryPerson } from './insights'
import { blankQuestion, publish } from './questions'
import { buildReport } from './score'
import { defaultSettings, type Answer, type Player, type Question } from './types'

const DAY = 86_400_000
const person = (n: string, pc: number, extra: Partial<SummaryPerson> = {}): SummaryPerson => ({ k: `name:${n.toLowerCase()}`, n, pc, sc: pc * 10, r: 1, right: 1, done: 2, of: 2, ...extra })
const game = (i: number, people: SummaryPerson[], extra: Partial<GameSummary> = {}): GameSummary => {
  const avg = people.length ? people.reduce((a, p) => a + p.pc, 0) / people.length : 0
  return {
    v: 1,
    gameId: `g${i}`,
    quizId: 'q1',
    title: 'Fractions',
    mode: 'live',
    seriesId: null,
    at: 1_000_000 + i * DAY,
    players: people.length,
    max: 1000,
    avgPercent: avg,
    medianPercent: avg,
    passRate: null,
    questions: [
      { t: 'quiz', p: 'What is 1/2 + 1/4?', pct: 40, lesson: 'c3-math:4' },
      { t: 'poll', p: 'Did you like it?', pct: null },
    ],
    people,
    ...extra,
  }
}

describe('a game summary', () => {
  const quiz = (prompt: string): Question => ({ ...blankQuestion('quiz'), prompt, options: [{ text: 'a' }, { text: 'b' }], correct: [0], source: { lessonId: 'c1-math:2' } })
  const parts = [quiz('One?'), quiz('Two?'), { ...blankQuestion('poll'), prompt: 'Like it?', options: [{ text: 'y' }, { text: 'n' }] }].map((q, i) => publish(q, false, i))
  const pl = (uid: string, nickname: string, studentId = ''): Player => ({ uid, nickname, studentId, custom: '', joinedAt: 0, approved: true, removed: false })
  const ans = (uid: string, q: number, value: number): Answer => ({ uid, q, value, at: 1000, anchor: 0, usedMs: 0 })
  const report = buildReport({
    questions: parts.map((p) => p.pub),
    keys: parts.map((p) => p.key),
    settings: { ...defaultSettings, scoring: 'accuracy', passPercent: 60 },
    players: [pl('a', 'Asha', ' S-12 '), pl('b', 'Bilu'), { ...pl('c', 'Gone'), removed: true }],
    answers: [ans('a', 0, 0), ans('a', 1, 0), ans('a', 2, 0), ans('b', 0, 1)],
    played: 3,
  })
  const s = gameSummary({ id: 'g1', quizId: 'q1', title: 'Counting', mode: 'homework', seriesId: 's1', createdAt: 5 }, report)

  it('keeps the players, their percent, and the student ID as the key across games', () => {
    expect(s.players).toBe(2)
    expect(s.people.map((p) => [p.k, p.n, p.id, p.pc, p.right, p.done, p.of])).toEqual([
      ['id:s-12', 'Asha', 'S-12', 100, 2, 2, 2],
      ['name:bilu', 'Bilu', undefined, 0, 0, 1, 2],
    ])
    expect(s.avgPercent).toBe(50)
    expect(s.passRate).toBe(0.5)
    expect(s.max).toBe(2000)
  })

  it('keeps each question’s share of right answers, none for a poll, and the lesson', () => {
    expect(s.questions).toEqual([
      { t: 'quiz', p: 'One?', pct: 50, lesson: 'c1-math:2' },
      { t: 'quiz', p: 'Two?', pct: 50, lesson: 'c1-math:2' },
      { t: 'poll', p: 'Like it?', pct: null },
    ])
  })

  it('reads back only summaries of this version', () => {
    expect(readSummary(JSON.parse(JSON.stringify(s)))).toEqual(s)
    expect(readSummary({ ...s, v: 99 })).toBeNull()
    expect(readSummary(null)).toBeNull()
  })
})

describe('insights across games', () => {
  const now = 1_000_000 + 40 * DAY
  const games = [
    game(1, [person('Asha', 90), person('Bilu', 60), person('Mitu', 40)]),
    game(10, [person('Asha', 80), person('Bilu', 55), person('Mitu', 45)]),
    game(20, [person('Asha', 85), person('Bilu', 45)], { mode: 'homework' }),
    game(30, [person('Asha', 95), person('Bilu', 35)]),
    game(35, [person('Asha', 100), person('Bilu', 30)], { quizId: 'q2', title: 'Shapes' }),
  ]

  it('picks games by period, mode and quiz, oldest first', () => {
    expect(pickGames(games, { period: '30', mode: 'all' }, now).map((g) => g.gameId)).toEqual(['g10', 'g20', 'g30', 'g35'])
    expect(pickGames(games, { period: 'all', mode: 'homework' }, now).map((g) => g.gameId)).toEqual(['g20'])
    expect(pickGames(games, { period: 'all', mode: 'all', quizIds: ['q2'] }, now).map((g) => g.gameId)).toEqual(['g35'])
    expect(pickGames([...games].reverse(), { period: 'all', mode: 'all' }, now)[0].gameId).toBe('g1')
  })

  it('works out a line through the points', () => {
    expect(slope([10, 20, 30])).toBe(10)
    expect(slope([50])).toBe(0)
    expect(slope([30, 30, 30, 30])).toBe(0)
  })

  it('sums up the class', () => {
    const o = overview(games)
    expect(o.games).toBe(5)
    expect(o.learners).toBe(3)
    expect(o.plays).toBe(12)
    expect(o.avgPercent).toBe(63.3)
    expect(o.change).not.toBeNull()
    expect(overview(games.slice(0, 2)).change).toBeNull()
  })

  it('follows each learner and flags who needs attention', () => {
    const rows = learners(games)
    const by = Object.fromEntries(rows.map((r) => [r.nickname, r]))
    expect(rows.map((r) => r.nickname)).toEqual(['Asha', 'Bilu', 'Mitu'])
    expect(by.Asha.played).toBe(5)
    expect(by.Asha.flags).toEqual([])
    expect(by.Bilu.percents).toEqual([60, 55, 45, 35, 30])
    expect(by.Bilu.trend).toBeLessThan(-5)
    expect(by.Bilu.flags).toEqual(['low', 'falling'])
    expect(by.Mitu.percents).toEqual([40, 45, null, null, null])
    expect(by.Mitu.flags).toEqual(['low', 'absent'])
    expect(by.Mitu.last).toBeNull()
  })

  it('counts a learner on two devices in one game once, with the better result', () => {
    const rows = learners([game(1, [person('Asha', 40), person('Asha', 70)])])
    expect(rows).toHaveLength(1)
    expect(rows[0].played).toBe(1)
    expect(rows[0].percents).toEqual([70])
  })

  it('lists quizzes played more than once with the change from the first run', () => {
    const runs = quizRuns(games)
    expect(runs[0].quizId).toBe('q1')
    expect(runs[0].runs).toHaveLength(4)
    expect(runs[0].change).toBeCloseTo(runs[0].runs[3].avgPercent - runs[0].runs[0].avgPercent, 1)
    expect(runs[1].change).toBeNull()
  })

  it('finds the hardest questions across runs, weighted by players', () => {
    const g = [game(1, [person('A', 1), person('B', 1)]), game(2, [person('A', 1), person('B', 1), person('C', 1), person('D', 1)], { questions: [{ t: 'quiz', p: 'What is 1/2 + 1/4?', pct: 70 }] })]
    const hard = hardQuestions(g)
    expect(hard).toHaveLength(1)
    expect(hard[0]).toMatchObject({ prompt: 'What is 1/2 + 1/4?', asked: 6, games: 2, pct: 60 })
    expect(hardQuestions(g, 20, 10)).toEqual([])
    expect(lessonsWeak(g)).toEqual([{ lesson: 'c3-math:4', pct: 40, asked: 2 }])
  })
})
