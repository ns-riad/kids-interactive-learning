/**
 * The Khelaghor Learning Rating (docs/plans/learning-rating.md): the pure arithmetic, shared by the browser
 * (src/lib/rating/learner.ts) and the nightly job (scripts/analytics/rollup.mjs), so both always agree.
 * Plain JavaScript with types in engine.d.mts; unit-tested in src/lib/rating/engine.test.ts.
 *
 * Three established methods, one per layer:
 *   1. Skill: the Glicko-2 rating system (Glickman 2001; worked example in Glickman 2012), the method Lichess
 *      uses, updated after every game. A game is one first-try answer against a question, or one Creative zone
 *      level against that level, as in Elo-based learning systems (Klinkenberg, Straatemeier & van der Maas
 *      2011; Pelanek 2016): the expected score is the Rasch model's logistic curve. The shown skill is the
 *      conservative estimate r - 2 RD (Glickman 1999; TrueSkill shows mu - 3 sigma the same way), so a new
 *      learner starts at 0 and the number grows as the evidence grows.
 *   2. Progress: a composite indicator built as the OECD/JRC Handbook on Constructing Composite Indicators
 *      (2008) describes: each indicator log-transformed and scaled against a reference, then weighted and added.
 *      Consistency is an exponentially weighted moving average of active days (half-life 7 days), because
 *      spaced practice beats cramming (Cepeda et al. 2006).
 *   3. Overall: a weighted linear total of the textbook, Creative zone and (Classes 3 to 5) Science lab branches,
 *      with weights by class.
 */

// ---------- 1. Glicko-2 ----------

/** Glicko-2 scale factor between the rating scale and its internal scale (Glickman 2012, step 2). */
export const SCALE = 173.7178
/** System constant tau: how much volatility may change (Glickman suggests 0.3 to 1.2). */
export const TAU = 0.5
export const START = { r: 1500, rd: 350, vol: 0.06 }
/** Rating deviation stays inside these bounds (Lichess uses a floor of 45 as well). */
export const RD_MIN = 45
export const RD_MAX = 350
export const DAY = 86_400_000

const g = (phi) => 1 / Math.sqrt(1 + (3 * phi * phi) / (Math.PI * Math.PI))
const expect = (mu, muj, phij) => 1 / (1 + Math.exp(-g(phij) * (mu - muj)))

/**
 * One Glicko-2 rating period (Glickman 2012, steps 1 to 8), without bounds.
 * @param {{r:number, rd:number, vol:number}} p the player
 * @param {{r:number, rd:number, s:number}[]} games opponents and scores (1 win, 0 loss, between for partial)
 */
export function glicko2(p, games, tau = TAU) {
  const mu = (p.r - 1500) / SCALE
  const phi = p.rd / SCALE
  const sigma = p.vol
  if (!games.length) return { r: p.r, rd: Math.sqrt(phi * phi + sigma * sigma) * SCALE, vol: sigma }
  let vInv = 0
  let dSum = 0
  for (const o of games) {
    const muj = (o.r - 1500) / SCALE
    const phij = o.rd / SCALE
    const gj = g(phij)
    const e = expect(mu, muj, phij)
    vInv += gj * gj * e * (1 - e)
    dSum += gj * (o.s - e)
  }
  const v = 1 / vInv
  const delta = v * dSum
  // Step 5: the new volatility, by the Illinois algorithm.
  const a = Math.log(sigma * sigma)
  const f = (x) => {
    const ex = Math.exp(x)
    return (ex * (delta * delta - phi * phi - v - ex)) / (2 * (phi * phi + v + ex) ** 2) - (x - a) / (tau * tau)
  }
  let A = a
  let B
  if (delta * delta > phi * phi + v) B = Math.log(delta * delta - phi * phi - v)
  else {
    let k = 1
    while (f(a - k * tau) < 0) k++
    B = a - k * tau
  }
  let fA = f(A)
  let fB = f(B)
  for (let i = 0; i < 100 && Math.abs(B - A) > 1e-6; i++) {
    const C = A + ((A - B) * fA) / (fB - fA)
    const fC = f(C)
    if (fC * fB <= 0) {
      A = B
      fA = fB
    } else fA /= 2
    B = C
    fB = fC
  }
  const sigmaP = Math.exp(A / 2)
  const phiStar = Math.sqrt(phi * phi + sigmaP * sigmaP)
  const phiP = 1 / Math.sqrt(1 / (phiStar * phiStar) + 1 / v)
  const muP = mu + phiP * phiP * dSum
  return { r: 1500 + SCALE * muP, rd: SCALE * phiP, vol: sigmaP }
}

