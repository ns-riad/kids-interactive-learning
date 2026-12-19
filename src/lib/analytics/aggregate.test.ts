import { describe, expect, it } from 'vitest'
// @ts-expect-error plain JavaScript module of the daily job
import { aggregateDay, aggregateGames, dayOf, dayRange, mergeSum, mostMissed, yesterday } from '../../../scripts/analytics/aggregate.mjs'

const [start] = dayRange('2026-12-16')
const s = (over: Record<string, unknown>) => ({
  installId: 'dev1',
  childId: 'k1',
  classNo: 1,
  country: 'BD',
  device: 'phone',
  os: 'Android',
  lang: 'bn',
  appVersion: '2026-12-16',
  startedAt: start + 10 * 3600_000,
  lastAt: start + 10 * 3600_000 + 10 * 60_000,
  pages: { '/': 1, '/book/c1-bangla/:n': 2 },
  lessons: { 'c1-bangla:19': { opened: 1, done: 1 } },
  quizzes: [{ lessonId: 'c1-bangla:19', asked: 8, firstTry: 6, xp: 70, ms: 1 }],
  items: { q1: [1, 0], q2: [0, 1] },
  wrong: { q2: { '3': 1 } },
  games: { chess: { started: { '0': 1, '1': 1 }, cleared: { '0': 3 }, ms: 60000 } },
  preschool: { sort: { rounds: 4, firstTry: 3 } },
  live: [{ gameId: 'g1', mode: 'homework', score: 900, rank: 1, players: 3 }],
  feed: [],
  answers: 2,
  right: 1,
  ...over,
})

describe('daily analytics sums', () => {
  it('uses Bangladesh days', () => {
    expect(dayRange('2026-12-16')).toEqual([Date.UTC(2026, 11, 15, 18), Date.UTC(2026, 11, 16, 18)])
    expect(dayOf(Date.UTC(2026, 11, 15, 18, 30))).toBe('2026-12-16')
    expect(yesterday(Date.UTC(2026, 11, 17, 1))).toBe('2026-12-16')
  })

  it('sums a day of sessions', () => {
    const sessions = [
      s({}),
      s({ installId: 'dev2', childId: 'k2', classNo: 2, device: 'desktop', items: { q2: [1, 0] }, wrong: {}, live: [] }),
      s({ childId: null, classNo: null, country: null, pages: { '/': 1 }, lessons: {}, quizzes: [], items: {}, wrong: {}, games: {}, preschool: {}, live: [], answers: 0, right: 0 }),
    ]
    const students = { k1: { createdAt: start - 5 * 86400_000, district: 'Dhaka', age: 5, country: 'BD', classNo: 1 }, k2: { createdAt: start + 3600_000, country: 'IT', classNo: 2 } }
    const { daily: d, perChild } = aggregateDay('2026-12-16', sessions, students)
    expect([d.sessions, d.installs, d.children, d.sessionsWithoutLearner]).toEqual([3, 2, 2, 1])
    expect([d.newChildren, d.returningChildren]).toEqual([1, 1])
    expect(d.minutes).toBe(30)
    expect(d.items).toEqual({ q1: [1, 0], q2: [1, 1] })
    expect(d.wrong).toEqual({ q2: { '3': 1 } })
    expect(d.pages['/']).toBe(3)
    expect(d.books['c1-bangla']).toBe(4)
    expect(d.lessons['c1-bangla:19']).toEqual([2, 2])
    expect(d.games.chess).toEqual({ started: { '0': 2, '1': 2 }, cleared: { '0': 2 }, stars: 6, ms: 120000 })
    expect([d.levelsStarted, d.levelsCleared, d.preschoolRounds, d.quizzes, d.xp]).toEqual([4, 2, 8, 2, 140])
    expect(d.live).toEqual({ live: 0, homework: 1, players: 3 })
    expect(d.by.device).toEqual({ phone: 2, desktop: 1 })
    expect(d.by.hour).toEqual({ '10': 3 })
    expect(d.childrenBy.district).toEqual({ Dhaka: 1, 'not set': 1 })
    expect(d.childrenBy.country).toEqual({ BD: 1, IT: 1 })
    expect(perChild.k1).toMatchObject({ sessions: 1, minutes: 10, answers: 2, right: 1, xp: 70, quizzes: 1, lessonsDone: 1, levelsCleared: 1, liveResults: 1 })
    expect(perChild.k1.board.xp).toBe(70)
  })

  it('a tab left open counts as at most 3 hours', () => {
    const { daily } = aggregateDay('2026-12-16', [s({ lastAt: start + 10 * 3600_000 + 20 * 3600_000 })], {})
    expect(daily.minutes).toBe(180)
  })

  it('adds documents together for all-time and 90-day totals', () => {
    const a = { sessions: 2, items: { q1: [1, 2] }, by: { os: { iOS: 1 } }, date: 'x' }
    mergeSum(a, { sessions: 3, items: { q1: [1, 1], q2: [0, 1] }, by: { os: { iOS: 1, Android: 2 } }, date: 'y' })
    expect(a).toEqual({ sessions: 5, items: { q1: [2, 3], q2: [0, 1] }, by: { os: { iOS: 2, Android: 2 } }, date: 'x' })
  })

  it('lists the most-missed items with enough answers', () => {
    const top = mostMissed({ a: [1, 9], b: [8, 2], c: [0, 3], d: [5, 0] }, { a: { '2': 7 } })
    expect(top.map((x: { id: string }) => x.id)).toEqual(['a', 'b'])
    expect(top[0]).toMatchObject({ asked: 10, wrong: 9, rate: 0.9, picks: { '2': 7 } })
  })
})

describe('aggregateGames', () => {
  it('counts games, kinds, players, question types and hosts', () => {
    const out = aggregateGames([
      { hostUid: 'h1', hostName: 'Teacher One', mode: undefined, phase: 'ended', types: ['quiz', 'quiz', 'truefalse'], players: 20 },
      { hostUid: 'h1', hostName: 'Teacher One', mode: 'homework', phase: 'lobby', types: ['type'], players: 5 },
      { hostUid: 'h2', hostName: 'Teacher Two', mode: undefined, phase: 'ended', types: [], players: 0 },
    ])
    expect(out).toEqual({
      hosted: 3,
      live: 2,
      homework: 1,
      ended: 2,
      players: 25,
      questions: 4,
      types: { quiz: 2, truefalse: 1, type: 1 },
      hosts: { h1: 2, h2: 1 },
      hostNames: { h1: 'Teacher One', h2: 'Teacher Two' },
    })
  })
  it('keeps only the busiest hosts by name, and sums across days', () => {
    const many = Array.from({ length: 60 }, (_, i) => ({ hostUid: `h${i}`, hostName: `T${i}`, phase: 'ended', types: [], players: 1 }))
    const out = aggregateGames([...many, { hostUid: 'h59', hostName: 'T59', phase: 'ended', types: [], players: 1 }])
    expect(Object.keys(out.hosts)).toHaveLength(50)
    expect(out.hosts.h59).toBe(2)
    expect(out.hosted).toBe(61)
    const sum = mergeSum(mergeSum({}, aggregateGames(many.slice(0, 2))), aggregateGames(many.slice(1, 3)))
    expect(sum.hosts).toEqual({ h0: 1, h1: 2, h2: 1 })
    expect(sum.hostNames).toEqual({ h0: 'T0', h1: 'T1', h2: 'T2' })
  })
})
