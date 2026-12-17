/**
 * Charts for the admin dashboard, drawn as plain SVG and HTML (no chart library, so the dashboard stays
 * light). They follow one set of rules: thin marks (2px lines, bars at most 24px with a 4px rounded end),
 * a 2px surface gap between touching marks, a recessive hairline grid, one value axis, fixed series
 * colours, a legend from two series, a hover and keyboard tooltip on every chart, and a table view plus
 * CSV export on every card (ChartCard), so no value depends on hovering.
 */
import { ArrowDownRight, ArrowUpRight, Download, Table2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useT } from '../i18n/useT'

// ---------- numbers ----------

export function useFmt() {
  const { lang } = useT()
  return useMemo(() => {
    const digits = (s: string) => (lang === 'bn' ? s.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]) : s)
    const full = (n: number) => digits(Math.round(n).toLocaleString('en-US'))
    const compact = (n: number) => {
      const a = Math.abs(n)
      if (a < 10_000) return full(n)
      if (a < 1e6) return digits(`${(n / 1000).toFixed(a < 100_000 ? 1 : 0).replace(/\.0$/, '')}K`)
      return digits(`${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`)
    }
    const pct = (x: number) => digits(`${Math.round(x * 100)}%`)
    const dec = (n: number, d = 1) => digits(n.toFixed(d))
    return { full, compact, pct, dec, digits }
  }, [lang])
}

/** Clean axis ticks from 0 to a round number at or above max. */
export function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0, 1]
  const raw = max / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const top = Math.ceil(max / step) * step
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => +(i * step).toFixed(10))
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(600)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

export const SERIES = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)']
const SEQ = ['var(--seq-100)', 'var(--seq-200)', 'var(--seq-300)', 'var(--seq-400)', 'var(--seq-500)', 'var(--seq-600)', 'var(--seq-700)']

/** Path of a bar with a 4px rounded data end and a square baseline. */
function barPath(x: number, y: number, w: number, h: number, horizontal = false) {
  const r = Math.min(4, w / 2, h)
  if (h <= 0 || w <= 0) return ''
  if (horizontal) return `M${x},${y} h${w - r} a${r},${r} 0 0 1 ${r},${r} v${h - 2 * r} a${r},${r} 0 0 1 ${-r},${r} h${-(w - r)} z`
  return `M${x},${y + h} v${-(h - r)} a${r},${r} 0 0 1 ${r},${-r} h${w - 2 * r} a${r},${r} 0 0 1 ${r},${r} v${h - r} z`
}

// ---------- tooltip ----------

type TipRow = { color?: string; label: string; value: string }
function Tip({ x, y, title, rows, width }: { x: number; y: number; title: string; rows: TipRow[]; width: number }) {
  const left = Math.min(Math.max(0, x + 12), width - 190)
  return (
    <div className="admin-tip" style={{ left, top: Math.max(0, y - 10) }} role="status">
      <div className="mb-1 text-[11px] text-[var(--text-secondary)]">{title}</div>
      {rows.map((r, i) => (
        <div key={i} className="flex items-center gap-2">
          {r.color && <span className="inline-block h-[2px] w-3 shrink-0 rounded" style={{ background: r.color }} />}
          <b className="num">{r.value}</b>
          <span className="truncate text-[var(--text-secondary)]">{r.label}</span>
        </div>
      ))}
    </div>
  )
}

export function Legend({ items }: { items: { label: string; color: string; kind?: 'line' | 'box' }[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)]">
      {items.map((i) => (
        <span key={i.label} className="inline-flex items-center gap-1.5">
          {i.kind === 'box' ? (
            <span className="inline-block size-2.5 rounded-sm" style={{ background: i.color }} />
          ) : (
            <span className="inline-block h-[2px] w-3.5 rounded" style={{ background: i.color }} />
          )}
          {i.label}
        </span>
      ))}
    </div>
  )
}

// ---------- line chart (time) ----------

export type Series = { name: string; values: number[]; color?: string }

