import { useT } from '../../i18n/useT'
import { Grid, Note, useRange } from '../shell'
import { BarList, ChartCard, Heatmap, LineChart, Tile, useFmt } from '../charts'
import { change, type Daily } from '../data'
import { classLabel, dateLabel, WEEKDAYS } from '../labels'
import { kvCols, mapRows } from './util'

export default function Overview() {
  const { L, lang } = useT()
  const f = useFmt()
  const { cur, prev, rolling, vsLabel, preset } = useRange()
  const s = cur.sum
  const p = prev?.sum
  const series = (k: keyof Daily) => cur.days.map((d) => (d[k] as number) ?? 0)
  const d = (k: keyof Daily) => (p ? change(s[k] as number, p[k] as number) : undefined)
  const acc = s.answers ? s.right / s.answers : 0
  const pAcc = p && p.answers ? p.right / p.answers : null
  const active = rolling?.active
  const activeN = preset === '7' ? active?.learners7 : preset === '90' ? active?.learners90 : active?.learners30
  const activeLabel =
    preset === '7'
      ? L('গত ৭ দিনে সক্রিয় শিক্ষার্থী', 'Active learners, last 7 days')
      : preset === '90'
        ? L('গত ৯০ দিনে সক্রিয় শিক্ষার্থী', 'Active learners, last 90 days')
        : L('গত ৩০ দিনে সক্রিয় শিক্ষার্থী', 'Active learners, last 30 days')

  // Weekday by hour: each day's visits by starting hour, put on that day's weekday.
  const heat = Array.from({ length: 7 }, () => Array(24).fill(0) as number[])
  for (const day of cur.days) {
    const wd = new Date(day.date + 'T00:00:00Z').getUTCDay()
    for (const [h, n] of Object.entries(day.by.hour ?? {})) heat[wd][Number(h)] += n
  }
  const hours = Array.from({ length: 24 }, (_, h) => f.digits(String(h)))
  const labels = cur.days.map((x) => dateLabel(x.date, lang))
  const perDay = cur.days.map((x) => ({ date: x.date, sessions: x.sessions, children: x.children, newChildren: x.newChildren, minutes: x.minutes }))

  return (
    <>
      <Grid cols={4}>
        <Tile label={L('ভিজিট', 'Visits')} value={f.compact(s.sessions)} delta={d('sessions')} deltaLabel={vsLabel} trend={series('sessions')} />
        <Tile
          label={activeLabel}
          value={activeN === undefined ? '–' : f.full(activeN)}
          note={L('দৈনিক হিসাবের দিন পর্যন্ত, সময়কাল বাছাই নির্বিশেষে', 'Up to the last summed day, whatever period is picked')}
        />
        <Tile label={L('নতুন শিক্ষার্থী', 'New learners')} value={f.full(s.newChildren)} delta={d('newChildren')} deltaLabel={vsLabel} trend={series('newChildren')} />
        <Tile label={L('মোট নিবন্ধিত শিক্ষার্থী', 'Registered learners')} value={active ? f.full(active.learnersAll) : '–'} />
        <Tile
          label={L('মোট সময় (মিনিট)', 'Time spent (minutes)')}
          value={f.compact(s.minutes)}
          delta={d('minutes')}
          deltaLabel={vsLabel}
          trend={series('minutes')}
          note={s.sessions ? L(`প্রতি ভিজিটে গড়ে ${f.dec(s.minutes / s.sessions)} মিনিট`, `${f.dec(s.minutes / s.sessions)} minutes a visit on average`) : undefined}
        />
        <Tile
          label={L('উত্তর দেওয়া প্রশ্ন', 'Questions answered')}
          value={f.compact(s.answers)}
          delta={d('answers')}
          deltaLabel={vsLabel}
          trend={series('answers')}
          note={s.answers ? L(`প্রথম চেষ্টায় ঠিক ${f.pct(acc)}`, `${f.pct(acc)} right on the first try`) + (pAcc !== null ? ` (${L('আগে', 'before')} ${f.pct(pAcc)})` : '') : undefined}
        />
        <Tile label={L('শেষ করা পাঠ', 'Lessons finished')} value={f.compact(s.lessonsDone)} delta={d('lessonsDone')} deltaLabel={vsLabel} trend={series('lessonsDone')} />
        <Tile label={L('পার হওয়া সৃজনশীল লেভেল', 'Creative zone levels cleared')} value={f.compact(s.levelsCleared)} delta={d('levelsCleared')} deltaLabel={vsLabel} trend={series('levelsCleared')} />
      </Grid>

      <Grid>
        <ChartCard
          title={L('প্রতিদিনের ভিজিট আর শিক্ষার্থী', 'Visits and learners per day')}
          subtitle={L('শিক্ষার্থী = সেদিন অন্তত একবার এসেছে এমন শিক্ষার্থী', 'Learners = learners who came at least once that day')}
          table={{
            cols: [
              { key: 'date', label: L('তারিখ', 'Date'), value: (r: (typeof perDay)[number]) => r.date },
              { key: 'sessions', label: L('ভিজিট', 'Visits'), value: (r) => r.sessions, num: true },
              { key: 'children', label: L('শিক্ষার্থী', 'Learners'), value: (r) => r.children, num: true },
              { key: 'new', label: L('নতুন', 'New'), value: (r) => r.newChildren, num: true },
              { key: 'minutes', label: L('মিনিট', 'Minutes'), value: (r) => r.minutes, num: true },
            ],
            rows: perDay,
          }}
          csvName="visits-per-day"
        >
          <LineChart
            labels={labels}
            series={[
              { name: L('ভিজিট', 'Visits'), values: series('sessions') },
              { name: L('শিক্ষার্থী', 'Learners'), values: series('children') },
            ]}
          />
        </ChartCard>
        <ChartCard
          title={L('কখন আসে', 'When they come')}
          subtitle={L('সপ্তাহের দিন আর ঘণ্টা অনুযায়ী ভিজিট (বাংলাদেশ সময়)', 'Visits by weekday and hour (Bangladesh time)')}
          table={{
            cols: [
              { key: 'day', label: L('দিন', 'Day'), value: (r: { day: string; hours: number[] }) => r.day },
              ...hours.map((h, i) => ({ key: `h${i}`, label: h, value: (r: { day: string; hours: number[] }) => r.hours[i], num: true })),
            ],
            rows: heat.map((hs, i) => ({ day: L(WEEKDAYS[i][0], WEEKDAYS[i][1]), hours: hs })),
          }}
          csvName="visits-by-hour"
        >
          <Heatmap rows={WEEKDAYS.map((w) => L(w[0], w[1]))} cols={hours} values={heat} />
        </ChartCard>
      </Grid>

      <Grid cols={3}>
        {(
          [
            ['device', L('যন্ত্র', 'Devices')],
            ['os', L('অপারেটিং সিস্টেম', 'Operating systems')],
            ['lang', L('সাইটের ভাষা', 'Site language')],
            ['appVersion', L('অ্যাপের সংস্করণ', 'App versions')],
            ['classNo', L('শ্রেণি', 'Class')],
          ] as const
        ).map(([k, title]) => {
          const rows = mapRows(s.by[k], k === 'classNo' ? (c) => classLabel(c, L) : k === 'lang' ? (c) => (c === 'bn' ? 'বাংলা' : c === 'en' ? 'English' : c) : undefined)
          return (
            <ChartCard key={k} title={title} subtitle={L('ভিজিট অনুযায়ী', 'By visits')} table={{ cols: kvCols(title, L('ভিজিট', 'Visits')), rows }} csvName={`visits-by-${k}`}>
              <BarList rows={rows} />
            </ChartCard>
          )
        })}
        <ChartCard title={L('সবচেয়ে বেশি খোলা পাতা', 'Most opened screens')} table={{ cols: kvCols(L('পাতা', 'Screen'), L('বার', 'Times')), rows: mapRows(s.pages) }} csvName="screens">
          <BarList rows={mapRows(s.pages)} />
        </ChartCard>
      </Grid>
      <Note>
        {L(
          'ভিজিট = সাইট খোলা থেকে বন্ধ করা পর্যন্ত একবারের ব্যবহার। দেশ, শ্রেণি আর যন্ত্রের ভাগ প্রতিটি চার্টে আলাদা; দৈনিক সারাংশ একসঙ্গে মিলিয়ে ছাঁকা যায় না, তাই শিক্ষার্থী অনুযায়ী ছাঁকতে শিক্ষার্থী পাতা দেখুন।',
          'A visit is one use of the site, from opening to closing it. Country, class and device splits are shown chart by chart; the daily summaries cannot be cross-filtered, so use the Students tab to filter learners.',
        )}
      </Note>
    </>
  )
}
