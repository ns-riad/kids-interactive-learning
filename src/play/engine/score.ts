/**
 * Scoring and the game report. Everything is worked out again from the stored answers, so the
 * live leaderboard, the report page and every export always agree with the saved data.
 */
import { answerText, correctText, evaluate, openMark, partMarks, pinDistance } from './questions'
import { SCORED, type Answer, type KeyEntry, type Player, type PublicQuestion, type QuestionLog, type QuizSettings, type Spot } from './types'
import { teamRows, validTeam, type TeamRow } from './teams'

export const BASE_POINTS = 1000
const STREAK_STEP = 100
const STREAK_MAX = 500

/** Full points for a question (before speed or partial credit). */
export function maxPoints(q: PublicQuestion): number {
  if (!SCORED[q.type]) return 0
  switch (q.points) {
    case 'none':
      return 0
    case 'double':
      return BASE_POINTS * 2
    case 'custom':
      return Math.max(0, Math.round(q.customPoints ?? 0))
    default:
      return BASE_POINTS
  }
}

/** Time taken to answer, from the server times the security rules checked. */
export const responseMs = (a: Pick<Answer, 'at' | 'anchor' | 'usedMs'>) => Math.max(0, a.usedMs + (a.at - a.anchor))

/**
 * Points for one answer. With speed scoring a right answer keeps between 100% (instant) and 50%
 * (at the last moment) of its points; with no time limit there is no speed part. A long answer (open)
 * is marked by the teacher for what it says, so it has no speed part either.
 */
export function pointsFor(q: PublicQuestion, fraction: number, correct: boolean, answered: boolean, ms: number, settings: Pick<QuizSettings, 'scoring' | 'negative'>): number {
  const max = maxPoints(q)
  if (!max) return 0
  if (!answered) return 0
  if (fraction <= 0) return correct ? 0 : -Math.round(max * settings.negative)
  let p = max * fraction
  if (settings.scoring === 'speed' && q.time && q.type !== 'open') {
    const share = Math.min(1, ms / (q.time * 1000))
    p *= 1 - share / 2
  }
  return Math.round(p)
}

export type AnswerRow = {
  uid: string
  q: number
  answered: boolean
  value: Answer['value'] | undefined
  text: string
  correct: boolean
  fraction: number
  points: number
  streakBonus: number
  ms: number | null
  /** A long answer the teacher has not marked yet (no points until then). */
  pending: boolean
}

export type PlayerRow = {
  uid: string
  nickname: string
  studentId: string
  custom: string
  removed: boolean
  joinedAt: number
  rank: number
  score: number
  max: number
  percent: number
  correct: number
  wrong: number
  unanswered: number
  /** Long answers waiting for the teacher's mark (neither right nor wrong yet). */
  pending: number
  accuracy: number
  avgMs: number | null
  totalMs: number
  completed: boolean
  passed: boolean | null
  streak: number
  lastAt: number | null
  /** Team mode: the player's team. */
  team?: number
  avatar?: string
}

export type QuestionRow = {
  q: number
  question: PublicQuestion
  correctText: string
  /** Right options (quiz, multi, true/false), as shown in the game. */
  correctIdx: number[]
  answered: number
  correctCount: number
  wrongCount: number
  unanswered: number
  correctPct: number
  wrongPct: number
  unansweredPct: number
  avgMs: number | null
  minMs: number | null
  maxMs: number | null
  /** Easy, medium or hard, from the share of right answers. */
  difficulty: 'easy' | 'medium' | 'hard' | 'n/a'
  /** Answers per option (quiz, multi, truefalse, poll). */
  counts: number[]
  /** Most common wrong answers, as text. */
  commonWrong: { text: string; n: number }[]
  pointsAwarded: number
  /** How many got full, part, or no credit. */
  partial: { full: number; part: number; none: number }
  /** Blanks, matching, sorting: percent of answers with each blank, pair or item right. */
  parts: number[]
  /** Numerical answer and pin: average distance from the right value or spot (pin: percent of the picture width). */
  avgOff: number | null
  /** Pin: the right spot (from the key), to draw on the report. */
  target?: Spot
  /** Long answers waiting for the teacher's mark. */
  pending: number
  skipped: boolean
}

