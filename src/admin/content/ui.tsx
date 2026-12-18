/** Small building blocks shared by the Content section's views. */
import { Check, CircleAlert, LoaderCircle, X } from 'lucide-react'
import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { useT } from '../../i18n/useT'
import { STAGES, type StageKey } from './meta'

type Tone = 'primary' | 'plain' | 'danger' | 'good'
const tones: Record<Tone, string> = {
  primary: 'border-transparent bg-[var(--series-1)] text-white hover:bg-[var(--seq-500)]',
  plain: 'border-[var(--border)] bg-white text-[var(--text-primary)] hover:bg-[var(--page-plane)]',
  danger: 'border-[var(--bad-text)]/30 bg-white text-[var(--bad-text)] hover:bg-[#fdecea]',
  good: 'border-transparent bg-[var(--good-text)] text-white hover:brightness-110',
}

export function Btn({ tone = 'plain', busy, className = '', children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone; busy?: boolean }) {
  return (
    <button
      {...rest}
      disabled={rest.disabled || busy}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-all hover:-translate-y-px hover:shadow-sm active:translate-y-0 disabled:pointer-events-none disabled:opacity-50 ${tones[tone]} ${className}`}
    >
      {busy && <LoaderCircle size={14} className="animate-spin" />}
      {children}
    </button>
  )
}

export type BadgeTone = 'live' | 'draft' | 'busy' | 'bad' | 'muted' | 'hand'
const badgeTones: Record<BadgeTone, string> = {
  live: 'bg-[#e6f4ea] text-[var(--good-text)]',
  draft: 'bg-[var(--seq-100)] text-[var(--seq-700)]',
  busy: 'bg-[#fff1e6] text-[#a4470f]',
  bad: 'bg-[#fdecea] text-[var(--bad-text)]',
  muted: 'bg-[var(--page-plane)] text-[var(--text-secondary)]',
  hand: 'bg-[#f1ecff] text-[#5b3fc4]',
}
export function Badge({ tone, children, icon }: { tone: BadgeTone; children: ReactNode; icon?: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${badgeTones[tone]}`}>
      {icon}
      {children}
    </span>
  )
}

export function Card({ title, actions, children, className = '' }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`admin-card p-4 ${className}`}>
      {(title || actions) && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {title && <h2 className="text-base font-semibold">{title}</h2>}
          {actions && <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export function ErrorNote({ error }: { error: unknown }) {
  const { L } = useT()
  if (!error) return null
  return (
    <p role="alert" className="mb-3 flex items-start gap-2 rounded-lg bg-[#fdecea] p-3 text-sm text-[var(--bad-text)]">
      <CircleAlert size={16} className="mt-0.5 shrink-0" />
      <span>
        {L('কাজটি হয়নি: ', 'That did not work: ')}
        {error instanceof Error ? error.message : String(error)}
      </span>
    </p>
  )
}

/** The build stages as a row of dots and labels; the current one spins, a failed one shows a cross. */
export function Stepper({ stage, failed }: { stage: StageKey; failed?: boolean }) {
  const { L } = useT()
  const at = STAGES.findIndex((s) => s.key === stage)
  return (
    <ol className="grid gap-2 sm:grid-cols-7" aria-label={L('ধাপ', 'Stages')}>
      {STAGES.map((s, i) => {
        const done = i < at || (stage === 'done' && i === at)
        const current = i === at && stage !== 'done'
        return (
          <li key={s.key} className="flex items-center gap-2 sm:flex-col sm:items-start sm:gap-1.5" aria-current={current ? 'step' : undefined}>
            <span
              className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                done
                  ? 'border-transparent bg-[var(--good-text)] text-white'
                  : current
                    ? failed
                      ? 'border-transparent bg-[var(--bad-text)] text-white'
                      : 'border-[var(--series-1)] bg-[var(--seq-100)] text-[var(--seq-700)]'
                    : 'border-[var(--border)] bg-white text-[var(--text-secondary)]'
              }`}
            >
              {done ? <Check size={14} /> : current ? failed ? <X size={14} /> : <LoaderCircle size={14} className="animate-spin" /> : i + 1}
            </span>
            <span className="min-w-0">
              <span className={`block text-sm leading-tight ${current || done ? 'font-semibold' : 'text-[var(--text-secondary)]'}`}>{L(s.bn, s.en)}</span>
              {current && <span className="block text-xs leading-snug text-[var(--text-secondary)]">{L(s.hint.bn, s.hint.en)}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** A confirmation dialog (the native modal dialog: focus stays inside, Escape closes it). */
export function Confirm({
  open,
  title,
  children,
  confirmLabel,
  tone = 'primary',
  busy,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel: string
  tone?: Tone
  busy?: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  const { L } = useT()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-[var(--border)] p-0 shadow-2xl backdrop:bg-black/30">
      <div className="p-5">
        <h3 className="mb-2 text-lg font-semibold">{title}</h3>
        <div className="text-sm leading-relaxed text-[var(--text-secondary)]">{children}</div>
        <div className="mt-5 flex justify-end gap-2">
          <Btn onClick={onClose} disabled={busy}>
            {L('বাতিল', 'Cancel')}
          </Btn>
          <Btn tone={tone} busy={busy} onClick={onConfirm}>
            {confirmLabel}
          </Btn>
        </div>
      </div>
    </dialog>
  )
}