export function LineChart({ labels, series, height = 220, format }: { labels: string[]; series: Series[]; height?: number; format?: (n: number) => string }) {
  const f = useFmt()
  const fmt = format ?? f.compact
  const [ref, width] = useWidth<HTMLDivElement>()
  const [at, setAt] = useState<number | null>(null)
  const pad = { l: 40, r: 14, t: 10, b: 22 }
  const max = Math.max(1, ...series.flatMap((s) => s.values))
  const ticks = niceTicks(max)
  const top = ticks[ticks.length - 1]
  const n = labels.length
  const x = (i: number) => pad.l + (n <= 1 ? 0 : (i * (width - pad.l - pad.r)) / (n - 1))
  const y = (v: number) => pad.t + (1 - v / top) * (height - pad.t - pad.b)
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((width - pad.l) / 70))))
  const pick = (clientX: number, el: Element) => {
    const r = el.getBoundingClientRect()
    const i = Math.round(((clientX - r.left - pad.l) / (width - pad.l - pad.r)) * (n - 1))
    setAt(Math.max(0, Math.min(n - 1, i)))
  }
  return (
    <div ref={ref} className="relative">
      {series.length > 1 && (
        <div className="mb-2">
          <Legend items={series.map((s, i) => ({ label: s.name, color: s.color ?? SERIES[i] }))} />
        </div>
      )}
      <svg
        width={width}
        height={height}
        tabIndex={0}
        role="img"
        aria-label={series.map((s) => s.name).join(', ')}
        onPointerMove={(e) => pick(e.clientX, e.currentTarget)}
        onPointerLeave={() => setAt(null)}
        onFocus={() => setAt(n - 1)}
        onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setAt((a) => Math.max(0, (a ?? n) - 1))
          if (e.key === 'ArrowRight') setAt((a) => Math.min(n - 1, (a ?? -1) + 1))
        }}
        className="block touch-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--series-1)]"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={width - pad.r} y1={y(t)} y2={y(t)} stroke={t === 0 ? 'var(--axis)' : 'var(--grid)'} />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="num">
              {fmt(t)}
            </text>
          </g>
        ))}
        {labels.map((l, i) =>
          (i % every === 0 && n - 1 - i >= every) || i === n - 1 ? (
            <text key={i} x={x(i)} y={height - 6} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}>
              {l}
            </text>
          ) : null,
        )}
        {at !== null && <line x1={x(at)} x2={x(at)} y1={pad.t} y2={height - pad.b} stroke="var(--axis)" />}
        {series.map((s, si) => {
          const c = s.color ?? SERIES[si]
          const d = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ')
          const last = s.values.length - 1
          return (
            <g key={s.name}>
              {series.length === 1 && <path d={`${d} L${x(last)},${y(0)} L${x(0)},${y(0)} Z`} fill={c} opacity={0.1} />}
              <path d={d} fill="none" stroke={c} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              {last >= 0 && <circle cx={x(last)} cy={y(s.values[last])} r={4} fill={c} stroke="var(--surface-1)" strokeWidth={2} />}
              {at !== null && <circle cx={x(at)} cy={y(s.values[at] ?? 0)} r={4} fill={c} stroke="var(--surface-1)" strokeWidth={2} />}
            </g>
          )
        })}
        {series.length === 1 && n > 0 && (
          <text x={x(n - 1) - 6} y={y(series[0].values[n - 1]) - 8} textAnchor="end" style={{ fill: 'var(--text-primary)', fontWeight: 600 }}>
            {fmt(series[0].values[n - 1])}
          </text>
        )}
      </svg>
      {at !== null && <Tip x={x(at)} y={pad.t} width={width} title={labels[at]} rows={series.map((s, i) => ({ color: s.color ?? SERIES[i], label: s.name, value: fmt(s.values[at] ?? 0) }))} />}
    </div>
  )
}

// ---------- columns (vertical bars, optionally stacked) ----------

