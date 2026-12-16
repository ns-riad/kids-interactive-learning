/** Small SVG charts for reports (no chart library). Each has a text alternative. */

/** Bars for a list of labelled values (0 to max). */
export function BarChart({ items, max, unit = '', color = 'var(--color-sky)', height = 180 }: { items: { label: string; value: number }[]; max?: number; unit?: string; color?: string; height?: number }) {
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
