import type { Grade } from '../lib/srs'

const colors: Record<Grade, string> = { A: 'bg-leaf text-white', B: 'bg-sky text-white', C: 'bg-sun text-ink', D: 'bg-berry text-white' }

/** A grade letter in a coloured circle; a dash when there is no grade yet. */
export function GradeBadge({ grade, size = 32 }: { grade: Grade | null; size?: number }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-extrabold ${grade ? colors[grade] : 'bg-cream text-ink/40'}`}
      style={{ width: size, height: size, fontSize: size * 0.5 }}
    >
      {grade ?? '–'}
    </span>
  )
}
