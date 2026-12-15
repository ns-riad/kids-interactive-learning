import { describe, expect, it } from 'vitest'
import { publish, blankQuestion } from '../engine/questions'
import { buildReport } from '../engine/score'
import type { Answer, Player, Question } from '../engine/types'
import type { GameDoc } from '../firebase/api'
import { safeText, toCombinedCsv, toCsv } from './csv'
import { reportTables } from './tables'
import { buildWorkbook, readWorkbook } from './xlsx'

const opts = (...t: string[]) => t.map((text) => ({ text }))
const qs: Question[] = [
  { ...blankQuestion('quiz'), prompt: 'কোনটি ফল?', options: opts('আম', 'ইট'), correct: [0] },
  { ...blankQuestion('type'), prompt: 'Capital?', accepted: ['Dhaka'] },
]
const parts = qs.map((q) => publish(q, false, 1))
const player = (uid: string, nickname: string): Player => ({ uid, nickname, studentId: '', custom: '', joinedAt: 1, approved: true, removed: false })
const ans = (uid: string, q: number, value: Answer['value']): Answer => ({ uid, q, value, at: 2000, anchor: 1000, usedMs: 0 })
const players = [player('a', 'ইনায়া'), player('b', '=HYPERLINK("http://x")')]
const answers = [ans('a', 0, 0), ans('a', 1, 'dhaka'), ans('b', 0, 1)]
const settings = { defaultTime: 20, scoring: 'speed' as const, partial: true, negative: 0, streak: false, randomQuestions: false, randomAnswers: false, pool: 0, passPercent: 0 }
const report = buildReport({ questions: parts.map((p) => p.pub), keys: parts.map((p) => p.key), settings, players, answers, played: 2 })
const game = {
  id: 'g1',
  title: 'ফলের কুইজ',
  hostName: 'Teacher',
  pin: '123456',
  questions: parts.map((p) => p.pub),
  settings,
  game: { customField: '' },
  logs: [],
  createdAt: 1000,
  endedAt: 61000,
} as unknown as GameDoc
const tables = reportTables(game, report)

describe('CSV', () => {
  it('starts with a byte-order mark and keeps Bangla text', () => {
    const csv = toCsv(tables[1])
    expect(csv.charCodeAt(0)).toBe(0xfeff)
    expect(csv).toContain('ইনায়া')
  })

  it('stops player names from running as spreadsheet formulas', () => {
    expect(safeText('=1+1')).toBe("'=1+1")
    expect(safeText('-2')).toBe("'-2")
    expect(safeText('@x')).toBe("'@x")
    expect(safeText('Hello')).toBe('Hello')
    expect(toCsv(tables[1])).toContain(`"'=HYPERLINK(""http://x"")"`)
  })

  it('matches the stored answers', () => {
    const rows = tables.find((t) => t.id === 'participants')!.rows
    const inaya = rows.find((r) => r[1] === 'ইনায়া')!
    expect(inaya[0]).toBe(1) // rank
    expect(inaya[2]).toBe(report.players.find((p) => p.uid === 'a')!.score)
    expect(toCombinedCsv(tables)).toContain('Learning Insights')
  })
})

describe('Excel', () => {
  it('writes a real workbook with the 7 sheets and the same numbers', async () => {
    const buf = await buildWorkbook(tables, { title: game.title, author: 'Teacher' })
    // A real .xlsx is a zip file: it starts with "PK".
    expect(new Uint8Array(buf).slice(0, 2)).toEqual(new Uint8Array([0x50, 0x4b]))
    const wb = await readWorkbook(buf)
    expect(wb.worksheets.map((w) => w.name)).toEqual([
      'Session Summary',
      'Participant Results',
      'Question Analysis',
      'Individual Responses',
      'Leaderboard',
      'Answer Distribution',
      'Learning Insights',
    ])
    const ws = wb.getWorksheet('Participant Results')!
    expect(ws.getRow(2).getCell(2).value).toBe('ইনায়া')
    expect(ws.getRow(2).getCell(3).value).toBe(report.players[0].score)
    expect(ws.getRow(3).getCell(2).value).toBe(`'=HYPERLINK("http://x")`)
    expect(ws.views[0]).toMatchObject({ state: 'frozen', ySplit: 1 })
  })
})
