/**
 * Number line questions: players place a value on a line from min to max with a mark every `step`.
 * By default a placed point snaps to the nearest mark; with `free` it can go anywhere (estimating), rounded to a
 * thousandth of the line. Labels can show every few marks or only the two ends, as numbers or as fractions
 * (for a step such as 1/4). The answer is one number, so no rules change is needed.
 */

export type NumLine = {
  min: number
  max: number
  /** Distance between two marks. */
  step: number
  answer: number
  /** How far off still counts as right. */
  margin: number
  /** Place anywhere, not only on a mark. */
  free?: boolean
  /** Label only the two ends. */
  ends?: boolean
  /** Labels as fractions (needs a step of 1/2 to 1/12). */
  frac?: boolean
}

/** The public part of a number line: no answer, no margin. */
export type PublicLine = Omit<NumLine, 'answer' | 'margin'>

/** Most marks on a line, so it stays readable on a phone. */
export const LINE_MAX_MARKS = 40
/** Fractions are labelled with denominators up to this. */
export const FRAC_MAX_DEN = 12

const EPS = 1e-9

/** Number of gaps between marks, or NaN when the step does not fit the range a whole number of times. */
export function markCount(l: Pick<NumLine, 'min' | 'max' | 'step'>): number {
  const n = (l.max - l.min) / l.step
  return Math.abs(n - Math.round(n)) < 1e-6 ? Math.round(n) : NaN
}

/** The values of all marks, from min to max. */
export function marks(l: Pick<NumLine, 'min' | 'max' | 'step'>): number[] {
  const n = markCount(l)
  return Number.isFinite(n) && n <= LINE_MAX_MARKS ? Array.from({ length: n + 1 }, (_, k) => l.min + k * l.step) : []
}

/**
 * Which marks carry a label: every k-th, so that at most `most` gaps lie between labels (about 10 on a wide
 * screen, fewer on a phone), always both ends.
 */
export function labelled(l: PublicLine, most = 10): boolean[] {
  const n = markCount(l)
  if (!Number.isFinite(n)) return []
  // The smallest spacing that fits, preferring one that divides the line evenly (0, 1, 2 rather than 0, 3/4, 1 1/2).
  const least = Math.max(1, Math.ceil(n / Math.max(1, most)))
  const even = Array.from({ length: n }, (_, i) => i + 1).find((k) => k >= least && n % k === 0 && k <= 2 * least)
  const every = l.ends ? n : (even ?? least)
  return Array.from({ length: n + 1 }, (_, k) => k === 0 || k === n || (k % every === 0 && n - k >= every))
}

/** About how wide the widest label is, in characters (a mixed fraction such as 1 3/4 counts as 3). */
export function labelChars(l: PublicLine): number {
  const den = l.frac ? stepDen(l.step) : 0
  if (den) return Math.abs(l.min) >= 1 || Math.abs(l.max) > 1 ? 3 : 2
  return Math.max(...marks(l).map((v) => String(Math.round(v * 1e6) / 1e6).length), 1)
}

/** The denominator of a step like 1/4, or 0 when it is not one over a small whole number. */
export function stepDen(step: number): number {
  for (let d = 2; d <= FRAC_MAX_DEN; d++) if (Math.abs(step * d - 1) < 1e-6) return d
  return 0
}

