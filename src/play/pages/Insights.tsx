/**
 * /play/insights: the host's games over time. The class average per game, each learner across games (with "needs
 * attention" flags), quizzes played more than once, the hardest questions and the weakest book lessons. Each finished
 * game keeps a small summary; games finished before summaries existed are summed up once, the first time this opens.
 */
import { AlertTriangle, Download, LineChart, TrendingDown, TrendingUp, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page } from '../../components/Page'
import { authMessage } from '../../components/cloud/authMessage'
import { lessonById } from '../../content/curriculum'
import { useT } from '../../i18n/useT'
import { PercentLine, Sparkline } from '../components/charts'
import { HostGate } from '../components/HostGate'
import { MathText } from '../components/MathText'
import { btnSoft, card, input } from '../components/ui'
import { hardQuestions, learners, lessonsWeak, overview, pickGames, quizRuns, type GameSummary, type InsightPeriod, type LearnerFlag, type LearnerRow } from '../engine/insights'
import { download, toCsv } from '../export/csv'
import type { Table } from '../export/tables'
import { loadSummaries, myGames, myQuizzes, mySeries, type SeriesDoc } from '../firebase/api'

export function Insights() {
  const { L } = useT()
  return (
    <HostGate title={L('অগ্রগতি বিশ্লেষণ', 'Insights')}>
      <InsightsView />
    </HostGate>
  )
}

const select = `${input} font-bold`
const pct = (x: number) => `${Math.round(x)}%`

