import { describe, expect, it } from 'vitest'
import { blankQuestion, publish } from './questions'
import { buildReport } from './score'
import { badgeText, gameBadges, newBadges, ranksOf, type Badge } from './badges'
import { addGame, emptyCollection, framesOpen, missions, newMissionTiers, readCollection } from './collection'
import { AVATAR_RE, defaultAvatar, formatAvatar, parseAvatar } from './avatar'
import type { Answer, Player } from './types'

/** A game of n multiple-choice questions (option 0 right); `right[uid]` lists the questions each player gets right. */
function game(n: number, right: Record<string, number[]>, opts: { ms?: Record<string, number>; teams?: Record<string, number>; skip?: Record<string, number[]> } = {}) {
  const parts = Array.from({ length: n }, (_, i) => publish({ ...blankQuestion('quiz'), prompt: `Q${i}`, options: [{ text: 'a' }, { text: 'b' }], correct: [0] }, false, i))
  const uids = Object.keys(right)
  const players: Player[] = uids.map((uid, k) => ({ uid, nickname: uid, studentId: '', custom: '', joinedAt: k, approved: true, removed: false, ...(opts.teams ? { team: opts.teams[uid] } : {}) }))
  const answers: Answer[] = []
  for (const uid of uids)
    for (let q = 0; q < n; q++) {
      if (opts.skip?.[uid]?.includes(q)) continue
      const ms = opts.ms?.[uid] ?? 1000
      answers.push({ uid, q, value: right[uid].includes(q) ? 0 : 1, at: q * 100000 + ms, anchor: q * 100000, usedMs: 0 })
    }
  return buildReport({
    questions: parts.map((p) => p.pub),
    keys: parts.map((p) => p.key),
    settings: { scoring: 'accuracy', partial: true, negative: 0, streak: false, passPercent: 0 },
    players,
    answers,
    played: n,
    logs: Array.from({ length: n }, (_, q) => ({ q, startedAt: q * 100000, endedAt: q * 100000 + 20000, limitMs: 20000, skipped: false })),
    teams: opts.teams ? 2 : 0,
  })
}
const ids = (b: Badge[]) => b.map((x) => `${x.id}:${x.tier}:${x.n}`).sort()
const all = (n: number) => Array.from({ length: n }, (_, i) => i)

describe('game badges', () => {
  it('gives places, a perfect game, a streak, quickest answers, a strong finish and answering every question', () => {
    const r = game(6, { ann: all(6), ben: [0, 1, 2, 3], cy: [0], dee: [] }, { ms: { ann: 900, ben: 500, cy: 2000, dee: 3000 } })
    const b = gameBadges(r, { final: true })
    // Ann: first, perfect, streak of 6 (silver), quickest on Q4 and Q5 (where Ben was wrong), strong finish, answered all.
    expect(ids(b.ann)).toEqual(['finish:1:3', 'perfect:2:6', 'podium:2:1', 'quickest:0:2', 'steady:0:6', 'streak:1:6'])
    // Ben: second, streak of 4 (bronze), quickest on Q0 to Q3 (silver).
    expect(ids(b.ben)).toEqual(['podium:1:2', 'quickest:1:4', 'steady:0:6', 'streak:0:4'])
    expect(ids(b.cy)).toEqual(['podium:0:3', 'steady:0:6'])
    // No points, no place.
    expect(ids(b.dee)).toEqual(['steady:0:6'])
  })

  it('during the game gives only the badges that cannot be lost', () => {
    const r = game(6, { ann: all(6), ben: [0, 1, 2, 3], cy: [0], dee: [] }, { ms: { ann: 900, ben: 500 } })
    const b = gameBadges(r, { final: false })
    expect(ids(b.ann)).toEqual(['quickest:0:2', 'streak:1:6'])
    expect(b.cy).toEqual([])
  })

  it('needs enough questions and players for whole-game badges', () => {
    const r = game(2, { solo: all(2) })
    expect(gameBadges(r, { final: true }).solo).toEqual([])
    // Skipping a question loses "answered every question".
    const s = game(3, { ann: [0, 1], ben: [0, 1, 2] }, { skip: { ann: [2] } })
    expect(gameBadges(s, { final: true }).ann.map((x) => x.id)).not.toContain('steady')
  })

  it('climbers rise from their halfway place', () => {
    // Eve gets nothing right in the first half and everything in the second; the others the other way round.
    const r = game(8, { a: [0, 1, 2, 3], b: [0, 1, 2], c: [0, 1], d: [0], eve: [4, 5, 6, 7] })
    const b = gameBadges(r, { final: true })
    expect(b.eve.find((x) => x.id === 'climber')).toEqual({ id: 'climber', tier: 1, n: 4 })
    expect(b.a.find((x) => x.id === 'climber')).toBeUndefined()
  })

  it('gives the winning team and a reached class goal to everyone in it', () => {
    const r = game(3, { a: all(3), b: all(3), c: [], d: [0] }, { teams: { a: 0, b: 0, c: 1, d: 1 } })
    const b = gameBadges(r, { final: true, goal: 50 })
    expect(b.a.map((x) => x.id)).toContain('team')
    expect(b.c.map((x) => x.id)).not.toContain('team')
    // Class average 7/12 of the best possible = 58% >= 50%.
    expect(b.c.map((x) => x.id)).toContain('goal')
    expect(gameBadges(r, { final: true, goal: 90 }).a.map((x) => x.id)).not.toContain('goal')
  })

  it('finds new or better badges, ranks ties together and writes badges as text', () => {
    expect(newBadges([{ id: 'streak', tier: 0, n: 3 }], [{ id: 'streak', tier: 0, n: 4 }])).toEqual([])
    expect(newBadges([{ id: 'streak', tier: 0, n: 4 }], [{ id: 'streak', tier: 1, n: 5 }]).length).toBe(1)
    expect(newBadges(undefined, [{ id: 'quickest', tier: 0, n: 1 }]).length).toBe(1)
    expect([
      ...ranksOf(
        new Map([
          ['a', 5],
          ['b', 9],
          ['c', 5],
        ]),
      ),
    ]).toEqual([
      ['b', 1],
      ['a', 2],
      ['c', 2],
    ])
    expect(badgeText({ id: 'podium', tier: 2, n: 1 })).toBe('First place')
    expect(badgeText({ id: 'streak', tier: 1, n: 6 })).toBe('Streak of 6')
  })
})

