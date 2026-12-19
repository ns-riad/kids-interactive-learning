/**
 * /play/series and /play/series/:id: series (tournaments) of games with a running total. A teacher groups the
 * games of a course, sees the standings across them, works out bonus marks, downloads them and can show the
 * standings full screen to the class.
 */
import { ArrowLeft, Download, ExternalLink, FileSpreadsheet, ListPlus, Maximize2, Plus, Trash2, Trophy, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Page } from '../../components/Page'
import { authMessage } from '../../components/cloud/authMessage'
import { useT } from '../../i18n/useT'
import { HostGate } from '../components/HostGate'
import { btnMain, btnSoft, card, input, Leaderboard, Podium } from '../components/ui'
import { bonusMarks, seriesStandings, type SeriesGame, type SeriesStandings } from '../engine/series'
import { download, fileName, toCombinedCsv } from '../export/csv'
import { seriesTables } from '../export/seriesTables'
import { buildWorkbook } from '../export/xlsx'
import { addToSeries, createSeries, deleteSeries, getSeries, loadGameData, myGames, mySeries, removeFromSeries, SERIES_MAX_GAMES, updateSeries, type GameDoc, type SeriesDoc } from '../firebase/api'

export function SeriesListPage() {
  const { L } = useT()
  return (
    <HostGate title={L('সিরিজ', 'Series')}>
      <SeriesList />
    </HostGate>
  )
}

export function SeriesPage() {
  const { L } = useT()
  return (
    <HostGate title={L('সিরিজ', 'Series')}>
      <SeriesView />
    </HostGate>
  )
}

