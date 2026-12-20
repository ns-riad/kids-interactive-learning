import { FlaskConical, Lock, LockOpen, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useT } from '../../i18n/useT'
import { setFeatures, type Feature, type Features as Switches } from '../../lib/site/features'
import { loadFeatures, saveFeature } from '../data'
import { timeLabel } from '../labels'
import { Note } from '../shell'

type Section = { key: Feature; icon: LucideIcon; to: string; bn: string; en: string; noteBn: string; noteEn: string }

/** Every section that can be closed, with what children see while it is. */
const SECTIONS: Section[] = [
  {
    key: 'science',
    icon: FlaskConical,
    to: '/science',
    bn: 'বিজ্ঞান কোণ',
    en: 'Science corner',
    noteBn: 'বন্ধ থাকলে হোম পেজে টাইলে ছোট তালা দেখায়, এক্সপ্লোর কার্ড ও পাঠের লিংক বন্ধ থাকে।',
    noteEn: 'While closed, the home tile shows a small lock, and the Explore card and lesson links do not open.',
  },
]

/** The owner opens and closes parts of the site for everyone (site_settings/features). */
export default function Features() {
  const { L, lang } = useT()
  const [saved, setSaved] = useState<(Partial<Switches> & { updatedAt?: { toMillis(): number } }) | null>(null)
  const [busy, setBusy] = useState<Feature | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    loadFeatures()
      .then(setSaved)
      .catch((e: Error) => setErr(e.message))
  }, [])

  const flip = async (key: Feature, on: boolean) => {
    setBusy(key)
    setErr(null)
    try {
      await saveFeature(key, on)
      setSaved((s) => ({ ...s, [key]: on, updatedAt: { toMillis: () => Date.now() } }))
      setFeatures({ [key]: on })
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(null)
    }
  }

  const at = saved?.updatedAt?.toMillis()
  return (
    <div>
      <h2 className="mb-1 text-lg font-semibold">{L('সাইটের অংশ', 'Site sections')}</h2>
      <Note>
        {L(
          'নতুন অংশ তৈরি হলে এখান থেকে সবার জন্য খুলুন। বন্ধ অবস্থায়ও আপনি (অ্যাডমিন হিসেবে সাইন ইন করা অবস্থায়) অংশটি খুলে দেখতে পারবেন। ডিভাইসগুলো পরের বার হোম পেজ খুললে নতুন অবস্থা পায়।',
          'Open a new section for everyone here when it is ready. While it is closed you can still open it yourself (signed in as an administrator). Devices pick up the change the next time they open the home page.',
        )}
      </Note>
      {err && <p className="mb-3 rounded-lg bg-[#fdecec] px-3 py-2 text-sm text-[var(--bad-text)]">{err}</p>}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {SECTIONS.map(({ key, icon: Icon, to, bn, en, noteBn, noteEn }) => {
          const on = saved?.[key] === true
          return (
            <div key={key} className="admin-card flex flex-col gap-3 p-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--page-plane)]">
                  <Icon size={22} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{L(bn, en)}</div>
                  <Link to={to} className="text-xs text-[var(--text-secondary)] underline">
                    #{to}
                  </Link>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${on ? 'bg-[#e6f4e8] text-[var(--good-text)]' : 'bg-[var(--page-plane)] text-[var(--text-secondary)]'}`}
                >
                  {on ? <LockOpen size={14} /> : <Lock size={14} />}
                  {saved ? (on ? L('খোলা', 'Open') : L('বন্ধ', 'Closed')) : '…'}
                </span>
              </div>
              <p className="text-sm text-[var(--text-secondary)]">{L(noteBn, noteEn)}</p>
              <button
                disabled={!saved || busy === key}
                onClick={() => void flip(key, !on)}
                className="inline-flex items-center justify-center gap-1.5 self-start rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 text-sm font-medium hover:bg-[var(--page-plane)] disabled:opacity-50"
              >
                {on ? <Lock size={16} /> : <LockOpen size={16} />}
                {on ? L('সবার জন্য বন্ধ করি', 'Close for everyone') : L('সবার জন্য খুলি', 'Open for everyone')}
              </button>
            </div>
          )
        })}
      </div>
      {at && (
        <Note>
          {L('শেষ পরিবর্তন', 'Last changed')}: {timeLabel(at, lang)}
        </Note>
      )}
    </div>
  )
}
