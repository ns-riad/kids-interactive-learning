/**
 * Insights across games (Phase 9): a host's own games over time, each learner across games, repeated runs of a quiz
 * and the questions a class finds hardest. Each finished game keeps a small summary (`GameSummary`, stored host-only
 * in games/{id}/secret/summary), so the insights page reads one document per game instead of every answer.
 * Pure functions; no Firebase, no React.
 */
import { median } from './score'
import { playerKey } from './series'
import type { Report } from './score'
import { SCORED, type QType } from './types'
import { slope } from './trend'

export { slope }

export const SUMMARY_VERSION = 1
/** Longest question text kept in a summary. */
const PROMPT_LEN = 80

export type SummaryQuestion = {
  /** Question type. */
  t: QType
  /** The question text, shortened. */
  p: string
  /** Percent of the players who answered it right; null for a question without marks or one that was skipped. */
  pct: number | null
  /** The book lesson it came from, if any. */
  lesson?: string
}
export type SummaryPerson = {
  /** The player key across games: the student ID when given, else the nickname (as series do). */
  k: string
  /** Nickname and student ID as typed. */
  n: string
  id?: string
  /** Percent of the game's maximum, score and place. */
  pc: number
  sc: number
  r: number
  /** Questions right, answered and with marks. */
  right: number
  done: number
  of: number
}
export type GameSummary = {
  v: number
  gameId: string
  quizId: string
  title: string
  mode: 'live' | 'homework'
  seriesId: string | null
  /** When the game was made. */
  at: number
  players: number
  max: number
  avgPercent: number
  medianPercent: number
  /** With a pass mark: the share of players who passed (0 to 1), else null. */
  passRate: number | null
  questions: SummaryQuestion[]
  people: SummaryPerson[]
}

const round1 = (x: number) => Math.round(x * 10) / 10

/** The summary kept with a finished game. */
export function gameSummary(g: { id: string; quizId: string; title: string; mode: 'live' | 'homework'; seriesId: string | null; createdAt: number }, report: Report): GameSummary {
  const people = report.players.filter((p) => !p.removed)
  const pcts = people.map((p) => p.percent)
  const passed = people.filter((p) => p.passed !== null)
  return {
    v: SUMMARY_VERSION,
    gameId: g.id,
    quizId: g.quizId,
    title: g.title.slice(0, 200),
    mode: g.mode,
    seriesId: g.seriesId,
    at: g.createdAt,
    players: people.length,
    max: people[0]?.max ?? 0,
    avgPercent: pcts.length ? round1(pcts.reduce((a, b) => a + b, 0) / pcts.length) : 0,
    medianPercent: round1(median(pcts)),
    passRate: passed.length ? round1((passed.filter((p) => p.passed).length / passed.length) * 1000) / 1000 : null,
    questions: report.questions.map((r) => ({
      t: r.question.type,
      p: (r.question.prompt || r.question.segments?.join('___') || '').replace(/\s+/g, ' ').trim().slice(0, PROMPT_LEN),
      pct: SCORED[r.question.type] && !r.skipped && r.answered + r.unanswered > 0 ? round1(r.correctPct) : null,
      ...(r.question.source?.lessonId ? { lesson: r.question.source.lessonId } : {}),
    })),
    people: people.map((p) => ({
      k: playerKey(p),
      n: p.nickname,
      ...(p.studentId.trim() ? { id: p.studentId.trim() } : {}),
      pc: round1(p.percent),
      sc: p.score,
      r: p.rank,
      right: p.correct,
      done: p.correct + p.wrong,
      of: p.correct + p.wrong + p.unanswered,
    })),
  }
}

/** Reads a stored summary, or null when it is missing or from another version. */
export function readSummary(d: unknown): GameSummary | null {
  if (!d || typeof d !== 'object') return null
  const s = d as Partial<GameSummary>
  if (s.v !== SUMMARY_VERSION || !Array.isArray(s.people) || !Array.isArray(s.questions)) return null
  return s as GameSummary
}

// ---------- choosing games ----------

export type InsightPeriod = '30' | '90' | '365' | 'all'
export type InsightFilter = { period: InsightPeriod; mode: 'all' | 'live' | 'homework'; quizIds?: string[] | null; seriesId?: string | null }

export function pickGames(all: GameSummary[], f: InsightFilter, now = Date.now()): GameSummary[] {
  const from = f.period === 'all' ? 0 : now - Number(f.period) * 86_400_000
  return all
    .filter((s) => s.at >= from && (f.mode === 'all' || s.mode === f.mode) && (!f.quizIds || f.quizIds.includes(s.quizId)) && (!f.seriesId || s.seriesId === f.seriesId) && s.players > 0)
    .sort((a, b) => a.at - b.at)
}

// ---------- the class over time ----------

export type Overview = {
  games: number
  learners: number
  /** Player places summed over the games (one learner in three games counts three). */
  plays: number
  avgPercent: number
  /** The average of the last three games minus that of the three before (null with fewer than four games). */
  change: number | null
  /** Points per game, from the line through every game's average. */
  trend: number
  passRate: number | null
}