function SeriesList() {
  const { L, N } = useT()
  const nav = useNavigate()
  const [list, setList] = useState<SeriesDoc[] | null>(null)
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    mySeries().then(setList, (e) => setError(authMessage(e, L)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const create = async () => {
    if (!title.trim()) return
    setBusy(true)
    try {
      nav(`/play/series/${await createSeries(title)}`)
    } catch (e) {
      setError(authMessage(e, L))
      setBusy(false)
    }
  }
  return (
    <Page title={L('সিরিজ', 'Series')} backTo="/play/library">
      <div className="flex flex-col gap-4 py-4">
        <section className={`${card} flex flex-col gap-3`}>
          <h2 className="text-2xl font-extrabold">{L('নতুন সিরিজ', 'New series')}</h2>
          <p className="text-lg text-ink/70">
            {L(
              'একটি সিরিজ কয়েকটি খেলার মোট স্কোর রাখে, যেমন পুরো কোর্সের সাপ্তাহিক কুইজ। খেলা শুরুর সময় সিরিজ বেছে নিন, বা পরে আগের খেলা যোগ করুন। বোনাস নম্বরও হিসাব হয়।',
              'A series keeps a running total over several games, such as the weekly quizzes of a course. Choose the series when you host, or add past games later. It also works out bonus marks.',
            )}
          </p>
          <form
            className="flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              void create()
            }}
          >
            <input
              className={`${input} min-w-0 flex-1`}
              value={title}
              maxLength={80}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={L('যেমন: ডিজিটাল লজিক ল্যাব, বসন্ত ২০২৭', 'e.g. Digital Logic Lab, Spring 2027')}
              aria-label={L('সিরিজের নাম', 'Series name')}
              data-new-series
            />
            <button className={btnMain} disabled={busy || !title.trim()}>
              <Plus /> {L('তৈরি করুন', 'Create')}
            </button>
          </form>
        </section>
        {error && <p className="text-lg text-berry-deep">{error}</p>}
        {list === null && !error && <p className="text-xl">{L('লোড হচ্ছে...', 'Loading...')}</p>}
        {list?.length === 0 && <p className="text-lg text-ink/70">{L('এখনো কোনো সিরিজ নেই।', 'No series yet.')}</p>}
        <ul className="grid gap-3 sm:grid-cols-2">
          {list?.map((s) => (
            <li key={s.id}>
              <Link to={`/play/series/${s.id}`} className={`${card} lift flex items-center gap-3`} data-series-item>
                <Trophy className="shrink-0 text-sun" size={32} />
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-xl">{s.title || L('নাম নেই', 'Untitled')}</b>
                  <span className="text-ink/70">{L(`${N(s.gameIds.length)}টি খেলা`, `${s.gameIds.length} ${s.gameIds.length === 1 ? 'game' : 'games'}`)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  )
}

type Loaded = { series: SeriesDoc; games: SeriesGame[]; missing: number }

function SeriesView() {
  const { id = '' } = useParams()
  const { L, N, lang } = useT()
  const nav = useNavigate()
  const [data, setData] = useState<Loaded | null>(null)
  const [error, setError] = useState('')
  const [adding, setAdding] = useState(false)
  const [present, setPresent] = useState(false)
  const [busy, setBusy] = useState('')

  const load = useCallback(async () => {
    const series = await getSeries(id)
    if (!series) return setError(L('সিরিজটি পাওয়া যায়নি।', 'Series not found.'))
    const all = await Promise.all(series.gameIds.map((g) => loadGameData(g).catch(() => null)))
    const games = all.filter((d): d is NonNullable<typeof d> => !!d).map((d) => ({ id: d.game.id, title: d.game.title, date: d.game.createdAt, report: d.report }))
    setData({ series, games, missing: all.length - games.length })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  useEffect(() => {
    load().catch((e) => setError(authMessage(e, L)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load])

  const standings = useMemo(() => (data ? seriesStandings(data.games, data.series.bestOf) : null), [data])
  if (!data || !standings)
    return (
      <Page title={L('সিরিজ', 'Series')} backTo="/play/series">
        <p className="py-6 text-xl">{error || L('লোড হচ্ছে...', 'Loading...')}</p>
      </Page>
    )
  const { series } = data
  const out = series.bonusOutOf
  const tables = () => seriesTables(series.title, standings, out, series.bestOf)
  const save = (patch: Parameters<typeof updateSeries>[1]) => {
    setData({ ...data, series: { ...series, ...patch } })
    updateSeries(series.id, patch).catch((e) => setError(authMessage(e, L)))
  }
  const run = async (key: string, f: () => Promise<unknown>) => {
    setBusy(key)
    setError('')
    try {
      await f()
    } catch (e) {
      setError(e instanceof Error && !('code' in e) ? e.message : authMessage(e, L))
    } finally {
      setBusy('')
    }
  }
  const name = series.title || L('নাম নেই', 'Untitled')

  return (
    <Page title={name} backTo="/play/series">
      <div className="flex flex-col gap-4 py-4" data-series-view data-games={standings.games.length} data-players={standings.rows.length}>
        <section className={`${card} flex flex-col gap-3`}>
          <label className="flex flex-col gap-1 font-bold">
            {L('সিরিজের নাম', 'Series name')}
            <input
              className={input}
              defaultValue={series.title}
              maxLength={80}
              onBlur={(e) => e.target.value.trim() !== series.title && save({ title: e.target.value.trim() })}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            />
          </label>
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 font-bold">
              {L('বোনাস নম্বর, মোট (০ = নেই)', 'Bonus marks out of (0 = none)')}
              <input
                className={`${input} w-32`}
                type="number"
                min={0}
                max={1000}
                step="any"
                defaultValue={out || ''}
                onBlur={(e) => {
                  const v = Math.min(1000, Math.max(0, Number(e.target.value) || 0))
                  if (v !== out) save({ bonusOutOf: v })
                }}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                data-bonus
              />
            </label>
            <label className="flex flex-col gap-1 font-bold">
              {L('যে কয়টি সেরা খেলা গোনা হবে', 'Count the best')}
              <select className={input} value={series.bestOf} onChange={(e) => save({ bestOf: Number(e.target.value) })} data-best-of>
                <option value={0}>{L('সব খেলা', 'All games')}</option>
                {Array.from({ length: Math.max(0, standings.games.length - 1) }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {L(`সেরা ${N(n)}টি (মোট ${N(standings.games.length)})`, `Best ${n} of ${standings.games.length}`)}
                  </option>
                ))}
                {series.bestOf >= standings.games.length && series.bestOf > 0 && <option value={series.bestOf}>{L(`সেরা ${N(series.bestOf)}টি`, `Best ${series.bestOf}`)}</option>}
              </select>
            </label>
            <p className="min-w-48 flex-1 text-ink/70">
              {L(
                'বোনাস = গোনা খেলাগুলোর সর্বোচ্চ স্কোরের কত শতাংশ পেয়েছে, গুণ এই নম্বর। বাদ পড়া খেলায় ০। "সেরা কয়টি" বাছলে প্রত্যেকের সবচেয়ে খারাপ খেলাগুলো বাদ যায়। খেলোয়াড় মেলানো হয় শিক্ষার্থী আইডি দিয়ে, না থাকলে নাম দিয়ে।',
                'Bonus = share of the maximum of the counted games, times this number. A missed game counts 0. "Count the best" drops each player\'s weakest games. Players are matched by student ID, or by name when there is none.',
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className={btnMain} onClick={() => setAdding(true)} disabled={series.gameIds.length >= SERIES_MAX_GAMES} data-add-games>
              <ListPlus size={20} /> {L('খেলা যোগ করুন', 'Add games')}
            </button>
            <button className={btnSoft} disabled={!standings.rows.length} onClick={() => setPresent(true)} data-present>
              <Maximize2 size={20} /> {L('বড় পর্দায় দেখান', 'Show full screen')}
            </button>
            <button
              className={btnSoft}
              disabled={!standings.rows.length || busy === 'xlsx'}
              onClick={() =>
                void run('xlsx', async () =>
                  download(fileName(name, 'series', 'xlsx'), await buildWorkbook(tables(), { title: name, author: '' }), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'),
                )
              }
              data-xlsx
            >
              <FileSpreadsheet size={20} /> Excel (.xlsx)
            </button>
            <button className={btnSoft} disabled={!standings.rows.length} onClick={() => download(fileName(name, 'series', 'csv'), toCombinedCsv(tables()), 'text/csv;charset=utf-8')} data-csv>
              <Download size={20} /> CSV
            </button>
          </div>
        </section>

        {error && (
          <p className="text-lg text-berry-deep" role="alert">
            {error}
          </p>
        )}
        {data.missing > 0 && <p className="text-ink/70">{L(`${N(data.missing)}টি খেলা আর পাওয়া যায়নি (মুছে ফেলা হয়েছে)।`, `${data.missing} games could not be found (deleted).`)}</p>}

        <Standings s={standings} out={out} />

        <section className={`${card} flex flex-col gap-2`}>
          <h2 className="text-2xl font-extrabold">{L(`খেলাগুলো (${N(standings.games.length)})`, `Games (${standings.games.length})`)}</h2>
          {!standings.games.length && (
            <p className="text-lg text-ink/70">
              {L('এখনো কোনো খেলা নেই। "খেলা যোগ করুন" চাপুন, বা খেলা শুরুর সময় এই সিরিজ বেছে নিন।', 'No games yet. Press "Add games", or choose this series when you host.')}
            </p>
          )}
          <ol className="flex flex-col gap-2">
            {standings.games.map((g, i) => (
              <li key={g.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-cream/60 px-3 py-2" data-series-game={g.id}>
                <b className="w-10">G{N(i + 1)}</b>
                <span className="min-w-48 flex-1">
                  <b className="block truncate">{g.title}</b>
                  <span className="text-ink/70">
                    {new Date(g.date).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB')} · {L(`${N(g.players)} জন`, `${g.players} ${g.players === 1 ? 'player' : 'players'}`)} ·{' '}
                    {L(`সর্বোচ্চ ${N(g.max)}`, `max ${g.max}`)}
                  </span>
                </span>
                <Link to={`/play/reports/${g.id}`} className={`${btnSoft} ml-auto px-3 py-1.5 text-base`}>
                  <ExternalLink size={16} /> {L('ফলাফল', 'Report')}
                </Link>
                <button
                  className="rounded-full bg-white p-2 text-berry-deep shadow-sm"
                  aria-label={L('সিরিজ থেকে সরান', 'Remove from the series')}
                  onClick={() =>
                    confirm(L('এই খেলাটি সিরিজ থেকে সরাবেন? খেলা ও ফলাফল থেকে যাবে।', 'Remove this game from the series? The game and its report stay.')) &&
                    void run('rm', () => removeFromSeries(series.id, g.id).then(load))
                  }
                >
                  <X size={18} />
                </button>
              </li>
            ))}
          </ol>
          <button
            className={`${btnSoft} self-start text-berry-deep`}
            onClick={() =>
              confirm(L('পুরো সিরিজ মুছবেন? খেলা ও ফলাফল থেকে যাবে।', 'Delete the whole series? The games and their reports stay.')) &&
              void run('del', () => deleteSeries(series.id).then(() => nav('/play/series')))
            }
          >
            <Trash2 size={18} /> {L('সিরিজ মুছুন', 'Delete series')}
          </button>
        </section>
      </div>
      {adding && (
        <AddGames
          series={series}
          onClose={() => setAdding(false)}
          onAdd={(ids) =>
            void run('add', async () => {
              await addToSeries(series.id, ids)
              setAdding(false)
              await load()
            })
          }
        />
      )}
      {present && <Present title={name} s={standings} onClose={() => setPresent(false)} />}
    </Page>
  )
}

function Standings({ s, out }: { s: SeriesStandings; out: number }) {
  const { L, N } = useT()
  const hasIds = s.rows.some((r) => r.studentId)
  if (!s.rows.length) return null
  const th = 'p-2 text-left font-bold whitespace-nowrap'
  return (
    <section className={`${card} flex min-w-0 flex-col gap-2`}>
      <h2 className="text-2xl font-extrabold">{L('মোট অবস্থান', 'Standings')}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-lg" data-standings>
          <thead>
            <tr className="border-b border-ink/10 text-ink/70">
              <th className={th}>#</th>
              <th className={th}>{L('খেলোয়াড়', 'Player')}</th>
              {hasIds && <th className={th}>{L('আইডি', 'ID')}</th>}
              {s.games.map((g, i) => (
                <th key={g.id} className={`${th} text-right`} title={g.title}>
                  G{N(i + 1)}
                </th>
              ))}
              <th className={`${th} text-right`}>{L('মোট', 'Total')}</th>
              <th className={`${th} text-right`}>%</th>
              <th className={`${th} text-right`}>{L('খেলেছে', 'Played')}</th>
              {out > 0 && <th className={`${th} text-right`}>{L(`বোনাস / ${N(out)}`, `Bonus / ${out}`)}</th>}
            </tr>
          </thead>
          <tbody>
            {s.rows.map((r) => (
              <tr key={r.key} className="border-b border-ink/5" data-row={r.name}>
                <td className="p-2 font-extrabold">{N(r.rank)}</td>
                <td className="p-2 font-bold whitespace-nowrap">{r.name}</td>
                {hasIds && <td className="p-2 whitespace-nowrap text-ink/70">{r.studentId}</td>}
                {r.perGame.map((x, i) => (
                  <td
                    key={i}
                    className={`p-2 text-right tabular-nums ${x === null ? 'text-ink/30' : ''} ${r.counted[i] ? '' : x === null ? 'text-ink/20' : 'text-ink/35 line-through'}`}
                    title={r.counted[i] ? undefined : L('গোনা হয়নি (সেরাগুলোর মধ্যে নেই)', 'Not counted (not among the best)')}
                    data-dropped={r.counted[i] ? undefined : true}
                  >
                    {x === null ? '-' : N(x)}
                  </td>
                ))}
                <td className="p-2 text-right font-extrabold tabular-nums">{N(r.total)}</td>
                <td className="p-2 text-right tabular-nums">{N(Math.round(r.percent))}%</td>
                <td className="p-2 text-right tabular-nums">
                  {N(r.played)}/{N(s.games.length)}
                </td>
                {out > 0 && (
                  <td className="p-2 text-right font-bold text-leaf-deep tabular-nums" data-bonus-cell>
                    {N(bonusMarks(r.percent, out))}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function AddGames({ series, onClose, onAdd }: { series: SeriesDoc; onClose: () => void; onAdd: (ids: string[]) => void }) {
  const { L, N, lang } = useT()
  const [games, setGames] = useState<GameDoc[] | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  useEffect(() => {
    myGames().then(
      (gs) => setGames(gs.filter((g) => !series.gameIds.includes(g.id))),
      () => setGames([]),
    )
  }, [series.gameIds])
  const room = SERIES_MAX_GAMES - series.gameIds.length
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-3" role="dialog" aria-modal="true" aria-label={L('খেলা যোগ করুন', 'Add games')}>
      <div className="flex max-h-[90dvh] w-full max-w-xl flex-col gap-3 rounded-[2rem] bg-white p-5 shadow-xl">
        <div className="flex items-center gap-3">
          <h2 className="flex-1 text-2xl font-extrabold">{L('খেলা যোগ করুন', 'Add games')}</h2>
          <button className="rounded-full p-2 hover:bg-cream" onClick={onClose} aria-label={L('বন্ধ', 'Close')}>
            <X />
          </button>
        </div>
        {games === null && <p>{L('লোড হচ্ছে...', 'Loading...')}</p>}
        {games?.length === 0 && <p className="text-ink/70">{L('যোগ করার মতো আর কোনো খেলা নেই।', 'No other games to add.')}</p>}
        <ul className="flex min-h-0 flex-col gap-2 overflow-y-auto">
          {games?.map((g) => (
            <li key={g.id}>
              <label className="flex items-center gap-3 rounded-2xl bg-cream/60 px-3 py-2">
                <input
                  type="checkbox"
                  className="size-5 accent-tiger"
                  checked={picked.includes(g.id)}
                  disabled={!picked.includes(g.id) && picked.length >= room}
                  onChange={(e) => setPicked((p) => (e.target.checked ? [...p, g.id] : p.filter((x) => x !== g.id)))}
                  data-pick={g.id}
                />
                <span className="min-w-0 flex-1">
                  <b className="block truncate">{g.title}</b>
                  <span className="text-ink/70">
                    {new Date(g.createdAt).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                    {g.mode === 'homework' ? ` · ${L('বাড়ির কাজ', 'Homework')}` : ''}
                    {g.state.phase !== 'ended' ? ` · ${L('চলছে', 'not ended')}` : ''}
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <div className="flex justify-end gap-2">
          <button className={btnSoft} onClick={onClose}>
            <ArrowLeft size={20} /> {L('বাতিল', 'Cancel')}
          </button>
          <button className={btnMain} disabled={!picked.length} onClick={() => onAdd(picked)} data-add-picked>
            <ListPlus size={20} /> {L(`${N(picked.length)}টি যোগ করুন`, `Add ${picked.length}`)}
          </button>
        </div>
      </div>
    </div>
  )
}

/** The standings for the class: the top three on the podium and the next seven below. */
function Present({ title, s, onClose }: { title: string; s: SeriesStandings; onClose: () => void }) {
  const { L, N, lang } = useT()
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onClose])
  const rows = s.rows.map((r) => ({ uid: r.key, nickname: r.name, score: r.total, rank: r.rank }))
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-cream p-6 sm:p-10" role="dialog" aria-modal="true" aria-label={title} data-present-view>
      <button className="fixed top-3 right-3 rounded-full bg-white p-2 shadow" onClick={onClose} aria-label={L('বন্ধ', 'Close')}>
        <X />
      </button>
      <div className="mx-auto flex max-w-4xl flex-col gap-8 text-center">
        <div>
          <h2 className="text-4xl font-extrabold sm:text-6xl">{title}</h2>
          <p className="mt-2 text-2xl text-ink/70">{L(`${N(s.games.length)}টি খেলার পর`, `After ${s.games.length} ${s.games.length === 1 ? 'game' : 'games'}`)}</p>
        </div>
        <Podium rows={rows.slice(0, 3)} lang={lang} />
        {rows.length > 3 && (
          <div className="text-left text-2xl">
            <Leaderboard rows={rows.slice(3, 10)} lang={lang} />
          </div>
        )}
      </div>
    </div>
  )
}
