import { LoaderCircle, Trash2, UserX, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useT } from '../../i18n/useT'
import { Grid, Pic } from '../shell'
import { BarList, DataTable, Empty, useFmt, type Col } from '../charts'
import { deleteLearnerData, loadLearner, markLearnerDeleted, setAdminHidden, type SessionDoc, type Student } from '../data'
import { bookShort, classLabel, dateLabel, countryName, districtName, eventLabel, gameName, itemInfo, lessonName, timeLabel } from '../labels'
import { useStudents } from './util'
import { TIERS } from '../../content/achievements'
import { bandOf, PROVISIONAL } from '../../lib/analytics/boardMath'

const sel = 'rounded-lg border border-[var(--border)] bg-white px-2 py-1 text-sm'

export default function Students() {
  const { L, lang, pick } = useT()
  const f = useFmt()
  const { list, error } = useStudents()
  const [open, setOpen] = useState<Student | null>(null)
  const [cls, setCls] = useState('')
  const [district, setDistrict] = useState('')
  const [age, setAge] = useState('')
  const [country, setCountry] = useState('')
  const [device, setDevice] = useState('')
  const [shown, setShown] = useState<'live' | 'deleted' | 'all'>('live')
  // Erased learners leave the list; a learner marked deleted stays, under "Deleted" (the bump redraws it).
  const [removed, setRemoved] = useState<Set<string>>(new Set())
  const [, setChanged] = useState(0)

  const all = (list ?? []).filter((s) => !removed.has(s.id))
  const opts = (key: (s: Student) => string | number | null | undefined) => [...new Set(all.map((s) => String(key(s) ?? '')).filter(Boolean))].sort()
  const rows = all.filter(
    (s) =>
      (shown === 'all' || (shown === 'deleted') === !!s.deleted) &&
      (!cls || String(s.classNo) === cls) &&
      (!district || s.district === district) &&
      (!age || String(s.age ?? '') === age) &&
      (!country || s.country === country) &&
      (!device || s.createdBy?.device === device),
  )
  const acc = (s: Student) => (s.totals?.answers ? (s.totals.right ?? 0) / s.totals.answers : -1)
  const cols: Col<Student>[] = [
    { key: 'code', label: L('কোড', 'Code'), value: (s) => s.code, render: (s) => <span className="num font-mono text-xs">{s.code}</span> },
    {
      key: 'nickname',
      label: L('ডাকনাম', 'Nickname'),
      value: (s) => s.nickname,
      render: (s) => (
        <span className="inline-flex items-center gap-1.5">
          <Pic avatar={s.avatar} color={s.color} photo={s.photo} />
          {s.nickname}
          {s.deleted && <span className="rounded bg-[var(--page-plane)] px-1 text-[10px] text-[var(--text-secondary)]">{L('মোছা', 'deleted')}</span>}
        </span>
      ),
    },
    { key: 'class', label: L('শ্রেণি', 'Class'), value: (s) => classLabel(s.classNo, L) },
    { key: 'age', label: L('বয়স', 'Age'), value: (s) => s.age ?? '', num: true },
    { key: 'district', label: L('জেলা', 'District'), value: (s) => (s.district ? districtName(s.district, pick) : s.country && s.country !== 'BD' ? countryName(s.country, pick) : '') },
    { key: 'created', label: L('তৈরি', 'Created'), value: (s) => s.createdAt, render: (s) => <span className="whitespace-nowrap">{timeLabel(s.createdAt, lang)}</span> },
    { key: 'on', label: L('যেখানে', 'Created on'), value: (s) => `${s.createdBy?.device ?? ''} ${s.createdBy?.os ?? ''} ${s.accountUid ? L('অ্যাকাউন্ট', 'account') : L('অতিথি', 'guest')}` },
    {
      key: 'seen',
      label: L('শেষ দেখা', 'Last seen'),
      value: (s) => s.lastSeenAt ?? 0,
      render: (s) => (s.lastSeenAt ? <span className="whitespace-nowrap">{timeLabel(s.lastSeenAt, lang)}</span> : '–'),
    },
    { key: 'sessions', label: L('ভিজিট', 'Visits'), value: (s) => s.totals?.sessions ?? 0, num: true },
    { key: 'xp', label: 'XP', value: (s) => s.totals?.xp ?? 0, num: true },
    { key: 'acc', label: L('সঠিক', 'Accuracy'), value: acc, render: (s) => (acc(s) < 0 ? '–' : f.pct(acc(s))), num: true },
    {
      key: 'rating',
      label: L('রেটিং', 'Rating'),
      value: (s) => s.ratings?.quiz?.r ?? -1,
      render: (s) => {
        const r = s.ratings?.quiz
        if (!r) return '–'
        return r.n >= PROVISIONAL ? (
          f.full(Math.round(r.r))
        ) : (
          <span className="text-[var(--text-secondary)]" title={L('এখনো স্থির হয়নি', 'Still settling')}>
            {f.full(Math.round(r.r))}?
          </span>
        )
      },
      num: true,
    },
  ]

  return (
    <>
      {error && <p className="admin-card mb-4 p-3 text-sm text-[var(--bad-text)]">{error}</p>}
      <section className="admin-card mb-4 p-4">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          <select value={shown} onChange={(e) => setShown(e.target.value as typeof shown)} className={sel} aria-label={L('দেখাও', 'Show')}>
            <option value="live">{L('বর্তমান শিক্ষার্থী', 'Current learners')}</option>
            <option value="deleted">{L('মুছে ফেলা', 'Deleted')}</option>
            <option value="all">{L('সবাই', 'Everyone')}</option>
          </select>
          <select value={cls} onChange={(e) => setCls(e.target.value)} className={sel} aria-label={L('শ্রেণি', 'Class')}>
            <option value="">{L('সব শ্রেণি', 'All classes')}</option>
            {opts((s) => s.classNo).map((c) => (
              <option key={c} value={c}>
                {classLabel(c, L)}
              </option>
            ))}
          </select>
          <select value={age} onChange={(e) => setAge(e.target.value)} className={sel} aria-label={L('বয়স', 'Age')}>
            <option value="">{L('সব বয়স', 'All ages')}</option>
            {opts((s) => s.age)
              .sort((a, b) => Number(a) - Number(b))
              .map((a) => (
                <option key={a} value={a}>
                  {f.digits(a)}
                </option>
              ))}
          </select>
          <select value={country} onChange={(e) => setCountry(e.target.value)} className={sel} aria-label={L('দেশ', 'Country')}>
            <option value="">{L('সব দেশ', 'All countries')}</option>
            {opts((s) => s.country).map((c) => (
              <option key={c} value={c}>
                {countryName(c, pick)}
              </option>
            ))}
          </select>
          <select value={district} onChange={(e) => setDistrict(e.target.value)} className={sel} aria-label={L('জেলা', 'District')}>
            <option value="">{L('সব জেলা', 'All districts')}</option>
            {opts((s) => s.district).map((d) => (
              <option key={d} value={d}>
                {districtName(d, pick)}
              </option>
            ))}
          </select>
          <select value={device} onChange={(e) => setDevice(e.target.value)} className={sel} aria-label={L('যন্ত্র', 'Device')}>
            <option value="">{L('সব যন্ত্র', 'All devices')}</option>
            {opts((s) => s.createdBy?.device).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        {!list ? (
          <LoaderCircle className="mx-auto my-6 animate-spin text-[var(--text-secondary)]" />
        ) : (
          <DataTable cols={cols} rows={rows} search={(s) => `${s.code} ${s.nickname} ${s.district ?? ''} ${s.id}`} initialSort={{ key: 'created', desc: true }} onRow={setOpen} csvName="learners" />
        )}
      </section>
      {open && (
        <Drawer
          s={open}
          onClose={() => setOpen(null)}
          onDeleted={(erased) => {
            if (erased) setRemoved((r) => new Set(r).add(open.id))
            else setChanged((n) => n + 1)
            setOpen(null)
          }}
        />
      )}
    </>
  )
}

function Drawer({ s, onClose, onDeleted }: { s: Student; onClose: () => void; onDeleted: (erased: boolean) => void }) {
  const { L, lang, pick } = useT()
  const f = useFmt()
  const [data, setData] = useState<{
    sessions: SessionDoc[]
    backfill: { progress: { xp: number; items: Record<string, [number, number]>; lessons: Record<string, { stars: number }>; stars: Record<string, number> } }[]
  } | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [hiddenNow, setHiddenNow] = useState<boolean | null>(null)
  const adminHidden = hiddenNow ?? !!s.adminHidden

  useEffect(() => {
    loadLearner(s.id)
      .then(setData)
      .catch((e: Error) => setErr(e.message))
  }, [s.id])
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  const sessions = data?.sessions ?? []
  // Per book: lessons opened and finished (last 90 days) plus those finished before logging began.
  const lessons: Record<string, [number, number]> = {}
  for (const x of sessions) for (const [id, l] of Object.entries(x.lessons ?? {})) lessons[id] = [(lessons[id]?.[0] ?? 0) + (l.opened ?? 0), (lessons[id]?.[1] ?? 0) + (l.done ?? 0)]
  for (const b of data?.backfill ?? []) for (const id of Object.keys(b.progress.lessons ?? {})) lessons[id] = [lessons[id]?.[0] ?? 0, Math.max(1, lessons[id]?.[1] ?? 0)]
  const perBook: Record<string, number> = {}
  for (const [id, [, done]] of Object.entries(lessons)) if (done) perBook[id.split(':')[0]] = (perBook[id.split(':')[0]] ?? 0) + 1
  const items: Record<string, [number, number]> = {}
  for (const src of [...sessions.map((x) => x.items ?? {}), ...(data?.backfill ?? []).map((b) => b.progress.items ?? {})])
    for (const [id, [r, w]] of Object.entries(src)) items[id] = [(items[id]?.[0] ?? 0) + r, (items[id]?.[1] ?? 0) + w]
  const missed = Object.entries(items)
    .filter(([, [, w]]) => w > 0)
    .sort((a, b) => b[1][1] - a[1][1])
    .slice(0, 10)
  const best: Record<string, number> = {}
  for (const x of sessions) for (const [g, v] of Object.entries(x.games ?? {})) for (const lvl of Object.keys(v.cleared ?? {})) best[g] = Math.max(best[g] ?? 0, Number(lvl))
  for (const b of data?.backfill ?? [])
    for (const k of Object.keys(b.progress.stars ?? {})) {
      const m = /^think-([a-z]+)-(\d+)$/.exec(k)
      if (m) best[m[1]] = Math.max(best[m[1]] ?? 0, Number(m[2]))
    }
  const feed = sessions.flatMap((x) => x.feed ?? []).sort((a, b) => b.at - a.at)
  const t = s.totals ?? {}

  const mark = async () => {
    if (!confirm(L(`${s.nickname} (${s.code}) কে মুছে ফেলা হিসেবে চিহ্নিত করবেন?`, `Mark ${s.nickname} (${s.code}) as deleted?`))) return
    setDeleting(true)
    try {
      await markLearnerDeleted(s.id)
      onDeleted(false)
    } catch (e) {
      setErr((e as Error).message)
      setDeleting(false)
    }
  }
  const remove = async () => {
    if (!confirm(L(`${s.nickname} (${s.code}) এর সব পরিসংখ্যান মুছে ফেলবেন? এটি ফেরানো যাবে না।`, `Delete all statistics kept about ${s.nickname} (${s.code})? This cannot be undone.`))) return
    setDeleting(true)
    try {
      await deleteLearnerData(s.id)
      onDeleted(true)
    } catch (e) {
      setErr((e as Error).message)
      setDeleting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={onClose}>
      <aside role="dialog" aria-modal="true" aria-label={s.nickname} className="h-full w-full max-w-2xl overflow-y-auto bg-[var(--page-plane)] p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <header className="mb-4 flex items-start gap-3">
          <Pic avatar={s.avatar} color={s.color} photo={s.photo} size={48} />
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-semibold">{s.nickname}</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              <span className="num font-mono">{s.code}</span> · {classLabel(s.classNo, L)}
              {s.age ? ` · ${L(`${f.digits(String(s.age))} বছর`, `${s.age} years`)}` : ''}
              {s.district ? ` · ${districtName(s.district, pick)}` : ''} · {countryName(s.country, pick)}
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-white" aria-label={L('বন্ধ', 'Close')}>
            <X size={18} />
          </button>
        </header>

        <Grid cols={4}>
          {(
            [
              [L('ভিজিট', 'Visits'), t.sessions],
              [L('সক্রিয় দিন', 'Active days'), t.days],
              [L('মিনিট', 'Minutes'), t.minutes],
              ['XP', t.xp],
              [L('উত্তর', 'Answers'), t.answers],
              [L('সঠিক', 'Accuracy'), t.answers ? f.pct((t.right ?? 0) / t.answers) : '–'],
              [L('শেষ করা পাঠ', 'Lessons finished'), t.lessonsDone],
              [L('পার হওয়া লেভেল', 'Levels cleared'), t.levelsCleared],
            ] as [string, number | string | undefined][]
          ).map(([k, v]) => (
            <div key={k} className="admin-card p-3">
              <div className="text-xs text-[var(--text-secondary)]">{k}</div>
              <div className="num text-lg font-semibold">{typeof v === 'number' ? f.full(v) : (v ?? '–')}</div>
            </div>
          ))}
        </Grid>

        {(!!s.ratings || !!s.awards?.length) && (
          <section className="admin-card mb-4 p-4 text-sm">
            <h3 className="mb-2 font-semibold">{L('রেটিং আর সাপ্তাহিক পদক', 'Ratings and weekly medals')}</h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(s.ratings ?? {})
                .sort((a, b) => b[1].n - a[1].n)
                .map(([c, r]) => (
                  <span key={c} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-white px-2 py-1">
                    <span className="size-2.5 rounded-full" style={{ background: TIERS[bandOf(r.r)].color }} />
                    {c === 'quiz'
                      ? L('সব প্রশ্ন', 'All questions')
                      : c.startsWith('game-')
                        ? gameName(c.slice(5), pick)
                        : c === 'bangla'
                          ? L('বাংলা', 'Bangla')
                          : c === 'english'
                            ? L('ইংরেজি', 'English')
                            : c === 'math'
                              ? L('গণিত', 'Math')
                              : c === 'science'
                                ? L('বিজ্ঞান', 'Science')
                                : c === 'bgs'
                                  ? L('বিশ্বপরিচয়', 'Global Studies')
                                  : c === 'religion'
                                    ? L('ধর্ম', 'Religion')
                                    : c}
                    <b className="num">{f.full(Math.round(r.r))}</b>
                    <span className="num text-xs text-[var(--text-secondary)]">({r.n >= PROVISIONAL ? L(`${f.digits(String(r.n))}টি`, `${r.n} played`) : L('স্থির হচ্ছে', 'settling')})</span>
                  </span>
                ))}
            </div>
            {!!s.awards?.length && (
              <p className="mt-2">
                {L('সাপ্তাহিক চ্যালেঞ্জ: ', 'Weekly challenge: ')}
                {s.awards.map((a) => L(`${dateLabel(a.week, lang, true)} সপ্তাহে ${f.digits(String(a.place))} নম্বর`, `place ${a.place} in the week of ${dateLabel(a.week, lang, true)}`)).join(', ')}
              </p>
            )}
          </section>
        )}

        <section className="admin-card mb-4 p-4 text-sm">
          <h3 className="mb-2 font-semibold">{L('পরিচয়', 'Profile')}</h3>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-[var(--text-secondary)]">{L('তৈরি', 'Created')}</dt>
            <dd>{timeLabel(s.createdAt, lang)}</dd>
            <dt className="text-[var(--text-secondary)]">{L('যেখানে তৈরি', 'Created on')}</dt>
            <dd>
              {[s.createdBy?.device, s.createdBy?.os, s.createdBy?.lang, s.createdBy?.appVersion].filter(Boolean).join(' · ') || '–'}
              {s.createdBy?.source === 'backfill' && ` (${L('আগের তথ্য থেকে', 'from earlier data')})`}
            </dd>
            <dt className="text-[var(--text-secondary)]">{L('অ্যাকাউন্ট', 'Account')}</dt>
            <dd className="font-mono text-xs">{s.accountUid ?? L('নেই (অতিথি)', 'none (guest)')}</dd>
            <dt className="text-[var(--text-secondary)]">{L('যন্ত্র', 'Devices')}</dt>
            <dd>{f.digits(String(s.devices?.length ?? 0))}</dd>
            <dt className="text-[var(--text-secondary)]">{L('লিডারবোর্ড', 'Leaderboards')}</dt>
            <dd className="flex flex-wrap items-center gap-2">
              {adminHidden ? L('লুকানো', 'Hidden') : L('দেখানো হয়', 'Shown')}
              {s.hidden && hiddenNow === null && s.adminHidden === undefined ? L(' (অভিভাবক লুকাতে অনুরোধ করেছেন)', ' (a grown-up asked to hide)') : ''}
              <button
                onClick={() => {
                  const v = !adminHidden
                  setAdminHidden(s.id, v)
                    .then(() => setHiddenNow(v))
                    .catch((e: Error) => setErr(e.message))
                }}
                className="rounded-lg border border-[var(--border)] bg-white px-2 py-0.5 text-xs hover:bg-[var(--page-plane)]"
              >
                {adminHidden ? L('আবার দেখাও', 'Show again') : L('নাম লুকাও', 'Hide nickname')}
              </button>
            </dd>
            <dt className="text-[var(--text-secondary)]">{L('শেষ দেখা', 'Last seen')}</dt>
            <dd>{s.lastSeenAt ? timeLabel(s.lastSeenAt, lang) : '–'}</dd>
          </dl>
        </section>

        <section className="admin-card mb-4 p-4 text-sm">
          <h3 className="mb-2 font-semibold">{L('ইতিহাস', 'History')}</h3>
          <ol className="flex flex-col gap-1.5 border-l-2 border-[var(--grid)] pl-3">
            {[...(s.history ?? [])]
              .sort((a, b) => b.at - a.at)
              .map((h, i) => (
                <li key={i}>
                  <span className="text-xs whitespace-nowrap text-[var(--text-secondary)]">{timeLabel(h.at, lang)}</span> <b>{eventLabel(h.type, L)}</b>
                  {h.from !== undefined && <span> {h.type === 'classChanged' ? `${classLabel(h.from, L)} → ${classLabel(h.to, L)}` : `${h.from} → ${h.to}`}</span>}
                  {h.fields && <span className="text-[var(--text-secondary)]"> ({h.fields.join(', ')})</span>}
                </li>
              ))}
          </ol>
        </section>

        {err && <p className="admin-card mb-4 p-3 text-sm text-[var(--bad-text)]">{err}</p>}
        {!data ? (
          <LoaderCircle className="mx-auto my-6 animate-spin text-[var(--text-secondary)]" />
        ) : (
          <>
            <Grid>
              <section className="admin-card p-4">
                <h3 className="mb-2 text-sm font-semibold">{L('বই অনুযায়ী শেষ করা পাঠ', 'Lessons finished per book')}</h3>
                <BarList rows={Object.entries(perBook).map(([b, n]) => ({ key: b, label: bookShort(b, L), value: n }))} />
              </section>
              <section className="admin-card p-4">
                <h3 className="mb-2 text-sm font-semibold">{L('সৃজনশীল অঞ্চলে সর্বোচ্চ লেভেল', 'Highest Creative zone level')}</h3>
                <BarList rows={Object.entries(best).map(([g, n]) => ({ key: g, label: gameName(g, pick), value: n + 1 }))} />
              </section>
            </Grid>
            <section className="admin-card mb-4 p-4 text-sm">
              <h3 className="mb-2 font-semibold">{L('যে প্রশ্নে বেশি ভুল', 'Questions missed most')}</h3>
              {missed.length ? (
                <ul className="flex flex-col gap-1.5">
                  {missed.map(([id, [r, w]]) => {
                    const info = itemInfo(id, pick, L)
                    return (
                      <li key={id} className="flex justify-between gap-2">
                        <span className="min-w-0">
                          {info.prompt}
                          <span className="block truncate text-xs text-[var(--text-secondary)]">{info.where}</span>
                        </span>
                        <span className="num shrink-0">{L(`${f.digits(String(w))} ভুল, ${f.digits(String(r))} ঠিক`, `${w} wrong, ${r} right`)}</span>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <Empty />
              )}
            </section>
            <section className="admin-card mb-4 p-4 text-sm">
              <h3 className="mb-2 font-semibold">{L('সাম্প্রতিক কাজ (৯০ দিন)', 'Recent activity (90 days)')}</h3>
              {feed.length ? (
                <ul className="flex flex-col gap-1">
                  {feed.slice(0, 40).map((e, i) => (
                    <li key={i}>
                      <span className="text-xs whitespace-nowrap text-[var(--text-secondary)]">{timeLabel(e.at, lang)}</span> <b>{eventLabel(e.type, L)}</b> <FeedRef type={e.type} r={e.ref} v={e.v} />
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty />
              )}
              <p className="mt-2 text-xs text-[var(--text-secondary)]">{L(`${f.digits(String(sessions.length))}টি ভিজিট রাখা আছে`, `${sessions.length} visits kept`)}</p>
            </section>
          </>
        )}

        {!s.deleted && (
          <section className="admin-card mb-4 p-4 text-sm">
            <h3 className="mb-1 font-semibold">{L('মুছে ফেলা হিসেবে চিহ্নিত করা', 'Mark as deleted')}</h3>
            <p className="mb-2 text-[var(--text-secondary)]">
              {L(
                'যন্ত্রের মুছে ফেলার বোতামের মতো: তালিকায় শিক্ষার্থী "মুছে ফেলা" হিসেবে থাকে, ছবি মুছে যায়, আর কার্যকলাপে "মুছে ফেলা" ঘটনা দেখা যায়। লাইভ রেটিং বোর্ড থেকে আপনি নিজে সরাবেন (লিডারবোর্ড ট্যাব)।',
                'Like the delete button on a device: the learner stays in the list as deleted, the photo goes, and the activity log shows a "deleted" event. You remove the live rating board entry yourself (Leaderboards tab).',
              )}
            </p>
            <button
              disabled={deleting}
              onClick={() => void mark()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 hover:bg-[var(--page-plane)] disabled:opacity-50"
            >
              {deleting ? <LoaderCircle size={16} className="animate-spin" /> : <UserX size={16} />} {L('মুছে ফেলা চিহ্নিত করুন', 'Mark as deleted')}
            </button>
          </section>
        )}

        <section className="admin-card border-[var(--bad-text)]/30 p-4 text-sm">
          <h3 className="mb-1 font-semibold">{L('সব তথ্য মুছে ফেলা', 'Delete all data')}</h3>
          <p className="mb-2 text-[var(--text-secondary)]">
            {L(
              'অভিভাবক সম্পূর্ণ মুছে ফেলার অনুরোধ করলে: এই শিক্ষার্থীর তালিকার তথ্য, ইতিহাস, ভিজিট আর আগের অগ্রগতির সারাংশ মুছে যাবে, তাই কার্যকলাপেও কোনো চিহ্ন থাকবে না। দৈনিক মোট সংখ্যায় নাম ছাড়া যোগফল থেকে যায়। লাইভ রেটিং বোর্ডে এন্ট্রিটি "নিবন্ধনে নেই" হিসেবে থাকবে, সেটি আপনি নিজে সরাবেন। প্রোফাইলটি যন্ত্রে থেকে গেলে আবার ব্যবহার করলে নতুন করে তালিকায় আসবে, তাই অভিভাবককে সেখানেও মুছতে বলুন।',
              'On a grown-up’s request to remove everything: erases this learner’s registry entry, history, visits and earlier progress summary, so no trace is left in the activity log either. The daily totals keep only nameless sums. The live rating board entry stays, marked "Not registered", until you remove it. If the profile is still on the device it registers again when used, so ask the grown-up to delete it there too.',
            )}
          </p>
          <button
            disabled={deleting}
            onClick={() => void remove()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bad-text)] px-3 py-1.5 text-white hover:opacity-90 disabled:opacity-50"
          >
            {deleting ? <LoaderCircle size={16} className="animate-spin" /> : <Trash2 size={16} />} {L('মুছে ফেলুন', 'Delete')}
          </button>
        </section>
      </aside>
    </div>
  )
}

/** What a feed item was about, in words. */
export function FeedRef({ type, r, v }: { type: string; r: string; v?: number }) {
  const { L, pick } = useT()
  const f = useFmt()
  if (type === 'lessonDone') return <span>{lessonName(r, pick, L)}</span>
  if (type === 'quizDone')
    return (
      <span>
        {r === 'review' ? L('পুনরালোচনা', 'Review') : lessonName(r, pick, L)}
        {v !== undefined ? ` · ${f.digits(String(v))}%` : ''}
      </span>
    )
  if (type === 'levelCleared') {
    const [g, lvl] = r.split(':')
    return <span>{`${gameName(g, pick)} · ${L('লেভেল', 'level')} ${f.digits(String(Number(lvl) + 1))}${v ? ` · ${L(`${f.digits(String(v))} তারা`, `${v} ${v === 1 ? 'star' : 'stars'}`)}` : ''}`}</span>
  }
  if (type === 'liveResult') return <span>{`${r === 'homework' ? L('হোমওয়ার্ক', 'Homework') : L('লাইভ কুইজ', 'Live quiz')}${v !== undefined ? ` · ${f.full(v)}` : ''}`}</span>
  return <span>{r}</span>
}
