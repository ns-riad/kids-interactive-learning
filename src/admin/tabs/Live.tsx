import { useT } from '../../i18n/useT'
import { TYPE_LABELS } from '../../play/components/typeLabels'
import type { QType } from '../../play/engine/types'
import { Grid, Note, useRange } from '../shell'
import { BarList, ChartCard, ColumnChart, Tile, useFmt } from '../charts'
import { change, emptyLiveGames } from '../data'
import { dateLabel } from '../labels'

export default function Live() {
  const { L, lang } = useT()
  const f = useFmt()
  const { cur, prev, vsLabel } = useRange()
  const s = cur.sum.live ?? { live: 0, homework: 0, players: 0 }
  const p = prev?.sum.live
  const g = { ...emptyLiveGames(), ...cur.sum.liveGames }
  const pg = prev?.sum.liveGames
  const results = s.live + s.homework
  const hosts = Object.entries(g.hosts).map(([uid, n]) => ({ key: uid, label: g.hostNames[uid] || L('নাম নেই', 'No name'), value: n, note: uid }))
  const types = Object.entries(g.types).map(([t, n]) => ({ key: t, label: TYPE_LABELS[t as QType]?.[lang === 'bn' ? 0 : 1] ?? t, value: n }))
  return (
    <>
      <Grid cols={4}>
        <Tile
          label={L('খেলা চালানো হয়েছে', 'Games hosted')}
          value={f.full(g.hosted)}
          delta={pg ? change(g.hosted, pg.hosted) : undefined}
          deltaLabel={vsLabel}
          trend={cur.days.map((d) => d.liveGames?.hosted ?? 0)}
        />
        <Tile label={L('খেলায় গড় খেলোয়াড়', 'Average players a game')} value={g.hosted ? f.dec(g.players / g.hosted) : '–'} />
        <Tile label={L('খেলা চালানো শিক্ষক', 'Teachers hosting')} value={f.full(hosts.length)} note={L('দিনে সর্বোচ্চ ৫০ জন গোনা হয়', 'Up to 50 a day are kept')} />
        <Tile label={L('শেষ পর্যন্ত চলেছে', 'Played to the end')} value={g.hosted ? f.pct(g.ended / g.hosted) : '–'} />
      </Grid>
      <ChartCard
        title={L('প্রতিদিন চালানো খেলা', 'Games hosted per day')}
        subtitle={L('খেলার নথি থেকে: লাইভ আর বাড়ির কাজ', 'From the game records: live and homework')}
        table={{
          cols: [
            { key: 'd', label: L('তারিখ', 'Date'), value: (r: (typeof cur.days)[number]) => r.date },
            { key: 'l', label: L('লাইভ', 'Live'), value: (r) => r.liveGames?.live ?? 0, num: true },
            { key: 'h', label: L('বাড়ির কাজ', 'Homework'), value: (r) => r.liveGames?.homework ?? 0, num: true },
            { key: 'p', label: L('খেলোয়াড়', 'Players'), value: (r) => r.liveGames?.players ?? 0, num: true },
            { key: 'q', label: L('প্রশ্ন', 'Questions'), value: (r) => r.liveGames?.questions ?? 0, num: true },
          ],
          rows: cur.days,
        }}
        csvName="live-games-per-day"
        className="mb-4"
      >
        <ColumnChart
          stacked
          labels={cur.days.map((d) => dateLabel(d.date, lang))}
          series={[
            { name: L('লাইভ', 'Live'), values: cur.days.map((d) => d.liveGames?.live ?? 0) },
            { name: L('বাড়ির কাজ', 'Homework'), values: cur.days.map((d) => d.liveGames?.homework ?? 0) },
          ]}
        />
      </ChartCard>
      <Grid cols={2}>
        <ChartCard title={L('সবচেয়ে বেশি খেলা চালানো শিক্ষক', 'Top hosts')} subtitle={L('এই সময়ে চালানো খেলার সংখ্যা', 'Games hosted in this period')}>
          <BarList rows={hosts} />
        </ChartCard>
        <ChartCard title={L('প্রশ্নের ধরন', 'Question types')} subtitle={L('খেলায় ব্যবহৃত প্রশ্ন', 'Questions used in games')}>
          <BarList rows={types} color="var(--series-2)" />
        </ChartCard>
      </Grid>
      <Grid cols={3}>
        <Tile
          label={L('শিক্ষার্থীর যন্ত্রে লাইভ কুইজের ফল', 'Live results on learners’ devices')}
          value={f.full(s.live)}
          delta={p ? change(s.live, p.live) : undefined}
          deltaLabel={vsLabel}
          trend={cur.days.map((d) => d.live?.live ?? 0)}
        />
        <Tile
          label={L('শিক্ষার্থীর যন্ত্রে বাড়ির কাজের ফল', 'Homework results on learners’ devices')}
          value={f.full(s.homework)}
          delta={p ? change(s.homework, p.homework) : undefined}
          deltaLabel={vsLabel}
          trend={cur.days.map((d) => d.live?.homework ?? 0)}
        />
        <Tile label={L('ফল পাওয়া খেলায় গড় খেলোয়াড়', 'Average players, results seen')} value={results ? f.dec(s.players / results) : '–'} />
      </Grid>
      <Note>
        {L(
          'খেলার হিসাব দৈনিক কাজ খেলার নথি থেকে করে (শিক্ষক খেলা মুছে ফেললে পরের দিনের আগে তা গোনা হয় না)। নিচের তিনটি সংখ্যা শুধু সেই ফল, যা শিক্ষার্থী নিজের যন্ত্রে দেখেছে ও অগ্রগতিতে রেখেছে। শিক্ষকের নাম শুধু এই পাতায় দেখা যায়।',
          'Games are counted by the daily job from the game records (a game the teacher deleted before then is not counted). The three numbers below are only the results learners saw and kept on their own devices. Teacher names show only on this page.',
        )}
      </Note>
    </>
  )
}
