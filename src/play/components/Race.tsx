/** Race view for the leaderboard: one lane per player or team, a vehicle that drives on by the points just won. */
import { motion, useReducedMotion } from 'framer-motion'
import { Bike, Car, FlagTriangleRight, Plane, Rocket, Sailboat, TrainFront } from 'lucide-react'
import { useT } from '../../i18n/useT'
import { raceLanes } from '../engine/race'
import { TEAMS, teamName } from '../engine/teams'

const ICONS = [Car, Bike, Rocket, Plane, Sailboat, TrainFront]
const COLORS = ['var(--color-sky)', 'var(--color-tiger)', 'var(--color-grape)', 'var(--color-leaf)', 'var(--color-berry)', '#e0a800']

export type RaceRow = { key: string; label: string; score: number; rank: number; last?: number; team?: number }

export function RaceTrack({ rows, max, highlight, big }: { rows: RaceRow[]; max: number; highlight?: string; big?: boolean }) {
  const { L, N } = useT()
  const reduce = useReducedMotion()
  const lanes = raceLanes(rows, max)
  const size = big ? 30 : 22
  const token = big ? 'size-14' : 'size-10'
  return (
    <div className="flex w-full flex-col gap-2 text-left" data-race aria-label={L('দৌড়ের ট্র্যাক', 'Race track')}>
      <ol className="flex flex-col gap-2">
        {rows.map((r, i) => {
          const lane = lanes[i]
          const Icon = ICONS[lane.vehicle]
          const color = r.team !== undefined && TEAMS[r.team] ? TEAMS[r.team].color : COLORS[lane.vehicle]
          const mine = r.key === highlight
          return (
            <motion.li layout key={r.key} className={`rounded-2xl bg-white px-3 py-2 shadow-sm ${mine ? 'ring-4 ring-ink/70' : ''}`} data-race-lane={r.key}>
              <div className={`flex items-center gap-2 ${big ? 'text-2xl' : 'text-lg'}`}>
                <span className="w-8 text-center font-extrabold">{N(r.rank)}</span>
                <span className="min-w-0 flex-1 truncate font-bold">{r.label}</span>
                {r.last !== undefined && r.last > 0 && <span className="text-base text-leaf-deep">+{N(r.last)}</span>}
                <span className="font-extrabold">{N(r.score)}</span>
              </div>
              {/* The token's area is the track less its own width, so a full score ends exactly at the finish. */}
              <div className={`relative mt-1 flex items-center rounded-full bg-cream ${big ? 'h-16' : 'h-12'}`}>
                <span aria-hidden className="absolute inset-x-3 top-1/2 border-t-2 border-dashed border-ink/15" />
                <FlagTriangleRight aria-hidden className="absolute right-1 text-ink/40" size={size} />
                <div className={`relative h-full ${big ? 'mr-16 ml-1' : 'mr-12 ml-1'} flex-1`}>
                  <motion.div
                    className="absolute inset-y-1 left-0"
                    initial={{ width: `${(reduce ? lane.to : lane.from) * 100}%` }}
                    animate={{ width: `${lane.to * 100}%` }}
                    transition={{ duration: reduce ? 0 : 1.2, delay: reduce ? 0 : 0.3 + 0.08 * i, ease: 'easeInOut' }}
                  >
                    <span aria-hidden className="absolute inset-0 rounded-full opacity-25" style={{ background: color }} />
                    <motion.span
                      className={`absolute top-1/2 left-full grid ${token} -translate-y-1/2 place-items-center rounded-full text-white shadow-md`}
                      style={{ background: color }}
                      animate={reduce ? undefined : { y: [0, -3, 0] }}
                      transition={{ duration: 0.5, repeat: 2, delay: 0.3 + 0.08 * i }}
                      data-race-token={Math.round(lane.to * 100)}
                    >
                      <Icon size={size} aria-hidden />
                    </motion.span>
                  </motion.div>
                </div>
              </div>
            </motion.li>
          )
        })}
      </ol>
      <p className="text-center text-base text-ink/70">{L('শেষ দাগ = সব প্রশ্নে পুরো নম্বর', 'Finish line = full marks on every question')}</p>
    </div>
  )
}

/** Players' board entries as race rows. */
export const playerRows = (top: { uid: string; nickname: string; score: number; rank: number; last: number; team?: number }[]): RaceRow[] =>
  top.map((e) => ({ key: e.uid, label: e.nickname, score: e.score, rank: e.rank, last: e.last, team: e.team }))

/** Team standings as race rows. */
export const teamRows = (teams: { team: number; score: number; rank: number }[], lang: 'bn' | 'en'): RaceRow[] =>
  teams.map((t) => ({ key: `team-${t.team}`, label: teamName(t.team, lang), score: t.score, rank: t.rank, team: t.team }))
