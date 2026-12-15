import { useState, type ReactNode } from 'react'
import { useT } from '../i18n/useT'
import { Page } from './Page'

const PASSED = 'khelaghor.grownup'

/** Grown-ups only: a sum keeps small children out. Passing it once lasts until the tab closes. */
export function GrownUpGate({ title, children }: { title: string; children: ReactNode }) {
  const { L } = useT()
  const [[a, b]] = useState(() => [6 + Math.floor(Math.random() * 7), 5 + Math.floor(Math.random() * 7)])
  const [answer, setAnswer] = useState('')
  const [ok, setOk] = useState(() => sessionStorage.getItem(PASSED) === '1')

  if (ok) return <>{children}</>
  return (
    <Page title={title} backTo="/">
      <form
        className="mx-auto mt-10 flex max-w-sm flex-col items-center gap-4 rounded-[2rem] bg-white p-6 shadow"
        onSubmit={(e) => {
          e.preventDefault()
          if (Number(answer) === a * b) {
            sessionStorage.setItem(PASSED, '1')
            setOk(true)
          } else setAnswer('')
        }}
      >
        <p className="text-center text-xl">{L('বড়দের জন্য: উত্তর লিখুন', 'Grown-ups: please answer')}</p>
        <p className="text-4xl font-extrabold">
          {a} × {b} = ?
        </p>
        <input
          inputMode="numeric"
          value={answer}
          onChange={(e) => setAnswer(e.target.value.replace(/\D/g, ''))}
          className="w-32 rounded-2xl border-2 border-ink/20 px-3 py-2 text-center text-3xl"
          aria-label="answer"
          autoFocus
        />
        <button className="rounded-full bg-tiger px-6 py-2 text-xl font-bold text-white">OK</button>
      </form>
    </Page>
  )
}
