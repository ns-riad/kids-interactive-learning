/** Shared pieces for our own simulators: a stage card, control panels, pill toggles and the challenge message. */
import { PartyPopper } from 'lucide-react'
import type { ReactNode } from 'react'

/** The simulator's layout: the picture on the left (top on phones), the controls on the right. */
export function SimLayout({ stage, controls }: { stage: ReactNode; controls: ReactNode }) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="rounded-[2rem] bg-white p-3 shadow">{stage}</div>
      <div className="flex flex-col gap-3">{controls}</div>
    </div>
  )
}

export function Panel({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="rounded-[2rem] bg-white p-4 shadow" aria-label={title}>
      <div className="flex items-center gap-2">
        <h3 className="flex-1 text-lg font-extrabold">{title}</h3>
        {aside}
      </div>
      <div className="mt-2">{children}</div>
    </section>
  )
}

/** A rounded on/off or choice button. */
export function Pill({ on, onClick, children, disabled }: { on: boolean; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      disabled={disabled}
      className={`lift flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold disabled:opacity-40 ${on ? 'bg-ink text-white' : 'bg-cream'}`}
    >
      {children}
    </button>
  )
}

/** A row of pills where one is chosen. */
export function Choice<T extends string | number>({ value, options, onChange }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Pill key={String(o.value)} on={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </Pill>
      ))}
    </div>
  )
}

/** A labelled slider with large touch room. */
export function Slider({ label, value, min, max, step = 1, onChange, show }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; show: string }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="flex items-baseline text-base font-bold">
        <span className="flex-1">{label}</span>
        <span className="text-ink/70" aria-live="polite">
          {show}
        </span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-8 w-full accent-grape" />
    </label>
  )
}

/** A short message under the picture. tone: good (green), bad (red), info (blue), win (sun). */
export function Note({ tone, icon, children }: { tone: 'good' | 'bad' | 'info' | 'win'; icon?: ReactNode; children: ReactNode }) {
  const cls = { good: 'bg-leaf/15 text-leaf-deep', bad: 'bg-berry/10 text-berry-deep', info: 'bg-sky/10 text-sky-deep', win: 'bg-sun/30' }[tone]
  return (
    <p role="status" className={`mt-2 flex items-center gap-2 rounded-2xl px-3 py-2 text-base font-bold ${cls}`}>
      {tone === 'win' ? <PartyPopper size={20} className="shrink-0 text-tiger" /> : icon}
      <span>{children}</span>
    </p>
  )
}
