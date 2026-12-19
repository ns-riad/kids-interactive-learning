/**
 * Marking long answers: each player's own words with three buttons (right, partly right, not right).
 * Used on the host console while a game runs and on the report page afterwards. A mark is saved at once
 * (games/{id}/secret/marks); onMarked lets the page share the new scores with the players.
 */
import { Check, CircleHelp, Minus, X } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../../i18n/useT'
import { openMark, OPEN_MARKS } from '../engine/questions'
import type { Answer, KeyEntry, Player } from '../engine/types'
import { setMark } from '../firebase/api'

type Props = {
  gameId: string
  q: number
  keyEntry: KeyEntry | undefined
  players: Player[]
  answers: Answer[]
  /** After a mark is saved, with the question's marks as they are now. */
  onMarked?: (marks: Record<string, number>) => void
  /** Show only answers still to mark. */
  onlyPending?: boolean
  /** Leave out the heading (when the page already has one). */
  bare?: boolean
}

export function OpenMarking({ gameId, q, keyEntry, players, answers, onMarked, onlyPending, bare }: Props) {
  const { L, N } = useT()
  const [busy, setBusy] = useState<string | null>(null)
  const [err, setErr] = useState('')
  // Marks saved here show at once, before the saved copy comes back.
  const [local, setLocal] = useState<Record<string, number | null>>({})
  const active = players.filter((p) => p.approved && !p.removed).sort((a, b) => a.joinedAt - b.joinedAt)
  const rows = active.map((p) => ({ p, a: answers.find((a) => a.uid === p.uid && a.q === q) })).filter((r): r is { p: Player; a: Answer } => !!r.a && typeof r.a.value === 'string')
  const markOf = (uid: string) => (uid in local ? (local[uid] ?? undefined) : openMark(keyEntry, uid))
  const toMark = rows.filter((r) => markOf(r.p.uid) === undefined).length
  const shown = onlyPending ? rows.filter((r) => markOf(r.p.uid) === undefined) : rows

  const give = async (uid: string, m: number) => {
    const next = markOf(uid) === m ? null : m
    setBusy(uid)
    setErr('')
    try {
      await setMark(gameId, q, uid, next)
      setLocal((l) => ({ ...l, [uid]: next }))
      const now: Record<string, number> = {}
      for (const r of rows) {
        const v = r.p.uid === uid ? next : markOf(r.p.uid)
        if (typeof v === 'number') now[r.p.uid] = v
      }
      onMarked?.(now)
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(null)
    }
  }

  const look: Record<number, { on: string; icon: typeof Check; label: string }> = {
    1: { on: 'bg-leaf-deep text-white', icon: Check, label: L('ঠিক', 'Right') },
    0.5: { on: 'bg-sun text-ink', icon: Minus, label: L('আংশিক', 'Partly') },
    0: { on: 'bg-berry-deep text-white', icon: X, label: L('হয়নি', 'Not right') },
  }

  return (
    <section className="flex w-full flex-col gap-3" data-open-marking={q} data-to-mark={toMark}>
      <div className={`flex flex-wrap items-baseline gap-2 ${bare ? 'justify-end' : 'justify-between'}`}>
        {!bare && <h3 className="text-xl font-extrabold">{L('উত্তরে নম্বর দিন', 'Mark the answers')}</h3>}
        <span className={`rounded-full px-3 py-1 text-sm font-bold ${toMark ? 'bg-sun/60' : 'bg-leaf/15 text-leaf-deep'}`} aria-live="polite">
          {toMark ? L(`${N(toMark)}টি বাকি`, `${toMark} to mark`) : L('সব নম্বর দেওয়া হয়েছে', 'All marked')}
        </span>
      </div>
      {keyEntry?.guide && (
        <p className="rounded-2xl bg-cream/80 p-3 text-base">
          <b className="mr-1 inline-flex items-center gap-1">
            <CircleHelp size={16} /> {L('ভালো উত্তরে থাকে', 'A good answer says')}:
          </b>
          {keyEntry.guide}
        </p>
      )}
      {!rows.length && <p className="text-lg text-ink/70">{L('এখনো কেউ উত্তর পাঠায়নি।', 'No answers yet.')}</p>}
      <ul className="flex flex-col gap-2">
        {shown.map(({ p, a }) => {
          const m = markOf(p.uid)
          return (
            <li key={p.uid} className="flex flex-col gap-2 rounded-2xl bg-white p-3 shadow-sm sm:flex-row sm:items-start" data-mark={m ?? 'none'}>
              <div className="min-w-0 flex-1">
                <b className="block">{p.nickname}</b>
                <p className="text-lg break-words whitespace-pre-wrap">{a.value as string}</p>
              </div>
              <div className="flex shrink-0 gap-1.5" role="group" aria-label={L(`${p.nickname}-এর উত্তরে নম্বর`, `Mark for ${p.nickname}`)}>
                {OPEN_MARKS.map((v) => {
                  const s = look[v]
                  const Icon = s.icon
                  return (
                    <button
                      key={v}
                      type="button"
                      data-give={v}
                      disabled={busy === p.uid}
                      aria-pressed={m === v}
                      onClick={() => void give(p.uid, v)}
                      className={`flex h-10 items-center gap-1 rounded-full px-3 text-sm font-bold shadow-sm transition-colors disabled:opacity-50 ${m === v ? s.on : 'bg-cream text-ink/70 hover:bg-cream/60'}`}
                    >
                      <Icon size={18} /> {s.label}
                    </button>
                  )
                })}
              </div>
            </li>
          )
        })}
      </ul>
      {err && (
        <p className="text-berry-deep" role="alert">
          {err}
        </p>
      )}
    </section>
  )
}
