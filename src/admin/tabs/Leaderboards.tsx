import { CheckCircle2, Eye, EyeOff, LoaderCircle, ShieldAlert, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useT } from '../../i18n/useT'
import type { BoardDoc, Entry } from '../../lib/analytics/boardMath'
import type { LiveEntry } from '../../lib/rating/learner'
import { GAMES } from '../../thinking/ladder'
import { DataTable, Empty, useFmt, type Col } from '../charts'
import { deleteLiveRating, loadBoard, loadFairPlay, loadLiveRatings, markFine, setAdminHidden, type FairState, type Gap, type Student } from '../data'
import { classLabel, countryName, dateLabel, districtName, timeLabel } from '../labels'
import { Grid, Note, Pic } from '../shell'
import { useStudents } from './util'

const sel = 'rounded-lg border border-[var(--border)] bg-white px-2 py-1 text-sm'
const scopeOf = (kind: 'c' | 'd', name: string) => `${kind}-${name.replace(/[^A-Za-z0-9]+/g, '_')}`

/** The boards children see, with the administrator's hide action for an unsuitable nickname. */
export default function Leaderboards() {
  const { L, lang, pick } = useT()
  const f = useFmt()
  const { list } = useStudents()
  const [period, setPeriod] = useState('live')
  const [scope, setScope] = useState('all')
  const [cat, setCat] = useState('xp')
  const [doc, setDoc] = useState<{ key: string; board: BoardDoc | null } | null>(null)
  const [liveRows, setLiveRows] = useState<(LiveEntry & { id: string })[] | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [tick, redraw] = useState(0)

  const want = `${period}_${scope}`
  useEffect(() => {
    let live = true
    if (period === 'live') {
      loadLiveRatings()
        .then((rows) => live && setLiveRows(rows))
        .catch((e: Error) => live && setErr(e.message))
    } else {
      loadBoard(period, scope)
        .then((board) => live && setDoc({ key: want, board }))
        .catch((e: Error) => live && setErr(e.message))
    }
    return () => {
      live = false
    }
  }, [want, period, scope, tick])

  const allStudents = list ?? []
  const students = allStudents.filter((s) => !s.deleted)
  const allByCode = new Map(allStudents.map((s) => [s.code, s]))
  const allById = new Map(allStudents.map((s) => [s.id, s]))
  const countries = [...new Set(students.map((s) => s.country).filter(Boolean))].sort()
  const districts = [...new Set(students.map((s) => s.district).filter((d): d is string => !!d))].sort()
  const cats: [string, string][] = [
    ['xp', L('সব মিলিয়ে (XP)', 'Overall (XP)')],
    ['class0', classLabel(0, L)],
    ['class1', classLabel(1, L)],
    ['class2', classLabel(2, L)],
    ['class3', classLabel(3, L)],
    ['class4', classLabel(4, L)],
    ['class5', classLabel(5, L)],
    ['bangla', L('বাংলা', 'Bangla')],
    ['english', L('ইংরেজি', 'English')],
    ['math', L('গণিত', 'Math')],
    ['science', L('বিজ্ঞান', 'Science')],
    ['bgs', L('বিশ্বপরিচয়', 'Global Studies')],
    ['religion', L('ধর্ম', 'Religion')],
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
  const removeLive = async (id: string) => {
    setBusy(id)
    try {
      await deleteLiveRating(id)
      setLiveRows((rows) => (rows ? rows.filter((r) => r.id !== id) : rows))
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(null)
    }
  }
  const hideButton = (s: Student | undefined) =>
    !s || s.deleted ? null : (
      <button
        disabled={busy === s.id}
        onClick={() => void hide(s, !s.adminHidden)}
        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-white px-2 py-0.5 text-xs hover:bg-[var(--page-plane)] disabled:opacity-50"
      >
        {s.adminHidden ? <Eye size={14} /> : <EyeOff size={14} />} {s.adminHidden ? L('আবার দেখাও', 'Show again') : L('লুকাও', 'Hide')}
      </button>
    )

  const statusTag = (s: Student | undefined) => {
    if (!s || s.deleted) return <span className="rounded bg-[var(--bad-bg)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--bad-text)]">{L('মুছে ফেলা / অস্তিত্ব নেই', 'Deleted')}</span>
    if (s.adminHidden) return <span className="rounded bg-[var(--page-plane)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]">{L('লুকানো', 'Hidden')}</span>
    return null
  }

  const cols: Col<Entry>[] = [
    { key: 'rank', label: '#', value: (e) => e.rank, num: true },
    {
      key: 'n',
      label: L('ডাকনাম', 'Nickname'),
      value: (e) => e.n,
      render: (e) => (
        <span className="inline-flex items-center gap-1.5">
          <Pic avatar={e.a} color={e.c} /> {e.n}
          {statusTag(allByCode.get(e.k))}
        </span>
      ),
    },
    { key: 'k', label: L('কোড', 'Code'), value: (e) => e.k, render: (e) => <span className="font-mono text-xs">{e.k}</span> },
    { key: 'cl', label: L('শ্রেণি', 'Class'), value: (e) => classLabel(e.cl, L) },
    { key: 'd', label: L('জেলা', 'District'), value: (e) => (allByCode.get(e.k)?.district ? districtName(allByCode.get(e.k)!.district!, pick) : '') },
    { key: 's', label: L('স্কোর', 'Score'), value: (e) => e.s, num: true },
    { key: 'act', label: '', value: () => '', render: (e) => hideButton(allByCode.get(e.k)) },
  ]

  type LiveRow = LiveEntry & { id: string; rank: number }
  const filteredLive: LiveRow[] = (liveRows ?? [])
    .filter((r) => {
      if (scope.startsWith('c-')) return scopeOf('c', r.co) === scope
      if (scope.startsWith('d-')) return r.di ? scopeOf('d', r.di) === scope : false
      return true
    })
    .filter((r) => {
      if (cat.startsWith('class')) return r.cl === Number(cat.slice(5))
      return true
    })
    .map((r, i) => ({ ...r, rank: i + 1 }))

  const liveCols: Col<LiveRow>[] = [
    { key: 'rank', label: '#', value: (r) => r.rank, num: true },
    {
      key: 'n',
      label: L('ডাকনাম', 'Nickname'),
      value: (r) => r.n,
      render: (r) => {
        const s = allById.get(r.id) ?? allByCode.get(r.k)
        return (
          <span className="inline-flex items-center gap-1.5">
            <Pic avatar={r.a} color={r.c} /> {r.n}
            {statusTag(s)}
          </span>
        )
      },
    },
    { key: 'k', label: L('কোড', 'Code'), value: (r) => r.k, render: (r) => <span className="font-mono text-xs">{r.k}</span> },
    { key: 'cl', label: L('শ্রেণি', 'Class'), value: (r) => classLabel(r.cl, L) },
    { key: 'd', label: L('জেলা', 'District'), value: (r) => (r.di ? districtName(r.di, pick) : '') },
    { key: 'r', label: L('রেটিং', 'Rating'), value: (r) => r.rating, num: true },
    { key: 'xp', label: 'XP', value: (r) => r.xp, num: true },
    {
      key: 'act',
      label: '',
      value: () => '',
      render: (r) => {
        const s = allById.get(r.id) ?? allByCode.get(r.k)
        return (
          <span className="inline-flex items-center gap-1">
            {hideButton(s)}
            <button
              disabled={busy === r.id}
              onClick={() => void removeLive(r.id)}
              title={L('লাইভ বোর্ড থেকে সরাও', 'Remove from live board')}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-white px-2 py-0.5 text-xs text-[var(--bad-text)] hover:bg-[var(--bad-bg)] disabled:opacity-50"
            >
              <Trash2 size={13} /> {L('সরাও', 'Remove')}
            </button>
          </span>
        )
      },
    },
  ]
  // A grown-up's request (hidden) waits until the owner approves (adminHidden true) or declines (false).
  const requests = students.filter((s) => s.hidden && s.adminHidden === undefined && !s.deleted)
  const hidden = students.filter((s) => s.adminHidden)
  const decide = (s: Student) => (
    <span className="inline-flex gap-1">
      <button
        disabled={busy === s.id}
        onClick={() => void hide(s, true)}
        className="inline-flex items-center gap-1 rounded-lg bg-[var(--series-1)] px-2 py-0.5 text-xs text-white hover:opacity-90 disabled:opacity-50"
      >
        <EyeOff size={14} /> {L('অনুমোদন: লুকাও', 'Approve: hide')}
      </button>
      <button
        disabled={busy === s.id}
        onClick={() => void hide(s, false)}
        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-white px-2 py-0.5 text-xs hover:bg-[var(--page-plane)] disabled:opacity-50"
      >
        <Eye size={14} /> {L('না: দেখানো থাকুক', 'Decline: keep shown')}
      </button>
    </span>
  )
  const requestCols: Col<Student>[] = [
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
    { key: 'cl', label: L('শ্রেণি', 'Class'), value: (s) => classLabel(s.classNo, L) },
    { key: 'xp', label: 'XP', value: (s) => s.totals?.xp ?? 0, num: true },
    { key: 'seen', label: L('শেষ দেখা', 'Last seen'), value: (s) => s.lastSeenAt ?? 0, render: (s) => (s.lastSeenAt ? timeLabel(s.lastSeenAt, lang) : '–') },
    { key: 'act', label: '', value: () => '', render: decide },
  ]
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
    { key: 'by', label: L('কেন', 'Why'), value: (s) => (s.hidden ? L('অভিভাবকের অনুরোধে', 'a grown-up asked') : L('পরিচালকের সিদ্ধান্তে', 'the owner chose')) },
    { key: 'seen', label: L('শেষ দেখা', 'Last seen'), value: (s) => s.lastSeenAt ?? 0, render: (s) => (s.lastSeenAt ? timeLabel(s.lastSeenAt, lang) : '–') },
    { key: 'act', label: '', value: () => '', render: (s) => hideButton(s) },
  ]

  return (
    <>
      {err && <p className="admin-card mb-4 p-3 text-sm text-[var(--bad-text)]">{err}</p>}
      <FairPlay students={students} hide={hide} busy={busy} onError={setErr} />
      <section className="admin-card mb-4 p-4">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h3 className="mr-auto text-base font-semibold">{L('শিশুরা যে লিডারবোর্ড দেখে', 'The boards children see')}</h3>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className={sel} aria-label={L('সময়', 'Period')}>
            <option value="live">{L('রেটিং (লাইভ)', 'Rating (Live)')}</option>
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
        {period === 'live' ? (
          !liveRows ? (
            <LoaderCircle className="mx-auto my-6 animate-spin text-[var(--text-secondary)]" />
          ) : (
            <>
              <p className="mb-2 text-xs text-[var(--text-secondary)]">
                {L(`লাইভ রেটিং বোর্ডে ${f.digits(String(filteredLive.length))} জন শিক্ষার্থী`, `${filteredLive.length} learners on the live rating board`)}
              </p>
              {filteredLive.length ? <DataTable cols={liveCols} rows={filteredLive} pageSize={20} csvName={`live-ratings-${scope}-${cat}`} /> : <Empty />}
            </>
          )
        ) : !doc || doc.key !== want ? (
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
      <section className="admin-card mb-4 p-4">
        <h3 className="mb-1 text-base font-semibold">
          {L('লুকানোর অনুরোধ', 'Requests to hide')}
          {requests.length > 0 && <span className="num ml-2 rounded-full bg-[var(--series-1)] px-2 py-0.5 text-xs text-white">{f.digits(String(requests.length))}</span>}
        </h3>
        <p className="mb-2 text-xs text-[var(--text-secondary)]">
          {L('অভিভাবকের নিয়ন্ত্রণ থেকে পাঠানো অনুরোধ। অনুমোদন না দেওয়া পর্যন্ত নাম লিডারবোর্ডে থাকে।', 'Sent from Parental control. The name stays on the boards until you approve.')}
        </p>
        {requests.length ? <DataTable cols={requestCols} rows={requests} pageSize={20} /> : <p className="py-3 text-sm text-[var(--text-secondary)]">{L('কোনো অনুরোধ নেই।', 'No requests waiting.')}</p>}
      </section>
      <Grid>
        <section className="admin-card p-4 lg:col-span-2">
          <h3 className="mb-2 text-base font-semibold">{L('লিডারবোর্ডে লুকানো শিক্ষার্থী', 'Learners hidden from the boards')}</h3>
          <DataTable cols={hiddenCols} rows={hidden} pageSize={20} />
        </section>
      </Grid>
      <Note>
        {L(
          'বোর্ড প্রতি রাতে দৈনিক কাজে তৈরি হয়, তাই লুকানো বা আবার দেখানো পরের দিনের বোর্ডে দেখা যাবে। শুধু আপনিই নাম লুকাতে পারেন; অভিভাবক শুধু অনুরোধ পাঠান।',
          'Boards are made by the daily job every night, so hiding or showing again appears on the next day’s boards. Only you can hide a name; a grown-up can only send a request.',
        )}
      </Note>
    </>
  )
}

type Flagged = { s: Student | undefined; id: string; at: number; rating: number; gaps: Partial<Record<'t' | 'c' | 'xp' | 'q', Gap>>; reset: boolean }

/**
 * Fair play of the live leaderboard (phase 3 of docs/plans/learning-rating.md): entries that grew far more than the
 * activity seen in the sessions, found by the nightly job. The owner hides the learner or marks the entry as fine.
 */
function FairPlay({ students, hide, busy, onError }: { students: Student[]; hide: (s: Student, v: boolean) => Promise<void>; busy: string | null; onError: (m: string) => void }) {
  const { L, lang } = useT()
  const f = useFmt()
  const [state, setState] = useState<FairState | null | undefined>(undefined)
  useEffect(() => {
    let live = true
    loadFairPlay()
      .then((s) => live && setState(s))
      .catch((e: Error) => live && (setState(null), onError(e.message)))
    return () => {
      live = false
    }
  }, [onError])
  const byId = new Map(students.map((s) => [s.id, s]))
  const rows: Flagged[] = Object.entries(state?.learners ?? {})
    .filter(([, l]) => l.f)
    .map(([id, l]) => ({ id, s: byId.get(id), at: l.f!.at, rating: l.f!.rating, gaps: l.f!.gaps, reset: !!l.reset }))
    .filter((r) => !r.s?.adminHidden)
    .sort((a, b) => (b.gaps.t?.over ?? 0) + (b.gaps.c?.over ?? 0) - (a.gaps.t?.over ?? 0) - (a.gaps.c?.over ?? 0))
  const names: Record<'t' | 'c' | 'xp' | 'q', string> = {
    t: L('পাঠ্যবইয়ের উত্তর', 'Textbook answers'),
    c: L('সৃজনশীল জগতের ধাপ', 'Creative zone levels'),
    xp: 'XP',
    q: L('কুইজ', 'Quizzes'),
  }
  const fine = async (id: string) => {
    try {
      await markFine(id)
      setState((st) => (st ? { ...st, learners: { ...st.learners, [id]: { ...st.learners[id], reset: true } } } : st))
    } catch (e) {
      onError((e as Error).message)
    }
  }
  const cols: Col<Flagged>[] = [
    {
      key: 'n',
      label: L('ডাকনাম', 'Nickname'),
      value: (r) => r.s?.nickname ?? r.id,
      render: (r) => (
        <span className="inline-flex items-center gap-1.5">
          {r.s && <Pic avatar={r.s.avatar} color={r.s.color} />} {r.s?.nickname ?? r.id}
        </span>
      ),
    },
    { key: 'cl', label: L('শ্রেণি', 'Class'), value: (r) => (r.s ? classLabel(r.s.classNo, L) : '') },
    { key: 'r', label: L('রেটিং', 'Rating'), value: (r) => r.rating, num: true },
    {
      key: 'g',
      label: L('বেড়েছে / খেলতে দেখা গেছে', 'Grew / seen playing'),
      value: (r) => (r.gaps.t?.over ?? 0) + (r.gaps.c?.over ?? 0),
      render: (r) => (
        <span className="flex flex-col text-xs">
          {(Object.entries(r.gaps) as ['t' | 'c' | 'xp' | 'q', Gap][]).map(([k, g]) => (
            <span key={k}>
              {names[k]}: <b className="num">{f.digits(String(g.grew))}</b> / <span className="num">{f.digits(String(g.seen))}</span>
            </span>
          ))}
        </span>
      ),
    },
    { key: 'at', label: L('প্রথম ধরা পড়েছে', 'First found'), value: (r) => r.at, render: (r) => timeLabel(r.at, lang) },
    {
      key: 'act',
      label: '',
      value: () => '',
      render: (r) =>
        r.reset ? (
          <span className="text-xs text-[var(--text-secondary)]">{L('ঠিক আছে, কাল থেকে নতুন হিসাব', 'Marked fine; counting again from tonight')}</span>
        ) : (
          <span className="inline-flex gap-1">
            {r.s && (
              <button
                disabled={busy === r.id}
                onClick={() => void hide(r.s!, true)}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--series-1)] px-2 py-0.5 text-xs text-white hover:opacity-90 disabled:opacity-50"
              >
                <EyeOff size={14} /> {L('লুকাও', 'Hide')}
              </button>
            )}
            <button onClick={() => void fine(r.id)} className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-white px-2 py-0.5 text-xs hover:bg-[var(--page-plane)]">
              <CheckCircle2 size={14} /> {L('ঠিক আছে', 'Looks fine')}
            </button>
          </span>
        ),
    },
  ]
  const open = rows.filter((r) => !r.reset).length
  return (
    <section className="admin-card mb-4 p-4">
      <h3 className="mb-1 flex items-center gap-1.5 text-base font-semibold">
        <ShieldAlert size={18} className="text-[var(--series-1)]" /> {L('ন্যায্য খেলা: লাইভ লিডারবোর্ড', 'Fair play: live leaderboard')}
        {open > 0 && <span className="num ml-1 rounded-full bg-[var(--series-1)] px-2 py-0.5 text-xs text-white">{f.digits(String(open))}</span>}
      </h3>
      <p className="mb-2 text-xs text-[var(--text-secondary)]">
        {L(
          'প্রতি রাতে প্রতিটি লাইভ এন্ট্রি শিক্ষার্থীর কার্যকলাপের সাথে মেলানো হয়। যার রেটিংয়ের খেলা খেলতে দেখা যাওয়ার চেয়ে অনেক বেশি, সে এখানে আসে। ডিভাইস দেরিতে পাঠালে সামান্য পার্থক্য স্বাভাবিক।',
          'Every night each live entry is compared with the learner’s activity sessions. An entry that grew far more than the learner was seen playing is listed here. Small differences are normal when a device sends late.',
        )}
        {state?.updatedAt && ` ${L('শেষ পরীক্ষা', 'Last checked')} ${timeLabel(state.updatedAt.toMillis(), lang)}.`}
      </p>
      {state === undefined ? (
        <LoaderCircle className="mx-auto my-4 animate-spin text-[var(--text-secondary)]" />
      ) : rows.length ? (
        <DataTable cols={cols} rows={rows} pageSize={20} />
      ) : (
        <p className="py-3 text-sm text-[var(--text-secondary)]">
          {state ? L('কোনো সন্দেহজনক এন্ট্রি নেই।', 'Nothing suspicious found.') : L('দৈনিক কাজ এখনো এই পরীক্ষা চালায়নি।', 'The daily job has not run this check yet.')}
        </p>
      )}
    </section>
  )
}
