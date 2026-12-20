/**
 * Pure summing for the daily analytics job (scripts/analytics/rollup.mjs): no Firebase here, so it is
 * unit-tested (src/lib/analytics/aggregate.test.ts). Days are Bangladesh days (UTC+6, no summer time).
 * The design is in docs/archive/analytics-and-leaderboards.md, sections 8 and 16.
 */
import { subjectOf } from './boards.mjs'

export const TZ_OFFSET = 6 * 3600_000
export const DAY = 86_400_000
/** A session longer than this (a tab left open) counts as this long. */
const MAX_SESSION_MS = 3 * 3600_000

/** Start and end (ms) of a Bangladesh day, 'YYYY-MM-DD'. */
export function dayRange(date) {
  const [y, m, d] = date.split('-').map(Number)
  const start = Date.UTC(y, m - 1, d) - TZ_OFFSET
  return [start, start + DAY]
}

/** The Bangladesh day of a time. */
export const dayOf = (ms) => new Date(ms + TZ_OFFSET).toISOString().slice(0, 10)

/** Yesterday in Bangladesh. */
export const yesterday = (now = Date.now()) => dayOf(now - DAY)

const inc = (o, k, n = 1) => {
  if (k === undefined || k === null || k === '') k = 'unknown'
  o[k] = (o[k] ?? 0) + n
}
const pair = (o, k, a, b) => {
  const p = (o[k] ??= [0, 0])
  p[0] += a
  p[1] += b
}

/**
 * Sums one day's sessions.
 * @param date 'YYYY-MM-DD'
 * @param sessions session documents ({id, ...data}) that started that day
 * @param students learner registry entries by id ({createdAt, age, district, country, classNo})
 * @returns {{ daily: object, perChild: Record<string, object> }}
 */
export function aggregateDay(date, sessions, students) {
  const [start] = dayRange(date)
  const installs = new Set()
  const children = new Set()
  const d = {
    date,
    sessions: sessions.length,
    sessionsWithoutLearner: 0,
    installs: 0,
    children: 0,
    newChildren: 0,
    returningChildren: 0,
    minutes: 0,
    answers: 0,
    right: 0,
    quizzes: 0,
    quizAsked: 0,
    quizFirstTry: 0,
    xp: 0,
    lessonsOpened: 0,
    lessonsDone: 0,
    levelsStarted: 0,
    levelsCleared: 0,
    preschoolRounds: 0,
    liveResults: 0,
    by: { classNo: {}, device: {}, os: {}, lang: {}, appVersion: {}, country: {}, hour: {} },
    childrenBy: { classNo: {}, country: {}, district: {}, age: {} },
    pages: {},
    books: {},
    lessons: {},
    games: {},
    preschool: {},
    items: {},
    wrong: {},
    live: { live: 0, homework: 0, players: 0 },
  }
  const perChild = {}

  for (const s of sessions) {
    if (s.installId) installs.add(s.installId)
    const ms = Math.max(0, Math.min((s.lastAt ?? s.startedAt) - s.startedAt, MAX_SESSION_MS))
    d.minutes += ms / 60_000
    inc(d.by.classNo, s.classNo ?? 'none')
    inc(d.by.device, s.device)
    inc(d.by.os, s.os)
    inc(d.by.lang, s.lang)
    inc(d.by.appVersion, s.appVersion)
    inc(d.by.country, s.country ?? 'none')
    inc(d.by.hour, new Date(s.startedAt + TZ_OFFSET).getUTCHours())
    if (!s.childId) d.sessionsWithoutLearner++

    for (const [k, n] of Object.entries(s.pages ?? {})) {
      inc(d.pages, k, n)
      const book = /^\/book\/([^/]+)/.exec(k)
      if (book) inc(d.books, book[1], n)
    }
    let lessonsDone = 0
    for (const [id, l] of Object.entries(s.lessons ?? {})) {
      pair(d.lessons, id, l.opened ?? 0, l.done ?? 0)
      d.lessonsOpened += l.opened ?? 0
      lessonsDone += l.done ?? 0
    }
    d.lessonsDone += lessonsDone
    let xp = 0
    const subj = {}
    for (const q of s.quizzes ?? []) {
      d.quizzes++
      d.quizAsked += q.asked ?? 0
      d.quizFirstTry += q.firstTry ?? 0
      xp += q.xp ?? 0
      const sub = subjectOf(q.lessonId)
      if (sub) subj[sub] = (subj[sub] ?? 0) + (q.xp ?? 0)
    }
    d.xp += xp
    d.answers += s.answers ?? 0
    d.right += s.right ?? 0
    for (const [id, [r, w]] of Object.entries(s.items ?? {})) pair(d.items, id, r, w)
    for (const [id, picks] of Object.entries(s.wrong ?? {})) for (const [c, n] of Object.entries(picks)) inc((d.wrong[id] ??= {}), c, n)
    let cleared = 0
    const stars = {}
    for (const [game, g] of Object.entries(s.games ?? {})) {
      const G = (d.games[game] ??= { started: {}, cleared: {}, stars: 0, ms: 0 })
      for (const [lvl, n] of Object.entries(g.started ?? {})) {
        inc(G.started, lvl, n)
        d.levelsStarted += n
      }
      for (const [lvl, n] of Object.entries(g.cleared ?? {})) {
        inc(G.cleared, lvl)
        G.stars += n
        stars[game] = (stars[game] ?? 0) + n
        cleared++
      }
      G.ms += g.ms ?? 0
    }
    d.levelsCleared += cleared
    for (const [id, p] of Object.entries(s.preschool ?? {})) {
      pair(d.preschool, id, p.rounds ?? 0, p.firstTry ?? 0)
      d.preschoolRounds += p.rounds ?? 0
    }
    for (const r of s.live ?? []) {
      d.liveResults++
      inc(d.live, r.mode === 'homework' ? 'homework' : 'live')
      d.live.players += r.players ?? 0
    }

    if (s.childId) {
      children.add(s.childId)
      const c = (perChild[s.childId] ??= {
        sessions: 0,
        minutes: 0,
        answers: 0,
        right: 0,
        xp: 0,
        quizzes: 0,
        lessonsDone: 0,
        levelsCleared: 0,
        levelsStarted: 0,
        preschoolRounds: 0,
        liveResults: 0,
        lastSeenAt: 0,
        board: { xp: 0, subj: {}, stars: {}, live: 0 },
      })
      c.sessions++
      c.minutes += ms / 60_000
      c.answers += s.answers ?? 0
      c.right += s.right ?? 0
      c.xp += xp
      c.quizzes += (s.quizzes ?? []).length
      c.lessonsDone += lessonsDone
      c.levelsCleared += cleared
      // For the live leaderboard's fair-play check (fairPlay.mjs): every level started and Pre-School round.
      for (const g of Object.values(s.games ?? {})) for (const n of Object.values(g.started ?? {})) c.levelsStarted += n
      for (const p of Object.values(s.preschool ?? {})) c.preschoolRounds += p.rounds ?? 0
      c.liveResults += (s.live ?? []).length
      // Scores for the leaderboards (boards.mjs): kept apart from the totals.
      c.board.xp += xp
      for (const [k, v] of Object.entries(subj)) c.board.subj[k] = (c.board.subj[k] ?? 0) + v
      for (const [k, v] of Object.entries(stars)) c.board.stars[k] = (c.board.stars[k] ?? 0) + v
      for (const r of s.live ?? []) c.board.live += r.score ?? 0
      c.lastSeenAt = Math.max(c.lastSeenAt, s.lastAt ?? s.startedAt)
    }
  }

  d.installs = installs.size
  d.children = children.size
  for (const id of children) {
    const st = students[id]
    if (st && st.createdAt >= start) d.newChildren++
    else d.returningChildren++
    inc(d.childrenBy.classNo, st?.classNo ?? 'unknown')
    inc(d.childrenBy.country, st?.country ?? 'unknown')
    inc(d.childrenBy.district, st?.district ?? 'not set')
    inc(d.childrenBy.age, st?.age ?? 'not set')
  }
  d.minutes = Math.round(d.minutes)
  for (const c of Object.values(perChild)) c.minutes = Math.round(c.minutes)
  return { daily: d, perChild }
}