export const newBranch = () => ({ ...START, n: 0, at: 0 })
const clampRd = (rd) => Math.min(RD_MAX, Math.max(RD_MIN, rd))
const round1 = (x) => Math.round(x * 10) / 10
const round4 = (x) => Math.round(x * 1e4) / 1e4

/** Whole days between the last game and now. */
export const idleDays = (at, now) => (at > 0 && now > at ? Math.floor((now - at) / DAY) : 0)

/** Uncertainty grows while a learner is away: one Glicko-2 period with no games per idle day (step 6). */
export function inflate(b, days) {
  if (days <= 0 || b.n === 0) return b
  const step = b.vol * SCALE
  return { ...b, rd: clampRd(Math.sqrt(b.rd * b.rd + days * step * step)) }
}

/**
 * A branch after some games played at time `at` (one rating period). Idle days since the last game are
 * applied first, so coming back after a break starts from a wider uncertainty.
 * @param {{r:number, rd:number, vol:number, n:number, at:number}} b
 * @param {{r:number, rd:number, s:number}[]} games
 */
export function play(b, games, at) {
  if (!games.length) return b
  const before = inflate(b, idleDays(b.at, at))
  const p = glicko2(before, games)
  return { r: round1(p.r), rd: round1(clampRd(p.rd)), vol: round4(p.vol), n: b.n + games.length, at }
}

// ---------- the opponents: questions and levels ----------

/** The class a question belongs to, from its id ("c3-math:..." is Class 3); Pre-School and others are 0. */
export const itemClass = (id) => {
  const m = /^c(\d)-/.exec(id)
  return m ? Number(m[1]) : 0
}
/** Starting difficulty of a question before enough answers calibrate it: higher classes start harder. */
export const questionPrior = (id) => 1400 + 50 * itemClass(id)
/** Starting difficulty of a Creative zone level (0 to 119): higher levels start harder. */
export const levelPrior = (level) => 1350 + 5 * Number(level)
/**
 * Difficulties measured by the nightly job (Elo, 1000-based, scripts/analytics/ratings.mjs) are trusted once a
 * question has this many answers; they are moved onto this scale by adding OFFSET.
 */
export const CALIBRATED = 30
export const OFFSET = 500
/** Rating deviation of a question: small when calibrated, wider when only the prior is known. */
export const RD_CALIBRATED = 60
export const RD_PRIOR = 120

/**
 * The opponent for a game. `id` is a question id, "lv:<game>:<level>" or "ps:<activity>" (Pre-School).
 * @param {Record<string, [number, number]> | null | undefined} difficulty published difficulties [rating, games]
 */
export function opponent(id, difficulty) {
  const d = difficulty?.[id]
  if (d && d[1] >= CALIBRATED) return { r: d[0] + OFFSET, rd: RD_CALIBRATED }
  if (id.startsWith('lv:')) return { r: levelPrior(id.split(':')[2]), rd: RD_PRIOR }
  if (id.startsWith('ps:')) return { r: 1400, rd: RD_PRIOR }
  return { r: questionPrior(id), rd: RD_PRIOR }
}

/** A level's score from its stars: clearing is a win, a cleaner clear a fuller win (fractional scores, as draws are). */
export const LEVEL_SCORE = [0, 0.6, 0.8, 1]

// ---------- 2. Progress: a composite indicator ----------

/** Log transform, then distance to a reference value, capped at 1 (OECD/JRC 2008, normalisation). */
export const norm = (x, ref) => Math.min(1, Math.log1p(Math.max(0, x)) / Math.log1p(ref))

/** Consistency: exponentially weighted share of the last 28 days with learning, half-life 7 days. */
export const HALF_LIFE = 7
export const WINDOW = 28
const LAMBDA = 2 ** (-1 / HALF_LIFE)
const dayNo = (key) => {
  const [y, m, d] = key.split('-').map(Number)
  return Math.round(Date.UTC(y, m - 1, d) / DAY)
}
export function consistency(days, todayKey) {
  const today = dayNo(todayKey)
  const set = new Set((days ?? []).map(dayNo))
  let num = 0
  let den = 0
  for (let i = 0; i < WINDOW; i++) {
    const w = LAMBDA ** i
    den += w
    if (set.has(today - i)) num += w
  }
  return num / den
}

/**
 * Weights and reference values of each indicator. Each branch's weights add up to 1, consistency included.
 * Reference: the amount that counts as "full" for a primary-school year (more still counts as full).
 */
