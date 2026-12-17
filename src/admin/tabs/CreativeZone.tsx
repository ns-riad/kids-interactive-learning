import { useState } from 'react'
import { useT } from '../../i18n/useT'
import { GAMES } from '../../thinking/ladder'
import { Grid, useRange } from '../shell'
import { ChartCard, ColumnChart, DataTable, Empty, useFmt, type Col } from '../charts'
import { gameName } from '../labels'
import { useItemRatings } from './util'

type GameRow = { id: string; name: string; started: number; cleared: number; stars: number; ms: number }
type LevelRow = { level: number; started: number; cleared: number; diff: number | null }

const total = (m: Record<string, number> | undefined) => Object.values(m ?? {}).reduce((a, b) => a + b, 0)

export default function CreativeZone() {
  const { L, pick } = useT()
  const f = useFmt()
  const { cur } = useRange()
  const ratings = useItemRatings()
  const games = cur.sum.games ?? {}
  const rows: GameRow[] = Object.entries(games).map(([id, g]) => ({ id, name: gameName(id, pick), started: total(g.started), cleared: total(g.cleared), stars: g.stars ?? 0, ms: g.ms ?? 0 }))
  const ids = [...new Set([...GAMES.map((g) => g.id as string), ...rows.map((r) => r.id)])]
  const [game, setGame] = useState<string>(() => rows.sort((a, b) => b.started - a.started)[0]?.id ?? ids[0])
  const g = games[game]
  const maxLevel = g ? Math.max(-1, ...Object.keys(g.started ?? {}).map(Number), ...Object.keys(g.cleared ?? {}).map(Number)) : -1
  const levels: LevelRow[] = Array.from({ length: maxLevel + 1 }, (_, i) => ({
    level: i + 1,
    started: g?.started?.[i] ?? 0,
    cleared: g?.cleared?.[i] ?? 0,
    diff: ratings[`lv:${game}:${i}`] ? Math.round(ratings[`lv:${game}:${i}`][0]) : null,
  }))
  // Where children give up: the played level with the lowest share cleared.
  const drop = levels.filter((l) => l.started >= 3).sort((a, b) => a.cleared / a.started - b.cleared / b.started)[0]

  const gameCols: Col<GameRow>[] = [
    { key: 'name', label: L('খেলা', 'Game'), value: (r) => r.name },
    { key: 'started', label: L('শুরু করা লেভেল', 'Levels started'), value: (r) => r.started, num: true },
    { key: 'cleared', label: L('পার হওয়া', 'Cleared'), value: (r) => r.cleared, num: true },
    {
      key: 'rate',
      label: L('পার হওয়ার হার', 'Clear rate'),
      value: (r) => (r.started ? r.cleared / r.started : 0),
      render: (r) => (r.started ? f.pct(Math.min(1, r.cleared / r.started)) : '–'),
      num: true,
    },
    { key: 'stars', label: L('গড় তারা', 'Average stars'), value: (r) => (r.cleared ? r.stars / r.cleared : 0), render: (r) => (r.cleared ? f.dec(r.stars / r.cleared) : '–'), num: true },
    {
      key: 'time',
      label: L('লেভেলে গড় মিনিট', 'Average minutes a level'),
      value: (r) => (r.cleared ? r.ms / r.cleared / 60000 : 0),
      render: (r) => (r.cleared ? f.dec(r.ms / r.cleared / 60000) : '–'),
      num: true,
    },
  ]
  const levelCols: Col<LevelRow>[] = [
    { key: 'level', label: L('লেভেল', 'Level'), value: (r) => r.level, num: true },
    { key: 'started', label: L('শুরু', 'Started'), value: (r) => r.started, num: true },
    { key: 'cleared', label: L('পার', 'Cleared'), value: (r) => r.cleared, num: true },
    { key: 'diff', label: L('কাঠিন্য রেটিং (সব সময়)', 'Difficulty rating (all time)'), value: (r) => r.diff ?? -1, render: (r) => (r.diff === null ? '–' : f.full(r.diff)), num: true },
  ]

  return (
    <>
      <section className="admin-card mb-4 p-4">
        <h3 className="mb-2 text-base font-semibold">{L('খেলা অনুযায়ী', 'Per game')}</h3>
        <DataTable cols={gameCols} rows={rows} initialSort={{ key: 'started', desc: true }} onRow={(r) => setGame(r.id)} csvName="creative-zone-games" />
      </section>
      <Grid>
        <ChartCard
          className="lg:col-span-2"
          title={L('লেভেল অনুযায়ী শুরু আর পার', 'Started and cleared per level')}
          subtitle={
            drop
              ? L(
                  `সবচেয়ে বেশি আটকে যায়: লেভেল ${f.digits(String(drop.level))} (${f.pct(drop.cleared / drop.started)} পার হয়)`,
                  `Children get stuck most at level ${drop.level} (${f.pct(drop.cleared / drop.started)} clear it)`,
                )
              : undefined
          }
          table={{ cols: levelCols, rows: levels }}
          csvName={`levels-${game}`}
        >
          <div className="mb-3">
            <select value={game} onChange={(e) => setGame(e.target.value)} className="rounded-lg border border-[var(--border)] bg-white px-2 py-1 text-sm" aria-label={L('খেলা', 'Game')}>
              {ids.map((id) => (
                <option key={id} value={id}>
                  {gameName(id, pick)}
                </option>
              ))}
            </select>
          </div>
          {levels.length ? (
            <ColumnChart
              labels={levels.map((l) => f.digits(String(l.level)))}
              series={[
                { name: L('শুরু', 'Started'), values: levels.map((l) => l.started) },
                { name: L('পার', 'Cleared'), values: levels.map((l) => l.cleared) },
              ]}
            />
          ) : (
            <Empty />
          )}
        </ChartCard>
      </Grid>
    </>
  )
}
