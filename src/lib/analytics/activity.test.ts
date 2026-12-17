import { describe, expect, it } from 'vitest'
import { CAPS, createRecorder, pageKey } from './activity'

const setup = () => {
  let t = 1_800_000_000_000
  let child: { id: string; classNo: number; country?: string } | null = { id: 'k1', classNo: 1 }
  const rec = createRecorder(
    () => child,
    () => t,
  )
  return {
    rec,
    tick: (ms: number) => (t += ms),
    pick: (c: typeof child) => (child = c),
  }
}

describe('activity sessions', () => {
  it('normalises page addresses', () => {
    expect(pageKey('/book/c1-bangla/12')).toBe('/book/c1-bangla/:n')
    expect(pageKey('/explore/chess/0')).toBe('/explore/chess/:n')
    expect(pageKey('/play/game/abc123XYZ/screen')).toBe('/play/game')
    expect(pageKey('/')).toBe('/')
  })

  it('records a visit: pages, a lesson, first-try answers, a quiz, a wrong choice', () => {
    const { rec, tick } = setup()
    rec.page('/book/c1-bangla/19')
    rec.lessonOpened('c1-bangla:19')
    rec.answer('q1', true, true)
    rec.answer('q2', false, true)
    rec.wrongChoice('q2', 3)
    rec.answer('q2', true, false) // a retry: not counted as a first try
    tick(90_000)
    rec.quizDone('c1-bangla:19', { asked: 2, firstTry: 1, xp: 15 })
    const s = rec.state.current!
    expect(s.childId).toBe('k1')
    expect(s.country).toBe('BD')
    expect(s.pages['/book/c1-bangla/:n']).toBe(1)
    expect(s.items).toEqual({ q1: [1, 0], q2: [0, 1] })
    expect(s.wrong.q2).toEqual({ 3: 1 })
    expect([s.answers, s.right]).toEqual([2, 1])
    expect(s.lessons['c1-bangla:19']).toEqual({ opened: 1, done: 1 })
    expect(s.quizzes[0]).toMatchObject({ asked: 2, firstTry: 1, xp: 15, ms: 90_000 })
    expect(s.feed.map((f) => f.type)).toEqual(['quizDone'])
    expect(rec.state.dirty).toBe(true)
  })

  it('Creative zone: levels started, best stars of cleared levels, time played', () => {
    const { rec, tick } = setup()
    rec.levelStarted('chess', 0)
    tick(40_000)
    rec.levelFinished('chess', 0, 2)
    rec.levelStarted('chess', 1)
    tick(10_000)
    rec.levelFinished('chess', 1, 0)
    const g = rec.state.current!.games.chess
    expect(g.started).toEqual({ 0: 1, 1: 1 })
    expect(g.cleared).toEqual({ 0: 2 })
    expect(g.ms).toBe(50_000)
    expect(rec.state.current!.feed).toHaveLength(1)
  })

  it('a live result is kept once per game', () => {
    const { rec } = setup()
    const r = { gameId: 'g1', mode: 'homework', score: 1250, rank: 1, players: 1 }
    rec.liveResult(r)
    rec.liveResult(r)
    expect(rec.state.current!.live).toHaveLength(1)
  })

  it('a pause of over 30 minutes or another learner starts a new session; picking a learner keeps the visit', () => {
    const { rec, tick, pick } = setup()
    pick(null)
    rec.page('/profiles')
    const first = rec.state.current!.id
    pick({ id: 'k1', classNo: 2, country: 'IT' })
    rec.page('/')
    expect(rec.state.current!.id).toBe(first)
    expect(rec.state.current!.classNo).toBe(2)
    pick({ id: 'k2', classNo: 1 })
    rec.page('/')
    expect(rec.state.current!.id).not.toBe(first)
    expect(rec.state.unsent).toHaveLength(1)
    tick(31 * 60_000)
    rec.page('/')
    expect(rec.state.unsent).toHaveLength(2)
  })

  it('stays within the caps the rules check', () => {
    const { rec } = setup()
    for (let i = 0; i < CAPS.items + 50; i++) rec.answer(`q${i}`, true, true)
    for (let i = 0; i < CAPS.pages + 20; i++) rec.page(`/x${i}`)
    for (let i = 0; i < CAPS.feed + 10; i++) rec.lessonDone(`l${i % 70}`)
    const s = rec.state.current!
    expect(Object.keys(s.items)).toHaveLength(CAPS.items)
    expect(Object.keys(s.pages)).toHaveLength(CAPS.pages)
    expect(s.feed).toHaveLength(CAPS.feed)
    expect(s.answers).toBe(CAPS.items + 50)
  })
})