export function ColumnChart({ labels, series, height = 200, format, stacked }: { labels: string[]; series: Series[]; height?: number; format?: (n: number) => string; stacked?: boolean }) {
  const f = useFmt()
  const fmt = format ?? f.compact
  const [ref, width] = useWidth<HTMLDivElement>()
  const [at, setAt] = useState<number | null>(null)
  const pad = { l: 40, r: 8, t: 14, b: 22 }
  const n = labels.length
  const totals = labels.map((_, i) => (stacked ? series.reduce((a, s) => a + (s.values[i] ?? 0), 0) : Math.max(...series.map((s) => s.values[i] ?? 0))))
  const ticks = niceTicks(Math.max(1, ...totals))
  const top = ticks[ticks.length - 1]
  const band = (width - pad.l - pad.r) / Math.max(1, n)
  const groups = stacked ? 1 : series.length
  const bw = Math.max(2, Math.min(24, (band - 2) / groups - 2))
  const y = (v: number) => pad.t + (1 - v / top) * (height - pad.t - pad.b)
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((width - pad.l) / 44))))
  return (
    <div ref={ref} className="relative">
      {series.length > 1 && (
        <div className="mb-2">
          <Legend items={series.map((s, i) => ({ label: s.name, color: s.color ?? SERIES[i], kind: 'box' }))} />
        </div>
      )}
      <svg width={width} height={height} role="img" aria-label={series.map((s) => s.name).join(', ')} onPointerLeave={() => setAt(null)} className="block">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={width - pad.r} y1={y(t)} y2={y(t)} stroke={t === 0 ? 'var(--axis)' : 'var(--grid)'} />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="num">
              {fmt(t)}
            </text>
          </g>
        ))}
        {labels.map((l, i) => {
          const cx = pad.l + band * i + band / 2
          let base = 0
          return (
            <g key={i} tabIndex={0} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)} className="outline-none" opacity={at === null || at === i ? 1 : 0.55}>
              <rect x={pad.l + band * i} y={pad.t} width={band} height={height - pad.t - pad.b} fill="transparent" />
              {series.map((s, si) => {
                const v = s.values[i] ?? 0
                const c = s.color ?? SERIES[si]
                if (stacked) {
                  const y0 = y(base)
                  const y1 = y(base + v)
                  base += v
                  const isTop = si === series.length - 1 || series.slice(si + 1).every((t) => !(t.values[i] ?? 0))
                  const h = Math.max(0, y0 - y1 - (si > 0 ? 2 : 0))
                  return isTop ? <path key={si} d={barPath(cx - bw / 2, y1, bw, h)} fill={c} /> : <rect key={si} x={cx - bw / 2} y={y1} width={bw} height={h} fill={c} />
                }
                const x0 = cx - (groups * (bw + 2)) / 2 + si * (bw + 2)
                return <path key={si} d={barPath(x0, y(v), bw, y(0) - y(v))} fill={c} />
              })}
              {((i % every === 0 && n - 1 - i >= every) || i === n - 1) && (
                <text x={cx} y={height - 6} textAnchor="middle">
                  {l}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      {at !== null && (
        <Tip x={pad.l + band * at + band / 2} y={pad.t} width={width} title={labels[at]} rows={series.map((s, i) => ({ color: s.color ?? SERIES[i], label: s.name, value: fmt(s.values[at] ?? 0) }))} />
      )}
    </div>
  )
}

// ---------- ranked horizontal bars (HTML) ----------

export type BarRow = { key: string; label: ReactNode; value: number; note?: string }

export function BarList({ rows, limit = 8, format, color = 'var(--series-1)' }: { rows: BarRow[]; limit?: number; format?: (n: number) => string; color?: string }) {
  const f = useFmt()
  const { L } = useT()
  const fmt = format ?? f.full
  const [all, setAll] = useState(false)
  const sorted = [...rows].sort((a, b) => b.value - a.value)
  const shown = all ? sorted : sorted.slice(0, limit)
  const max = Math.max(1, ...sorted.map((r) => r.value))
  if (!rows.length) return <Empty />
  return (
    <div>
      <ul className="flex flex-col gap-1.5">
        {shown.map((r) => (
          <li key={r.key} className="grid grid-cols-[minmax(6rem,38%)_1fr_auto] items-center gap-2 text-sm" title={r.note}>
            <span className="truncate">{r.label}</span>
            <span className="h-3">
              <span className="block h-3 rounded-r" style={{ width: `${Math.max(1, (r.value / max) * 100)}%`, background: color }} />
            </span>
            <span className="num min-w-10 text-right font-semibold">{fmt(r.value)}</span>
          </li>
        ))}
      </ul>
      {sorted.length > limit && (
        <button onClick={() => setAll((a) => !a)} className="mt-2 text-xs font-semibold text-[var(--series-1)] hover:underline">
          {all ? L('কম দেখাও', 'Show fewer') : L(`সব ${f.digits(String(sorted.length))}টি দেখাও`, `Show all ${sorted.length}`)}
        </button>
      )}
    </div>
  )
}

// ---------- heatmap (weekday by hour) ----------

export function Heatmap({ rows, cols, values, format }: { rows: string[]; cols: string[]; values: number[][]; format?: (n: number) => string }) {
  const f = useFmt()
  const fmt = format ?? f.full
  const [at, setAt] = useState<{ r: number; c: number } | null>(null)
  const max = Math.max(1, ...values.flat())
  const shade = (v: number) => (v <= 0 ? 'var(--grid)' : SEQ[Math.min(SEQ.length - 1, Math.floor((v / max) * (SEQ.length - 0.001)))])
  return (
    <div className="relative overflow-x-auto">
      <table className="border-separate" style={{ borderSpacing: 2 }}>
        <thead>
          <tr>
            <th />
            {cols.map((c, i) => (
              <th key={i} className="num px-0 text-[10px] font-normal text-[var(--text-secondary)]">
                {i % 3 === 0 ? c : ''}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={r}>
              <th className="pr-2 text-left text-[11px] font-normal whitespace-nowrap text-[var(--text-secondary)]">{r}</th>
              {cols.map((c, ci) => (
                <td
                  key={ci}
                  tabIndex={0}
                  onPointerEnter={() => setAt({ r: ri, c: ci })}
                  onPointerLeave={() => setAt(null)}
                  onFocus={() => setAt({ r: ri, c: ci })}
                  className="size-4 rounded-[3px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)] sm:size-5"
                  style={{ background: shade(values[ri][ci]), boxShadow: at?.r === ri && at?.c === ci ? 'inset 0 0 0 2px var(--text-primary)' : undefined }}
                  aria-label={`${r} ${c}: ${fmt(values[ri][ci])}`}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {at && (
        <div className="admin-tip" style={{ right: 0, top: 0 }}>
          <div className="text-[11px] text-[var(--text-secondary)]">
            {rows[at.r]} · {cols[at.c]}
          </div>
          <b className="num">{fmt(values[at.r][at.c])}</b>
        </div>
      )}
    </div>
  )
}

// ---------- scatter ----------

export type Point = { key: string; x: number; y: number; label: string }

export function Scatter({
  points,
  xLabel,
  yLabel,
  height = 260,
  yFormat,
  onPick,
}: {
  points: Point[]
  xLabel: string
  yLabel: string
  height?: number
  yFormat?: (n: number) => string
  onPick?: (key: string) => void
}) {
  const f = useFmt()
  const [ref, width] = useWidth<HTMLDivElement>()
  const [at, setAt] = useState<Point | null>(null)
  const pad = { l: 44, r: 14, t: 10, b: 34 }
  const xt = niceTicks(Math.max(1, ...points.map((p) => p.x)))
  const xTop = xt[xt.length - 1]
  const yt = [0, 0.25, 0.5, 0.75, 1]
  const X = (v: number) => pad.l + (v / xTop) * (width - pad.l - pad.r)
  const Y = (v: number) => pad.t + (1 - v) * (height - pad.t - pad.b)
  const yf = yFormat ?? f.pct
  const nearest = (cx: number, cy: number) => {
    let best: Point | null = null
    let bd = 24 * 24
    for (const p of points) {
      const d = (X(p.x) - cx) ** 2 + (Y(p.y) - cy) ** 2
      if (d < bd) {
        bd = d
        best = p
      }
    }
    return best
  }
  return (
    <div ref={ref} className="relative">
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`${yLabel} / ${xLabel}`}
        className="block"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setAt(nearest(e.clientX - r.left, e.clientY - r.top))
        }}
        onPointerLeave={() => setAt(null)}
        onClick={() => at && onPick?.(at.key)}
        style={{ cursor: at && onPick ? 'pointer' : undefined }}
      >
        {yt.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={width - pad.r} y1={Y(t)} y2={Y(t)} stroke={t === 0 ? 'var(--axis)' : 'var(--grid)'} />
            <text x={pad.l - 6} y={Y(t) + 4} textAnchor="end" className="num">
              {yf(t)}
            </text>
          </g>
        ))}
        {xt.map((t) => (
          <text key={t} x={X(t)} y={height - 18} textAnchor="middle" className="num">
            {f.compact(t)}
          </text>
        ))}
        <text x={width - pad.r} y={height - 3} textAnchor="end">
          {xLabel}
        </text>
        {points.map((p) => (
          <circle key={p.key} cx={X(p.x)} cy={Y(p.y)} r={4} fill="var(--series-1)" fillOpacity={0.75} stroke="var(--surface-1)" strokeWidth={2} />
        ))}
        {at && <circle cx={X(at.x)} cy={Y(at.y)} r={6} fill="var(--series-1)" stroke="var(--text-primary)" strokeWidth={2} />}
      </svg>
      {at && (
        <Tip
          x={X(at.x)}
          y={Y(at.y)}
          width={width}
          title={at.label}
          rows={[
            { label: yLabel, value: yf(at.y) },
            { label: xLabel, value: f.full(at.x) },
          ]}
        />
      )}
    </div>
  )
}

// ---------- sparkline and stat tile ----------

export function Sparkline({ values, width = 96, height = 28 }: { values: number[]; width?: number; height?: number }) {
  if (values.length < 2) return null
  const max = Math.max(1, ...values)
  const x = (i: number) => (i * (width - 4)) / (values.length - 1) + 2
  const y = (v: number) => height - 3 - (v / max) * (height - 6)
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ')
  const last = values.length - 1
  return (
    <svg width={width} height={height} aria-hidden className="block">
      <path d={d} fill="none" stroke="var(--muted-line)" strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={x(last)} cy={y(values[last])} r={3} fill="var(--series-1)" />
    </svg>
  )
}

export function Tile({
  label,
  value,
  delta,
  deltaLabel,
  upIsGood = true,
  trend,
  note,
}: {
  label: string
  value: string
  delta?: number | null
  deltaLabel?: string
  upIsGood?: boolean
  trend?: number[]
  note?: string
}) {
  const f = useFmt()
  const good = delta === undefined || delta === null || delta === 0 ? null : delta > 0 === upIsGood
  return (
    <div className="admin-card flex flex-col gap-1 p-4">
      <span className="text-sm text-[var(--text-secondary)]">{label}</span>
      <div className="flex items-end justify-between gap-2">
        <span className="text-2xl leading-tight font-semibold">{value}</span>
        {trend && <Sparkline values={trend} />}
      </div>
      {delta !== undefined && delta !== null && Number.isFinite(delta) && (
        <span className="inline-flex items-center gap-0.5 text-xs" style={{ color: good === null ? 'var(--text-secondary)' : good ? 'var(--good-text)' : 'var(--bad-text)' }}>
          {delta >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {delta >= 0 ? '+' : ''}
          {f.pct(delta)} <span className="text-[var(--text-secondary)]">{deltaLabel}</span>
        </span>
      )}
      {note && <span className="text-xs text-[var(--text-secondary)]">{note}</span>}
    </div>
  )
}

// ---------- table, CSV, card ----------

export type Col<T> = { key: string; label: string; value: (r: T) => string | number; render?: (r: T) => ReactNode; num?: boolean }

export function toCsv<T>(cols: Col<T>[], rows: T[]) {
  const esc = (v: string | number) => {
    const s = String(v ?? '')
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return [cols.map((c) => esc(c.label)).join(','), ...rows.map((r) => cols.map((c) => esc(c.value(r))).join(','))].join('\n')
}

export function downloadCsv(name: string, csv: string) {
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${name}.csv`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export function DataTable<T>({
  cols,
  rows,
  pageSize = 25,
  search,
  initialSort,
  onRow,
  csvName,
}: {
  cols: Col<T>[]
  rows: T[]
  pageSize?: number
  search?: (r: T) => string
  initialSort?: { key: string; desc: boolean }
  onRow?: (r: T) => void
  csvName?: string
}) {
  const { L } = useT()
  const fmt = useFmt()
  const cell = (v: string | number) => (typeof v === 'number' ? fmt.full(v) : v)
  const [q, setQ] = useState('')
  const [sort, setSort] = useState(initialSort ?? null)
  const [page, setPage] = useState(0)
  const filtered = useMemo(() => {
    let out = q && search ? rows.filter((r) => search(r).toLowerCase().includes(q.toLowerCase())) : rows
    if (sort) {
      const col = cols.find((c) => c.key === sort.key)
      if (col)
        out = [...out].sort((a, b) => {
          const va = col.value(a)
          const vb = col.value(b)
          const cmp = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb))
          return sort.desc ? -cmp : cmp
        })
    }
    return out
  }, [rows, q, sort, cols, search])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const p = Math.min(page, pages - 1)
  const shown = filtered.slice(p * pageSize, (p + 1) * pageSize)
  return (
    <div>
      {(search || csvName) && (
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {search && (
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setPage(0)
              }}
              placeholder={L('খুঁজুন…', 'Search…')}
              className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 text-sm"
            />
          )}
          <span className="num text-xs text-[var(--text-secondary)]">{L(`${fmt.digits(String(filtered.length))}টি সারি`, `${filtered.length} rows`)}</span>
          {csvName && (
            <button
              onClick={() => downloadCsv(csvName, toCsv(cols, filtered))}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-white px-2 py-1 text-xs hover:bg-[var(--page-plane)]"
            >
              <Download size={14} /> CSV
            </button>
          )}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-left text-xs text-[var(--text-secondary)]">
              {cols.map((c) => (
                <th key={c.key} className={`px-2 py-1.5 font-medium whitespace-nowrap ${c.num ? 'text-right' : ''}`}>
                  <button
                    className="hover:text-[var(--text-primary)]"
                    onClick={() => {
                      setSort((s) => (s?.key === c.key ? { key: c.key, desc: !s.desc } : { key: c.key, desc: !!c.num }))
                      setPage(0)
                    }}
                  >
                    {c.label}
                    {sort?.key === c.key ? (sort.desc ? ' ↓' : ' ↑') : ''}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => (
              <tr key={i} onClick={onRow ? () => onRow(r) : undefined} className={`border-b border-[var(--border)] last:border-0 ${onRow ? 'cursor-pointer hover:bg-[var(--page-plane)]' : ''}`}>
                {cols.map((c) => (
                  <td key={c.key} className={`px-2 py-1.5 align-top ${c.num ? 'num text-right' : ''}`}>
                    {c.render ? c.render(r) : cell(c.value(r))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <Empty />}
      </div>
      {pages > 1 && (
        <div className="mt-2 flex items-center justify-end gap-2 text-xs">
          <button disabled={p === 0} onClick={() => setPage(p - 1)} className="rounded border border-[var(--border)] px-2 py-1 disabled:opacity-40">
            {L('আগের', 'Previous')}
          </button>
          <span className="num">{fmt.digits(`${p + 1} / ${pages}`)}</span>
          <button disabled={p >= pages - 1} onClick={() => setPage(p + 1)} className="rounded border border-[var(--border)] px-2 py-1 disabled:opacity-40">
            {L('পরের', 'Next')}
          </button>
        </div>
      )}
    </div>
  )
}

export function Empty() {
  const { L } = useT()
  return <p className="py-6 text-center text-sm text-[var(--text-secondary)]">{L('এই সময়ে কোনো তথ্য নেই।', 'No data for this period yet.')}</p>
}

/** A chart in a card, with a title, a table view and a CSV download of the same numbers. */
export function ChartCard<T>({
  title,
  subtitle,
  children,
  table,
  csvName,
  className = '',
}: {
  title: string
  subtitle?: string
  children: ReactNode
  table?: { cols: Col<T>[]; rows: T[] }
  csvName?: string
  className?: string
}) {
  const { L } = useT()
  const [showTable, setShowTable] = useState(false)
  return (
    <section className={`admin-card min-w-0 p-4 ${className}`}>
      <header className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-base font-semibold">{title}</h3>
          {subtitle && <p className="text-xs text-[var(--text-secondary)]">{subtitle}</p>}
        </div>
        {table && (
          <div className="flex shrink-0 gap-1">
            <button
              onClick={() => setShowTable((s) => !s)}
              aria-pressed={showTable}
              title={L('সারণি', 'Table')}
              className={`rounded-lg border border-[var(--border)] p-1.5 ${showTable ? 'bg-[var(--page-plane)]' : 'bg-white'} hover:bg-[var(--page-plane)]`}
            >
              {showTable ? <X size={14} /> : <Table2 size={14} />}
            </button>
            <button
              onClick={() => downloadCsv(csvName ?? title, toCsv(table.cols, table.rows))}
              title="CSV"
              className="rounded-lg border border-[var(--border)] bg-white p-1.5 hover:bg-[var(--page-plane)]"
            >
              <Download size={14} />
            </button>
          </div>
        )}
      </header>
      {showTable && table ? <DataTable cols={table.cols} rows={table.rows} pageSize={15} /> : children}
    </section>
  )
}
