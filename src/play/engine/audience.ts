/**
 * Presentations and audience interactions (Phase 8): slides between questions, ratings, agree-or-disagree (Likert)
 * statements and brainstorming, and a game's own branding. Pure functions; no Firebase, no React.
 */
import type { Brand, Scale, Slide } from './types'

/** Longest slide text, most worked-example steps, longest step. */
export const SLIDE_BODY_LEN = 1500
export const SLIDE_STEPS = 8
export const SLIDE_STEP_LEN = 300
/** Longest speaker notes. */
export const NOTES_LEN = 1000

/** A rating scale goes from 1 to 3..10; the end words are short. */
export const SCALE_MIN = 3
export const SCALE_MAX = 10
export const SCALE_WORD_LEN = 30

/** The five Likert answers, from strongly disagree (0) to strongly agree (4). */
export const LIKERT: [string, string][] = [
  ['একদম একমত নই', 'Strongly disagree'],
  ['একমত নই', 'Disagree'],
  ['বলতে পারছি না', 'Neutral'],
  ['একমত', 'Agree'],
  ['পুরোপুরি একমত', 'Strongly agree'],
]

/** Brainstorming: each player sends up to IDEAS ideas of at most IDEA_LEN letters (the rules allow 40 per item). */
export const IDEAS = 3
export const IDEA_LEN = 40
/** Most ideas shown on the reveal, so the game document stays small. */
export const IDEAS_SHOWN = 60

export function slideProblems(s: Slide | undefined): string[] {
  const p: string[] = []
  if (!s) return ['Choose what kind of slide this is.']
  if ((s.body ?? '').length > SLIDE_BODY_LEN) p.push(`The slide text may be at most ${SLIDE_BODY_LEN} letters.`)
  const steps = (s.steps ?? []).filter((x) => x.trim())
  if (steps.length > SLIDE_STEPS) p.push(`At most ${SLIDE_STEPS} steps.`)
  if (steps.some((x) => x.length > SLIDE_STEP_LEN)) p.push(`A step may be at most ${SLIDE_STEP_LEN} letters.`)
  if (s.kind === 'example' && !steps.length) p.push('Write at least one step of the worked example.')
  return p
}

export function scaleProblems(s: Scale | undefined): string[] {
  if (!s || !Number.isInteger(s.max) || s.max < SCALE_MIN || s.max > SCALE_MAX) return [`The scale must go from 1 to ${SCALE_MIN}..${SCALE_MAX}.`]
  if ((s.low ?? '').length > SCALE_WORD_LEN || (s.high ?? '').length > SCALE_WORD_LEN) return [`The words at the ends may be at most ${SCALE_WORD_LEN} letters.`]
  return []
}

/** The steps a worked example shows when `step` of them are uncovered (at least the first). */
export const stepsShown = (s: Slide | undefined, step: number | undefined) => {
  const steps = (s?.steps ?? []).filter((x) => x.trim())
  return steps.slice(0, Math.max(1, Math.min(steps.length, (step ?? 0) + 1)))
}
export const stepsLeft = (s: Slide | undefined, step: number | undefined) => (s?.kind === 'example' ? Math.max(0, (s.steps ?? []).filter((x) => x.trim()).length - 1 - (step ?? 0)) : 0)

/** A player's ideas as they will be sent: trimmed, empty ones dropped, at most IDEAS, each at most IDEA_LEN. */
export const cleanIdeas = (ideas: string[]) =>
  ideas
    .map((x) => x.replace(/\s+/g, ' ').trim().slice(0, IDEA_LEN))
    .filter(Boolean)
    .slice(0, IDEAS)

/** Everyone's ideas, alike ones (case and spacing aside) counted together, the most frequent first. */
export function collectIdeas(values: unknown[]): { text: string; n: number }[] {
  const m = new Map<string, { text: string; n: number }>()
  for (const v of values) {
    if (!Array.isArray(v)) continue
    const mine = new Set<string>()
    for (const x of v) {
      if (typeof x !== 'string' || !x.trim()) continue
      const k = x.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ')
      if (mine.has(k)) continue
      mine.add(k)
      const e = m.get(k)
      if (e) e.n++
      else m.set(k, { text: x.trim(), n: 1 })
    }
  }
  return [...m.values()].sort((a, b) => b.n - a.n || a.text.localeCompare(b.text)).slice(0, IDEAS_SHOWN)
}

/** Counts per point of a scale (rating: values 1..max, likert: 0..4) and the average on the shown scale. */
export function scaleCounts(values: unknown[], points: number, from: number): { counts: number[]; average: number | null } {
  const counts = Array.from({ length: points }, () => 0)
  let sum = 0
  let n = 0
  for (const v of values) {
    if (typeof v !== 'number' || !Number.isInteger(v) || v < from || v >= from + points) continue
    counts[v - from]++
    sum += v - from + 1
    n++
  }
  return { counts, average: n ? Math.round((sum / n) * 100) / 100 : null }
}

/** Accent colours a game may use, all dark enough for white text. */
export const BRAND_COLORS = ['#e8590c', '#1971c2', '#2b8a3e', '#c2255c', '#6741d9', '#0b7285', '#5c3d2e', '#343a40'] as const
export const BRAND_NAME_LEN = 40
/** A logo is a small picture kept in the game document. */
export const BRAND_LOGO_LEN = 40_000

export function cleanBrand(b: Brand | undefined): Brand | undefined {
  if (!b) return undefined
  const name = b.name.trim().slice(0, BRAND_NAME_LEN)
  const color = Number.isInteger(b.color) && b.color >= 0 && b.color < BRAND_COLORS.length ? b.color : 0
  const logo = b.logo && /^data:image\/(png|jpeg|webp);base64,/.test(b.logo) && b.logo.length <= BRAND_LOGO_LEN ? b.logo : undefined
  if (!name && !logo) return undefined
  return { name, color, ...(logo ? { logo } : {}) }
}

export const brandColor = (b: Brand | undefined) => (b ? (BRAND_COLORS[b.color] ?? BRAND_COLORS[0]) : undefined)

/** Questions without the slides, for "Question 3 of 10" and the class journey. */
export const questionCount = (qs: { type: string }[]) => qs.filter((q) => q.type !== 'slide').length
/** The number of item `i` among the questions (slides not counted). */
export const questionNo = (qs: { type: string }[], i: number) => qs.slice(0, i + 1).filter((q) => q.type !== 'slide').length

/** The average point of a scale from its counts per point, the first point counting 1; undefined with no answers. */
export function scaleAverage(counts: number[]): number | undefined {
  const n = counts.reduce((a, b) => a + b, 0)
  return n ? Math.round((counts.reduce((s, c, i) => s + c * (i + 1), 0) / n) * 100) / 100 : undefined
}
