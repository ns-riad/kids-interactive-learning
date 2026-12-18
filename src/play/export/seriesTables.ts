/** Tables for a series (tournament): standings with a column per game and bonus marks, and the list of games. */
import { bonusMarks, type SeriesStandings } from '../engine/series'
import type { Cell, Column, Table } from './tables'

const col = (header: string, type: Column['type'] = 'text', width = 12): Column => ({ header, type, width })
const round1 = (x: number) => Math.round(x * 10) / 10
const day = (t: number) => (t ? new Date(t).toISOString().slice(0, 10) : '')

export function seriesTables(title: string, s: SeriesStandings, bonusOutOf: number, bestOf = 0): Table[] {
  const hasIds = s.rows.some((r) => r.studentId)
  const bonus = bonusOutOf > 0
  const best = bestOf > 0 && bestOf < s.games.length
  const standings: Table = {
    id: 'series',
    name: 'Series Standings',
    columns: [
      col('Rank', 'int', 7),
      col('Player', 'text', 22),
      ...(hasIds ? [col('Student ID', 'text', 14)] : []),
      ...s.games.map((g, i) => col(`G${i + 1} ${day(g.date)} (max ${g.max})`, 'int', 14)),
      col('Total', 'int', 10),
      col('Maximum', 'int', 10),
      col('Score %', 'pct', 9),
      col('Games played', 'int', 9),
      ...(best ? [col(`Counted (best ${bestOf})`, 'text', 16)] : []),
      col('Wins', 'int', 7),
      ...(bonus ? [col(`Bonus (out of ${bonusOutOf})`, 'num2', 12)] : []),
    ],
    rows: s.rows.map((r) => [
      r.rank,
      r.name,
      ...(hasIds ? [r.studentId] : []),
      ...r.perGame.map((x) => x as Cell),
      r.total,
      r.max,
      round1(r.percent),
      r.played,
      ...(best
        ? [
            r.counted
              .map((c, i) => (c ? `G${i + 1}` : ''))
              .filter(Boolean)
              .join(' '),
          ]
        : []),
      r.wins,
      ...(bonus ? [bonusMarks(r.percent, bonusOutOf)] : []),
    ]),
  }
  const games: Table = {
    id: 'series-games',
    name: 'Games',
    columns: [col('Game', 'text', 8), col('Title', 'text', 36), col('Date', 'text', 12), col('Maximum score', 'int', 14), col('Players', 'int', 9)],
    rows: s.games.map((g, i) => [`G${i + 1}`, g.title, day(g.date), g.max, g.players]),
  }
  const about: Table = {
    id: 'series-about',
    name: 'About',
    columns: [col('Item', 'text', 28), col('Value', 'text', 60)],
    rows: [
      ['Series', title],
      ['Games', s.games.length],
      ['Players', s.rows.length],
      ['Matching', 'By student ID when the game asked for one, otherwise by nickname (case and spacing ignored)'],
      ['Missed game', "Counts 0 out of that game's maximum"],
      ['Games counted', best ? `Each player's best ${bestOf} of ${s.games.length} games, by percent; Total, Maximum and Score % use those games` : 'All games'],
      ['Bonus marks', bonus ? `Score % of the series maximum, times ${bonusOutOf}, to two decimals` : 'Not set'],
    ],
  }
  return [standings, games, about]
}
