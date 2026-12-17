import type { Grade } from '../lib/srs'

const colors: Record<Grade, string> = {
  'A+': 'bg-leaf text-white',
  A: 'bg-[#2f9a62] text-white',
  'A-': 'bg-sky text-white',
  B: 'bg-grape text-white',
  C: 'bg-sun text-ink',
  D: 'bg-tiger text-white',
  F: 'bg-berry text-white',
}

/** A Bangladeshi letter grade (A+ to F) in a coloured circle; a dash when there is no grade yet. */
export function GradeBadge({ grade, size = 32 }: { grade: Grade | null; size?: number }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full leading-none font-extrabold ${grade ? colors[grade] : 'bg-cream text-ink/40'}`}
      style={{ width: size, height: size, fontSize: size * (grade && grade.length > 1 ? 0.4 : 0.5), fontFamily: 'var(--font-latin), system-ui, sans-serif' }}
      aria-label={grade ?? undefined}
    >
      {grade ?? '–'}
    </span>
  )
}
