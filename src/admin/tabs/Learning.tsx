import { useT } from '../../i18n/useT'
import { Grid, Note, useRange } from '../shell'
import { BarList, ChartCard, ColumnChart, DataTable, LineChart, useFmt, type Col } from '../charts'
import { bookName, bookShort, dateLabel, lessonName } from '../labels'
import { kvCols, mapRows, type KV } from './util'
import { infoById } from '../../content/science'
import { simById } from '../../content/science/sims'

type LessonRow = { id: string; name: string; book: string; opened: number; done: number }

export default function Learning() {
  const { L, lang, pick } = useT()
  const f = useFmt()
  const { cur } = useRange()
  const s = cur.sum

  const lessons: LessonRow[] = Object.entries(s.lessons ?? {}).map(([id, [opened, done]]) => ({ id, name: lessonName(id, pick, L), book: id.split(':')[0], opened, done }))
  const books = [...new Set(lessons.map((l) => l.book))].sort()
  const perBook = books.map((b) => ({
    book: b,
    name: bookName(b, pick, L),
    short: bookShort(b, L),
    opened: lessons.filter((l) => l.book === b).reduce((a, l) => a + l.opened, 0),
    done: lessons.filter((l) => l.book === b).reduce((a, l) => a + l.done, 0),
  }))

  // First-try accuracy per book, from every quiz answer in the period.
  const acc: Record<string, [number, number]> = {}
  for (const [id, [r, w]] of Object.entries(s.items ?? {})) {
    if (id.startsWith('sci-')) continue
    const b = id.split(':')[0]
    acc[b] = [(acc[b]?.[0] ?? 0) + r, (acc[b]?.[1] ?? 0) + w]
  }
  const accRows = Object.entries(acc)
    .filter(([, [r, w]]) => r + w > 0)
    .map(([b, [r, w]]) => ({ key: b, label: bookName(b, pick, L), value: r / (r + w), note: L(`${f.digits(String(r + w))}টি উত্তর`, `${r + w} answers`) }))

  const dayAcc = cur.days.map((d) => (d.quizAsked ? d.quizFirstTry / d.quizAsked : 0))
  const lessonCols: Col<LessonRow>[] = [
    { key: 'name', label: L('পাঠ', 'Lesson'), value: (r) => r.name },
    { key: 'opened', label: L('খোলা', 'Opened'), value: (r) => r.opened, num: true },
    { key: 'done', label: L('শেষ', 'Finished'), value: (r) => r.done, num: true },
    { key: 'rate', label: L('শেষ করার হার', 'Finish rate'), value: (r) => (r.opened ? r.done / r.opened : 0), render: (r) => (r.opened ? f.pct(Math.min(1, r.done / r.opened)) : '–'), num: true },
  ]
  // Science Lab: first-try answers per experiment and per question (item ids sci-<experimentId>:<n>, 0 is the prediction).
  const sciTitle = (id: string) => {
    const e = infoById(id)
    return e ? `${pick(e.title)} (${L('শ্রেণি', 'Class')} ${f.digits(String(e.classNo))})` : id
  }
  const sciExp: Record<string, [number, number]> = {}
  const sciQ: KV[] = []
  for (const [id, [r, w]] of Object.entries(s.items ?? {})) {
    const m = /^sci-(.+):(\d+)$/.exec(id)
    if (!m) continue
    sciExp[m[1]] = [(sciExp[m[1]]?.[0] ?? 0) + r, (sciExp[m[1]]?.[1] ?? 0) + w]
    if (r + w >= 3) sciQ.push({ key: id, label: `${sciTitle(m[1])} · ${m[2] === '0' ? L('অনুমান', 'prediction') : L(`প্রশ্ন ${f.digits(m[2])}`, `question ${m[2]}`)}`, value: r / (r + w) })
  }
  const sciRows = Object.entries(sciExp).map(([id, [r, w]]) => ({ key: id, label: sciTitle(id), value: r / (r + w), note: L(`${f.digits(String(r + w))}টি উত্তর`, `${r + w} answers`) }))
  const hardest = sciQ.sort((a, b) => a.value - b.value).slice(0, 10)
  const sciPages: Record<string, number> = {}
  for (const [p, n] of Object.entries(s.pages ?? {})) {
    const parts = p.split('/').filter(Boolean)
    if (parts[0] !== 'science' || !parts[1]) continue
    const kind = parts[1] === 'sims' ? L('সিমুলেশন খোলা', 'Simulations opened') : parts[1] === 'notebook' ? L('ল্যাব খাতা খোলা', 'Notebook opened') : parts[1] === 'how' ? L('কীভাবে শেখাই', 'How we teach') : parts[2] === 'home' ? L('বাড়িতে করি খোলা', 'Try at home opened') : L('পরীক্ষা খোলা', 'Experiments opened')
    sciPages[kind] = (sciPages[kind] ?? 0) + n
  }
  const simPages = mapRows(
    Object.fromEntries(Object.entries(s.pages ?? {}).flatMap(([p, n]) => (p.startsWith('/science/sims/') ? [[p.slice(14), n]] : []))),
    (id) => (simById(id) ? pick(simById(id)!.title) : id),
  )
  const preschool = mapRows(Object.fromEntries(Object.entries(s.preschool ?? {}).map(([k, [rounds]]) => [k, rounds])))

  return (
    <>
      <Grid>
        <ChartCard
          title={L('বই অনুযায়ী পাঠ খোলা আর শেষ করা', 'Lessons opened and finished, per book')}
          table={{
            cols: [
              { key: 'n', label: L('বই', 'Book'), value: (r: (typeof perBook)[number]) => r.name },
              { key: 'o', label: L('খোলা', 'Opened'), value: (r) => r.opened, num: true },
              { key: 'd', label: L('শেষ', 'Finished'), value: (r) => r.done, num: true },
            ],
            rows: perBook,
          }}
          csvName="lessons-per-book"
        >
          <ColumnChart
            labels={perBook.map((b) => b.short)}
            series={[
              { name: L('খোলা', 'Opened'), values: perBook.map((b) => b.opened) },
              { name: L('শেষ', 'Finished'), values: perBook.map((b) => b.done) },
            ]}
          />
        </ChartCard>
        <ChartCard
          title={L('প্রথম চেষ্টায় সঠিক, প্রতিদিন', 'Right on the first try, per day')}
          subtitle={L('পাঠের কুইজ আর পুনরালোচনা; কুইজ না থাকা দিন শূন্য', 'Lesson quizzes and review; days without quizzes show zero')}
          table={{
            cols: [
              { key: 'd', label: L('তারিখ', 'Date'), value: (r: (typeof cur.days)[number]) => r.date },
              { key: 'q', label: L('কুইজ', 'Quizzes'), value: (r) => r.quizzes, num: true },
              { key: 'a', label: L('প্রশ্ন', 'Questions'), value: (r) => r.quizAsked, num: true },
              { key: 'r', label: L('প্রথমবারে ঠিক', 'First-try right'), value: (r) => r.quizFirstTry, num: true },
            ],
            rows: cur.days,
          }}
          csvName="quiz-accuracy-per-day"
        >
          <LineChart labels={cur.days.map((d) => dateLabel(d.date, lang))} series={[{ name: L('সঠিক', 'Right'), values: dayAcc }]} format={f.pct} />
        </ChartCard>
        <ChartCard
          title={L('বই অনুযায়ী সঠিক উত্তর', 'Accuracy per book')}
          subtitle={L('সব প্রশ্নের প্রথম চেষ্টা', 'First tries at every question')}
          table={{ cols: kvCols(L('বই', 'Book'), L('সঠিক', 'Right'), f.pct), rows: accRows }}
          csvName="accuracy-per-book"
        >
          <BarList rows={accRows} format={f.pct} />
        </ChartCard>
        <ChartCard
          title={L('প্রাক-প্রাথমিক খেলা', 'Pre-School games')}
          subtitle={L('খেলা রাউন্ড', 'Rounds played')}
          table={{ cols: kvCols(L('খেলা', 'Game'), L('রাউন্ড', 'Rounds')), rows: preschool }}
          csvName="preschool-rounds"
        >
          <BarList rows={preschool} />
        </ChartCard>
      </Grid>
      <h3 className="mt-2 mb-2 text-base font-semibold">{L('বিজ্ঞান ল্যাব', 'Science Lab')}</h3>
      <Grid>
        <ChartCard title={L('বিজ্ঞান ল্যাবে যা খোলা হয়েছে', 'Science Lab use')} table={{ cols: kvCols(L('কী', 'What'), L('বার', 'Times')), rows: mapRows(sciPages) }} csvName="science-use">
          <BarList rows={mapRows(sciPages)} />
        </ChartCard>
        <ChartCard
          title={L('পরীক্ষা অনুযায়ী সঠিক উত্তর', 'Accuracy per experiment')}
          subtitle={L('ব্যাখ্যার প্রশ্ন আর অনুমান, প্রথম চেষ্টা', 'Explain questions and predictions, first tries')}
          table={{ cols: kvCols(L('পরীক্ষা', 'Experiment'), L('সঠিক', 'Right'), f.pct), rows: sciRows }}
          csvName="science-accuracy"
        >
          <BarList rows={sciRows} format={f.pct} />
        </ChartCard>
        <ChartCard
          title={L('সবচেয়ে কঠিন বিজ্ঞান প্রশ্ন', 'Hardest science questions')}
          subtitle={L('অন্তত ৩টি উত্তর পাওয়া প্রশ্ন, কম সঠিক আগে', 'Questions with at least 3 answers, lowest first')}
          table={{ cols: kvCols(L('প্রশ্ন', 'Question'), L('সঠিক', 'Right'), f.pct), rows: hardest }}
          csvName="science-hardest"
        >
          <BarList rows={hardest} format={f.pct} />
        </ChartCard>
        <ChartCard title={L('সিমুলেশন', 'Simulations')} subtitle={L('কোনটি কতবার খোলা হয়েছে', 'Times each was opened')} table={{ cols: kvCols(L('সিমুলেশন', 'Simulation'), L('বার', 'Times')), rows: simPages }} csvName="science-sims">
          <BarList rows={simPages} />
        </ChartCard>
      </Grid>
      <section className="admin-card mb-4 p-4">
        <h3 className="mb-2 text-base font-semibold">{L('পাঠ অনুযায়ী', 'Per lesson')}</h3>
        <DataTable cols={lessonCols} rows={lessons} search={(r) => r.name} initialSort={{ key: 'opened', desc: true }} csvName="lessons" />
      </section>
      <Note>
        {L('শ্রেণি আর বিষয়ের গ্রেড আর পুনরালোচনা কার্ডের হিসাব এখনো রাখা হয় না; পরের ধাপে আসবে।', 'Grades per class and subject and review cards due are not logged yet; they come in a later step.')}
      </Note>
    </>
  )
}
