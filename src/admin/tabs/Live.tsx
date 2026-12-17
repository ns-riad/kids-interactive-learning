import { useT } from '../../i18n/useT'
import { Grid, Note, useRange } from '../shell'
import { ChartCard, ColumnChart, Tile, useFmt } from '../charts'
import { change } from '../data'
import { dateLabel } from '../labels'

export default function Live() {
  const { L, lang } = useT()
  const f = useFmt()
  const { cur, prev, vsLabel } = useRange()
  const s = cur.sum.live ?? { live: 0, homework: 0, players: 0 }
  const p = prev?.sum.live
  const results = s.live + s.homework
  return (
    <>
      <Grid cols={3}>
        <Tile
          label={L('লাইভ কুইজের ফল', 'Live quiz results')}
          value={f.full(s.live)}
          delta={p ? change(s.live, p.live) : undefined}
          deltaLabel={vsLabel}
          trend={cur.days.map((d) => d.live?.live ?? 0)}
        />
        <Tile
          label={L('হোমওয়ার্কের ফল', 'Homework results')}
          value={f.full(s.homework)}
          delta={p ? change(s.homework, p.homework) : undefined}
          deltaLabel={vsLabel}
          trend={cur.days.map((d) => d.live?.homework ?? 0)}
        />
        <Tile label={L('খেলায় গড় খেলোয়াড়', 'Average players a game')} value={results ? f.dec(s.players / results) : '–'} />
      </Grid>
      <ChartCard
        title={L('প্রতিদিনের লাইভ কুইজ আর হোমওয়ার্ক', 'Live quiz and homework per day')}
        subtitle={L('খেলা শেষে শিক্ষার্থীর পাওয়া ফল', 'Results learners received at the end of a game')}
        table={{
          cols: [
            { key: 'd', label: L('তারিখ', 'Date'), value: (r: (typeof cur.days)[number]) => r.date },
            { key: 'l', label: L('লাইভ', 'Live'), value: (r) => r.live?.live ?? 0, num: true },
            { key: 'h', label: L('হোমওয়ার্ক', 'Homework'), value: (r) => r.live?.homework ?? 0, num: true },
            { key: 'p', label: L('খেলোয়াড় (যোগফল)', 'Players (sum)'), value: (r) => r.live?.players ?? 0, num: true },
          ],
          rows: cur.days,
        }}
        csvName="live-per-day"
      >
        <ColumnChart
          stacked
          labels={cur.days.map((d) => dateLabel(d.date, lang))}
          series={[
            { name: L('লাইভ', 'Live'), values: cur.days.map((d) => d.live?.live ?? 0) },
            { name: L('হোমওয়ার্ক', 'Homework'), values: cur.days.map((d) => d.live?.homework ?? 0) },
          ]}
        />
      </ChartCard>
      <Note>
        {L(
          'এখানে শুধু শিক্ষার্থীর যন্ত্রে দেখা ফল গোনা হয়। কে কতগুলো খেলা চালিয়েছেন (শীর্ষ শিক্ষক) সেটি পরের ধাপে, খেলার নথি থেকে হিসাব করা হবে।',
          'Only results seen on learners’ devices are counted here. Games run per teacher (top hosts) will be counted from the game records in a later step.',
        )}
      </Note>
    </>
  )
}
