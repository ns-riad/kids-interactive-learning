import { LoaderCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { QueryDocumentSnapshot } from 'firebase/firestore'
import { useT } from '../../i18n/useT'
import { Note, Pic } from '../shell'
import { DataTable, type Col } from '../charts'
import { loadSessionsPage, type SessionDoc, type Student } from '../data'
import { classLabel, eventLabel, timeLabel } from '../labels'
import { FeedRef } from './Students'
import { toBn, useStudents } from './util'

type Row = { at: number; type: string; childId: string | null; ref: string; v?: number; detail?: string; device?: string }

const TYPES = ['created', 'registered', 'renamed', 'classChanged', 'edited', 'progressReset', 'seenOnDevice', 'deleted', 'lessonDone', 'quizDone', 'levelCleared', 'liveResult', 'visit']

/** Profile events and session milestones, newest first, 50 visits a page. */
export default function ActivityLog() {
  const { L, lang } = useT()
  const { list } = useStudents()
  const [sessions, setSessions] = useState<SessionDoc[]>([])
  const [more, setMore] = useState(true)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [type, setType] = useState('')
  const last = useRef<QueryDocumentSnapshot | null>(null)

  const reading = useRef(false)
  const next = async () => {
    if (reading.current) return
    reading.current = true
    setBusy(true)
    try {
      const p = await loadSessionsPage(last.current)
      last.current = p.last
      setSessions((s) => {
        const have = new Set(s.map((x) => x.id))
        return [...s, ...p.rows.filter((x) => !have.has(x.id))]
      })
      setMore(p.more)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      reading.current = false
      setBusy(false)
    }
  }
  useEffect(() => {
    void next()
  }, [])

  const byId = new Map((list ?? []).map((s) => [s.id, s]))
  // History events are shown for the same span of time as the visits read so far.
  const since = more ? Math.min(...sessions.map((s) => s.lastAt), Date.now()) : 0
  const rows: Row[] = []
  for (const s of sessions) {
    rows.push({
      at: s.startedAt,
      type: 'visit',
      childId: s.childId,
      ref: '',
      detail: Object.keys(s.pages ?? {})
        .slice(0, 4)
        .join(' '),
      device: `${s.device} ${s.os}`,
    })
    for (const e of s.feed ?? []) rows.push({ at: e.at, type: e.type, childId: s.childId, ref: e.ref, v: e.v, device: `${s.device} ${s.os}` })
  }
  for (const st of list ?? [])
    for (const h of st.history ?? [])
      if (h.at >= since)
        rows.push({
          at: h.at,
          type: h.type,
          childId: st.id,
          ref: '',
          detail: h.from !== undefined ? (h.type === 'classChanged' ? `${classLabel(h.from, L)} → ${classLabel(h.to, L)}` : `${h.from} → ${h.to}`) : h.fields?.join(', '),
          device: h.device,
        })
  const shown = rows.filter((r) => !type || r.type === type).sort((a, b) => b.at - a.at)
  const who = (r: Row): Student | undefined => (r.childId ? byId.get(r.childId) : undefined)

  const cols: Col<Row>[] = [
    { key: 'at', label: L('সময়', 'Time'), value: (r) => r.at, render: (r) => <span className="whitespace-nowrap">{timeLabel(r.at, lang)}</span> },
    {
      key: 'type',
      label: L('ঘটনা', 'Event'),
      value: (r) => eventLabel(r.type === 'visit' ? 'visit' : r.type, L),
      render: (r) => <b>{r.type === 'visit' ? L('ভিজিট শুরু', 'Visit started') : eventLabel(r.type, L)}</b>,
    },
    {
      key: 'who',
      label: L('শিক্ষার্থী', 'Learner'),
      value: (r) => (who(r) ? `${who(r)!.nickname} ${who(r)!.code}` : r.childId ? r.childId : ''),
      render: (r) =>
        who(r) ? (
          <span className="whitespace-nowrap">
            <Pic avatar={who(r)!.avatar} color={who(r)!.color} photo={who(r)!.photo} /> {who(r)!.nickname} <span className="font-mono text-xs text-[var(--text-secondary)]">{who(r)!.code}</span>
          </span>
        ) : (
          <span className="text-[var(--text-secondary)]">{r.childId ? L('মোছা শিক্ষার্থী', 'Deleted learner') : L('শিক্ষার্থী বাছাই হয়নি', 'No learner picked')}</span>
        ),
    },
    { key: 'what', label: L('বিস্তারিত', 'Details'), value: (r) => r.detail ?? r.ref, render: (r) => (r.detail !== undefined ? r.detail : <FeedRef type={r.type} r={r.ref} v={r.v} />) },
    { key: 'device', label: L('যন্ত্র', 'Device'), value: (r) => r.device ?? '' },
  ]

  return (
    <section className="admin-card p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <select value={type} onChange={(e) => setType(e.target.value)} className="rounded-lg border border-[var(--border)] bg-white px-2 py-1" aria-label={L('ঘটনার ধরন', 'Event type')}>
          <option value="">{L('সব ঘটনা', 'All events')}</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {t === 'visit' ? L('ভিজিট শুরু', 'Visit started') : eventLabel(t, L)}
            </option>
          ))}
        </select>
      </div>
      {err && <p className="mb-2 text-sm text-[var(--bad-text)]">{err}</p>}
      <DataTable cols={cols} rows={shown} pageSize={50} search={(r) => `${who(r)?.nickname ?? ''} ${who(r)?.code ?? ''} ${r.childId ?? ''}`} csvName="activity-log" />
      <div className="mt-3 flex items-center gap-3">
        {more && (
          <button
            disabled={busy}
            onClick={() => void next()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 text-sm hover:bg-[var(--page-plane)] disabled:opacity-50"
          >
            {busy && <LoaderCircle size={14} className="animate-spin" />}
            {L('আরও ৫০টি ভিজিট পড়ো', 'Read 50 more visits')}
          </button>
        )}
        <span className="text-xs text-[var(--text-secondary)]">{L(`${toBn(sessions.length)}টি ভিজিট পড়া হয়েছে`, `${sessions.length} visits read`)}</span>
      </div>
      <Note>{L('ভিজিট ৯০ দিন রাখা হয়; শিক্ষার্থীর পরিচয়ের ইতিহাস সব সময় থাকে।', 'Visits are kept for 90 days; learner profile history is kept for good.')}</Note>
    </section>
  )
}
