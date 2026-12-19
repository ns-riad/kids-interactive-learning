/** Small SVG charts for reports (no chart library). Each has a text alternative. */

/** Bars for a list of labelled values (0 to max). */
export function BarChart({
  items,
  max,
  unit = '',
  color = 'var(--color-sky)',
  height = 180,
}: {
  items: { label: string; value: number }[]
  max?: number
  unit?: string
  color?: string
  height?: number
}) {
  const top = max ?? Math.max(1, ...items.map((i) => i.value))
  const w = Math.max(360, items.length * 40)
  const bw = Math.min(36, (w - 20) / Math.max(1, items.length) - 8)
  return (
    <svg viewBox={`0 0 ${w} ${height + 40}`} className="mx-auto block h-auto max-h-64 w-full" role="img" aria-label={items.map((i) => `${i.label}: ${Math.round(i.value)}${unit}`).join(', ')}>
      <line x1={10} x2={w - 10} y1={height + 4} y2={height + 4} stroke="rgba(43,26,16,0.2)" />
      {items.map((it, i) => {
        const x = 14 + i * ((w - 20) / items.length)
        const h = (it.value / top) * (height - 20)
        return (
          <g key={i}>
            <rect x={x} y={height + 4 - h} width={bw} height={h} rx={6} fill={color} />
            <text x={x + bw / 2} y={height - h - 2} textAnchor="middle" fontSize={14} fill="currentColor">
              {Math.round(it.value)}
              {unit}
            </text>
            <text x={x + bw / 2} y={height + 22} textAnchor="middle" fontSize={14} fill="currentColor">
              {it.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** How many players scored in each tenth of the maximum score. */
export function ScoreHistogram({ percents }: { percents: number[] }) {
  const bins = Array.from({ length: 10 }, (_, i) => ({ label: `${i * 10}`, value: 0 }))
  for (const p of percents) bins[Math.min(9, Math.floor(Math.max(0, p) / 10))].value++
  return <BarChart items={bins} color="var(--color-grape)" />
}

/** A line of percents (0 to 100) over games, oldest first, with a dot per game and grid lines at 25, 50 and 75. */
export function PercentLine({ points, labels, height = 220, num = String }: { points: number[]; labels?: string[]; height?: number; num?: (n: number) => string }) {
  const w = 600
  const pad = { l: 44, r: 16, t: 14, b: 34 }
  const x = (i: number) => pad.l + (points.length < 2 ? (w - pad.l - pad.r) / 2 : (i * (w - pad.l - pad.r)) / (points.length - 1))
  const y = (v: number) => pad.t + (1 - Math.max(0, Math.min(100, v)) / 100) * (height - pad.t - pad.b)
  const path = points.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const every = Math.max(1, Math.ceil(points.length / 6))
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="block h-auto w-full" role="img" aria-label={points.map((v, i) => `${labels?.[i] ?? i + 1}: ${Math.round(v)}%`).join(', ')}>
      {[0, 25, 50, 75, 100].map((g) => (
        <g key={g}>
          <line x1={pad.l} x2={w - pad.r} y1={y(g)} y2={y(g)} stroke="rgba(43,26,16,0.1)" />
          <text x={pad.l - 8} y={y(g) + 5} textAnchor="end" fontSize={16} fill="currentColor" opacity={0.6}>
            {num(g)}
          </text>
        </g>
      ))}
      <path d={path} fill="none" stroke="var(--color-sky)" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      {points.map((v, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(v)} r={4.5} fill="white" stroke="var(--color-sky)" strokeWidth={2.5} />
          {labels && (i % every === 0 || i === points.length - 1) && (
            <text x={x(i)} y={height - 8} textAnchor={points.length < 2 ? 'middle' : i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'} fontSize={16} fill="currentColor" opacity={0.6}>
              {labels[i]}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}

/** A small line of percents for a table row; a game the learner missed leaves a gap. */
export function Sparkline({ points, width = 96, height = 28, label }: { points: (number | null)[]; width?: number; height?: number; label: string }) {
  const n = points.length
  const x = (i: number) => (n < 2 ? width / 2 : 3 + (i * (width - 6)) / (n - 1))
  const y = (v: number) => 3 + (1 - Math.max(0, Math.min(100, v)) / 100) * (height - 6)
  let d = ''
  let pen = false
  points.forEach((v, i) => {
    if (v === null) return void (pen = false)
    d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)} `
    pen = true
  })
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className="shrink-0" role="img" aria-label={label}>
      <line x1={0} x2={width} y1={y(50)} y2={y(50)} stroke="rgba(43,26,16,0.12)" strokeDasharray="3 3" />
      <path d={d} fill="none" stroke="var(--color-sky)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      {points.map((v, i) => (v === null ? null : <circle key={i} cx={x(i)} cy={y(v)} r={2} fill="var(--color-sky)" />))}
    </svg>
  )
}
