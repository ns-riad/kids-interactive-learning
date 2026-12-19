/**
 * Everything the live quiz reads and writes in Firestore. Rules: firestore.rules ("Live quiz").
 *
 *   quizzes/{id}                   a teacher's saved quiz (with answers), private to them
 *   pins/{pin}                     PIN -> game, so players can find a game
 *   games/{id}                     the running game: questions without answers, settings, state
 *   games/{id}/secret/key          the right answers (host only)
 *   games/{id}/secret/marks        the teacher's marks for long answers (host only)
 *   games/{id}/players/{uid}       one per player (guest id)
 *   games/{id}/answers/{uid}_{q}   one per player per question, stamped with server time
 *   games/{id}/board/live          scores the host publishes after each question
 *
 * The host (a signed-in grown-up) uses the site's own Firebase app; players use the guest app.
 */
import { gameBadges, type Badge, type BadgeOptions } from '../engine/badges'
import { AVATAR_RE } from '../engine/avatar'
import {
  arrayRemove,
  arrayUnion,
  writeBatch,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  deleteDoc,
  deleteField,
  updateDoc,
  where,
  Timestamp,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore'
import { fbAuth, fbDb } from '../../lib/cloud/firebase'
import { cleanPin, isPin, newPin } from '../engine/names'
import { publish, seededOrder, validate } from '../engine/questions'
import { buildReport, type Report } from '../engine/score'
import { REST } from '../engine/journey'
import { cleanBrand, collectIdeas, scaleAverage } from '../engine/audience'
import { gameSummary, readSummary, type GameSummary } from '../engine/insights'
import {
  defaultGameSettings,
  SCORED,
  type Answer,
  type AnswerValue,
  type GameMode,
  type GameSettings,
  type GameState,
  type KeyEntry,
  type Player,
  type PublicQuestion,
  type QuestionLog,
  type QuizDoc,
  type QuizSettings,
  type Reveal,
} from '../engine/types'
import { guestUid, playApp } from './playApp'

// ---------- shared ----------

/** Server time (Timestamp) or number -> milliseconds. */
const ms = (v: unknown): number | null =>
  v instanceof Timestamp ? v.toMillis() : typeof v === 'number' ? v : v && typeof (v as Timestamp).toMillis === 'function' ? (v as Timestamp).toMillis() : null

export type GameDoc = {
  id: string
  hostUid: string
  hostName: string
  quizId: string
  title: string
  lang: 'bn' | 'en'
  pin: string
  questions: PublicQuestion[]
  settings: QuizSettings
  game: GameSettings
  state: GameState
  locked: boolean
  played: number
  reveal: Reveal | null
  logs: QuestionLog[]
  createdAt: number
  endedAt: number | null
  /** Server time the current question opened. */
  qStartedAt: number | null
  /** The raw server time of state.anchor: answers must copy it exactly. */
  anchorTs: Timestamp | null
  mode: GameMode
  /** Homework: when the link closes (server time). */
  closesAt: number | null
  /** The series (tournament) this game counts towards, if any. */
  seriesId: string | null
}

function toGame(id: string, d: DocumentData): GameDoc {
  return {
    id,
    hostUid: d.hostUid,
    hostName: d.hostName ?? '',
    quizId: d.quizId ?? '',
    title: d.title ?? '',
    lang: d.lang ?? 'bn',
    pin: d.pin,
    questions: d.questions ?? [],
    settings: d.settings,
    game: { ...defaultGameSettings, ...d.game },
    state: {
      phase: d.state.phase,
      q: d.state.q,
      anchor: ms(d.state.anchor),
      leftMs: d.state.leftMs ?? null,
      usedMs: d.state.usedMs ?? 0,
      ...(typeof d.state.step === 'number' ? { step: d.state.step } : {}),
    },
    locked: Boolean(d.locked),
    played: d.played ?? 0,
    reveal: d.reveal ?? null,
    logs: d.logs ?? [],
    createdAt: ms(d.createdAt) ?? 0,
    endedAt: ms(d.endedAt),
    qStartedAt: ms(d.qStartedAt),
    anchorTs: d.state.anchor instanceof Timestamp ? d.state.anchor : null,
    mode: d.mode === 'homework' ? 'homework' : 'live',
    closesAt: ms(d.closesAt),
    seriesId: typeof d.seriesId === 'string' ? d.seriesId : null,
  }
}

const toPlayer = (d: DocumentData): Player => ({
  uid: d.uid,
  nickname: d.nickname,
  studentId: d.studentId ?? '',
  custom: d.custom ?? '',
  joinedAt: ms(d.joinedAt) ?? 0,
  approved: Boolean(d.approved),
  removed: Boolean(d.removed),
  ...(typeof d.team === 'number' ? { team: d.team } : {}),
  ...(typeof d.avatar === 'string' && AVATAR_RE.test(d.avatar) ? { avatar: d.avatar } : {}),
})

const toAnswer = (d: DocumentData): Answer => ({
  uid: d.uid,
  q: d.q,
  value: d.value,
  at: ms(d.at) ?? 0,
  anchor: ms(d.anchor) ?? 0,
  usedMs: d.usedMs ?? 0,
})

/** pending: the player's last answer is a long answer the teacher has not marked yet. */
/**
 * One participant on the board. `badges`: what they have earned so far (all of them once the game is over);
 * `right` and `done`: marked questions right and answered, for their own collection.
 */
export type BoardEntry = {
  uid: string
  nickname: string
  score: number
  rank: number
  last: number
  correct: boolean | null
  pending?: boolean
  team?: number
  avatar?: string
  badges?: Badge[]
  right?: number
  done?: number
}
export type BoardTeam = { team: number; members: number; score: number; rank: number }
/** `path`: per question so far, the percent of the class right, or -1 for a question without marks (class journey). */
export type Board = {
  q: number
  players: number
  top: BoardEntry[]
  all: Record<string, BoardEntry>
  teams?: BoardTeam[]
  path?: number[]
  /** The game is over: the badges are final. */ final?: boolean
}

/**
 * Difference between server time and this device's clock, from a server time read back after a
 * write. Half the round trip is taken as the delay.
 */
export const offsetFrom = (serverMs: number, sentAt: number, receivedAt: number) => serverMs - (sentAt + receivedAt) / 2

export function watchGame(db: Firestore, id: string, fn: (g: GameDoc | null) => void, onError?: (e: Error) => void) {
  return onSnapshot(doc(db, 'games', id), (s) => fn(s.exists() ? toGame(s.id, s.data()) : null), onError)
}

export function watchBoard(db: Firestore, id: string, fn: (b: Board | null) => void) {
  return onSnapshot(
    doc(db, 'games', id, 'board', 'live'),
    (s) => fn(s.exists() ? (s.data() as Board) : null),
    () => fn(null),
  )
}

// ---------- host (signed-in grown-up) ----------

const hostDb = () => fbDb
function me() {
  const u = fbAuth.currentUser
  if (!u || u.isAnonymous) throw new Error('Please sign in first')
  return u
}

export async function saveQuiz(q: QuizDoc): Promise<QuizDoc> {
  const u = me()
  const next = { ...q, ownerUid: u.uid, ownerName: q.ownerName || u.displayName || '', updatedAt: Date.now(), version: (q.version ?? 0) + 1 }
  await setDoc(doc(hostDb(), 'quizzes', q.id), next)
  return next
}

export async function getQuiz(id: string): Promise<QuizDoc | null> {
  const s = await getDoc(doc(hostDb(), 'quizzes', id))
  return s.exists() ? (s.data() as QuizDoc) : null
}

export async function myQuizzes(): Promise<QuizDoc[]> {
  const s = await getDocs(query(collection(hostDb(), 'quizzes'), where('ownerUid', '==', me().uid)))
  return s.docs.map((d) => d.data() as QuizDoc).sort((a, b) => b.updatedAt - a.updatedAt)
}

export const deleteQuiz = (id: string) => deleteDoc(doc(hostDb(), 'quizzes', id))

export const newQuizId = () => doc(collection(hostDb(), 'quizzes')).id

// ---------- series (tournaments) ----------

/** A series of games with a running total (Firestore: series/{id}, owner only). */
/** `bestOf`: count only each player's best N games (0 = all). */
export type SeriesDoc = { id: string; ownerUid: string; title: string; gameIds: string[]; bonusOutOf: number; bestOf: number; createdAt: number; updatedAt: number }
export const SERIES_MAX_GAMES = 60

const toSeries = (id: string, d: DocumentData): SeriesDoc => ({
  id,
  ownerUid: d.ownerUid,
  title: d.title ?? '',
  gameIds: d.gameIds ?? [],
  bonusOutOf: d.bonusOutOf ?? 0,
  bestOf: d.bestOf ?? 0,
  createdAt: d.createdAt ?? 0,
  updatedAt: d.updatedAt ?? 0,
})

export async function mySeries(): Promise<SeriesDoc[]> {
  const s = await getDocs(query(collection(hostDb(), 'series'), where('ownerUid', '==', me().uid)))
  return s.docs.map((d) => toSeries(d.id, d.data())).sort((a, b) => b.updatedAt - a.updatedAt)
}

export async function getSeries(id: string): Promise<SeriesDoc | null> {
  const s = await getDoc(doc(hostDb(), 'series', id))
  return s.exists() ? toSeries(s.id, s.data()) : null
}

export async function createSeries(title: string): Promise<string> {
  const ref = doc(collection(hostDb(), 'series'))
  await setDoc(ref, { ownerUid: me().uid, title: title.trim().slice(0, 80), gameIds: [], bonusOutOf: 0, createdAt: Date.now(), updatedAt: Date.now() })
  return ref.id
}

export const updateSeries = (id: string, patch: Partial<Pick<SeriesDoc, 'title' | 'bonusOutOf' | 'bestOf'>>) => updateDoc(doc(hostDb(), 'series', id), { ...patch, updatedAt: Date.now() })

export const addToSeries = (id: string, gameIds: string[]) => updateDoc(doc(hostDb(), 'series', id), { gameIds: arrayUnion(...gameIds), updatedAt: Date.now() })

export const removeFromSeries = (id: string, gameId: string) => updateDoc(doc(hostDb(), 'series', id), { gameIds: arrayRemove(gameId), updatedAt: Date.now() })

export const deleteSeries = (id: string) => deleteDoc(doc(hostDb(), 'series', id))

/**
 * Starts a new game from a quiz: picks a free PIN and saves the questions (answers kept apart).
 * With `homeworkHours` it is homework instead: open for that long, each player at their own pace.
 */
/** Which series a new game joins: an existing one, a new one by title, or none. */
export type SeriesChoice = { id: string } | { title: string } | null

export async function createGame(quiz: QuizDoc, gsIn: GameSettings, homeworkHours: number | null = null, series: SeriesChoice = null): Promise<string> {
  // Homework has no host steering it: everyone is let in, at any time while it is open.
  const gs = homeworkHours ? { ...gsIn, approve: false, lateJoin: true, autoAdvance: false } : gsIn
  const u = me()
  const db = hostDb()
  const seed = Math.floor(Math.random() * 2 ** 31)
  let qs = quiz.questions.filter((q) => validate(q).length === 0)
  if (!qs.length) throw new Error('This quiz has no finished questions yet')
  if (quiz.settings.randomQuestions || quiz.settings.pool > 0) qs = seededOrder(qs.length, seed).map((i) => qs[i])
  if (quiz.settings.pool > 0) qs = qs.slice(0, quiz.settings.pool)
  const parts = qs.map((q, i) => publish(q, quiz.settings.randomAnswers, seed + i))
  const gameRef = doc(collection(db, 'games'))
  const seriesId = series ? ('id' in series ? series.id : await createSeries(series.title)) : null

  for (let attempt = 0; attempt < 8; attempt++) {
    const pin = newPin()
    const pinRef = doc(db, 'pins', pin)
    const ok = await runTransaction(db, async (tx) => {
      const p = await tx.get(pinRef)
      if (p.exists() && p.data().active) return false
      tx.set(pinRef, { gameId: gameRef.id, hostUid: u.uid, active: true, createdAt: Date.now() })
      tx.set(gameRef, {
        hostUid: u.uid,
        hostName: u.displayName ?? '',
        quizId: quiz.id,
        title: quiz.title,
        lang: quiz.lang,
        pin,
        questions: parts.map((p) => p.pub),
        settings: quiz.settings,
        game: (() => {
          const brand = cleanBrand(gs.brand)
          const { brand: _drop, ...rest } = gs
          void _drop
          return brand ? { ...rest, brand } : rest
        })(),
        state: { phase: 'lobby', q: 0, anchor: null, leftMs: null, usedMs: 0 },
        locked: false,
        played: homeworkHours ? parts.length : 0,
        ...(homeworkHours ? { mode: 'homework', closesAt: Timestamp.fromMillis(Date.now() + homeworkHours * 3_600_000) } : {}),
        reveal: null,
        ...(seriesId ? { seriesId } : {}),
        logs: [],
        createdAt: serverTimestamp(),
        endedAt: null,
        qStartedAt: null,
      })
      tx.set(doc(db, 'games', gameRef.id, 'secret', 'key'), { keys: parts.map((p) => p.key) })
      return true
    })
    if (ok) {
      if (seriesId) await addToSeries(seriesId, [gameRef.id])
      return gameRef.id
    }
  }
  throw new Error('Could not find a free game PIN, please try again')
}

export const hostWatchGame = (id: string, fn: (g: GameDoc | null) => void, onError?: (e: Error) => void) => watchGame(hostDb(), id, fn, onError)
export const hostWatchBoard = (id: string, fn: (b: Board | null) => void) => watchBoard(hostDb(), id, fn)

export function watchPlayers(gameId: string, fn: (p: Player[]) => void) {
  return onSnapshot(collection(hostDb(), 'games', gameId, 'players'), (s) => fn(s.docs.map((d) => toPlayer(d.data())).sort((a, b) => a.joinedAt - b.joinedAt)))
}

// Answers still on their way to the server have no server time yet: wait for it.
const answersOf = (docs: { data(): DocumentData }[]) => docs.filter((d) => d.data().at instanceof Timestamp).map((d) => toAnswer(d.data()))

/** Every answer of a game, followed live (homework: any question can be answered at any time). */
export function watchAnswers(gameId: string, fn: (a: Answer[]) => void) {
  return onSnapshot(collection(hostDb(), 'games', gameId, 'answers'), (s) => fn(answersOf(s.docs)))
}

/**
 * A live game: the answers to one question, followed live. Listening to only the open question keeps the listener
 * at one answer per player; a listener on every answer grows by a class each question and, at a few hundred
 * players, slowed the host by seconds (the load test, tests/load/live.load.mjs).
 */
export function watchAnswersOf(gameId: string, q: number, fn: (a: Answer[]) => void) {
  return onSnapshot(query(collection(hostDb(), 'games', gameId, 'answers'), where('q', '==', q)), (s) => fn(answersOf(s.docs)))
}

/** Every answer of a game, read once (the host console opening in the middle of a game). */
export async function loadAnswers(gameId: string): Promise<Answer[]> {
  return answersOf((await getDocs(collection(hostDb(), 'games', gameId, 'answers'))).docs)
}

/** The teacher's marks for long answers: question number -> player -> 1, 0.5 or 0. */
export type Marks = Record<string, Record<string, number>>

/** The keys with the teacher's marks attached to each long-answer question. */
export const withMarks = (keys: KeyEntry[], marks: Marks): KeyEntry[] => keys.map((k, q) => (marks[q] ? { ...k, marks: marks[q] } : k))

const marksRef = (gameId: string) => doc(hostDb(), 'games', gameId, 'secret', 'marks')

export async function getKeys(gameId: string): Promise<KeyEntry[]> {
  const [s, m] = await Promise.all([getDoc(doc(hostDb(), 'games', gameId, 'secret', 'key')), getDoc(marksRef(gameId))])
  return withMarks((s.data()?.keys ?? []) as KeyEntry[], (m.data()?.m ?? {}) as Marks)
}

/** Follows the teacher's marks as they change (the host console marks during a game). */
export function watchMarks(gameId: string, fn: (m: Marks) => void) {
  return onSnapshot(
    marksRef(gameId),
    (s) => fn((s.data()?.m ?? {}) as Marks),
    () => fn({}),
  )
}

/** Marks one player's long answer (1 right, 0.5 partly right, 0 not right), or clears the mark (null). */
export function setMark(gameId: string, q: number, uid: string, mark: number | null) {
  return setDoc(marksRef(gameId), { m: { [q]: { [uid]: mark === null ? deleteField() : mark } } }, { merge: true })
}

/** Measures this device's clock against the server's (host side). */
export async function measureHostOffset(gameId: string): Promise<number> {
  const ref = doc(hostDb(), 'games', gameId)
  const sent = Date.now()
  await updateDoc(ref, { ping: serverTimestamp() })
  const s = await getDoc(ref)
  return offsetFrom(ms(s.data()?.ping) ?? sent, sent, Date.now())
}

/** Changes the game (host only; the rules check it). */
export const updateGame = (gameId: string, patch: Record<string, unknown>) => updateDoc(doc(hostDb(), 'games', gameId), patch)

/** Team mode: moves several players at once (balancing the teams in the lobby). */
export async function setTeams(gameId: string, moves: Record<string, number>) {
  const b = writeBatch(hostDb())
  for (const [uid, team] of Object.entries(moves)) b.update(doc(hostDb(), 'games', gameId, 'players', uid), { team })
  await b.commit()
}

export const setPlayer = (gameId: string, uid: string, patch: { approved?: boolean; removed?: boolean; team?: number }) => updateDoc(doc(hostDb(), 'games', gameId, 'players', uid), patch)

/** Opens question `q`: the timer starts at the server's time. */
export function openQuestion(g: GameDoc, q: number) {
  const t = g.questions[q].time
  return updateGame(g.id, {
    state: { phase: 'question', q, anchor: serverTimestamp(), leftMs: t ? t * 1000 : null, usedMs: 0 },
    qStartedAt: serverTimestamp(),
    played: Math.max(g.played, q + 1),
    reveal: null,
  })
}

/** Time left now, by the server's clock. */
export function timeLeft(s: GameState, serverNow: number): number | null {
  if (s.leftMs === null) return null
  if (s.phase !== 'question' || s.anchor === null) return s.leftMs
  return Math.max(0, s.leftMs - (serverNow - s.anchor))
}

// Times are stored as whole milliseconds: the clock offset has a fraction, and the security rules
// turn leftMs into a duration, which needs a whole number.
const wholeMs = (x: number | null) => (x === null ? null : Math.round(x))

export function pauseQuestion(g: GameDoc, serverNow: number) {
  const left = wholeMs(timeLeft(g.state, serverNow))
  const used = Math.round(g.state.usedMs + (g.state.anchor !== null ? Math.max(0, serverNow - g.state.anchor) : 0))
  return updateGame(g.id, { state: { ...g.state, phase: 'paused', anchor: null, leftMs: left, usedMs: used } })
}

export function resumeQuestion(g: GameDoc) {
  return updateGame(g.id, { state: { ...g.state, phase: 'question', anchor: serverTimestamp() } })
}

/** Adds time to the open question. */
export function addTime(g: GameDoc, serverNow: number, extraMs: number) {
  const left = wholeMs(timeLeft(g.state, serverNow))
  if (left === null) return Promise.resolve()
  // While paused the clock is stopped: just give more time and stay paused.
  if (g.state.phase === 'paused') return updateGame(g.id, { 'state.leftMs': left + extraMs })
  const used = Math.round(g.state.usedMs + (g.state.anchor !== null ? Math.max(0, serverNow - g.state.anchor) : 0))
  return updateGame(g.id, { state: { ...g.state, phase: 'question', anchor: serverTimestamp(), leftMs: left + extraMs, usedMs: used } })
}

/** Closes the question (time up, everyone answered, or the host ended it). */
export function lockQuestion(g: GameDoc, serverNow: number, skipped = false) {
  const log: QuestionLog = {
    q: g.state.q,
    startedAt: g.qStartedAt ?? serverNow,
    endedAt: serverNow,
    limitMs: g.questions[g.state.q].time ? g.questions[g.state.q].time! * 1000 : null,
    skipped,
  }
  return updateGame(g.id, {
    state: { ...g.state, phase: skipped ? 'leaderboard' : 'locked', anchor: null, leftMs: 0 },
    logs: [...g.logs.filter((l) => l.q !== g.state.q), log],
  })
}

/** Works out the report from the stored answers (used live and for the final report). */
export function reportOf(g: GameDoc, keys: KeyEntry[], players: Player[], answers: Answer[]): Report {
  return buildReport({ questions: g.questions, keys, settings: g.settings, players, answers, played: g.played, logs: g.logs, teams: g.game.teams })
}

/** The scores players see: everyone's rank, points and badges, and the top ten. `final`: the game is over. */
export function boardOf(report: Report, q: number, opts: BadgeOptions = { final: false }): Board {
  const all: Record<string, BoardEntry> = {}
  const ranked = report.players.filter((p) => !p.removed)
  const badges = gameBadges(report, opts)
  for (const p of ranked) {
    const row = report.answers.find((a) => a.uid === p.uid && a.q === q)
    all[p.uid] = {
      uid: p.uid,
      nickname: p.nickname,
      score: p.score,
      rank: p.rank,
      last: row?.points ?? 0,
      correct: row ? row.correct : null,
      ...(row?.pending ? { pending: true } : {}),
      ...(p.team !== undefined ? { team: p.team } : {}),
      ...(p.avatar ? { avatar: p.avatar } : {}),
      ...(badges[p.uid]?.length ? { badges: badges[p.uid] } : {}),
      right: p.correct,
      done: p.correct + p.wrong + p.pending,
    }
  }
  return {
    q,
    players: ranked.length,
    top: ranked.slice(0, 10).map((p) => all[p.uid]),
    all,
    // Slides are not stops on the class journey.
    path: report.questions.filter((r) => r.q <= q && r.question.type !== 'slide').map((r) => (SCORED[r.question.type] && !r.skipped ? Math.round(r.correctPct) : REST)),
    ...(report.teams.length ? { teams: report.teams.map(({ team, members, score, rank }) => ({ team, members, score, rank })) } : {}),
    ...(opts.final ? { final: true } : {}),
  }
}

/** Where players put their pins, for the reveal (at most 200, so the game document stays small). */
export const pinsOf = (values: unknown[]) =>
  values
    .filter((v): v is number[] => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number'))
    .slice(0, 200)
    .map(([x, y]) => ({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }))

/** Where players placed their points on a number line, for the reveal (at most 200). */
export const placedOf = (values: unknown[]) =>
  values
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
    .slice(0, 200)
    .map((v) => Math.round(v * 1e4) / 1e4)

/** A worked-example slide: show its steps up to `step` (from 0). */
export const showStep = (g: GameDoc, step: number) => updateGame(g.id, { 'state.step': step })

/** Shows the right answer and how everyone answered, and publishes the scores. */
export async function revealQuestion(g: GameDoc, keys: KeyEntry[], players: Player[], answers: Answer[]) {
  const q = g.state.q
  const report = reportOf(g, keys, players, answers)
  const row = report.questions.find((r) => r.q === q)
  const key = keys[q]
  const qq = g.questions[q]
  const words =
    qq.type === 'wordcloud' || qq.type === 'type' || qq.type === 'number'
      ? (() => {
          const m = new Map<string, number>()
          for (const a of report.answers) if (a.q === q && a.answered && a.text) m.set(a.text.trim().toLowerCase(), (m.get(a.text.trim().toLowerCase()) ?? 0) + 1)
          return [...m]
            .map(([text, n]) => ({ text, n }))
            .sort((a, b) => b.n - a.n)
            .slice(0, 30)
        })()
      : undefined
  const reveal: Reveal = {
    q,
    correct: key?.correct ?? [],
    accepted: key?.accepted ?? [],
    ...(key?.slider ? { sliderAnswer: key.slider.answer } : {}),
    ...(key?.explanation ? { explanation: key.explanation } : {}),
    counts: row?.counts.length ? row.counts : [row?.correctCount ?? 0],
    answered: row?.answered ?? 0,
    ...(words ? { words } : {}),
    ...(key?.blanks ? { blanks: key.blanks } : {}),
    ...(key?.table ? { table: key.table } : {}),
    ...(key?.number ? { number: key.number } : {}),
    ...(key?.target ? { target: key.target } : {}),
    ...(qq.type === 'numline' ? { placed: placedOf(report.answers.filter((a) => a.q === q && a.answered).map((a) => a.value)) } : {}),
    ...(qq.type === 'pin' ? { pins: pinsOf(report.answers.filter((a) => a.q === q && a.answered).map((a) => a.value)) } : {}),
    ...(row?.parts.length ? { parts: row.parts.map((p) => Math.round(p)) } : {}),
    ...((qq.type === 'rating' || qq.type === 'likert') && row?.counts.length && scaleAverage(row.counts) !== undefined ? { average: scaleAverage(row.counts) } : {}),
    ...(qq.type === 'brainstorm' ? { ideas: collectIdeas(report.answers.filter((a) => a.q === q && a.answered).map((a) => a.value)) } : {}),
  }
  await setDoc(doc(hostDb(), 'games', g.id, 'board', 'live'), boardOf(report, q, { final: false, goal: g.game.goal }))
  await updateGame(g.id, { reveal, state: { ...g.state, phase: 'reveal' } })
}

/** Publishes the scores; at the end of the game (or `final`) with the whole-game badges. */
export async function publishBoard(g: GameDoc, keys: KeyEntry[], players: Player[], answers: Answer[], final = g.state.phase === 'ended') {
  const report = reportOf(g, keys, players, answers)
  await setDoc(doc(hostDb(), 'games', g.id, 'board', 'live'), boardOf(report, g.state.q, { final, goal: g.game.goal }))
  // A finished game keeps a small host-only summary for the insights across games (marking later updates it).
  if (final) await saveSummary(g, report).catch(() => {})
}

const saveSummary = (g: GameDoc, report: Report) => setDoc(doc(hostDb(), 'games', g.id, 'secret', 'summary'), gameSummary(g, report))

/**
 * The summaries of my finished games, for the insights page. A finished game made before summaries existed gets
 * one now (its answers are read once). `onProgress` tells how many of those older games are done.
 */
export async function loadSummaries(games: GameDoc[], onProgress?: (done: number, of: number) => void): Promise<GameSummary[]> {
  const ended = games.filter((g) => g.state.phase === 'ended')
  const found = await Promise.all(
    ended.map((g) =>
      getDoc(doc(hostDb(), 'games', g.id, 'secret', 'summary')).then(
        (s) => (s.exists() ? readSummary(s.data()) : null),
        () => null,
      ),
    ),
  )
  const missing = ended.filter((_, i) => !found[i])
  const made: GameSummary[] = []
  for (const [i, g] of missing.entries()) {
    onProgress?.(i, missing.length)
    const data = await loadGameData(g.id).catch(() => null)
    if (!data?.keys) continue
    const s = gameSummary(data.game, data.report)
    made.push(s)
    await setDoc(doc(hostDb(), 'games', g.id, 'secret', 'summary'), s).catch(() => {})
  }
  onProgress?.(missing.length, missing.length)
  return [...found.filter((x): x is GameSummary => x !== null), ...made]
}

export async function endGame(g: GameDoc, keys: KeyEntry[], players: Player[], answers: Answer[]) {
  await publishBoard(g, keys, players, answers, true)
  await updateGame(g.id, { state: { ...g.state, phase: 'ended', anchor: null }, endedAt: serverTimestamp(), locked: true })
  await updateDoc(doc(hostDb(), 'pins', g.pin), { active: false }).catch(() => {})
}

export async function myGames(): Promise<GameDoc[]> {
  const s = await getDocs(query(collection(hostDb(), 'games'), where('hostUid', '==', me().uid)))
  return s.docs.map((d) => toGame(d.id, d.data())).sort((a, b) => b.createdAt - a.createdAt)
}

export async function getGame(id: string): Promise<GameDoc | null> {
  const s = await getDoc(doc(hostDb(), 'games', id))
  return s.exists() ? toGame(s.id, s.data()) : null
}

/** Everything needed for a report, read once. */
export async function loadGameData(id: string) {
  const db = hostDb()
  const [game, keys, ps, as] = await Promise.all([getGame(id), getKeys(id), getDocs(collection(db, 'games', id, 'players')), getDocs(collection(db, 'games', id, 'answers'))])
  if (!game) return null
  const players = ps.docs.map((d) => toPlayer(d.data()))
  const answers = as.docs.map((d) => toAnswer(d.data()))
  return { game, keys, players, answers, report: reportOf(game, keys, players, answers) }
}

export async function deleteGame(g: GameDoc) {
  const db = hostDb()
  const [ps, as, ss] = await Promise.all([
    getDocs(collection(db, 'games', g.id, 'players')),
    getDocs(collection(db, 'games', g.id, 'answers')),
    g.mode === 'homework' ? getDocs(collection(db, 'games', g.id, 'starts')) : Promise.resolve({ docs: [] as { ref: ReturnType<typeof doc> }[] }),
  ])
  await Promise.all([...ps.docs, ...as.docs, ...ss.docs].map((d) => deleteDoc(d.ref)))
  await Promise.all([
    deleteDoc(doc(db, 'games', g.id, 'secret', 'key')).catch(() => {}),
    deleteDoc(doc(db, 'games', g.id, 'secret', 'marks')).catch(() => {}),
    deleteDoc(doc(db, 'games', g.id, 'secret', 'summary')).catch(() => {}),
    deleteDoc(doc(db, 'games', g.id, 'board', 'live')).catch(() => {}),
  ])
  if (g.state.phase !== 'ended') await updateDoc(doc(db, 'pins', g.pin), { active: false }).catch(() => {})
  await deleteDoc(doc(db, 'games', g.id))
}

// ---------- players (guests) ----------

export type FoundGame = { gameId: string } | { error: 'notFound' | 'ended' }

export async function findGame(pinInput: string): Promise<FoundGame> {
  const pin = cleanPin(pinInput)
  if (!isPin(pin)) return { error: 'notFound' }
  await guestUid()
  const { db } = playApp()
  const p = await getDoc(doc(db, 'pins', pin))
  if (!p.exists()) return { error: 'notFound' }
  if (!p.data().active) return { error: 'ended' }
  return { gameId: p.data().gameId as string }
}

export const playerWatchGame = (id: string, fn: (g: GameDoc | null) => void, onError?: (e: Error) => void) => watchGame(playApp().db, id, fn, onError)
export const playerWatchBoard = (id: string, fn: (b: Board | null) => void) => watchBoard(playApp().db, id, fn)

/** This guest's player record in a game, if they joined before (e.g. before a reload). */
export async function myPlayer(gameId: string): Promise<Player | null> {
  const uid = await guestUid()
  try {
    const s = await getDoc(doc(playApp().db, 'games', gameId, 'players', uid))
    return s.exists() ? toPlayer(s.data()) : null
  } catch {
    return null
  }
}

export function watchMe(gameId: string, uid: string, fn: (p: Player | null) => void) {
  return onSnapshot(
    doc(playApp().db, 'games', gameId, 'players', uid),
    (s) => fn(s.exists() ? toPlayer(s.data()) : null),
    () => fn(null),
  )
}

/** Joins a game. Returns the clock offset measured on the way. */
export async function joinGame(g: GameDoc, info: { nickname: string; studentId: string; custom: string; team?: number; avatar?: string }): Promise<number> {
  const uid = await guestUid()
  const { db } = playApp()
  const ref = doc(db, 'games', g.id, 'players', uid)
  const sent = Date.now()
  const { team, avatar, ...rest } = info
  const data = { uid, ...rest, ...(g.game.teams >= 2 && team !== undefined ? { team } : {}), joinedAt: serverTimestamp(), approved: !g.game.approve, removed: false }
  try {
    await setDoc(ref, { ...data, ...(avatar && AVATAR_RE.test(avatar) ? { avatar } : {}) })
  } catch (e) {
    // Security rules published before avatars existed refuse the field: join without it (a picture is picked from the id).
    if (!avatar || (e as { code?: string }).code !== 'permission-denied') throw e
    await setDoc(ref, data)
  }
  const s = await getDoc(ref)
  return offsetFrom(ms(s.data()?.joinedAt) ?? sent, sent, Date.now())
}

/** Team mode: a player changes their own team while the game is in the lobby. */
export async function changeMyTeam(gameId: string, team: number) {
  const uid = await guestUid()
  await updateDoc(doc(playApp().db, 'games', gameId, 'players', uid), { team })
}

export async function myAnswer(gameId: string, q: number): Promise<Answer | null> {
  const uid = await guestUid()
  try {
    const s = await getDoc(doc(playApp().db, 'games', gameId, 'answers', `${uid}_${q}`))
    return s.exists() ? toAnswer(s.data()) : null
  } catch {
    return null
  }
}

/** Sends an answer. The security rules refuse it if it is late, repeated or for another question. */
export async function submitAnswer(g: GameDoc, value: AnswerValue) {
  const uid = await guestUid()
  if (!g.anchorTs) throw new Error('Question not open')
  await setDoc(doc(playApp().db, 'games', g.id, 'answers', `${uid}_${g.state.q}`), {
    uid,
    q: g.state.q,
    value,
    at: serverTimestamp(),
    anchor: g.anchorTs,
    usedMs: g.state.usedMs,
  })
}

// ---------- homework (self-paced) ----------

/** A homework question's start, as the server stamped it: the answer copies `ts` and is timed from it. */
export type Start = { q: number; ts: Timestamp; ms: number }

const startOf = (q: number, d: DocumentData | undefined): Start | null => (d?.at instanceof Timestamp ? { q, ts: d.at, ms: d.at.toMillis() } : null)

/** This player's start of a homework question, if they opened it before. */
export async function myStart(gameId: string, q: number): Promise<Start | null> {
  const uid = await guestUid()
  try {
    const s = await getDoc(doc(playApp().db, 'games', gameId, 'starts', `${uid}_${q}`))
    return s.exists() ? startOf(q, s.data()) : null
  } catch {
    return null
  }
}

/**
 * Opens a homework question for this player: the server stamps the time once (a reload keeps it).
 * Returns the start and the clock offset measured on the way.
 */
export async function startHomeworkQuestion(gameId: string, q: number): Promise<{ start: Start; offset: number | null }> {
  const before = await myStart(gameId, q)
  if (before) return { start: before, offset: null }
  const uid = await guestUid()
  const ref = doc(playApp().db, 'games', gameId, 'starts', `${uid}_${q}`)
  const sent = Date.now()
  await setDoc(ref, { uid, q, at: serverTimestamp() })
  const s = await getDoc(ref)
  const start = startOf(q, s.data())
  if (!start) throw new Error('No start time')
  return { start, offset: offsetFrom(start.ms, sent, Date.now()) }
}

/** Sends a homework answer, timed from the question's own start. */
export async function submitHomeworkAnswer(g: GameDoc, start: Start, value: AnswerValue) {
  const uid = await guestUid()
  await setDoc(doc(playApp().db, 'games', g.id, 'answers', `${uid}_${start.q}`), {
    uid,
    q: start.q,
    value,
    at: serverTimestamp(),
    anchor: start.ts,
    usedMs: 0,
  })
}

/** Closes homework now: no more answers, the scores are shared with the players. */
export async function closeHomework(g: GameDoc, keys: KeyEntry[], players: Player[], answers: Answer[]) {
  await updateGame(g.id, { closesAt: serverTimestamp() })
  await endGame({ ...g, state: { ...g.state, q: Math.max(0, g.questions.length - 1) } }, keys, players, answers)
}
