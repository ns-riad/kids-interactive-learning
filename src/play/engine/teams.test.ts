import { describe, expect, it } from 'vitest'
import { reportTables } from '../export/tables'
import type { GameDoc } from '../firebase/api'
import { blankQuestion, publish } from './questions'
import { buildReport } from './score'
import { balanceTeams, smallestTeam, teamName, teamRows } from './teams'
import { defaultGameSettings, defaultSettings, type Answer, type Player, type Question } from './types'

const player = (uid: string, team?: number, joinedAt = 0, removed = false): Player => ({
  uid,
  nickname: uid,
  studentId: '',
  custom: '',
  joinedAt,
  approved: true,
  removed,
  ...(team === undefined ? {} : { team }),
})

describe('team names', () => {
  it('names teams in both languages', () => {
    expect(teamName(1, 'en')).toBe('Team Blue')
    expect(teamName(0, 'bn')).toBe('লাল দল')
    expect(teamName(9, 'en')).toBe('')
  })
})

describe('balancing teams', () => {
  it('suggests the smallest team', () => {
    expect(smallestTeam([player('a', 0), player('b', 0), player('c', 1)], 3)).toBe(2)
    expect(smallestTeam([player('a', 0), player('x', 1, 0, true)], 2)).toBe(1)
  })

  it('keeps balanced teams as they are', () => {
    expect(balanceTeams([player('a', 0), player('b', 1), player('c', 0), player('d', 1)], 2)).toEqual({})
  })

  it('gives players without a team a place in the smallest teams', () => {
    const moves = balanceTeams([player('a', 0, 1), player('b', 0, 2), player('c', undefined, 3), player('d', undefined, 4)], 2)
    expect(moves).toEqual({ c: 1, d: 1 })
  })

  it('evens out when everyone picked the same team, moving the latest joiners', () => {
    const ps = ['a', 'b', 'c', 'd', 'e', 'f'].map((u, i) => player(u, 0, i))
    const moves = balanceTeams(ps, 3)
    const sizes = [0, 0, 0]
    for (const p of ps) sizes[moves[p.uid] ?? p.team!]++
    expect(sizes).toEqual([2, 2, 2])
    expect(moves.a).toBeUndefined()
    expect(moves.b).toBeUndefined()
  })

  it('ignores removed players', () => {
    expect(balanceTeams([player('a', 0), player('b', 0, 1, true), player('c', 1)], 2)).toEqual({})
  })
})

describe('team standings', () => {
  it('ranks by the average score, so a small team can win, and lists empty teams', () => {
    const rows = teamRows(
      [
        { team: 0, score: 900, accuracy: 90, removed: false },
        { team: 0, score: 100, accuracy: 10, removed: false },
        { team: 1, score: 600, accuracy: 60, removed: false },
        { team: 1, score: 2000, accuracy: 100, removed: true },
      ],
      3,
    )
    expect(rows.map((r) => [r.team, r.score, r.members, r.rank])).toEqual([
      [1, 600, 1, 1],
      [0, 500, 2, 2],
      [2, 0, 0, 3],
    ])
    expect(rows[1].total).toBe(1000)
    expect(rows[1].accuracy).toBe(50)
  })

  it('shares a rank on equal scores and is empty without teams', () => {
    const rows = teamRows(
      [
        { team: 0, score: 500, accuracy: 0, removed: false },
        { team: 1, score: 500, accuracy: 0, removed: false },
      ],
      2,
    )
    expect(rows.map((r) => r.rank)).toEqual([1, 1])
    expect(teamRows([{ team: 0, score: 1, accuracy: 0, removed: false }], 0)).toEqual([])
  })
})

describe('a game played in teams', () => {
  const q: Question = { ...blankQuestion('quiz'), prompt: 'Q', options: [{ text: 'a' }, { text: 'b' }], correct: [0] }
  const { pub, key } = publish(q, false, 1)
  const right = key.correct[0]
  const ans = (uid: string, v: number): Answer => ({ uid, q: 0, value: v, at: 1000, anchor: 1000, usedMs: 0 })
  const players = [player('a', 0), player('b', 0), player('c', 1), player('d')]
  const report = buildReport({
    questions: [pub],
    keys: [key],
    settings: { ...defaultSettings, scoring: 'accuracy' },
    players,
    answers: [ans('a', right), ans('b', 1 - right), ans('c', right), ans('d', right)],
    played: 1,
    teams: 2,
  })

  it('carries each player’s team into the report and ranks the teams', () => {
    expect(report.players.find((p) => p.uid === 'a')!.team).toBe(0)
    expect(report.players.find((p) => p.uid === 'd')!.team).toBeUndefined()
    expect(report.teams.map((t) => [t.team, t.score, t.members])).toEqual([
      [1, 1000, 1],
      [0, 500, 2],
    ])
  })

  it('adds a Team column and a Teams sheet to the exports, only in team mode', () => {
    const g = {
      id: 'g',
      title: 'T',
      hostName: '',
      pin: '123456',
      mode: 'live',
      closesAt: null,
      endedAt: null,
      createdAt: 0,
      logs: [],
      settings: defaultSettings,
      game: { ...defaultGameSettings, teams: 2 },
      questions: [pub],
    } as unknown as GameDoc
    const tables = reportTables(g, report)
    const parts = tables.find((t) => t.id === 'participants')!
    const ti = parts.columns.findIndex((c) => c.header === 'Team')
    expect(ti).toBeGreaterThan(0)
    expect(parts.rows.find((r) => r[1] === 'a')![ti]).toBe('Team Red')
    const teams = tables.find((t) => t.id === 'teams')!
    expect(teams.rows[0]).toEqual([1, 'Team Blue', 1, 1000, 1000, 100, 'c'])
    const plain = buildReport({ questions: [pub], keys: [key], settings: defaultSettings, players, answers: [], played: 1 })
    expect(reportTables(g, plain).some((t) => t.id === 'teams')).toBe(false)
  })
})
