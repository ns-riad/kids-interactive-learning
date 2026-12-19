import { GraduationCap, X } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../../i18n/useT'
import { useCloud } from '../../lib/cloud/CloudContext'
import type { ClassDoc } from '../../lib/cloud/firebase'
import { authMessage } from './authMessage'

/**
 * Under each learner in the grown-ups page: which teacher's classes the child is in, and a
 * box to join one with the code the teacher gave. Only the child's own grown-up can change it.
 */
export function ChildClasses({ childId, name }: { childId: string; name: string }) {
  const { L } = useT()
  const cloud = useCloud()
  const [code, setCode] = useState('')
  const [found, setFound] = useState<ClassDoc | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const meta = cloud.engine?.meta()
  if (cloud.status !== 'signedIn' || !meta || !cloud.user) return null
  const owner = meta.owner[childId]
  if (!owner) return null // not saved to the account yet
  const codes = meta.classCodes[childId] ?? []

  if (owner !== cloud.user.uid) {
    return (
      <p className="mt-1 flex items-center gap-1 text-sm text-ink/60">
        <GraduationCap size={16} /> {L('আপনার ক্লাসের শিক্ষার্থী', 'A student in your class')}
      </p>
    )
  }

  const act = async (fn: () => Promise<void>) => {
    setBusy(true)
    setErr('')
    try {
      await fn()
    } catch (e) {
      setErr(authMessage(e, L))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-2 flex flex-col gap-2 text-base">
      {codes.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {codes.map((c) => (
            <span key={c} className="flex items-center gap-1 rounded-full bg-white px-3 py-1 font-bold shadow-sm">
              <GraduationCap size={16} className="text-grape" /> {c}
              <button
                aria-label={L('ক্লাস ছাড়ুন', 'Leave class')}
                disabled={busy}
                onClick={() =>
                  void act(async () => {
                    if (!confirm(L(`${name} কি ${c} ক্লাস ছেড়ে দেবে? শিক্ষক আর অগ্রগতি দেখতে পাবেন না।`, `Remove ${name} from class ${c}? The teacher will no longer see their progress.`))) return
                    const fb = await cloud.fb()
                    const cls = await fb.findClass(c)
                    if (cls) await fb.leaveClass(childId, cls)
                    await cloud.engine?.refresh()
                  })
                }
                className="text-ink/50 hover:text-berry"
              >
                <X size={16} />
              </button>
            </span>
          ))}
        </div>
      )}

      {found ? (
        <div className="rounded-2xl bg-white p-3 shadow-sm">
          <p>
            {L('ক্লাস', 'Class')}: <b>{found.name}</b>
            {found.teacherName && (
              <>
                {' '}
                · {L('শিক্ষক', 'Teacher')}: <b>{found.teacherName}</b>
              </>
            )}
          </p>
          <p className="text-ink/70">{L(`এই শিক্ষক ${name}-এর অগ্রগতি দেখতে পারবেন।`, `This teacher will be able to see ${name}'s progress.`)}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              disabled={busy}
              onClick={() =>
                void act(async () => {
                  await (await cloud.fb()).joinClass(childId, found)
                  setFound(null)
                  setCode('')
                  await cloud.engine?.refresh()
                })
              }
              className="w-full rounded-full bg-leaf px-4 py-1.5 font-bold text-white shadow disabled:opacity-50"
            >
              {L('যোগ দিন', 'Join')}
            </button>
            <button onClick={() => setFound(null)} className="w-full rounded-full bg-cream px-4 py-1.5 font-bold shadow">
              {L('থাক', 'Cancel')}
            </button>
          </div>
        </div>
      ) : (
        <form
          className="grid grid-cols-1 gap-2 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault()
            void act(async () => {
              const fb = await cloud.fb()
              const c = await fb.findClass(code)
              if (!c) setErr(L('এই কোডে কোনো ক্লাস পাওয়া যায়নি।', 'No class has this code.'))
              else setFound(c)
            })
          }}
        >
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder={L('ক্লাস কোড', 'Class code')}
            maxLength={8}
            className="w-full rounded-full border-2 border-ink/15 bg-white px-4 py-1.5 font-bold tracking-widest"
          />
          <button disabled={busy || code.trim().length < 6} className="w-full rounded-full bg-grape px-4 py-1.5 font-bold text-white shadow disabled:opacity-40">
            {L('ক্লাসে যোগ দিন', 'Join a class')}
          </button>
        </form>
      )}
      {err && <p className="text-berry">{err}</p>}
    </div>
  )
}