export function overview(games: GameSummary[]): Overview {
  const keys = new Set(games.flatMap((g) => g.people.map((p) => p.k)))
  const plays = games.reduce((n, g) => n + g.players, 0)
  const avg = plays ? games.reduce((n, g) => n + g.avgPercent * g.players, 0) / plays : 0
  const avgs = games.map((g) => g.avgPercent)
  const last = avgs.slice(-3)
  const before = avgs.slice(-6, -3)
  const withPass = games.filter((g) => g.passRate !== null)
  return {
    games: games.length,
    learners: keys.size,
    plays,
    avgPercent: round1(avg),
    change: games.length >= 4 && before.length ? round1(mean(last) - mean(before)) : null,
    trend: round1(slope(avgs)),
    passRate: withPass.length ? round1((withPass.reduce((n, g) => n + (g.passRate ?? 0) * g.players, 0) / withPass.reduce((n, g) => n + g.players, 0)) * 1000) / 1000 : null,
  }
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

// ---------- each learner across games ----------

export type LearnerRow = {
  key: string
  nickname: string
  studentId: string
  /** Games played out of the games chosen, and the percent of each game played (null when absent), oldest first. */
  played: number
  of: number
  percents: (number | null)[]
  avgPercent: number
  best: number
  last: number | null
  /** Points per game played. */
  trend: number
  right: number
  done: number
  /** Why the learner may need attention; empty when all is well. */
  flags: LearnerFlag[]
}
export type LearnerFlag = 'low' | 'falling' | 'absent'

/** Thresholds for "needs attention": a low average, a falling trend, or missing recent games. */
export const LOW_PERCENT = 50
export const FALLING = -5
export const RECENT = 3

export function learners(games: GameSummary[]): LearnerRow[] {
  const rows = new Map<string, LearnerRow>()
  games.forEach((g, gi) => {
    for (const p of g.people) {
      let r = rows.get(p.k)
      if (!r) {
        r = { key: p.k, nickname: p.n, studentId: p.id ?? '', played: 0, of: games.length, percents: games.map(() => null), avgPercent: 0, best: 0, last: null, trend: 0, right: 0, done: 0, flags: [] }
        rows.set(p.k, r)
      }
      // A learner may appear twice in one game (two devices): keep the better result.
      if (r.percents[gi] === null) r.played++
      r.percents[gi] = Math.max(r.percents[gi] ?? -Infinity, p.pc)
      r.nickname = p.n
      if (p.id) r.studentId = p.id
      r.right += p.right
      r.done += p.done
    }
  })
  for (const r of rows.values()) {
    const mine = r.percents.filter((x): x is number => x !== null)
    r.avgPercent = round1(mean(mine))
    r.best = Math.max(...mine)
    r.last = r.percents[r.percents.length - 1]
    r.trend = round1(slope(mine))
    const recent = r.percents.slice(-RECENT)
    if (mine.length && r.avgPercent < LOW_PERCENT) r.flags.push('low')
    if (mine.length >= 3 && r.trend <= FALLING) r.flags.push('falling')
    if (games.length >= RECENT && recent.filter((x) => x === null).length >= 2) r.flags.push('absent')
  }
  return [...rows.values()].sort((a, b) => b.avgPercent - a.avgPercent || a.nickname.localeCompare(b.nickname))
}

// ---------- quizzes played more than once ----------

export type QuizRuns = { quizId: string; title: string; runs: { gameId: string; at: number; players: number; avgPercent: number }[]; change: number | null }

export function quizRuns(games: GameSummary[]): QuizRuns[] {
  const by = new Map<string, QuizRuns>()
  for (const g of games) {
    const r = by.get(g.quizId) ?? { quizId: g.quizId, title: g.title, runs: [], change: null }
    r.title = g.title
    r.runs.push({ gameId: g.gameId, at: g.at, players: g.players, avgPercent: g.avgPercent })
    by.set(g.quizId, r)
  }
  for (const r of by.values()) r.change = r.runs.length > 1 ? round1(r.runs[r.runs.length - 1].avgPercent - r.runs[0].avgPercent) : null
  return [...by.values()].sort((a, b) => b.runs.length - a.runs.length || b.runs[b.runs.length - 1].at - a.runs[a.runs.length - 1].at)
}

// ---------- the hardest questions ----------

export type HardQuestion = { key: string; prompt: string; type: QType; quizTitle: string; lesson?: string; pct: number; asked: number; games: number }

/**
 * Questions with marks, the same question in different runs of a quiz counted together (weighted by players),
 * hardest first. `minPlayers`: leave out questions answered by fewer.
 */
export function hardQuestions(games: GameSummary[], limit = 20, minPlayers = 3): HardQuestion[] {
  const by = new Map<string, HardQuestion & { sum: number }>()
  for (const g of games)
    for (const q of g.questions) {
      if (q.pct === null || !q.p) continue
      const key = `${g.quizId}|${q.t}|${q.p}`
      const e = by.get(key) ?? { key, prompt: q.p, type: q.t, quizTitle: g.title, ...(q.lesson ? { lesson: q.lesson } : {}), pct: 0, asked: 0, games: 0, sum: 0 }
      e.sum += q.pct * g.players
      e.asked += g.players
      e.games++
      by.set(key, e)
    }
  return [...by.values()]
    .filter((e) => e.asked >= minPlayers)
    .map(({ sum, ...e }) => ({ ...e, pct: round1(sum / e.asked) }))
    .sort((a, b) => a.pct - b.pct || b.asked - a.asked)
    .slice(0, limit)
}

/** Right answers per book lesson, weakest first (questions imported from the books keep their lesson). */
export function lessonsWeak(games: GameSummary[]): { lesson: string; pct: number; asked: number }[] {
  const by = new Map<string, { sum: number; asked: number }>()
  for (const g of games)
    for (const q of g.questions) {
      if (q.pct === null || !q.lesson) continue
      const e = by.get(q.lesson) ?? { sum: 0, asked: 0 }
      e.sum += q.pct * g.players
      e.asked += g.players
      by.set(q.lesson, e)
    }
  return [...by.entries()].map(([lesson, e]) => ({ lesson, pct: round1(e.sum / e.asked), asked: e.asked })).sort((a, b) => a.pct - b.pct)
}