/** A value as a mixed fraction over `den` (whole part, numerator, denominator in lowest terms). */
export function asFraction(v: number, den: number): { neg: boolean; whole: number; num: number; den: number } {
  const total = Math.round(Math.abs(v) * den)
  const whole = Math.floor(total / den)
  let num = total - whole * den
  let d = den
  const g = gcd(num, d)
  if (num) {
    num /= g
    d /= g
  }
  return { neg: v < -EPS, whole, num, den: d }
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

/** A value as plain text: "3/4", "1 1/2", "-2" or a decimal. */
export function lineText(v: number, frac?: boolean, step?: number): string {
  const den = frac && step ? stepDen(step) : 0
  if (den) {
    const f = asFraction(v, den)
    const sign = f.neg ? '-' : ''
    if (!f.num) return `${sign}${f.whole}`
    return f.whole ? `${sign}${f.whole} ${f.num}/${f.den}` : `${sign}${f.num}/${f.den}`
  }
  return String(Math.round(v * 1e6) / 1e6)
}

/** Where a value sits on the line, 0 to 100 percent. */
export const linePct = (l: Pick<NumLine, 'min' | 'max'>, v: number) => ((v - l.min) / (l.max - l.min)) * 100

/** A point placed at `pct` percent along the line, snapped to a mark unless free. */
export function placeAt(l: PublicLine, pct: number): number {
  const p = Math.min(100, Math.max(0, pct))
  const raw = l.min + ((l.max - l.min) * p) / 100
  if (!l.free) return snap(l, raw)
  const unit = (l.max - l.min) / 1000
  return clean(Math.round(raw / unit) * unit)
}

/** The nearest mark to a value. */
export function snap(l: Pick<NumLine, 'min' | 'max' | 'step'>, v: number): number {
  const k = Math.round((v - l.min) / l.step)
  return clean(Math.min(l.max, Math.max(l.min, l.min + k * l.step)))
}

/** Removes floating point dust (0.30000000000000004 becomes 0.3). */
const clean = (v: number) => Math.round(v * 1e9) / 1e9

/** One keyboard step along the line. */
export const keyStep = (l: PublicLine) => (l.free ? (l.max - l.min) / 100 : l.step)

/** Problems with a number line, for the editor. */
export function lineProblems(l: NumLine | undefined): string[] {
  const p: string[] = []
  if (!l || ![l.min, l.max, l.step, l.answer, l.margin].every(Number.isFinite)) return ['Fill in the start, end, step and right value.']
  if (!(l.max > l.min)) p.push('The end of the line must be bigger than its start.')
  else if (!(l.step > 0)) p.push('The step must be more than 0.')
  else {
    const n = markCount(l)
    if (!Number.isFinite(n)) p.push('The step must fit the line a whole number of times.')
    else if (n > LINE_MAX_MARKS) p.push(`At most ${LINE_MAX_MARKS} steps on a line; use a bigger step.`)
    if (l.answer < l.min - EPS || l.answer > l.max + EPS) p.push('The right value must be on the line.')
    else if (!l.free && Math.abs(snap(l, l.answer) - l.answer) > l.margin + 1e-6) p.push('Put the right value on a mark, allow a margin, or let players place anywhere.')
    if (l.frac && !stepDen(l.step)) p.push('Fraction labels need a step of 1/2 to 1/12.')
  }
  if (l.margin < 0) p.push('The margin must be 0 or more.')
  else if (l.max > l.min && l.margin >= (l.max - l.min) / 2) p.push('The margin must be less than half the line.')
  return p
}

/** Marks one placed value: right within the margin; with partial credit, up to half the points fading over a quarter of the line. */
export function lineFraction(l: Pick<NumLine, 'min' | 'max'>, answer: number, margin: number, v: number, partial: boolean): number {
  const off = Math.abs(v - answer)
  if (off <= margin + 1e-6) return 1
  if (!partial) return 0
  const span = (l.max - l.min) / 4
  return Math.max(0, 1 - (off - margin) / span) * 0.5
}

/** Reads "3/4", "1 1/2", "-0.5" or Bangla digits as a number. */
export function readLineValue(s: string): number | null {
  const t = s
    .trim()
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/^[−–]/, '-')
  const m = t.match(/^(-?)(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/)
  if (m) {
    const den = Number(m[4])
    if (!den) return null
    const v = Number(m[2] ?? 0) + Number(m[3]) / den
    return m[1] ? -v : v
  }
  if (!/^-?\d*\.?\d+$/.test(t.replace(',', '.'))) return null
  return Number(t.replace(',', '.'))
}