export type Summary = {
  players: number
  completed: number
  completionRate: number
  avgScore: number
  medianScore: number
  highScore: number
  lowScore: number
  stdDev: number
  avgAccuracy: number
  avgMs: number | null
  passed: number | null
  failed: number | null
  maxScore: number
}

/** `teams` is empty unless the game was played in teams. */
export type Report = { summary: Summary; players: PlayerRow[]; questions: QuestionRow[]; answers: AnswerRow[]; teams: TeamRow[] }

export const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
export function median(xs: number[]) {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
/** Population standard deviation. */
export function stdDev(xs: number[]) {
  if (!xs.length) return 0
  const m = mean(xs)
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)))
}

export type ReportInput = {
  questions: PublicQuestion[]
  keys: KeyEntry[]
  settings: Pick<QuizSettings, 'scoring' | 'negative' | 'partial' | 'streak' | 'passPercent'>
  players: Player[]
  answers: Answer[]
  /** Questions played so far (index of the last one started + 1); later ones are left out. */
  played: number
  logs?: QuestionLog[]
  /** Team mode: number of teams (0 or missing = no teams). */
  teams?: number
}

/**
 * Builds the whole report. Ties share a rank; among equal scores the faster total time
 * comes first in the list.
 */
/** The best possible total: every scored question right at once, with the longest streak bonus. */
export function maxScore(questions: PublicQuestion[], streak: boolean): number {
  let total = 0
  let run = 0
  for (const q of questions) {
    const m = maxPoints(q)
    total += m
    if (SCORED[q.type] && m > 0) {
      run++
      if (streak && run > 1) total += Math.min(STREAK_MAX, (run - 1) * STREAK_STEP)
    }
  }
  return total
}

