import { useState } from 'react'
import { bookById } from '../../content/curriculum'
import { useT } from '../../i18n/useT'
import { Grid, useRange } from '../shell'
import { BarList, ChartCard, DataTable, Scatter, useFmt, type Col } from '../charts'
import { itemInfo } from '../labels'
import { kvCols, useItemRatings } from './util'

type Item = {
  id: string
  asked: number
  wrong: number
  rate: number
  diff: number | null
  played: number
  picks: Record<string, number>
  prompt: string
  where: string
  answer: string
  topWrong: string
}

export default function Questions() {
  const { L, pick } = useT()
  const f = useFmt()
  const { cur } = useRange()
  const [minAsked, setMinAsked] = useState(5)
  const [focus, setFocus] = useState<string | null>(null)
  const s = cur.sum
  const ratings = useItemRatings()

  const all: Item[] = Object.entries(s.items ?? {}).map(([id, [r, w]]) => {
    const info = itemInfo(id, pick, L)
    const picks = s.wrong?.[id] ?? {}
    const top = Object.entries(picks).sort((a, b) => b[1] - a[1])
    return {
      id,
      asked: r + w,
      wrong: w,
      rate: r + w ? w / (r + w) : 0,
      diff: ratings[id] ? Math.round(ratings[id][0]) : null,
      played: ratings[id]?.[1] ?? 0,
      picks,
      prompt: info.prompt,
      where: info.where,
      answer: info.answer,
      topWrong: top
        .slice(0, 3)
        .map(([c, n]) => `${info.choice(Number(c))} (${f.digits(String(n))})`)
        .join(', '),
    }
  })
  const missed = all.filter((x) => x.asked >= minAsked && x.wrong > 0).sort((a, b) => b.rate - a.rate || b.asked - a.asked)

  const subj: Record<string, [number, number]> = {}
  for (const x of all) {
    const b = bookById(x.id.split(':')[0] as never)
    const k = b ? b.subject : 'preschool'
    subj[k] = [(subj[k]?.[0] ?? 0) + x.asked - x.wrong, (subj[k]?.[1] ?? 0) + x.wrong]
  }
  const subjName: Record<string, string> = { bangla: L('বাংলা', 'Bangla'), english: L('ইংরেজি', 'English'), math: L('গণিত', 'Math'), science: L('বিজ্ঞান', 'Science'), bgs: L('বিশ্বপরিচয়', 'Global Studies'), religion: L('ধর্ম', 'Religion'), preschool: L('প্রাক-প্রাথমিক', 'Pre-School') }
  const subjRows = Object.entries(subj).map(([k, [r, w]]) => ({ key: k, label: subjName[k] ?? k, value: r + w ? r / (r + w) : 0, note: L(`${f.digits(String(r + w))}টি উত্তর`, `${r + w} answers`) }))

  const cols: Col<Item>[] = [
    {
      key: 'prompt',
      label: L('প্রশ্ন', 'Question'),
      value: (x) => x.prompt,
      render: (x) => (
        <span className={focus === x.id ? 'font-semibold' : ''}>
          {x.prompt}
          <span className="block text-xs text-[var(--text-secondary)]">{x.where}</span>
        </span>
      ),
    },
    { key: 'answer', label: L('সঠিক উত্তর', 'Right answer'), value: (x) => x.answer },
    { key: 'topWrong', label: L('বেশি বাছা ভুল উত্তর', 'Wrong picks chosen most'), value: (x) => x.topWrong },
    { key: 'asked', label: L('প্রথম চেষ্টা', 'First tries'), value: (x) => x.asked, num: true },
    { key: 'rate', label: L('ভুলের হার', 'Wrong rate'), value: (x) => x.rate, render: (x) => f.pct(x.rate), num: true },
    {
      key: 'diff',
      label: L('কাঠিন্য রেটিং', 'Difficulty rating'),
      value: (x) => x.diff ?? -1,
      render: (x) => (x.diff === null ? '–' : <span title={L(`${f.digits(String(x.played))} বার খেলা হয়েছে, সব সময়ের হিসাব`, `Played ${x.played} times, all time`)}>{f.full(x.diff)}</span>),
      num: true,
    },
  ]

  return (
    <>
      <section className="admin-card mb-4 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold">{L('সবচেয়ে বেশি ভুল হওয়া প্রশ্ন', 'Most-missed questions')}</h3>
          <label className="text-sm">
            {L('অন্তত এতবার জিজ্ঞাসা: ', 'Asked at least: ')}
            <select value={minAsked} onChange={(e) => setMinAsked(Number(e.target.value))} className="rounded-lg border border-[var(--border)] bg-white px-2 py-1">
              {[1, 3, 5, 10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {f.digits(String(n))}
                </option>
              ))}
            </select>
          </label>
        </div>
        <DataTable
          cols={cols}
          rows={focus ? missed.filter((x) => x.id === focus) : missed}
          search={(x) => `${x.prompt} ${x.where} ${x.id}`}
          initialSort={{ key: 'rate', desc: true }}
          csvName="most-missed"
        />
        {focus && (
          <button onClick={() => setFocus(null)} className="mt-2 text-xs font-semibold text-[var(--series-1)] hover:underline">
            {L('সব প্রশ্ন দেখাও', 'Show every question')}
          </button>
        )}
      </section>
      <Grid>
        <ChartCard
          title={L('প্রশ্ন কতটা কঠিন', 'How hard each question is')}
          subtitle={
            L(
              'প্রতিটি বিন্দু একটি প্রশ্ন; উপরের ডানে = বেশি জিজ্ঞাসা আর বেশি ভুল। চাপলে উপরের সারণিতে দেখা যাবে।',
              'Each dot is a question; top right = asked often and missed often. Click one to see it in the table above.',
            ) +
            L(
              ' কাঠিন্য রেটিং (সারণিতে) দাবার রেটিংয়ের মতো: ১০০০ গড়, যত বেশি তত কঠিন; কোন শিক্ষার্থী উত্তর দিয়েছে তাও হিসাবে আসে।',
              ' The difficulty rating (in the table) works like a chess rating: 1000 is average, higher is harder, and it allows for who answered.',
            )
          }
          table={{ cols: [cols[0], cols[3], cols[4]], rows: all.filter((x) => x.asked >= minAsked) }}
          csvName="question-difficulty"
        >
          <Scatter
            points={all.filter((x) => x.asked >= minAsked).map((x) => ({ key: x.id, x: x.asked, y: x.rate, label: x.prompt }))}
            xLabel={L('প্রথম চেষ্টা', 'First tries')}
            yLabel={L('ভুলের হার', 'Wrong rate')}
            onPick={(k) => {
              setFocus(k)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        </ChartCard>
        <ChartCard
          title={L('বিষয় অনুযায়ী সঠিক', 'Accuracy per subject')}
          subtitle={L('প্রথম চেষ্টায়', 'On the first try')}
          table={{ cols: kvCols(L('বিষয়', 'Subject'), L('সঠিক', 'Right'), f.pct), rows: subjRows }}
          csvName="accuracy-per-subject"
        >
          <BarList rows={subjRows} format={f.pct} />
        </ChartCard>
      </Grid>
    </>
  )
}
