import { GraduationCap, Square } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { lessonById } from '../content/curriculum'
import { subjectStyle } from '../content/curriculum/subjects'
import { useT } from '../i18n/useT'
import { lessonPath, useTeaching } from '../lib/teaching'

/** While a grown-up is teaching: a small bar on every page with the time, the lessons and Finish. */
export function TeachingBar() {
  const { L, N, pick } = useT()
  const session = useTeaching()
  const { pathname } = useLocation()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!session) return
    const t = window.setInterval(() => setNow(Date.now()), 15_000)
    return () => window.clearInterval(t)
  }, [session])
  if (!session || pathname === '/teach') return null
  const minutes = Math.max(1, Math.round((now - session.start) / 60_000))

  return (
    <>
      {/* Room at the end of the page, so the bar never covers the last buttons. */}
      <div aria-hidden className="h-20" />
      <div className="fixed inset-x-0 bottom-3 z-30 flex justify-center px-3">
        <div className="flex max-w-full items-center gap-2 overflow-x-auto rounded-full bg-ink px-3 py-2 text-white shadow-lg">
          <GraduationCap size={22} className="shrink-0 text-sun" />
          <span className="shrink-0 font-bold">
            {N(minutes)} {L('মিনিট', 'min')}
          </span>
          {session.lessonIds.map((id) => {
            const l = lessonById(id)
            if (!l) return null
            const here = pathname === lessonPath(id)
            return (
              <Link key={id} to={lessonPath(id)} className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${here ? 'bg-sun text-ink' : 'bg-white/15 hover:bg-white/25'}`}>
                {pick(subjectStyle[l.book.subject].title)} {L(`পাঠ ${N(l.no)}`, `L${l.no}`)}
              </Link>
            )
          })}
          <Link to="/teach" className="flex shrink-0 items-center gap-1 rounded-full bg-berry px-3 py-1 text-sm font-bold">
            <Square size={14} /> {L('শেষ', 'Finish')}
          </Link>
        </div>
      </div>
    </>
  )
}
