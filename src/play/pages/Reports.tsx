/**
 * /play/reports: every game this grown-up hosted, with search, dates and comparison.
 * /play/reports/:id: one game's full report, tables, charts and downloads.
 */
import { BarChart3, Download, LineChart, ExternalLink, FileSpreadsheet, FileText, Play, Printer, Search, Table2, Trash2, Unplug, Trophy } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Page } from '../../components/Page'
import { authMessage } from '../../components/cloud/authMessage'
import { useT } from '../../i18n/useT'
import { BarChart, ScoreHistogram } from '../components/charts'
import { HostGate } from '../components/HostGate'
import { QuestionExtra } from '../components/NewTypes'
import { promptText } from '../engine/questions'
import { DistributionChart, btnMain, btnSoft, card, input } from '../components/ui'
import type { Report } from '../engine/score'
import { download, fileName, toCombinedCsv, toCsv } from '../export/csv'
import { connectedEmail, connectGoogle, disconnectGoogle, exportAppend, exportNew, savedSheets, SheetsError } from '../export/googleSheets'
import { reportTables, type Cell, type Table } from '../export/tables'
import { buildWorkbook } from '../export/xlsx'
import { deleteGame, loadGameData, myGames, publishBoard, reportOf, type GameDoc } from '../firebase/api'
import { OpenMarking } from '../components/OpenMarking'
import { TeamStandings } from '../components/Teams'
import { MathText } from '../components/MathText'
import { IdeaWall, ScaleResult } from '../components/Audience'
import { collectIdeas, questionNo, scaleAverage } from '../engine/audience'

const sec = (ms: number | null) => (ms === null ? '' : `${(ms / 1000).toFixed(1)}s`)
const pct = (x: number) => `${Math.round(x)}%`

export function Reports() {
  const { L } = useT()
  return (
    <HostGate title={L('ফলাফল', 'Reports')}>
      <ReportList />
    </HostGate>
  )
}

export function ReportPage() {
  const { L } = useT()
  return (
    <HostGate title={L('ফলাফল', 'Report')}>
      <ReportView />
    </HostGate>
  )
}

