/** Team mode views: picking a team, the host's team lobby, team standings and the winning team. */
import { PlayerAvatar } from './Rewards'
import { motion, useReducedMotion } from 'framer-motion'
import { Crown, Scale, Users } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../../i18n/useT'
import { balanceTeams, TEAMS, teamName, validTeam } from '../engine/teams'
import type { Player } from '../engine/types'
import { setTeams } from '../firebase/api'
import { btnSoft } from './ui'

type Standing = { team: number; members: number; score: number; rank: number }

export function TeamDot({ team, size = 12 }: { team: number; size?: number }) {
  const c = TEAMS[team]?.color
  if (!c) return null
  return <span aria-hidden className="inline-block shrink-0 rounded-full shadow-sm" style={{ width: size, height: size, background: c }} />
}

/** Big colour tiles to choose a team (join form and the player's lobby). */
export function TeamPicker({ count, value, onPick, busy }: { count: number; value: number | undefined; onPick: (t: number) => void; busy?: boolean }) {
  const { L, lang } = useT()
  return (
    <div role="radiogroup" aria-label={L('তোমার দল', 'Your team')} className={`grid gap-2 ${count > 4 ? 'grid-cols-3' : 'grid-cols-2'}`}>
      {Array.from({ length: count }, (_, t) => {
        const on = value === t
        return (
          <motion.button
            key={t}
            type="button"
            role="radio"
            aria-checked={on}
            data-team={t}
            disabled={busy}
            whileTap={{ scale: 0.95 }}
            onClick={() => onPick(t)}
            className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl px-3 py-2 text-lg font-extrabold text-white shadow transition-[transform,box-shadow] disabled:opacity-60 ${on ? 'scale-[1.03] ring-4 ring-ink/80 ring-offset-2' : 'opacity-85 hover:opacity-100'}`}
            style={{ background: TEAMS[t].color }}
          >
            {teamName(t, lang)}
          </motion.button>
        )
      })}
    </div>
  )
}

/** The host's lobby in team mode: a column per team, moving players, and evening out the teams. */
export function TeamLobby({ players, gameId, count }: { players: Player[]; gameId: string; count: number }) {
  const { L, N, lang } = useT()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const none = players.filter((p) => !validTeam(p.team, count))
  const moves = balanceTeams(players, count)
  const uneven = Object.keys(moves).length > 0
  const balance = async () => {
    setBusy(true)
    setErr('')
    try {
      await setTeams(gameId, moves)
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }
  const chip = (p: Player) => (
    <li key={p.uid} className="flex items-center gap-1.5 rounded-full bg-white py-1 pr-1 pl-1.5 font-bold shadow-sm">
      <PlayerAvatar avatar={p.avatar} uid={p.uid} size={26} />
      <span className="min-w-0 truncate">{p.nickname}</span>
      <select
        className="ml-auto max-w-24 rounded-full bg-cream px-2 py-1 text-sm"
        value={validTeam(p.team, count) ? p.team : ''}
        aria-label={L(`${p.nickname}-এর দল`, `Team for ${p.nickname}`)}
        onChange={(e) => void setTeams(gameId, { [p.uid]: Number(e.target.value) }).catch((x) => setErr(String(x)))}
      >
        {!validTeam(p.team, count) && <option value="">{L('দল নেই', 'No team')}</option>}
        {Array.from({ length: count }, (_, t) => (
          <option key={t} value={t}>
            {teamName(t, lang)}
          </option>
        ))}
      </select>
    </li>
  )
  return (
    <div className="flex flex-col gap-3" data-team-lobby>
      <div className="flex flex-wrap items-center gap-2">
        <p className="flex-1 text-ink/70">{L('খেলোয়াড়েরা যোগ দেওয়ার সময় দল বাছে। আপনি যে কাউকে অন্য দলে সরাতে পারেন।', 'Players pick a team as they join. You can move anyone.')}</p>
        <button className={btnSoft} disabled={busy || !uneven} onClick={() => void balance()} data-balance>
          <Scale size={20} /> {L('দল সমান করুন', 'Balance teams')}
        </button>
      </div>
      <div className={`grid gap-3 sm:grid-cols-2 ${count > 4 ? 'lg:grid-cols-3' : ''}`}>
        {Array.from({ length: count }, (_, t) => {
          const m = players.filter((p) => p.team === t)
          return (
            <section key={t} className="rounded-2xl p-3" style={{ background: `${TEAMS[t].color}1f` }} data-team-column={t}>
              <h3 className="mb-2 flex items-center gap-2 text-lg font-extrabold">
                <TeamDot team={t} size={14} /> {teamName(t, lang)}
                <span className="ml-auto flex items-center gap-1 text-base font-bold text-ink/70">
                  <Users size={16} /> {N(m.length)}
                </span>
              </h3>
              <ul className="flex flex-col gap-1.5">{m.map(chip)}</ul>
            </section>
          )
        })}
      </div>
      {none.length > 0 && (
        <section className="rounded-2xl bg-cream/70 p-3">
          <h3 className="mb-2 text-lg font-extrabold">{L('এখনো দল নেই', 'No team yet')}</h3>
          <ul className="flex flex-col gap-1.5">{none.map(chip)}</ul>
        </section>
      )}
      {err && (
        <p className="text-berry-deep" role="alert">
          {err}
        </p>
      )}
    </div>
  )
}

/** Team standings as bars that grow to each team's average score. */
export function TeamStandings({ rows, highlight, big }: { rows: Standing[]; highlight?: number; big?: boolean }) {
  const { L, N, lang } = useT()
  const reduce = useReducedMotion()
  const top = Math.max(1, ...rows.map((r) => r.score))
  return (
    <ol className="flex w-full flex-col gap-2 text-left" aria-label={L('দলের অবস্থান', 'Team standings')} data-team-standings>
      {rows.map((r, i) => (
        <motion.li layout key={r.team} className={`relative overflow-hidden rounded-2xl bg-white shadow-sm ${r.team === highlight ? 'ring-4 ring-ink/70' : ''}`} data-team-row={r.team}>
          <motion.span
            aria-hidden
            className="absolute inset-y-0 left-0 opacity-25"
            style={{ background: TEAMS[r.team]?.color }}
            initial={{ width: reduce ? `${(r.score / top) * 100}%` : '0%' }}
            animate={{ width: `${Math.max(4, (r.score / top) * 100)}%` }}
            transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : 0.15 * i, ease: 'easeOut' }}
          />
          <span className={`relative flex items-center gap-3 px-4 ${big ? 'py-3 text-3xl' : 'py-2 text-xl'}`}>
            <span className="w-8 text-center font-extrabold">{N(r.rank)}</span>
            <TeamDot team={r.team} size={big ? 22 : 16} />
            <span className="min-w-0 flex-1 truncate font-extrabold">{teamName(r.team, lang)}</span>
            <span className={`flex items-center gap-1 text-ink/70 ${big ? 'text-xl' : 'text-base'}`}>
              <Users size={big ? 20 : 16} /> {N(r.members)}
            </span>
            <span className="font-extrabold">{N(r.score)}</span>
          </span>
        </motion.li>
      ))}
    </ol>
  )
}

/** The winning team, for the end of the game. */
export function TeamWinner({ rows }: { rows: Standing[] }) {
  const { L, lang } = useT()
  const winners = rows.filter((r) => r.rank === 1 && r.members > 0)
  if (!winners.length) return null
  return (
    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-2" data-team-winner>
      <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}>
        <Crown size={56} className="text-sun" fill="currentColor" />
      </motion.div>
      <p className="flex flex-wrap items-center justify-center gap-2 text-4xl font-extrabold">
        {winners.map((w) => (
          <span key={w.team} className="rounded-2xl px-4 py-1 text-white shadow" style={{ background: TEAMS[w.team].color }}>
            {teamName(w.team, lang)}
          </span>
        ))}
      </p>
      <p className="text-2xl font-bold">{winners.length > 1 ? L('সমান সমান! এই দলগুলো জিতেছে', 'A tie! These teams win') : L('জিতেছে!', 'wins!')}</p>
    </motion.div>
  )
}
