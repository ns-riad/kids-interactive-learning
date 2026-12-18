import { describe, expect, it } from 'vitest'
import { seriesTables } from '../export/seriesTables'
import type { Report } from './score'
import { bonusMarks, playerKey, seriesStandings, type SeriesGame } from './series'

type P = { nickname: string; studentId?: string; score: number; rank: number; removed?: boolean }
const game = (id: string, date: number, max: number, players: P[]): SeriesGame => ({
  id,
  title: `Quiz ${id}`,
  date,
  report: {
    summary: { maxScore: max },
    players: players.map((p, i) => ({ uid: `${id}-${i}`, studentId: '', removed: false, ...p })),
  } as unknown as Report,
})

describe('series standings', () => {
  it('matches players by student ID first, otherwise by nickname ignoring case and spacing', () => {
    expect(playerKey({ studentId: ' 2101 045 ', nickname: 'Rafi' })).toBe('id:2101045')
    expect(playerKey({ studentId: '', nickname: '  Happy   Fox ' })).toBe(playerKey({ studentId: '', nickname: 'happy fox' }))
    expect(playerKey({ studentId: '', nickname: 'Rafi' })).not.toBe(playerKey({ studentId: '7', nickname: 'Rafi' }))
  })

  it('adds up the games in date order, counts a missed game as 0, and ranks by the total', () => {
    const s = seriesStandings([
      game('b', 200, 1000, [
        { nickname: 'Rafi K', studentId: '7', score: 900, rank: 1 },
        { nickname: 'Mitu', score: 400, rank: 2 },
      ]),
      game('a', 100, 2000, [
        { nickname: 'Rafi', studentId: '7', score: 1000, rank: 2 },
        { nickname: 'mitu', score: 1500, rank: 1 },
        { nickname: 'Asha', score: 2000, rank: 1 },
      ]),
    ])
    expect(s.games.map((g) => g.id)).toEqual(['a', 'b'])
    const by = Object.fromEntries(s.rows.map((r) => [r.name, r]))
    expect(by['Rafi K'].perGame).toEqual([1000, 900]) // newest nickname, same ID
    expect(by['Rafi K'].total).toBe(1900)
    expect(by.Mitu.perGame).toEqual([1500, 400])
    expect(by.Asha.perGame).toEqual([2000, null])
    expect(by.Asha.played).toBe(1)
    expect(by.Asha.max).toBe(3000)
    expect(by.Asha.percent).toBeCloseTo(66.67, 1)
    expect(s.rows.map((r) => [r.name, r.rank])).toEqual([
      ['Asha', 1],
      ['Mitu', 2], // a tie shares the place; listed by name
      ['Rafi K', 2],
    ])
    expect(by['Rafi K'].wins).toBe(1)
    expect(by['Rafi K'].bestRank).toBe(1)
  })

  it('keeps the better score when someone joined one game twice, and leaves out removed players', () => {
    const s = seriesStandings([
      game('a', 1, 1000, [
        { nickname: 'Asha', score: 300, rank: 2 },
        { nickname: 'asha', score: 700, rank: 1 },
        { nickname: 'Gone', score: 900, rank: 1, removed: true },
      ]),
    ])
    expect(s.rows).toHaveLength(1)
    expect(s.rows[0].total).toBe(700)
    expect(s.rows[0].played).toBe(1)
  })

  it('works out bonus marks to two decimals', () => {
    expect(bonusMarks(66.6667, 5)).toBe(3.33)
    expect(bonusMarks(100, 10)).toBe(10)
    expect(bonusMarks(120, 10)).toBe(10)
    expect(bonusMarks(-5, 10)).toBe(0)
  })

  it('makes a standings sheet with a column per game and bonus marks', () => {
    const s = seriesStandings([game('a', Date.UTC(2027, 0, 5), 1000, [{ nickname: 'Asha', studentId: 'S1', score: 500, rank: 1 }]), game('b', Date.UTC(2027, 0, 12), 1000, [])])
    const [st, games, about] = seriesTables('DLD Lab', s, 5)
    expect(st.columns.map((c) => c.header)).toEqual([
      'Rank',
      'Player',
      'Student ID',
      'G1 2027-01-05 (max 1000)',
      'G2 2027-01-12 (max 1000)',
      'Total',
      'Maximum',
      'Score %',
      'Games played',
      'Wins',
      'Bonus (out of 5)',
    ])
    expect(st.rows[0]).toEqual([1, 'Asha', 'S1', 500, null, 500, 2000, 25, 1, 1, 1.25])
    expect(games.rows).toEqual([
      ['G1', 'Quiz a', '2027-01-05', 1000, 1],
      ['G2', 'Quiz b', '2027-01-12', 1000, 0],
    ])
    expect(about.rows[0]).toEqual(['Series', 'DLD Lab'])
    expect(seriesTables('x', s, 0)[0].columns.some((c) => c.header.startsWith('Bonus'))).toBe(false)
  })

  it('counts only the best N games by percent, a missed game being the first to go, and ranks by percent', () => {
    const games = [
      game('a', 1, 1000, [
        { nickname: 'Asha', score: 1000, rank: 1 },
        { nickname: 'Babu', score: 200, rank: 2 },
      ]),
      game('b', 2, 2000, [
        { nickname: 'Asha', score: 500, rank: 2 },
        { nickname: 'Babu', score: 1800, rank: 1 },
      ]),
      game('c', 3, 1000, [{ nickname: 'Babu', score: 900, rank: 1 }]),
    ]
    const s = seriesStandings(games, 2)
    const by = Object.fromEntries(s.rows.map((r) => [r.name, r]))
    // Asha: 100% and 25% played, c missed (0%): best two are a and b.
    expect(by.Asha.counted).toEqual([true, true, false])
    expect([by.Asha.total, by.Asha.max]).toEqual([1500, 3000])
    // Babu: 20%, 90%, 90%: a is dropped.
    expect(by.Babu.counted).toEqual([false, true, true])
    expect([by.Babu.total, by.Babu.max]).toEqual([2700, 3000])
    expect(by.Babu.percent).toBe(90)
    expect(s.rows.map((r) => [r.name, r.rank])).toEqual([
      ['Babu', 1],
      ['Asha', 2],
    ])
    // N at or above the number of games means every game counts.
    expect(seriesStandings(games, 3).rows.find((r) => r.name === 'Asha')!.counted).toEqual([true, true, true])
    const [st, , about] = seriesTables('x', s, 0, 2)
    const ci = st.columns.findIndex((c) => c.header === 'Counted (best 2)')
    expect(st.rows.find((r) => r[1] === 'Babu')![ci]).toBe('G2 G3')
    expect(about.rows.find((r) => r[0] === 'Games counted')![1]).toMatch(/best 2 of 3/)
  })
})
