import { useState } from 'react'
import { useT } from '../../i18n/useT'
import { Note } from '../shell'
import { DataTable, type Col } from '../charts'
import type { Student } from '../data'
import { classLabel, districtName, timeLabel } from '../labels'
import { useStudents } from './util'

type Key = 'xp' | 'lessonsDone' | 'levelsCleared' | 'days'

/** A first look at the boards from the learners' all-time totals; the real boards come in phase E. */
export default function Leaderboards() {
  const { L, lang, pick } = useT()
  const { list } = useStudents()
  const [by, setBy] = useState<Key>('xp')
  const [cls, setCls] = useState('')
  const rows = (list ?? [])
    .filter((s) => !s.deleted && (s.totals?.[by] ?? 0) > 0 && (!cls || String(s.classNo) === cls))
    .sort((a, b) => (b.totals?.[by] ?? 0) - (a.totals?.[by] ?? 0))
    .slice(0, 100)
    .map((s, i) => ({ ...s, rank: i + 1 }))
  const names: Record<Key, string> = { xp: 'XP', lessonsDone: L('শেষ করা পাঠ', 'Lessons finished'), levelsCleared: L('পার হওয়া লেভেল', 'Levels cleared'), days: L('সক্রিয় দিন', 'Active days') }
  const cols: Col<Student & { rank: number }>[] = [
    { key: 'rank', label: '#', value: (s) => s.rank, num: true },
    { key: 'nick', label: L('ডাকনাম', 'Nickname'), value: (s) => s.nickname, render: (s) => `${s.avatar} ${s.nickname}` },
    { key: 'code', label: L('কোড', 'Code'), value: (s) => s.code },
    { key: 'class', label: L('শ্রেণি', 'Class'), value: (s) => classLabel(s.classNo, L) },
    { key: 'district', label: L('জেলা', 'District'), value: (s) => (s.district ? districtName(s.district, pick) : '') },
    { key: 'v', label: names[by], value: (s) => s.totals?.[by] ?? 0, num: true },
    { key: 'seen', label: L('শেষ দেখা', 'Last seen'), value: (s) => s.lastSeenAt ?? 0, render: (s) => (s.lastSeenAt ? timeLabel(s.lastSeenAt, lang) : '–') },
  ]
  return (
    <section className="admin-card p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <h3 className="mr-auto text-base font-semibold">{L('শীর্ষ ১০০ শিক্ষার্থী (সব সময়)', 'Top 100 learners (all time)')}</h3>
        <select value={by} onChange={(e) => setBy(e.target.value as Key)} className="rounded-lg border border-[var(--border)] bg-white px-2 py-1" aria-label={L('মাপকাঠি', 'Measure')}>
          {(Object.keys(names) as Key[]).map((k) => (
            <option key={k} value={k}>
              {names[k]}
            </option>
          ))}
        </select>
        <select value={cls} onChange={(e) => setCls(e.target.value)} className="rounded-lg border border-[var(--border)] bg-white px-2 py-1" aria-label={L('শ্রেণি', 'Class')}>
          <option value="">{L('সব শ্রেণি', 'All classes')}</option>
          {[0, 1, 2].map((c) => (
            <option key={c} value={c}>
              {classLabel(c, L)}
            </option>
          ))}
        </select>
      </div>
      <DataTable cols={cols} rows={rows} pageSize={25} csvName={`top-${by}`} />
      <Note>
        {L(
          'হিসাব দৈনিক কাজের মোট সংখ্যা থেকে, তাই গতকাল পর্যন্ত। সাপ্তাহিক ও মাসিক বোর্ড, জেলা ও শ্রেণি অনুযায়ী বোর্ড আর নাম লুকানোর ব্যবস্থা পরের ধাপে (ধাপ E) আসবে।',
          'From the daily job’s totals, so up to yesterday. Weekly and monthly boards, district and class boards and hiding a nickname come in the next phase (phase E).',
        )}
      </Note>
    </section>
  )
}
