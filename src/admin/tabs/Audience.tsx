import { useT } from '../../i18n/useT'
import { Grid, Note, useRange } from '../shell'
import { BarList, ChartCard, ColumnChart, DataTable, useFmt, type Col } from '../charts'
import { addDays, dayOf, type Student } from '../data'
import { classLabel, countryName, dateLabel, districtName, notSet } from '../labels'
import { kvCols, mapRows, useStudents } from './util'

const DAY = 86_400_000
const count = <T,>(xs: T[], key: (x: T) => string) => xs.reduce<Record<string, number>>((m, x) => ((m[key(x)] = (m[key(x)] ?? 0) + 1), m), {})

/** Monday of the week a time falls in (Bangladesh days). */
const weekOf = (ms: number) => {
  const d = dayOf(ms)
  const wd = (new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7
  return addDays(d, -wd)
}

const BUCKETS: [number, number, string][] = [
  [0, 0, '0'],
  [1, 1, '1'],
  [2, 2, '2'],
  [3, 5, '3-5'],
  [6, 10, '6-10'],
  [11, 20, '11-20'],
  [21, Infinity, '21+'],
]

type Cohort = { week: string; size: number; w1: number | null; w2: number | null; w4: number | null }

export default function Audience() {
  const { L, lang, pick } = useT()
  const f = useFmt()
  const { cur } = useRange()
  const { list, error } = useStudents()
  const students = (list ?? []).filter((s) => !s.deleted)

  // Retention: of the learners who joined in a week, the share seen again at least 1, 2 or 4 weeks later.
  const now = Date.now()
  const byWeek = new Map<string, Student[]>()
  for (const s of students) {
    const w = weekOf(s.createdAt)
    byWeek.set(w, [...(byWeek.get(w) ?? []), s])
  }
  const cohorts: Cohort[] = [...byWeek.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 12)
    .map(([week, xs]) => {
      const share = (weeks: number) => {
        const ok = xs.filter((s) => s.createdAt + weeks * 7 * DAY <= now)
        if (!ok.length) return null
        return ok.filter((s) => (s.lastSeenAt ?? 0) >= s.createdAt + weeks * 7 * DAY).length / ok.length
      }
      return { week, size: xs.length, w1: share(1), w2: share(2), w4: share(4) }
    })
  const pctCell = (v: number | null) => (v === null ? '–' : f.pct(v))
  const cohortCols: Col<Cohort>[] = [
    { key: 'week', label: L('যোগ দেওয়ার সপ্তাহ', 'Week joined'), value: (r) => r.week, render: (r) => dateLabel(r.week, lang, true) },
    { key: 'size', label: L('শিক্ষার্থী', 'Learners'), value: (r) => r.size, num: true },
    { key: 'w1', label: L('১ সপ্তাহ পরে', 'After 1 week'), value: (r) => r.w1 ?? -1, render: (r) => <RetCell v={r.w1} text={pctCell(r.w1)} />, num: true },
    { key: 'w2', label: L('২ সপ্তাহ পরে', 'After 2 weeks'), value: (r) => r.w2 ?? -1, render: (r) => <RetCell v={r.w2} text={pctCell(r.w2)} />, num: true },
    { key: 'w4', label: L('৪ সপ্তাহ পরে', 'After 4 weeks'), value: (r) => r.w4 ?? -1, render: (r) => <RetCell v={r.w4} text={pctCell(r.w4)} />, num: true },
  ]

  const visitBuckets = BUCKETS.map(([lo, hi, label]) => ({ label, n: students.filter((s) => (s.totals?.sessions ?? 0) >= lo && (s.totals?.sessions ?? 0) <= hi).length }))
  const ageRows = mapRows(
    count(students, (s) => (s.age ? String(s.age) : 'not set')),
    (k) => (k === 'not set' ? notSet(k, L) : L(`${f.digits(k)} বছর`, `${k} years`)),
  )
  const classRows = mapRows(
    count(students, (s) => String(s.classNo)),
    (k) => classLabel(k, L),
  )
  const countryRows = mapRows(
    count(students, (s) => s.country || 'unknown'),
    (k) => (k === 'unknown' ? notSet(k, L) : countryName(k, pick)),
  )
  const districtRows = mapRows(
    count(students, (s) => s.district || 'not set'),
    (k) => (k === 'not set' ? notSet(k, L) : districtName(k, pick)),
  )
  const activeDistrict = mapRows(cur.sum.childrenBy.district, (k) => (k === 'not set' ? notSet(k, L) : districtName(k, pick)))

  return (
    <>
      {error && <p className="admin-card mb-4 p-3 text-sm text-[var(--bad-text)]">{error}</p>}
      <Grid>
        <ChartCard
          title={L('নতুন আর ফিরে আসা শিক্ষার্থী', 'New and returning learners')}
          subtitle={L('প্রতিদিন', 'Per day')}
          table={{
            cols: [
              { key: 'd', label: L('তারিখ', 'Date'), value: (r: (typeof cur.days)[number]) => r.date },
              { key: 'n', label: L('নতুন', 'New'), value: (r) => r.newChildren, num: true },
              { key: 'r', label: L('ফিরে আসা', 'Returning'), value: (r) => r.returningChildren, num: true },
            ],
            rows: cur.days,
          }}
          csvName="new-and-returning"
        >
          <ColumnChart
            stacked
            labels={cur.days.map((d) => dateLabel(d.date, lang))}
            series={[
              { name: L('ফিরে আসা', 'Returning'), values: cur.days.map((d) => d.returningChildren) },
              { name: L('নতুন', 'New'), values: cur.days.map((d) => d.newChildren) },
            ]}
          />
        </ChartCard>
        <ChartCard
          title={L('কতবার আসে', 'How often they come')}
          subtitle={L('শিক্ষার্থী প্রতি মোট ভিজিট (সব সময়)', 'Visits per learner, all time')}
          table={{
            cols: [
              { key: 'l', label: L('ভিজিট', 'Visits'), value: (r: (typeof visitBuckets)[number]) => r.label },
              { key: 'n', label: L('শিক্ষার্থী', 'Learners'), value: (r) => r.n, num: true },
            ],
            rows: visitBuckets,
          }}
          csvName="visits-per-learner"
        >
          <ColumnChart labels={visitBuckets.map((b) => f.digits(b.label))} series={[{ name: L('শিক্ষার্থী', 'Learners'), values: visitBuckets.map((b) => b.n) }]} />
        </ChartCard>
      </Grid>

      <section className="admin-card mb-4 p-4">
        <h3 className="text-base font-semibold">{L('ফিরে আসার হার', 'Retention')}</h3>
        <p className="mb-3 text-xs text-[var(--text-secondary)]">
          {L(
            'যে সপ্তাহে যোগ দিয়েছে, সেই দলের কত ভাগ এতদিন পরে বা তারও পরে আবার এসেছে (শেষ দেখা দিনের হিসাবে)।',
            'Of the learners who joined in a week, the share seen again that long after joining or later (from their last visit).',
          )}
        </p>
        <DataTable cols={cohortCols} rows={cohorts} csvName="retention" />
      </section>

      <Grid>
        <ChartCard title={L('বয়স', 'Age')} subtitle={L('নিবন্ধিত শিক্ষার্থী', 'Registered learners')} table={{ cols: kvCols(L('বয়স', 'Age'), L('শিক্ষার্থী', 'Learners')), rows: ageRows }} csvName="age">
          <BarList rows={ageRows} limit={13} />
        </ChartCard>
        <ChartCard
          title={L('শ্রেণি', 'Class')}
          subtitle={L('নিবন্ধিত শিক্ষার্থী', 'Registered learners')}
          table={{ cols: kvCols(L('শ্রেণি', 'Class'), L('শিক্ষার্থী', 'Learners')), rows: classRows }}
          csvName="class"
        >
          <BarList rows={classRows} />
        </ChartCard>
        <ChartCard
          title={L('দেশ', 'Country')}
          subtitle={L('নিবন্ধিত শিক্ষার্থী', 'Registered learners')}
          table={{ cols: kvCols(L('দেশ', 'Country'), L('শিক্ষার্থী', 'Learners')), rows: countryRows }}
          csvName="country"
        >
          <BarList rows={countryRows} />
        </ChartCard>
        <ChartCard
          title={L('জেলা', 'District')}
          subtitle={L('নিবন্ধিত শিক্ষার্থী', 'Registered learners')}
          table={{ cols: kvCols(L('জেলা', 'District'), L('শিক্ষার্থী', 'Learners')), rows: districtRows }}
          csvName="district"
        >
          <BarList rows={districtRows} limit={10} />
        </ChartCard>
        <ChartCard
          title={L('এই সময়ে সক্রিয়, জেলা অনুযায়ী', 'Active in this period, by district')}
          subtitle={L('শিক্ষার্থী-দিন: প্রতিদিন যারা এসেছে তাদের যোগফল', 'Learner-days: each day’s learners added up')}
          table={{ cols: kvCols(L('জেলা', 'District'), L('শিক্ষার্থী-দিন', 'Learner-days')), rows: activeDistrict }}
          csvName="active-by-district"
        >
          <BarList rows={activeDistrict} limit={10} />
        </ChartCard>
      </Grid>
      <Note>{L('জেলার মানচিত্র পরে আসবে (৬৪ জেলার একটি খোলা মানচিত্র ফাইল লাগবে)।', 'A district map comes later (it needs an open map file of the 64 districts).')}</Note>
    </>
  )
}

/** A retention share, shaded on the blue ramp (darker = more came back), with the number always shown. */
function RetCell({ v, text }: { v: number | null; text: string }) {
  if (v === null) return <span className="text-[var(--text-secondary)]">{text}</span>
  const step = Math.min(6, Math.floor(v * 7))
  const bg = `var(--seq-${(step + 1) * 100})`
  return (
    <span className="inline-block min-w-12 rounded px-1.5 py-0.5 text-right" style={{ background: bg, color: step >= 4 ? '#fff' : 'var(--text-primary)' }}>
      {text}
    </span>
  )
}