function InsightsView() {
  const { L, N, lang } = useT()
  const [all, setAll] = useState<GameSummary[] | null>(null)
  const [folders, setFolders] = useState<Map<string, string>>(new Map())
  const [series, setSeries] = useState<SeriesDoc[]>([])
  const [progress, setProgress] = useState<[number, number] | null>(null)
  const [error, setError] = useState('')
  const [period, setPeriod] = useState<InsightPeriod>('90')
  const [mode, setMode] = useState<'all' | 'live' | 'homework'>('all')
  const [folder, setFolder] = useState('')
  const [seriesId, setSeriesId] = useState('')
  const [attention, setAttention] = useState(false)

  useEffect(() => {
    let alive = true
    void (async () => {
      try {
        const [games, quizzes, ss] = await Promise.all([myGames(), myQuizzes(), mySeries()])
        if (!alive) return
        setFolders(new Map(quizzes.map((q) => [q.id, q.folder])))
        setSeries(ss)
        const sums = await loadSummaries(games, (done, of) => alive && setProgress(of ? [done, of] : null))
        if (alive) setAll(sums)
      } catch (e) {
        if (alive) setError(authMessage(e, L))
      }
    })()
    return () => {
      alive = false
    }
  }, [L])

  const folderNames = useMemo(() => [...new Set([...folders.values()].filter(Boolean))].sort(), [folders])
  const games = useMemo(() => {
    const quizIds = folder ? [...folders.entries()].filter(([, f]) => f === folder).map(([id]) => id) : null
    return pickGames(all ?? [], { period, mode, quizIds, seriesId: seriesId || null })
  }, [all, period, mode, folder, folders, seriesId])
  const ov = useMemo(() => overview(games), [games])
  const people = useMemo(() => learners(games), [games])
  const runs = useMemo(() => quizRuns(games).filter((r) => r.runs.length > 1), [games])
  const hard = useMemo(() => hardQuestions(games, 10), [games])
  const weak = useMemo(() => lessonsWeak(games).slice(0, 8), [games])
  const shownPeople = attention ? people.filter((p) => p.flags.length) : people
  const day = (t: number) => new Date(t).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short' })
  const signed = (x: number) => `${x > 0 ? '+' : ''}${lang === 'bn' ? N(Math.round(x)) : Math.round(x)}`

  const exportCsv = () => {
    const t: Table = {
      id: 'learners',
      name: 'Learners',
      columns: [
        { header: 'Nickname', type: 'text', width: 20 },
        { header: 'Student ID', type: 'text', width: 14 },
        { header: 'Games played', type: 'int', width: 8 },
        { header: 'Games in view', type: 'int', width: 8 },
        { header: 'Average %', type: 'pct', width: 8 },
        { header: 'Best %', type: 'pct', width: 8 },
        { header: 'Last %', type: 'pct', width: 8 },
        { header: 'Trend (points per game)', type: 'num2', width: 10 },
        { header: 'Questions right', type: 'int', width: 8 },
        { header: 'Questions answered', type: 'int', width: 8 },
        { header: 'Needs attention', type: 'text', width: 20 },
        ...games.map((g) => ({ header: `${new Date(g.at).toISOString().slice(0, 10)} ${g.title}`, type: 'pct' as const, width: 10 })),
      ],
      rows: people.map((p) => [p.nickname, p.studentId, p.played, p.of, p.avgPercent, p.best, p.last, p.trend, p.right, p.done, p.flags.join(' '), ...p.percents]),
    }
    download(`insights-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(t), 'text/csv;charset=utf-8')
  }

  const flagText: Record<LearnerFlag, string> = {
    low: L(`গড় ${N(50)}% এর নিচে`, 'Average under 50%'),
    falling: L('ফল কমছে', 'Results falling'),
    absent: L('সাম্প্রতিক খেলায় অনুপস্থিত', 'Missed recent games'),
  }

  return (
    <Page title={L('অগ্রগতি বিশ্লেষণ', 'Insights')} backTo="/play/reports">
      <div className="flex flex-col gap-4 py-4" data-insights={all ? games.length : 'loading'}>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <label className="flex flex-col gap-1 text-sm font-bold text-ink/70">
            {L('সময়', 'Period')}
            <select className={select} value={period} onChange={(e) => setPeriod(e.target.value as InsightPeriod)} data-period>
              <option value="30">{L(`গত ${N(30)} দিন`, 'Last 30 days')}</option>
              <option value="90">{L(`গত ${N(90)} দিন`, 'Last 90 days')}</option>
              <option value="365">{L('গত এক বছর', 'Last year')}</option>
              <option value="all">{L('সব সময়', 'All time')}</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-bold text-ink/70">
            {L('ধরন', 'Kind')}
            <select className={select} value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>
              <option value="all">{L('সব খেলা', 'All games')}</option>
              <option value="live">{L('লাইভ', 'Live')}</option>
              <option value="homework">{L('বাড়ির কাজ', 'Homework')}</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-bold text-ink/70">
            {L('ফোল্ডার', 'Folder')}
            <select className={select} value={folder} onChange={(e) => setFolder(e.target.value)}>
              <option value="">{L('সব ফোল্ডার', 'All folders')}</option>
              {folderNames.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-bold text-ink/70">
            {L('সিরিজ', 'Series')}
            <select className={select} value={seriesId} onChange={(e) => setSeriesId(e.target.value)}>
              <option value="">{L('সব খেলা', 'All games')}</option>
              {series.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && <p className="text-berry-deep">{error}</p>}
        {all === null && !error && (
          <div className={`${card} flex flex-col gap-2`} data-backfill>
            <p className="text-lg font-bold">
              {progress ? L(`আগের খেলাগুলো গোছানো হচ্ছে (${N(progress[0])}/${N(progress[1])})...`, `Summing up earlier games (${progress[0]} of ${progress[1]})...`) : L('লোড হচ্ছে...', 'Loading...')}
            </p>
            {progress && (
              <div className="h-2 overflow-hidden rounded-full bg-ink/10">
                <div className="h-full rounded-full bg-sky-deep transition-all" style={{ width: `${(progress[0] / Math.max(1, progress[1])) * 100}%` }} />
              </div>
            )}
          </div>
        )}

        {all !== null && !games.length && (
          <p className={`${card} text-xl`}>
            {L('এই বাছাইয়ে কোনো শেষ হওয়া খেলা নেই। খেলা শেষ হলে এখানে দেখা যাবে।', 'No finished games match. Games show here once they end.')}{' '}
            <Link to="/play/reports" className="font-bold text-sky-deep underline">
              {L('আগের ফলাফল', 'Past games')}
            </Link>
          </p>
        )}

        {games.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5" data-tiles>
              <Tile label={L('খেলা', 'Games')} value={N(ov.games)} />
              <Tile label={L('শিক্ষার্থী', 'Learners')} value={N(ov.learners)} />
              <Tile label={L('গড় ফল', 'Average')} value={`${N(Math.round(ov.avgPercent))}%`} />
              <Tile
                label={L('শেষ ৩ খেলায় পরিবর্তন', 'Change, last 3 games')}
                value={ov.change === null ? '-' : `${signed(ov.change)}`}
                tone={ov.change === null ? undefined : ov.change >= 0 ? 'up' : 'down'}
                hint={L('আগের ৩ খেলার তুলনায়, শতাংশ পয়েন্টে', 'Against the 3 before, in percentage points')}
              />
              <Tile label={L('পাসের হার', 'Pass rate')} value={ov.passRate === null ? '-' : `${N(Math.round(ov.passRate * 100))}%`} className="col-span-2 sm:col-span-1" />
            </div>

            <section className={card}>
              <h2 className="mb-2 flex items-center gap-2 text-xl font-extrabold">
                <LineChart size={22} className="text-sky-deep" /> {L('প্রতি খেলায় গড় ফল', 'Average per game')}
              </h2>
              <PercentLine points={games.map((g) => g.avgPercent)} labels={games.map((g) => day(g.at))} num={N} />
            </section>

            <section className={card} data-learners={people.length}>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <h2 className="flex flex-1 items-center gap-2 text-xl font-extrabold">
                  <Users size={22} className="text-grape-deep" /> {L('শিক্ষার্থীরা', 'Learners')}
                </h2>
                <label className="flex items-center gap-2 font-bold">
                  <input type="checkbox" className="size-5 accent-tiger" checked={attention} onChange={(e) => setAttention(e.target.checked)} data-attention />
                  {L(`মনোযোগ দরকার (${N(people.filter((p) => p.flags.length).length)})`, `Needs attention (${people.filter((p) => p.flags.length).length})`)}
                </label>
                <button className={btnSoft} onClick={exportCsv}>
                  <Download size={20} /> CSV
                </button>
              </div>
              {/* Focusable, so the table can be scrolled sideways with the arrow keys on a phone-sized screen. */}
              <div
                className="-mx-2 overflow-x-auto rounded-xl px-2 focus-visible:ring-2 focus-visible:ring-sky-deep focus-visible:outline-none"
                tabIndex={0}
                role="region"
                aria-label={L('শিক্ষার্থীদের সারণি', 'Learners table')}
              >
                <table className="w-full min-w-[40rem] text-left">
                  <thead className="text-sm text-ink/70">
                    <tr>
                      <th className="py-2 pr-2">{L('নাম', 'Name')}</th>
                      <th className="px-2 text-right">{L('খেলেছে', 'Played')}</th>
                      <th className="px-2 text-right">{L('গড়', 'Average')}</th>
                      <th className="px-2 text-right">{L('সেরা', 'Best')}</th>
                      <th className="px-2">{L('ধারা', 'Trend')}</th>
                      <th className="pl-2">{L('লক্ষ করুন', 'Note')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shownPeople.map((p) => (
                      <LearnerLine key={p.key} p={p} flagText={flagText} />
                    ))}
                  </tbody>
                </table>
                {!shownPeople.length && <p className="py-3 text-ink/70">{L('সবাই ভালো করছে।', 'Everyone is doing well.')}</p>}
              </div>
            </section>

            <div className="grid gap-4 lg:grid-cols-2">
              <section className={card} data-hard={hard.length}>
                <h2 className="mb-3 text-xl font-extrabold">{L('সবচেয়ে কঠিন প্রশ্ন', 'Hardest questions')}</h2>
                {!hard.length ? (
                  <p className="text-ink/70">{L('যথেষ্ট উত্তর এখনো নেই।', 'Not enough answers yet.')}</p>
                ) : (
                  <ol className="flex flex-col gap-2.5">
                    {hard.map((q) => (
                      <li key={q.key} className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 w-14 shrink-0 rounded-full px-2 py-0.5 text-center text-sm font-bold ${q.pct < 40 ? 'bg-berry/15 text-berry-deep' : q.pct < 70 ? 'bg-sun/30 text-ink' : 'bg-leaf/20 text-leaf-deep'}`}
                        >
                          {lang === 'bn' ? `${N(Math.round(q.pct))}%` : pct(q.pct)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold break-words">
                            <MathText text={q.prompt} />
                          </p>
                          <p className="text-sm text-ink/70">
                            {q.quizTitle} · {L(`${N(q.asked)} জন, ${N(q.games)}টি খেলায়`, `${q.asked} answers in ${q.games} ${q.games === 1 ? 'game' : 'games'}`)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </section>

              <section className={card} data-runs={runs.length}>
                <h2 className="mb-3 text-xl font-extrabold">{L('একাধিকবার খেলা কুইজ', 'Quizzes played more than once')}</h2>
                {!runs.length ? (
                  <p className="text-ink/70">{L('কোনো কুইজ এখনো দুবার খেলা হয়নি।', 'No quiz has been played twice yet.')}</p>
                ) : (
                  <ul className="flex flex-col gap-3">
                    {runs.map((r) => (
                      <li key={r.quizId} className="flex items-center gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold">{r.title}</p>
                          <p className="text-sm text-ink/70">{r.runs.map((x) => (lang === 'bn' ? `${N(Math.round(x.avgPercent))}%` : pct(x.avgPercent))).join(' → ')}</p>
                        </div>
                        <Sparkline points={r.runs.map((x) => x.avgPercent)} label={r.title} />
                        {r.change !== null && <Change value={r.change} text={signed(r.change)} />}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {weak.length > 0 && (
              <section className={card} data-lessons={weak.length}>
                <h2 className="mb-3 text-xl font-extrabold">{L('যে পাঠে আরও অনুশীলন দরকার', 'Lessons that need more practice')}</h2>
                <ul className="flex flex-col gap-2">
                  {weak.map((w) => {
                    const lesson = lessonById(w.lesson)
                    return (
                      <li key={w.lesson} className="flex items-center gap-3">
                        <span className="min-w-0 flex-1 truncate font-bold">{lesson ? lesson.title[lang] : w.lesson}</span>
                        <div className="h-2.5 w-28 overflow-hidden rounded-full bg-ink/10 sm:w-48">
                          <div className="h-full rounded-full bg-sky-deep" style={{ width: `${w.pct}%` }} />
                        </div>
                        <span className="w-12 text-right font-bold">{lang === 'bn' ? `${N(Math.round(w.pct))}%` : pct(w.pct)}</span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}

            <p className="text-sm text-ink/70">
              {L(
                'শুধু শেষ হওয়া খেলা গোনা হয়। একই শিক্ষার্থী আইডি (না থাকলে একই ডাকনাম) এক জন ধরা হয়। মুছে ফেলা খেলা এখানে থাকে না।',
                'Only finished games count. The same student ID (or, without one, the same nickname) is one learner. Deleted games leave this page.',
              )}
            </p>
          </>
        )}
      </div>
    </Page>
  )
}

function Tile({ label, value, hint, tone, className = '' }: { label: string; value: string; hint?: string; tone?: 'up' | 'down'; className?: string }) {
  return (
    <div className={`lift flex flex-col gap-1 rounded-2xl bg-white p-4 shadow ${className}`} title={hint}>
      <span className="text-sm font-bold text-ink/70">{label}</span>
      <span className={`flex items-center gap-1.5 text-3xl font-extrabold ${tone === 'up' ? 'text-leaf-deep' : tone === 'down' ? 'text-berry-deep' : ''}`}>
        {tone === 'up' && <TrendingUp size={24} />}
        {tone === 'down' && <TrendingDown size={24} />}
        {value}
      </span>
    </div>
  )
}

function Change({ value, text }: { value: number; text: string }) {
  return <span className={`w-12 shrink-0 text-right font-bold ${value >= 0 ? 'text-leaf-deep' : 'text-berry-deep'}`}>{text}</span>
}

function LearnerLine({ p, flagText }: { p: LearnerRow; flagText: Record<LearnerFlag, string> }) {
  const { L, N, lang } = useT()
  const num = (x: number) => (lang === 'bn' ? `${N(Math.round(x))}%` : pct(x))
  return (
    <tr className="border-t border-ink/10 align-middle" data-learner={p.nickname}>
      <td className="py-2 pr-2">
        <p className="font-bold break-words">{p.nickname}</p>
        {p.studentId && <p className="text-sm text-ink/70">{p.studentId}</p>}
      </td>
      <td className="px-2 text-right whitespace-nowrap">{L(`${N(p.played)}/${N(p.of)}`, `${p.played}/${p.of}`)}</td>
      <td className="px-2 text-right font-bold">{num(p.avgPercent)}</td>
      <td className="px-2 text-right">{num(p.best)}</td>
      <td className="px-2">
        <Sparkline points={p.percents} label={L(`${p.nickname} এর ফল`, `Results of ${p.nickname}`)} />
      </td>
      <td className="pl-2">
        <div className="flex flex-wrap gap-1">
          {p.flags.map((f) => (
            <span key={f} className="inline-flex items-center gap-1 rounded-full bg-berry/10 px-2 py-0.5 text-sm font-bold whitespace-nowrap text-berry-deep" data-flag={f}>
              <AlertTriangle size={14} /> {flagText[f]}
            </span>
          ))}
        </div>
      </td>
    </tr>
  )
}
