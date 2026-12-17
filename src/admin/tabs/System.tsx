import { CircleAlert, CircleCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useT } from '../../i18n/useT'
import { Grid, Note } from '../shell'
import { ChartCard, ColumnChart, DataTable, Empty, useFmt } from '../charts'
import { loadRuns, type RunReport } from '../data'
import { dateLabel, timeLabel } from '../labels'

/** A share of a free-plan limit, as a thin meter with the numbers written out. */
function Meter({ label, used, limit, unit, note }: { label: string; used: number | null; limit: number; unit: string; note?: string }) {
  const f = useFmt()
  const share = used === null ? 0 : used / limit
  const high = share >= 0.8
  return (
    <div className="admin-card p-4">
      <div className="text-sm text-[var(--text-secondary)]">{label}</div>
      <div className="mt-1 flex items-baseline justify-between gap-2">
        <span className="num text-xl font-semibold">{used === null ? '–' : f.full(used)}</span>
        <span className="num text-xs text-[var(--text-secondary)]">
          / {f.full(limit)} {unit}
        </span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-[var(--grid)]" role="meter" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used ?? 0} aria-label={label}>
        <div className="h-2 rounded-full" style={{ width: `${Math.min(100, Math.max(used ? 1 : 0, share * 100))}%`, background: high ? 'var(--bad-text)' : 'var(--series-1)' }} />
      </div>
      <div className="mt-1 text-xs" style={{ color: high ? 'var(--bad-text)' : 'var(--text-secondary)' }}>
        {f.pct(share)}
        {note ? ` · ${note}` : ''}
      </div>
    </div>
  )
}

