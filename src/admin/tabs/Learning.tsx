import { useT } from '../../i18n/useT'
import { Grid, Note, useRange } from '../shell'
import { BarList, ChartCard, ColumnChart, DataTable, LineChart, useFmt, type Col } from '../charts'
import { bookName, bookShort, dateLabel, lessonName } from '../labels'
import { kvCols, mapRows } from './util'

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