export const TEXTBOOK = {
  mastered: { w: 0.25, ref: 600 }, // questions known well (spaced-repetition box 3 or higher): retained learning
  stars: { w: 0.15, ref: 450 }, // stars from lessons and activities
  quizzes: { w: 0.15, ref: 200 }, // quizzes and reviews finished: retrieval practice (Roediger and Karpicke 2006)
  xp: { w: 0.1, ref: 8000 }, // points
  medals: { w: 0.15, ref: 1 }, // share of achievement medal tiers reached (already 0 to 1)
  consistency: { w: 0.2, ref: 1 },
}
export const CREATIVE = {
  stars: { w: 0.35, ref: 900 }, // stars from Creative zone levels
  cleared: { w: 0.2, ref: 300 }, // levels cleared
  breadth: { w: 0.1, ref: 1 }, // share of the games played (already 0 to 1)
  champions: { w: 0.15, ref: 1 }, // share of champion levels cleared (already 0 to 1)
  consistency: { w: 0.2, ref: 1 },
}

/** Science lab (Classes 3 to 5), from the learner's own class's experiments. */
export const SCIENCE = {
  watched: { w: 0.25, ref: 1 }, // share of the class's experiments watched to the end
  explained: { w: 0.25, ref: 1 }, // share explained (the questions after watching)
  home: { w: 0.15, ref: 10 }, // Try at home experiments recorded
  built: { w: 0.15, ref: 9 }, // Build it set-ups finished before a simulator
  consistency: { w: 0.2, ref: 1 },
}

/** A branch's progress without consistency (0 to 1 minus the consistency weight). Shares (ref 1) are used as they are. */
export function effort(values, weights) {
  let s = 0
  for (const [k, { w, ref }] of Object.entries(weights)) {
    if (k === 'consistency') continue
    const x = values[k] ?? 0
    s += w * (ref === 1 ? Math.min(1, Math.max(0, x)) : norm(x, ref))
  }
  return round4(s)
}

// ---------- 3. Overall ----------

/**
 * Branch weights by class (index 0 = Pre-School), each adding up to 1: textbook t, Creative zone c, Science lab s.
 * Science shares the same 100% in Classes 3 to 5, so totals stay comparable across classes on one board.
 */
export const BRANCH_WEIGHTS = [
  { t: 0.5, c: 0.5, s: 0 },
  { t: 0.5, c: 0.5, s: 0 },
  { t: 0.55, c: 0.45, s: 0 },
  { t: 0.5, c: 0.35, s: 0.15 },
  { t: 0.5, c: 0.35, s: 0.15 },
  { t: 0.5, c: 0.35, s: 0.15 },
]
export const branchWeights = (classNo) => BRANCH_WEIGHTS[Math.max(0, Math.min(BRANCH_WEIGHTS.length - 1, classNo | 0))]
export const textbookWeight = (classNo) => branchWeights(classNo).t
/** Where the shown skill starts: the conservative estimate of a brand-new learner (1500 - 2 x 350). */
export const SKILL_ZERO = START.r - 2 * START.rd
/** Progress points: a full progress index is worth this many points. */
export const PROGRESS_POINTS = 1000

/** Shown skill of a branch now: conservative estimate above the starting point, after idle-day widening. */
export function skillPoints(b, now) {
  if (!b || b.n === 0) return 0
  const x = inflate(b, idleDays(b.at, now))
  return Math.max(0, Math.round(x.r - 2 * x.rd - SKILL_ZERO))
}

/**
 * Everything shown on the board, from the stored model.
 * @param {{t:object, c:object, et:number, ec:number, days:string[]}} m branches, progress without consistency, active days
 */
export function combine(m, classNo, now, todayKey) {
  const cons = consistency(m.days, todayKey)
  const ts = skillPoints(m.t, now)
  const cs = skillPoints(m.c, now)
  // A branch counts once something was played in it.
  const tb = m.t.n > 0 || m.et > 0 ? Math.round(ts + PROGRESS_POINTS * (m.et + TEXTBOOK.consistency.w * cons)) : 0
  const cz = m.c.n > 0 || m.ec > 0 ? Math.round(cs + PROGRESS_POINTS * (m.ec + CREATIVE.consistency.w * cons)) : 0
  const w = branchWeights(classNo)
  // Science lab (Classes 3 to 5 only); older entries have no science model and count 0.
  const ss = w.s > 0 ? skillPoints(m.s, now) : 0
  const es = w.s > 0 ? (m.es ?? 0) : 0
  const sc = w.s > 0 && ((m.s?.n ?? 0) > 0 || es > 0) ? Math.round(ss + PROGRESS_POINTS * (es + SCIENCE.consistency.w * cons)) : 0
  return { rating: Math.round(w.t * tb + w.c * cz + w.s * sc), tb, cz, ts, cs, cons: Math.round(cons * 100), sc, ss }
}

/** Leagues by overall rating, using the five medal colours: bronze, silver, gold, platinum, diamond. */
export const LEAGUES = [0, 500, 1000, 1500, 2000]
export const leagueOf = (rating) => LEAGUES.filter((x) => rating >= x).length - 1