export default function System() {
  const { L, lang } = useT()
  const f = useFmt()
  const [runs, setRuns] = useState<RunReport[] | null>(null)
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => {
    loadRuns()
      .then(setRuns)
      .catch((e: Error) => setErr(e.message))
  }, [])
  const last = runs?.[runs.length - 1] ?? null
  const ageH = last ? (Date.now() - last.at) / 3600_000 : null
  const late = ageH !== null && ageH > 30
  const ok = last && !last.errors?.length && !late

  return (
    <>
      {err && <p className="admin-card mb-4 p-3 text-sm text-[var(--bad-text)]">{err}</p>}
      <section className="admin-card mb-4 flex items-start gap-3 p-4">
        {!runs ? null : ok ? <CircleCheck className="shrink-0 text-[var(--good-text)]" /> : <CircleAlert className="shrink-0 text-[var(--bad-text)]" />}
        <div className="text-sm">
          <h3 className="text-base font-semibold">{L('দৈনিক হিসাবের কাজ', 'Daily job')}</h3>
          {!last ? (
            <p className="text-[var(--text-secondary)]">
              {L('এখনো চলেনি। GitHub এর Actions পাতা থেকে "Daily statistics" চালিয়ে দেখুন।', 'It has not run yet. Start "Daily statistics" from the GitHub Actions page.')}
            </p>
          ) : (
            <>
              <p>
                {L('শেষ চলেছে: ', 'Last run: ')}
                <b>{timeLabel(last.at, lang)}</b> ({f.dec(last.durationMs / 1000)} {L('সেকেন্ড', 'seconds')})
                {late && <span className="text-[var(--bad-text)]"> · {L('৩০ ঘণ্টার বেশি আগে, কাজটি থেমে আছে কিনা দেখুন', 'over 30 hours ago, check whether the job stopped')}</span>}
              </p>
              <p className="text-[var(--text-secondary)]">
                {L(
                  `${f.full(last.reads)}টি পড়া, ${f.full(last.writes)}টি লেখা, ${f.full(last.deletes)}টি পুরোনো ভিজিট মোছা; হিসাব হলো: ${last.days.map((d) => dateLabel(d.date, lang)).join(', ') || 'কোনো দিন নয়'}`,
                  `${f.full(last.reads)} reads, ${f.full(last.writes)} writes, ${f.full(last.deletes)} expired visits removed; days summed: ${last.days.map((d) => dateLabel(d.date, lang)).join(', ') || 'none'}`,
                )}
              </p>
              {last.errors?.length > 0 && (
                <ul className="mt-1 list-disc pl-5 text-[var(--bad-text)]">
                  {last.errors.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </section>

      {last && (
        <Grid cols={4}>
          <Meter label={L('জমা তথ্য (আনুমানিক)', 'Stored data (estimate)')} used={last.estimatedStorageMB} limit={last.limits.storageMB} unit="MB" />
          <Meter
            label={L('গতকাল যন্ত্র থেকে লেখা (আনুমানিক)', 'Writes from devices yesterday (estimate)')}
            used={last.estimatedDeviceWritesYesterday}
            limit={last.limits.writesPerDay}
            unit={L('প্রতিদিন', 'a day')}
            note={L('প্রতি ভিজিটে প্রায় ৪টি', 'about 4 a visit')}
          />
          <Meter label={L('এই কাজের পড়া', 'Reads by this job')} used={last.reads} limit={last.limits.readsPerDay} unit={L('প্রতিদিন', 'a day')} />
          <Meter label={L('এই কাজের মোছা', 'Deletes by this job')} used={last.deletes} limit={last.limits.deletesPerDay} unit={L('প্রতিদিন', 'a day')} />
        </Grid>
      )}

      <Grid>
        <ChartCard
          title={L('প্রতিদিনের কাজের খরচ', 'What each run used')}
          table={{
            cols: [
              { key: 'at', label: L('সময়', 'Time'), value: (r: RunReport) => new Date(r.at).toISOString() },
              { key: 'r', label: L('পড়া', 'Reads'), value: (r) => r.reads, num: true },
              { key: 'w', label: L('লেখা', 'Writes'), value: (r) => r.writes, num: true },
              { key: 'd', label: L('মোছা', 'Deletes'), value: (r) => r.deletes, num: true },
              { key: 'e', label: L('ভুল', 'Errors'), value: (r) => r.errors?.length ?? 0, num: true },
            ],
            rows: runs ?? [],
          }}
          csvName="job-runs"
        >
          {runs?.length ? (
            <ColumnChart
              labels={runs.map((r) => new Date(r.at).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Dhaka' }))}
              series={[
                { name: L('পড়া', 'Reads'), values: runs.map((r) => r.reads) },
                { name: L('লেখা', 'Writes'), values: runs.map((r) => r.writes) },
                { name: L('মোছা', 'Deletes'), values: runs.map((r) => r.deletes) },
              ]}
            />
          ) : (
            <Empty />
          )}
        </ChartCard>
        <section className="admin-card p-4">
          <h3 className="mb-2 text-base font-semibold">{L('নথির সংখ্যা', 'Documents stored')}</h3>
          {last ? (
            <DataTable
              cols={[
                { key: 'c', label: L('সংগ্রহ', 'Collection'), value: (r: [string, number]) => r[0], render: (r) => <span className="font-mono text-xs">{r[0]}</span> },
                { key: 'n', label: L('নথি', 'Documents'), value: (r) => r[1], num: true },
              ]}
              rows={Object.entries(last.counts ?? {})}
              initialSort={{ key: 'n', desc: true }}
            />
          ) : (
            <Empty />
          )}
        </section>
      </Grid>
      <Note>
        {L(
          'Spark প্ল্যানের সীমা: দিনে ৫০,০০০ পড়া, ২০,০০০ লেখা, ২০,০০০ মোছা আর ১ GB জমা। এই পাতাও পড়া খরচ করে (৩০ দিনের সারসংক্ষেপে প্রায় ৬০টি, শিক্ষার্থী তালিকায় প্রতিজনে ১টি)।',
          'Spark plan limits: 50,000 reads, 20,000 writes and 20,000 deletes a day and 1 GB stored. This dashboard uses reads too (about 60 for a 30-day overview, one per learner for the learner list).',
        )}
      </Note>
    </>
  )
}