function ReportList() {
  const { L, N, lang } = useT()
  const [games, setGames] = useState<GameDoc[] | null>(null)
  const [search, setSearch] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const [compare, setCompare] = useState<{ g: GameDoc; r: Report }[] | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(() => myGames().then(setGames, (e) => setError(authMessage(e, L))), [L])
  useEffect(() => {
    void load()
  }, [load])

  const shown = (games ?? []).filter((g) => {
    const d = new Date(g.createdAt).toISOString().slice(0, 10)
    return (!search || g.title.toLowerCase().includes(search.toLowerCase()) || g.pin.includes(search)) && (!from || d >= from) && (!to || d <= to)
  })

  const runCompare = async () => {
    const data = await Promise.all(picked.map((id) => loadGameData(id)))
    setCompare(data.filter(Boolean).map((d) => ({ g: d!.game, r: d!.report })))
  }

  return (
    <Page title={L('ফলাফল', 'Reports')} backTo="/play">
      <div className="flex flex-col gap-4 py-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="relative min-w-56 flex-1">
            <Search className="absolute top-1/2 left-3 -translate-y-1/2 text-ink/40" size={20} />
            <input className={`${input} pl-10`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={L('নাম বা পিন খুঁজুন', 'Search by name or PIN')} aria-label={L('খুঁজুন', 'Search')} />
          </label>
          <label className="flex flex-col font-bold">
            {L('থেকে', 'From')}
            <input type="date" className={input} value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label className="flex flex-col font-bold">
            {L('পর্যন্ত', 'To')}
            <input type="date" className={input} value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
          <button className={btnSoft} disabled={picked.length < 2} onClick={() => void runCompare()}>
            <BarChart3 size={20} /> {L(`তুলনা (${N(picked.length)})`, `Compare (${picked.length})`)}
          </button>
          <Link to="/play/insights" className={btnSoft} data-insights-link>
            <LineChart size={20} /> {L('অগ্রগতি বিশ্লেষণ', 'Insights')}
          </Link>
        </div>
        {error && <p className="text-berry-deep">{error}</p>}
        {compare && <Comparison rows={compare} onClose={() => setCompare(null)} />}
        {games === null ? (
          <p className="text-xl">{L('লোড হচ্ছে...', 'Loading...')}</p>
        ) : !shown.length ? (
          <p className={`${card} text-xl`}>{L('এখনো কোনো খেলা নেই।', 'No games yet.')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {shown.map((g) => (
              <li key={g.id} className={`${card} flex flex-col gap-3 py-4 sm:flex-row sm:items-center`}>
                {/* Top line: pick box, title and details, delete. Actions sit below on a phone and at the end on a wide screen. */}
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1.5 size-5 shrink-0 accent-tiger"
                    checked={picked.includes(g.id)}
                    onChange={(e) => setPicked((p) => (e.target.checked ? [...p, g.id] : p.filter((x) => x !== g.id)))}
                    aria-label={L('তুলনার জন্য বাছুন', 'Pick to compare')}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xl font-bold">
                      <span className="min-w-0 break-words">{g.title}</span>
                      {g.mode === 'homework' && <span className="rounded-full bg-sky/20 px-2 py-0.5 text-sm font-bold text-sky-deep">{L('বাড়ির কাজ', 'Homework')}</span>}
                      <span className={`rounded-full px-2 py-0.5 text-sm font-bold ${g.state.phase === 'ended' ? 'bg-ink/10 text-ink/70' : 'bg-leaf/20 text-leaf-deep'}`}>
                        {g.state.phase === 'ended' ? L('শেষ', 'Ended') : L('চলছে', 'In progress')}
                      </span>
                    </p>
                    <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-base text-ink/70">
                      <span className="whitespace-nowrap">{new Date(g.createdAt).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                      <span className="whitespace-nowrap">
                        {L('পিন', 'PIN')} {g.pin}
                      </span>
                      <span className="whitespace-nowrap">{L(`${N(g.played)}টি প্রশ্ন খেলা হয়েছে`, `${g.played} questions played`)}</span>
                    </p>
                  </div>
                  <button
                    className="lift flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-berry-deep shadow"
                    onClick={() => confirm(L('এই খেলার সব ফলাফল মুছবেন?', 'Delete all results of this game?')) && void deleteGame(g).then(load)}
                    aria-label={L('মুছুন', 'Delete')}
                    title={L('মুছুন', 'Delete')}
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
                <div className={`grid gap-2 sm:flex sm:shrink-0 ${g.state.phase !== 'ended' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                  <Link to={`/play/reports/${g.id}`} className={`${btnMain} whitespace-nowrap`}>
                    <BarChart3 size={20} /> {L('ফলাফল', 'Report')}
                  </Link>
                  {g.state.phase !== 'ended' && (
                    <Link to={`/play/host/${g.id}`} className={`${btnSoft} whitespace-nowrap`}>
                      <Play size={20} /> {L('খেলায় ফিরুন', 'Back to game')}
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Page>
  )
}

function Comparison({ rows, onClose }: { rows: { g: GameDoc; r: Report }[]; onClose: () => void }) {
  const { L } = useT()
  return (
    <section className={card}>
      <div className="flex items-center">
        <h2 className="flex-1 text-2xl font-extrabold">{L('খেলার তুলনা', 'Comparing games')}</h2>
        <button className={btnSoft} onClick={onClose}>
          {L('বন্ধ', 'Close')}
        </button>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-lg">
          <thead>
            <tr className="border-b-2 border-ink/10">
              <th className="p-2">{L('খেলা', 'Game')}</th>
              <th className="p-2">{L('তারিখ', 'Date')}</th>
              <th className="p-2">{L('খেলোয়াড়', 'Players')}</th>
              <th className="p-2">{L('গড় স্কোর %', 'Avg score %')}</th>
              <th className="p-2">{L('গড় নির্ভুলতা', 'Avg accuracy')}</th>
              <th className="p-2">{L('সম্পূর্ণ', 'Completion')}</th>
              <th className="p-2">{L('গড় সময়', 'Avg time')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ g, r }) => (
              <tr key={g.id} className="border-b border-ink/5">
                <td className="p-2 font-bold">{g.title}</td>
                <td className="p-2">{new Date(g.createdAt).toLocaleDateString()}</td>
                <td className="p-2">{r.summary.players}</td>
                <td className="p-2">{r.summary.maxScore ? pct((r.summary.avgScore / r.summary.maxScore) * 100) : '-'}</td>
                <td className="p-2">{pct(r.summary.avgAccuracy)}</td>
                <td className="p-2">{pct(r.summary.completionRate)}</td>
                <td className="p-2">{sec(r.summary.avgMs)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <BarChart items={rows.map(({ g, r }) => ({ label: new Date(g.createdAt).toLocaleDateString(), value: r.summary.avgAccuracy }))} max={100} unit="%" color="var(--color-leaf)" />
    </section>
  )
}

type Data = NonNullable<Awaited<ReturnType<typeof loadGameData>>>

function ReportView() {
  const { id = '' } = useParams()
  const { L, N, lang } = useT()
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<'summary' | 'players' | 'questions' | 'responses'>('summary')
  useEffect(() => {
    const L = (bn: string, en: string) => (lang === 'bn' ? bn : en)
    loadGameData(id).then(
      (d) => (d ? setData(d) : setError(L('খেলাটি পাওয়া যায়নি।', 'Game not found.'))),
      (e) => setError(authMessage(e, L)),
    )
  }, [id, lang])
  const tables = useMemo(() => (data ? reportTables(data.game, data.report) : []), [data])
  if (!data)
    return (
      <Page title={L('ফলাফল', 'Report')} backTo="/play/reports">
        <p className="py-6 text-xl">{error || L('লোড হচ্ছে...', 'Loading...')}</p>
      </Page>
    )
  const { game, report } = data
  const openQs = game.questions.map((q, i) => (q.type === 'open' ? i : -1)).filter((i) => i >= 0)
  // A new mark: recompute the report here and share the new scores with the players.
  const marked = (q: number, m: Record<string, number>) => {
    const keys = data.keys.map((k, i) => (i === q ? { ...k, marks: m } : k))
    setData({ ...data, keys, report: reportOf(data.game, keys, data.players, data.answers) })
    publishBoard(data.game, keys, data.players, data.answers).catch((e) => setError(authMessage(e, L)))
  }

  return (
    <Page title={game.title} backTo="/play/reports">
      <div className="flex flex-col gap-4 py-4">
        <Exports game={game} tables={tables} />
        {game.seriesId && (
          <Link to={`/play/series/${game.seriesId}`} className={`${btnSoft} self-start`} data-series-link>
            <Trophy size={20} /> {L('এই খেলাটি একটি সিরিজের অংশ: মোট অবস্থান দেখুন', 'This game is part of a series: see the standings')}
          </Link>
        )}
        {openQs.length > 0 && (
          <details className={card} open={report.questions.some((r) => r.pending > 0)} data-marking>
            <summary className="cursor-pointer text-xl font-extrabold">
              {L('বড় উত্তরে নম্বর দিন', 'Mark long answers')}
              {report.questions.some((r) => r.pending > 0) && (
                <span className="ml-2 rounded-full bg-sun/60 px-3 py-0.5 text-base">
                  {L(`${N(report.questions.reduce((n, r) => n + r.pending, 0))}টি বাকি`, `${report.questions.reduce((n, r) => n + r.pending, 0)} to mark`)}
                </span>
              )}
            </summary>
            <div className="mt-3 flex flex-col gap-6">
              {openQs.map((q) => (
                <div key={q} className="flex flex-col gap-2">
                  <p className="text-ink/70">{L(`প্রশ্ন ${N(q + 1)}`, `Question ${q + 1}`)}</p>
                  <h3 className="text-2xl font-extrabold">
                    <MathText text={game.questions[q].prompt} />
                  </h3>
                  <OpenMarking gameId={game.id} q={q} keyEntry={data.keys[q]} players={data.players} answers={data.answers} onMarked={(m) => marked(q, m)} bare />
                </div>
              ))}
            </div>
            {error && <p className="mt-2 text-berry-deep">{error}</p>}
          </details>
        )}
        <div data-drop-pad="4" className="drop-nav grid grid-cols-2 gap-2 sm:grid-cols-4" role="tablist">
          {(
            [
              ['summary', L('সারসংক্ষেপ', 'Summary')],
              ['players', L('খেলোয়াড়', 'Participants')],
              ['questions', L('প্রশ্ন', 'Questions')],
              ['responses', L('প্রতিটি উত্তর', 'Every answer')],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`rounded-full px-4 py-2 text-lg font-bold shadow ${tab === k ? 'bg-sky-deep text-white' : 'bg-white'}`}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === 'summary' && <SummaryTab game={game} report={report} />}
        {tab === 'players' && <DataTable table={tables.find((t) => t.id === 'participants')!} />}
        {tab === 'questions' && <QuestionsTab game={game} report={report} table={tables.find((t) => t.id === 'questions')!} />}
        {tab === 'responses' && <DataTable table={tables.find((t) => t.id === 'responses')!} filterColumn={0} />}
      </div>
    </Page>
  )
}

function SummaryTab({ game, report }: { game: GameDoc; report: Report }) {
  const { L, N } = useT()
  const s = report.summary
  const tile = (label: string, value: string | number) => (
    <div className="rounded-3xl bg-white p-4 text-center shadow">
      <p className="text-3xl font-extrabold">{value}</p>
      <p className="text-ink/70">{label}</p>
    </div>
  )
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tile(L('খেলোয়াড়', 'Participants'), N(s.players))}
        {tile(L('সব প্রশ্নের উত্তর দিয়েছে', 'Completion rate'), pct(s.completionRate))}
        {tile(L('গড় স্কোর', 'Average score'), N(Math.round(s.avgScore)))}
        {tile(L('মধ্যমা স্কোর', 'Median score'), N(Math.round(s.medianScore)))}
        {tile(L('সর্বোচ্চ / সর্বনিম্ন', 'Highest / lowest'), `${N(s.highScore)} / ${N(s.lowScore)}`)}
        {tile(L('আদর্শ বিচ্যুতি', 'Standard deviation'), N(Math.round(s.stdDev)))}
        {tile(L('গড় নির্ভুলতা', 'Average accuracy'), pct(s.avgAccuracy))}
        {tile(L('গড় উত্তর সময়', 'Average answer time'), sec(s.avgMs))}
        {s.passed !== null && tile(L('পাস / ফেল', 'Passed / failed'), `${N(s.passed)} / ${N(s.failed ?? 0)}`)}
        {tile(L('শুরু', 'Started'), new Date(game.createdAt).toLocaleString())}
        {tile(L('শেষ', 'Ended'), game.endedAt ? new Date(game.endedAt).toLocaleString() : L('চলছে', 'In progress'))}
        {tile(L('সময়কাল', 'Duration'), game.endedAt ? `${N(Math.round((game.endedAt - game.createdAt) / 60000))} ${L('মিনিট', 'min')}` : '-')}
      </div>
      {report.teams.length > 0 && (
        <section className={`${card} flex flex-col gap-3`} data-report-teams>
          <h3 className="text-xl font-extrabold">{L('দলের অবস্থান (সদস্যদের গড় স্কোর)', 'Team standings (average score of the members)')}</h3>
          <TeamStandings rows={report.teams} />
        </section>
      )}
      <section className={card}>
        <h3 className="text-xl font-extrabold">{L('স্কোরের বিস্তার (সর্বোচ্চের %)', 'Spread of scores (% of maximum)')}</h3>
        <ScoreHistogram percents={report.players.filter((p) => !p.removed).map((p) => p.percent)} />
      </section>
      <section className={card}>
        <h3 className="text-xl font-extrabold">{L('প্রতি প্রশ্নে সঠিক %', 'Correct % per question')}</h3>
        <BarChart items={report.questions.filter((q) => q.difficulty !== 'n/a').map((q) => ({ label: `${q.q + 1}`, value: q.correctPct }))} max={100} unit="%" color="var(--color-leaf)" />
      </section>
    </div>
  )
}

function QuestionsTab({ game, report, table }: { game: GameDoc; report: Report; table: Table }) {
  const { L, N } = useT()
  return (
    <div className="flex flex-col gap-4">
      {report.questions
        .filter((q) => q.question.type !== 'slide')
        .map((q) => (
          <section key={q.q} className={card}>
            <p className="text-ink/70">
              {L(`প্রশ্ন ${N(questionNo(game.questions, q.q))}`, `Question ${questionNo(game.questions, q.q)}`)} · {q.difficulty !== 'n/a' && `${pct(q.correctPct)} ${L('সঠিক', 'right')} · `}
              {L('গড় সময়', 'avg time')} {sec(q.avgMs)}
            </p>
            <h3 className="text-2xl font-extrabold">{promptText(q.question)}</h3>
            {q.pending > 0 && <p className="text-lg font-bold">{L(`${N(q.pending)}টি উত্তরে নম্বর বাকি`, `${q.pending} answers still to mark`)}</p>}
            {q.correctText && (
              <p className="text-lg text-leaf-deep">
                {q.question.type === 'open' ? L('ভালো উত্তরে থাকে', 'A good answer says') : L('সঠিক উত্তর', 'Right answer')}: {q.correctText}
              </p>
            )}
            {q.counts.length > 0 && (q.question.type === 'rating' || q.question.type === 'likert') ? (
              <div className="mt-4">
                <ScaleResult q={game.questions[q.q]} counts={q.counts} average={scaleAverage(q.counts)} />
              </div>
            ) : (
              q.counts.length > 0 && (
                <div className="mt-4">
                  <DistributionChart q={game.questions[q.q]} counts={q.counts} correct={q.correctIdx} />
                </div>
              )
            )}
            {q.question.type === 'brainstorm' && (
              <div className="mt-4 flex justify-center">
                <IdeaWall ideas={collectIdeas(report.answers.filter((a) => a.q === q.q).map((a) => a.value))} />
              </div>
            )}
            <QuestionExtra row={q} answers={report.answers} />
            {q.commonWrong.length > 0 && (
              <p className="mt-2 text-ink/70">
                {L('সাধারণ ভুল', 'Common wrong answers')}: {q.commonWrong.map((w) => `${w.text} (${N(w.n)})`).join(', ')}
              </p>
            )}
          </section>
        ))}
      <DataTable table={table} />
    </div>
  )
}

/** A table you can sort (click a heading) and search. */
function DataTable({ table, filterColumn }: { table: Table; filterColumn?: number }) {
  const { L } = useT()
  const [sort, setSort] = useState<{ col: number; dir: 1 | -1 } | null>(null)
  const [search, setSearch] = useState('')
  const [only, setOnly] = useState('')
  const options = filterColumn !== undefined ? [...new Set(table.rows.map((r) => String(r[filterColumn])))] : []
  let rows = table.rows.filter(
    (r) =>
      (!search ||
        r.some((c) =>
          String(c ?? '')
            .toLowerCase()
            .includes(search.toLowerCase()),
        )) &&
      (!only || String(r[filterColumn!]) === only),
  )
  if (sort) {
    const cmp = (a: Cell, b: Cell) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a ?? '').localeCompare(String(b ?? '')))
    rows = [...rows].sort((a, b) => cmp(a[sort.col], b[sort.col]) * sort.dir)
  }
  return (
    <section className={`${card} flex flex-col gap-3`}>
      <div className="flex flex-wrap gap-2">
        <input className={`${input} max-w-xs`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={L('খুঁজুন', 'Search')} aria-label={L('খুঁজুন', 'Search')} />
        {filterColumn !== undefined && (
          <select className={`${input} max-w-xs`} value={only} onChange={(e) => setOnly(e.target.value)} aria-label={L('খেলোয়াড় বাছুন', 'Choose a player')}>
            <option value="">{L('সব খেলোয়াড়', 'All players')}</option>
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        )}
      </div>
      <div className="max-h-[70dvh] overflow-auto">
        <table className="w-full text-left">
          <thead className="sticky top-0 bg-white">
            <tr className="border-b-2 border-ink/10">
              {table.columns.map((c, i) => (
                <th key={c.header} className="p-2 whitespace-nowrap" aria-sort={sort?.col === i ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
                  <button className="font-bold hover:text-sky-deep" onClick={() => setSort((s) => (s?.col === i ? { col: i, dir: s.dir === 1 ? -1 : 1 } : { col: i, dir: 1 }))}>
                    {c.header} {sort?.col === i ? (sort.dir === 1 ? '▲' : '▼') : ''}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-ink/5 odd:bg-cream/40">
                {r.map((c, j) => (
                  <td key={j} className="p-2 align-top">
                    {c === null ? '' : String(c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Exports({ game, tables }: { game: GameDoc; tables: Table[] }) {
  const { L } = useT()
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState<{ text: string; url?: string; bad?: boolean } | null>(null)
  const [email, setEmail] = useState(connectedEmail())
  const [target, setTarget] = useState('')
  const sheets = savedSheets()

  const xlsx = async () => {
    setBusy('xlsx')
    try {
      const buf = await buildWorkbook(tables, { title: game.title, author: game.hostName })
      download(fileName(game.title, 'results', 'xlsx'), buf, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    } finally {
      setBusy('')
    }
  }
  const toSheets = async () => {
    setBusy('sheets')
    setMsg(null)
    try {
      if (!connectedEmail()) setEmail(await connectGoogle())
      const t = sheets.find((s) => s.id === target)
      const res = t
        ? await exportAppend(t, `${new Date(game.createdAt).toLocaleDateString()} ${game.pin}`, tables)
        : await exportNew(`${game.title} - ${new Date(game.createdAt).toLocaleDateString()}`, tables)
      setMsg({ text: L('Google Sheets-এ পাঠানো হয়েছে।', 'Sent to Google Sheets.'), url: res.url })
    } catch (e) {
      setMsg({
        bad: true,
        text:
          e instanceof SheetsError
            ? e.message
            : (e as { code?: string }).code === 'auth/popup-closed-by-user'
              ? L('Google অনুমতি দেওয়া হয়নি।', 'Google permission was not given.')
              : L('Google Sheets-এ পাঠানো গেল না: ', 'Could not send to Google Sheets: ') + String((e as Error).message ?? e),
      })
    } finally {
      setBusy('')
    }
  }

  return (
    <section className={`${card} flex flex-col gap-3`}>
      <h2 className="flex items-center gap-2 text-xl font-extrabold">
        <Download /> {L('ডাউনলোড ও শেয়ার', 'Download and share')}
      </h2>
      <div className="grid gap-2 sm:grid-cols-3">
        <button className={btnMain} disabled={!!busy} onClick={() => void xlsx()}>
          <FileSpreadsheet size={20} /> {busy === 'xlsx' ? L('তৈরি হচ্ছে...', 'Making...') : 'Excel (.xlsx)'}
        </button>
        <button className={btnSoft} onClick={() => download(fileName(game.title, 'all results', 'csv'), toCombinedCsv(tables), 'text/csv;charset=utf-8')}>
          <Table2 size={20} /> {L('সব একসাথে (CSV)', 'Everything (CSV)')}
        </button>
        <Link to={`/play/print/${game.id}`} className={btnSoft}>
          <Printer size={20} /> {L('PDF / প্রিন্ট', 'PDF or print')}
        </Link>
      </div>
      <details>
        <summary className="cursor-pointer text-lg font-bold">{L('আলাদা CSV ফাইল', 'Separate CSV files')}</summary>
        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {tables.map((t) => (
            <button key={t.id} className={btnSoft} onClick={() => download(fileName(game.title, t.name, 'csv'), toCsv(t), 'text/csv;charset=utf-8')}>
              <FileText size={18} /> {t.name}
            </button>
          ))}
        </div>
      </details>
      <div className="flex flex-col gap-2 rounded-2xl bg-cream/60 p-3 sm:flex-row sm:flex-wrap sm:items-center">
        <span className="font-bold sm:mr-auto">Google Sheets</span>
        {sheets.length > 0 && (
          <select className={`${input} w-auto`} value={target} onChange={(e) => setTarget(e.target.value)} aria-label={L('কোথায় পাঠাবেন', 'Where to send')}>
            <option value="">{L('নতুন স্প্রেডশিট', 'New spreadsheet')}</option>
            {sheets.map((s) => (
              <option key={s.id} value={s.id}>
                {L('যোগ করুন: ', 'Add to: ')}
                {s.title}
              </option>
            ))}
          </select>
        )}
        <button className={btnSoft} disabled={!!busy} onClick={() => void toSheets()}>
          <ExternalLink size={20} /> {busy === 'sheets' ? L('পাঠানো হচ্ছে...', 'Sending...') : L('Google Sheets-এ পাঠান', 'Send to Google Sheets')}
        </button>
        {email && (
          <button
            className={btnSoft}
            onClick={() =>
              void disconnectGoogle().then(() => {
                setEmail(null)
                setMsg({ text: L('Google অ্যাকাউন্ট বিচ্ছিন্ন হয়েছে।', 'Google account disconnected.') })
              })
            }
          >
            <Unplug size={20} /> {L('বিচ্ছিন্ন করুন', 'Disconnect')} ({email})
          </button>
        )}
        <span className="w-full text-sm text-ink/70">{L('Excel ফাইলটিও Google Sheets-এ খোলা যায়।', 'The Excel file also opens in Google Sheets.')}</span>
      </div>
      {msg && (
        <p className={`text-lg ${msg.bad ? 'text-berry-deep' : 'text-leaf-deep'}`} role="status">
          {msg.text}{' '}
          {msg.url && (
            <a className="font-bold underline" href={msg.url} target="_blank" rel="noreferrer">
              {L('খুলুন', 'Open it')}
            </a>
          )}
        </p>
      )}
    </section>
  )
}