/** Adds numbers in b into a: numbers add, arrays of numbers add by position, maps recurse. Text is kept. */
export function mergeSum(a, b) {
  for (const [k, v] of Object.entries(b)) {
    if (typeof v === 'number') a[k] = (typeof a[k] === 'number' ? a[k] : 0) + v
    else if (Array.isArray(v)) {
      const t = Array.isArray(a[k]) ? a[k] : []
      a[k] = v.map((x, i) => (typeof x === 'number' ? (t[i] ?? 0) + x : x))
    } else if (v && typeof v === 'object') a[k] = mergeSum(a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? a[k] : {}, v)
    else if (!(k in a)) a[k] = v
  }
  return a
}

/** Most hosts kept by name in one day's document (the busiest first). */
export const TOP_HOSTS = 50

/**
 * Live quiz games made in one day, from the game records: how many, of which kind, how many players and questions,
 * the question types, and games per host (grown-up accounts only; the uid and display name, for the admin).
 * Each game: { hostUid, hostName, mode, phase, types: [question type], players }.
 */
export function aggregateGames(games) {
  const out = { hosted: 0, live: 0, homework: 0, ended: 0, players: 0, questions: 0, types: {}, hosts: {}, hostNames: {} }
  for (const g of games) {
    out.hosted++
    out[g.mode === 'homework' ? 'homework' : 'live']++
    if (g.phase === 'ended') out.ended++
    out.players += g.players ?? 0
    out.questions += g.types?.length ?? 0
    for (const t of g.types ?? []) out.types[t] = (out.types[t] ?? 0) + 1
    if (g.hostUid) out.hosts[g.hostUid] = (out.hosts[g.hostUid] ?? 0) + 1
  }
  const top = Object.entries(out.hosts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, TOP_HOSTS)
  out.hosts = Object.fromEntries(top)
  for (const g of games) if (g.hostUid in out.hosts && !(g.hostUid in out.hostNames)) out.hostNames[g.hostUid] = String(g.hostName ?? '').slice(0, 80)
  return out
}

/** The most-missed quiz items: at least `minAsked` first tries, highest wrong rate first. */
export function mostMissed(items, wrong, limit = 200, minAsked = 5) {
  return Object.entries(items)
    .map(([id, [r, w]]) => ({ id, asked: r + w, wrong: w, rate: r + w ? w / (r + w) : 0, picks: wrong?.[id] ?? {} }))
    .filter((x) => x.asked >= minAsked && x.wrong > 0)
    .sort((a, b) => b.rate - a.rate || b.asked - a.asked)
    .slice(0, limit)
    .map((x) => ({ ...x, rate: Math.round(x.rate * 1000) / 1000 }))
}