export function buildReport(input: ReportInput): Report {
  const { questions, keys, settings, answers } = input
  const played = Math.min(input.played, questions.length)
  const skipped = new Set((input.logs ?? []).filter((l) => l.skipped).map((l) => l.q))
  const qs = questions
    .slice(0, played)
    .map((q, i) => ({ q, i }))
    .filter(({ i }) => !skipped.has(i))
  const players = input.players.filter((p) => p.approved || p.removed)
  const byKey = new Map(answers.map((a) => [`${a.uid}_${a.q}`, a]))

  const rows: AnswerRow[] = []
  const playerRows: PlayerRow[] = players.map((p) => {
    let score = 0
    let streak = 0
    let bestStreak = 0
    let correct = 0
    let wrong = 0
    let unanswered = 0
    let pending = 0
    let totalMs = 0
    let lastAt: number | null = null
    const times: number[] = []
    for (const { q, i } of qs) {
      const a = byKey.get(`${p.uid}_${i}`)
      const answered = Boolean(a)
      const ms = a ? responseMs(a) : null
      const mark = a ? evaluate(q, keys[i], a.value, settings.partial, p.uid) : { correct: false, fraction: 0 }
      // A long answer not marked yet earns nothing and loses nothing until the teacher marks it.
      const waiting = answered && q.type === 'open' && openMark(keys[i], p.uid) === undefined
      let points = waiting ? 0 : pointsFor(q, mark.fraction, mark.correct, answered, ms ?? 0, settings)
      let streakBonus = 0
      if (SCORED[q.type] && maxPoints(q) > 0) {
        if (mark.correct) {
          streak++
          bestStreak = Math.max(bestStreak, streak)
          if (settings.streak && streak > 1) streakBonus = Math.min(STREAK_MAX, (streak - 1) * STREAK_STEP)
        } else streak = 0
      }
      points += streakBonus
      if (SCORED[q.type]) {
        if (!answered) unanswered++
        else if (waiting) pending++
        else if (mark.correct) correct++
        else wrong++
      }
      if (ms !== null) {
        times.push(ms)
        totalMs += ms
      }
      if (a) lastAt = Math.max(lastAt ?? 0, a.at)
      score += points
      rows.push({
        uid: p.uid,
        q: i,
        answered,
        value: a?.value,
        text: answerText(q, a?.value),
        correct: mark.correct,
        fraction: mark.fraction,
        points,
        streakBonus,
        ms,
        pending: waiting,
      })
    }
    const max = maxScore(
      qs.map(({ q }) => q),
      settings.streak,
    )
    const scoredCount = correct + wrong + unanswered
    const percent = max ? Math.max(0, (score / max) * 100) : 0
    return {
      uid: p.uid,
      nickname: p.nickname,
      studentId: p.studentId,
      custom: p.custom,
      removed: p.removed,
      joinedAt: p.joinedAt,
      rank: 0,
      score,
      max,
      percent,
      correct,
      wrong,
      unanswered,
      pending,
      accuracy: scoredCount ? (correct / scoredCount) * 100 : 0,
      avgMs: times.length ? mean(times) : null,
      totalMs,
      completed: qs.length > 0 && unanswered === 0,
      passed: settings.passPercent > 0 ? percent >= settings.passPercent : null,
      streak: bestStreak,
      lastAt,
      ...(input.teams && validTeam(p.team, input.teams) ? { team: p.team } : {}),
      ...(p.avatar ? { avatar: p.avatar } : {}),
    }
  })

  // Rank: higher score first; ties share the rank; faster total time breaks the order only.
  const ranked = playerRows.filter((p) => !p.removed).sort((a, b) => b.score - a.score || a.totalMs - b.totalMs)
  ranked.forEach((p, i) => (p.rank = i > 0 && p.score === ranked[i - 1].score ? ranked[i - 1].rank : i + 1))
  const removed = playerRows.filter((p) => p.removed)

  const active = new Set(ranked.map((p) => p.uid))
  const questionRows: QuestionRow[] = qs.map(({ q, i }) => {
    const rs = rows.filter((r) => r.q === i && active.has(r.uid))
    const ans = rs.filter((r) => r.answered)
    const ms = ans.map((r) => r.ms!).filter((x) => x !== null)
    const n = rs.length || 1
    const correctCount = rs.filter((r) => r.correct).length
    const pendingCount = rs.filter((r) => r.pending).length
    const wrongCount = ans.length - correctCount - pendingCount
    const counts =
      q.type === 'truefalse'
        ? [0, 1].map((o) => ans.filter((r) => r.value === o).length)
        : q.type === 'quiz' || q.type === 'poll' || q.type === 'audio'
          ? q.options.map((_, o) => ans.filter((r) => r.value === o).length)
          : q.type === 'multi'
            ? q.options.map((_, o) => ans.filter((r) => Array.isArray(r.value) && (r.value as unknown[]).includes(o)).length)
            : q.type === 'rating'
              ? Array.from({ length: q.scale?.max ?? 5 }, (_, o) => ans.filter((r) => r.value === o + 1).length)
              : q.type === 'likert'
                ? [0, 1, 2, 3, 4].map((o) => ans.filter((r) => r.value === o).length)
                : []
    const wrongTexts = new Map<string, number>()
    // Long answers are each different, so they are not grouped as common wrong answers.
    if (q.type !== 'open') for (const r of ans) if (!r.correct && r.text) wrongTexts.set(r.text, (wrongTexts.get(r.text) ?? 0) + 1)
    const scored = SCORED[q.type]
    const pct = (correctCount / n) * 100
    const marks = ans.map((r) => partMarks(q, keys[i] ?? { correct: [], accepted: [] }, r.value)).filter((m): m is boolean[] => !!m)
    const partCount =
      q.type === 'blanks'
        ? (keys[i]?.blanks?.length ?? 0)
        : q.type === 'match' || q.type === 'classify'
          ? q.options.length
          : q.type === 'truth' && q.table?.mode === 'fill'
            ? (keys[i]?.table?.length ?? 0)
            : 0
    const parts = Array.from({ length: partCount }, (_, k) => (ans.length ? (marks.filter((m) => m[k]).length / ans.length) * 100 : 0))
    const offs = ans
      .map((r) => {
        const k = keys[i]
        if ((q.type === 'number' || q.type === 'numline') && typeof r.value === 'number' && k?.number) return Math.abs(r.value - k.number.answer)
        if (q.type === 'pin' && Array.isArray(r.value) && r.value.length === 2 && k?.target) return pinDistance(Number(r.value[0]), Number(r.value[1]), k.target)
        return null
      })
      .filter((x): x is number => x !== null && Number.isFinite(x))
    return {
      q: i,
      question: q,
      correctText: correctText(q, keys[i]),
      correctIdx: ['quiz', 'multi', 'truefalse', 'audio'].includes(q.type) ? (keys[i]?.correct ?? []) : [],
      answered: ans.length,
      correctCount: scored ? correctCount : 0,
      wrongCount: scored ? wrongCount : 0,
      unanswered: rs.length - ans.length,
      correctPct: scored && rs.length ? pct : 0,
      wrongPct: scored && rs.length ? (wrongCount / n) * 100 : 0,
      unansweredPct: rs.length ? ((rs.length - ans.length) / n) * 100 : 0,
      avgMs: ms.length ? mean(ms) : null,
      minMs: ms.length ? Math.min(...ms) : null,
      maxMs: ms.length ? Math.max(...ms) : null,
      difficulty: !scored || !rs.length ? 'n/a' : pct >= 75 ? 'easy' : pct >= 40 ? 'medium' : 'hard',
      counts,
      commonWrong: [...wrongTexts]
        .map(([text, n]) => ({ text, n }))
        .sort((a, b) => b.n - a.n)
        .slice(0, 3),
      pointsAwarded: rs.reduce((s, r) => s + r.points, 0),
      partial: {
        full: rs.filter((r) => r.fraction >= 1).length,
        part: rs.filter((r) => r.fraction > 0 && r.fraction < 1).length,
        none: rs.filter((r) => r.fraction <= 0 && !r.pending).length,
      },
      parts,
      avgOff: offs.length ? mean(offs) : null,
      ...(keys[i]?.target ? { target: keys[i].target } : {}),
      pending: pendingCount,
      skipped: false,
    }
  })

  const scores = ranked.map((p) => p.score)
  const allMs = rows.filter((r) => active.has(r.uid) && r.ms !== null).map((r) => r.ms!)
  const pass = settings.passPercent > 0
  const summary: Summary = {
    players: ranked.length,
    completed: ranked.filter((p) => p.completed).length,
    completionRate: ranked.length ? (ranked.filter((p) => p.completed).length / ranked.length) * 100 : 0,
    avgScore: mean(scores),
    medianScore: median(scores),
    highScore: scores.length ? Math.max(...scores) : 0,
    lowScore: scores.length ? Math.min(...scores) : 0,
    stdDev: stdDev(scores),
    avgAccuracy: mean(ranked.map((p) => p.accuracy)),
    avgMs: allMs.length ? mean(allMs) : null,
    passed: pass ? ranked.filter((p) => p.passed).length : null,
    failed: pass ? ranked.filter((p) => p.passed === false).length : null,
    maxScore:
      ranked[0]?.max ??
      maxScore(
        qs.map(({ q }) => q),
        settings.streak,
      ),
  }
  return { summary, players: [...ranked, ...removed], questions: questionRows, answers: rows, teams: teamRows(ranked, input.teams ?? 0) }
}
