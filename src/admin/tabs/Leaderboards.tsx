import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useT } from '../../i18n/useT'
import type { BoardDoc, Entry } from '../../lib/analytics/boardMath'
import { GAMES } from '../../thinking/ladder'
import { DataTable, Empty, type Col } from '../charts'
import { loadBoard, setAdminHidden, type Student } from '../data'
import { classLabel, countryName, dateLabel, districtName, timeLabel } from '../labels'
import { Grid, Note, Pic } from '../shell'
import { useStudents } from './util'

const sel = 'rounded-lg border border-[var(--border)] bg-white px-2 py-1 text-sm'
const scopeOf = (kind: 'c' | 'd', name: string) => `${kind}-${name.replace(/[^A-Za-z0-9]+/g, '_')}`

/** The boards children see, with the administrator's hide action for an unsuitable nickname. */
export default function Leaderboards() {
  const { L, lang, pick } = useT()
  const { list } = useStudents()
  const [period, setPeriod] = useState('week')
  const [scope, setScope] = useState('all')
  const [cat, setCat] = useState('xp')
  const [doc, setDoc] = useState<{ key: string; board: BoardDoc | null } | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [, redraw] = useState(0)

  const want = `${period}_${scope}`
  useEffect(() => {
    let live = true
    loadBoard(period, scope)
      .then((board) => live && setDoc({ key: want, board }))
      .catch((e: Error) => live && setErr(e.message))
    return () => {
      live = false
    }
  }, [want, period, scope])

  const students = (list ?? []).filter((s) => !s.deleted)
  const byCode = new Map(students.map((s) => [s.code, s]))
  const countries = [...new Set(students.map((s) => s.country).filter(Boolean))].sort()
  const districts = [...new Set(students.map((s) => s.district).filter((d): d is string => !!d))].sort()
  const cats: [string, string][] = [
    ['xp', L('সব মিলিয়ে (XP)', 'Overall (XP)')],
    ['class0', classLabel(0, L)],
    ['class1', classLabel(1, L)],
    ['class2', classLabel(2, L)],
    ['bangla', L('বাংলা', 'Bangla')],
    ['english', L('ইংরেজি', 'English')],
    ['math', L('গণিত', 'Math')],
    ...GAMES.map((g): [string, string] => [`game-${g.id}`, `${pick(g.title)} (${L('তারা', 'stars')})`]),
    ['live', L('লাইভ কুইজ (পয়েন্ট)', 'Live quiz (points)')],
  ]

  const board = doc?.key === want ? doc.board : null
  const b = board?.boards[cat]
  const hide = async (s: Student, v: boolean) => {
    setBusy(s.id)
    try {
      await setAdminHidden(s.id, v)
      redraw((n) => n + 1)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(null)
    }
  }
  const hideButton = (s: Student | undefined) =>
    !s ? null : (
      <button
        disabled={busy === s.id}
        onClick={() => void hide(s, !s.adminHidden)}
        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-white px-2 py-0.5 text-xs hover:bg-[var(--page-plane)] disabled:opacity-50"
      >
        {s.adminHidden ? <Eye size={14} /> : <EyeOff size={14} />} {s.adminHidden ? L('আবার দেখাও', 'Show again') : L('লুকাও', 'Hide')}
      </button>
    )

  const cols: Col<Entry>[] = [
    { key: 'rank', label: '#', value: (e) => e.rank, num: true },
    {
      key: 'n',
      label: L('ডাকনাম', 'Nickname'),
      value: (e) => e.n,
      render: (e) => (
        <span className="inline-flex items-center gap-1.5">
          <Pic avatar={e.a} color={e.c} /> {e.n}
          {byCode.get(e.k)?.adminHidden && <span className="rounded bg-[var(--page-plane)] px-1 text-[10px] text-[var(--text-secondary)]">{L('লুকানো, কাল থেকে', 'hidden from tomorrow')}</span>}
        </span>
      ),
    },
    { key: 'k', label: L('কোড', 'Code'), value: (e) => e.k, render: (e) => <span className="font-mono text-xs">{e.k}</span> },
    { key: 'cl', label: L('শ্রেণি', 'Class'), value: (e) => classLabel(e.cl, L) },
    { key: 'd', label: L('জেলা', 'District'), value: (e) => (byCode.get(e.k)?.district ? districtName(byCode.get(e.k)!.district!, pick) : '') },
    { key: 's', label: L('স্কোর', 'Score'), value: (e) => e.s, num: true },
    { key: 'act', label: '', value: () => '', render: (e) => hideButton(byCode.get(e.k)) },
  ]
  const hidden = students.filter((s) => s.hidden || s.adminHidden)
  const hiddenCols: Col<Student>[] = [
    {
      key: 'n',
      label: L('ডাকনাম', 'Nickname'),
      value: (s) => s.nickname,
      render: (s) => (
        <span className="inline-flex items-center gap-1.5">
          <Pic avatar={s.avatar} color={s.color} /> {s.nickname}
        </span>
      ),
    },
    { key: 'k', label: L('কোড', 'Code'), value: (s) => s.code },
    { key: 'by', label: L('কে লুকিয়েছে', 'Hidden by'), value: (s) => [s.hidden ? L('অভিভাবক', 'grown-up') : '', s.adminHidden ? L('অ্যাডমিন', 'admin') : ''].filter(Boolean).join(', ') },
    { key: 'seen', label: L('শেষ দেখা', 'Last seen'), value: (s) => s.lastSeenAt ?? 0, render: (s) => (s.lastSeenAt ? timeLabel(s.lastSeenAt, lang) : '–') },
    { key: 'act', label: '', value: () => '', render: (s) => (s.adminHidden ? hideButton(s) : null) },
  ]

  return (
    <>
      {err && <p className="admin-card mb-4 p-3 text-sm text-[var(--bad-text)]">{err}</p>}
      <section className="admin-card mb-4 p-4">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h3 className="mr-auto text-base font-semibold">{L('শিশুরা যে লিডারবোর্ড দেখে', 'The boards children see')}</h3>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className={sel} aria-label={L('সময়', 'Period')}>
            <option value="week">{L('এই সপ্তাহ', 'This week')}</option>
            <option value="month">{L('এই মাস', 'This month')}</option>
            <option value="all">{L('সব সময়', 'All time')}</option>
          </select>
          <select value={scope} onChange={(e) => setScope(e.target.value)} className={sel} aria-label={L('কোথায়', 'Where')}>
            <option value="all">{L('সবাই', 'Everyone')}</option>
            {countries.map((c) => (
              <option key={c} value={scopeOf('c', c)}>
                {countryName(c, pick)}
              </option>
            ))}
            {districts.map((d) => (
              <option key={d} value={scopeOf('d', d)}>
                {districtName(d, pick)}
              </option>
            ))}
          </select>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className={sel} aria-label={L('বিভাগ', 'Category')}>
            {cats.map(([id, t]) => (
              <option key={id} value={id}>
                {t}
              </option>
            ))}
          </select>
        </div>
        {!doc || doc.key !== want ? (
          <LoaderCircle className="mx-auto my-6 animate-spin text-[var(--text-secondary)]" />
        ) : !board ? (
          <p className="py-6 text-center text-sm text-[var(--text-secondary)]">
            {L('এই বোর্ড এখনো তৈরি হয়নি। দৈনিক কাজটি চললে তৈরি হবে।', 'This board has not been made yet. The daily job makes it.')}
          </p>
        ) : (
          <>
            <p className="mb-2 text-xs text-[var(--text-secondary)]">
              {L(
                `হিসাব ${dateLabel(board.date, lang, true)} পর্যন্ত · ${board.period === 'week' ? `সপ্তাহ শুরু ${dateLabel(board.key, lang)}` : board.period === 'month' ? board.key : 'সব সময়'} · এখানে ${b?.total ?? 0} জন${b && !b.exact ? ' (নিজের স্থান আনুমানিক)' : ''}`,
                `Counted up to ${dateLabel(board.date, lang, true)} · ${board.period === 'week' ? `week from ${dateLabel(board.key, lang)}` : board.period === 'month' ? board.key : 'all time'} · ${b?.total ?? 0} learners here${b && !b.exact ? ' (own places approximate)' : ''}`,
              )}
            </p>
            {b ? <DataTable cols={cols} rows={b.top} pageSize={20} csvName={`board-${want}-${cat}`} /> : <Empty />}
          </>
        )}
      </section>
      <Grid>
        <section className="admin-card p-4 lg:col-span-2">
          <h3 className="mb-2 text-base font-semibold">{L('লিডারবোর্ডে লুকানো শিক্ষার্থী', 'Learners hidden from the boards')}</h3>
          <DataTable cols={hiddenCols} rows={hidden} pageSize={20} />
        </section>
      </Grid>
      <Note>
        {L(
          'বোর্ড প্রতি রাতে দৈনিক কাজে তৈরি হয়, তাই লুকানো বা আবার দেখানো পরের দিনের বোর্ডে দেখা যাবে। অভিভাবক লুকালে শুধু অভিভাবকই আবার দেখাতে পারেন (অভিভাবকের নিয়ন্ত্রণ থেকে)।',
          'Boards are made by the daily job every night, so hiding or showing again appears on the next day’s boards. A learner hidden by a grown-up can be shown again only by that grown-up (in Parental control).',
        )}
      </Note>
    </>
  )
}