describe('my collection and missions', () => {
  const rec = (gameId: string, badges: Badge[], right = 5) => ({ gameId, at: 1, title: 'Quiz', score: 100, rank: 1, players: 4, right, answered: 6, badges })

  it('adds each game once and counts badges, places and perfect games', () => {
    let c = addGame(
      emptyCollection(),
      rec('g1', [
        { id: 'podium', tier: 2, n: 1 },
        { id: 'perfect', tier: 2, n: 6 },
      ]),
    )
    c = addGame(c, rec('g1', [{ id: 'podium', tier: 2, n: 1 }]))
    c = addGame(c, rec('g2', [{ id: 'podium', tier: 0, n: 3 }]))
    expect(c.totals).toEqual({ games: 2, right: 10, answered: 12, podiums: 2, wins: 1, perfect: 1 })
    expect(c.badges.podium).toEqual({ count: 2, best: 2 })
    expect(c.recent.map((g) => g.gameId)).toEqual(['g2', 'g1'])
  })

  it('works out mission tiers, opens avatar frames and notices new tiers', () => {
    const before = emptyCollection()
    expect(framesOpen(before)).toBe(1)
    const after = addGame(before, rec('g1', [{ id: 'steady', tier: 0, n: 6 }], 12))
    const m = Object.fromEntries(missions(after).map((x) => [x.id, x]))
    expect(m.games).toMatchObject({ value: 1, tier: 0, next: 5 })
    expect(m.right).toMatchObject({ value: 12, tier: 0, next: 50 })
    expect(m.perfect).toMatchObject({ value: 0, tier: -1, next: 1 })
    expect(framesOpen(after)).toBe(2)
    expect(newMissionTiers(before, after).map((x) => x.id)).toEqual(['games', 'right', 'badges'])
  })

  it('reads stored data safely', () => {
    expect(readCollection('not json')).toEqual(emptyCollection())
    expect(readCollection(null)).toEqual(emptyCollection())
    const c = addGame(emptyCollection(), rec('g1', []))
    expect(readCollection(JSON.stringify(c))).toEqual(c)
  })
})

describe('avatars', () => {
  it('formats, reads and falls back to one picked from the id', () => {
    const a = { icon: 'rocket' as const, color: 3, frame: 2 }
    expect(formatAvatar(a)).toBe('rocket.3.2')
    expect(AVATAR_RE.test('rocket.3.2')).toBe(true)
    expect(parseAvatar('rocket.3.2', 'u1')).toEqual(a)
    expect(parseAvatar('unicorn.3.2', 'u1')).toEqual(defaultAvatar('u1'))
    expect(parseAvatar('rocket.9.2', 'u1')).toEqual(defaultAvatar('u1'))
    expect(defaultAvatar('u1')).toEqual(defaultAvatar('u1'))
    expect(defaultAvatar('u1').frame).toBe(0)
  })
})
