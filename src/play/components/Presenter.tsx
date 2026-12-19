/**
 * Presenter mode (Phase 8): on the host's own screen, beside the controls, the speaker notes for what is showing,
 * what comes next, the time since the start, and keyboard control (Right arrow, Space or Page Down moves on;
 * most presentation clickers send these keys). The big screen shows only the slides and questions.
 */
import { Clock, Keyboard, NotebookText, SkipForward } from 'lucide-react'
import { useT } from '../../i18n/useT'
import { questionNo } from '../engine/audience'
import type { PublicQuestion } from '../engine/types'
import { MathText } from './MathText'
import { slideKindName } from './audienceText'
import { card } from './ui'

export function PresenterPanel({
  notes,
  next,
  all,
  index,
  startedAt,
  now,
  action,
}: {
  notes?: string
  next?: PublicQuestion
  all: PublicQuestion[]
  index: number
  startedAt: number | null
  now: number
  action: string | null
}) {
  const { L, N } = useT()
  const mins = startedAt ? Math.max(0, Math.floor((now - startedAt) / 60000)) : 0
  const secs = startedAt ? Math.max(0, Math.floor(((now - startedAt) % 60000) / 1000)) : 0
  return (
    <aside className={`${card} flex flex-col gap-3`} data-presenter>
      <h3 className="flex items-center gap-2 text-lg font-extrabold">
        <NotebookText size={20} className="text-grape-deep" /> {L('বক্তার নোট', 'Speaker notes')}
      </h3>
      {notes ? (
        <div className="max-h-64 overflow-auto rounded-2xl bg-cream/70 p-3 text-lg whitespace-pre-line" data-presenter-notes>
          <MathText text={notes} />
        </div>
      ) : (
        <p className="text-ink/70">{L('এই অংশের কোনো নোট নেই।', 'No notes for this part.')}</p>
      )}
      <div className="flex flex-col gap-1 rounded-2xl bg-cream/40 p-3">
        <span className="flex items-center gap-2 text-sm font-bold text-ink/70">
          <SkipForward size={16} /> {L('এরপর', 'Next up')}
        </span>
        {next ? (
          <span className="font-bold" data-presenter-next>
            {next.type === 'slide' ? slideKindName(L, next.slide?.kind ?? 'info') : L(`প্রশ্ন ${N(questionNo(all, index + 1))}`, `Question ${questionNo(all, index + 1)}`)}: {next.prompt || '...'}
          </span>
        ) : (
          <span className="font-bold">{L('ফলাফল', 'Final results')}</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink/70">
        <span className="flex items-center gap-1">
          <Clock size={16} /> {N(mins)}:{N(secs).padStart(2, N(0))}
        </span>
        {action && (
          <span className="flex items-center gap-1">
            <Keyboard size={16} /> {L(`→ বা স্পেস: ${action}`, `→ or Space: ${action}`)}
          </span>
        )}
      </div>
    </aside>
  )
}
