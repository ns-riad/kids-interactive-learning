/**
 * /play/print/:id: a printable report. The browser's "Save as PDF" turns it into a PDF file.
 * Branding, session details, summary, rankings, charts, question analysis and a card per player.
 */
import { ArrowLeft, Printer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useT } from '../../i18n/useT'
import { BarChart, ScoreHistogram } from '../components/charts'
import { HostGate } from '../components/HostGate'
import { QuestionExtra } from '../components/NewTypes'
import { promptText } from '../engine/questions'
import { DistributionChart } from '../components/ui'
import { loadGameData } from '../firebase/api'
import { teamName } from '../engine/teams'

export function PrintReport() {
  const { L } = useT()
  return (
    <HostGate title={L('প্রিন্ট', 'Print')}>
      <Printable />
    </HostGate>
  )
}

type Data = NonNullable<Awaited<ReturnType<typeof loadGameData>>>
const sec = (ms: number | null) => (ms === null ? '-' : `${(ms / 1000).toFixed(1)} s`)
const pct = (x: number) => `${Math.round(x)}%`

function Printable() {
  const { id = '' } = useParams()
  const { L, lang } = useT()
  const [d, setD] = useState<Data | null>(null)
  useEffect(() => {
    void loadGameData(id).then(setD)
  }, [id])
  useEffect(() => {
    if (d) document.title = `${d.game.title} - ${lang === 'bn' ? 'ফলাফল' : 'Report'}`
  }, [d, lang])
  if (!d) return <p className="p-8 text-xl">{L('লোড হচ্ছে...', 'Loading...')}</p>
  const { game, report } = d
  const s = report.summary
  const players = report.players.filter((p) => !p.removed)
  const row = (k: string, v: string | number) => (
    <tr>
      <th className="py-1 pr-4 text-left font-bold">{k}</th>
      <td>{v}</td>
    </tr>
  )

  return (
    <div className="print-report mx-auto max-w-4xl bg-white p-4 text-base text-ink sm:p-8">
      <style>{`
        @media print {
          @page { size: A4; margin: 14mm; }
          body { background: white !important; }
          .no-print, canvas { display: none !important; }
          .page-break { break-before: page; }
          section { break-inside: avoid; }
        }
      `}</style>
      <div className="no-print mb-6 grid gap-2 sm:flex sm:items-center sm:justify-between">
        <Link to={`/play/reports/${id}`} className="lift flex items-center justify-center gap-2 rounded-full bg-cream px-5 py-2 text-lg font-bold shadow">
          <ArrowLeft /> {L('ফলাফলে ফিরুন', 'Back to the report')}
        </Link>
        <button className="lift flex items-center justify-center gap-2 rounded-full bg-tiger-deep px-5 py-2 text-lg font-bold text-white shadow" onClick={() => print()}>
          <Printer /> {L('প্রিন্ট বা PDF হিসেবে সংরক্ষণ', 'Print or save as PDF')}
        </button>
      </div>

      <header className="flex items-center gap-4 border-b-4 border-tiger pb-4">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="size-14" />
        <div>
          <p className="text-lg font-bold text-tiger-deep">খেলাঘর · Khelaghor</p>
          <h1 className="text-3xl font-extrabold">{game.title}</h1>
          <p className="text-ink/70">{L('লাইভ কুইজের ফলাফল', 'Live quiz report')}</p>
        </div>
      </header>

      <section className="mt-6 grid gap-6 sm:grid-cols-2">
        <table className="w-full">
          <tbody>
            {row(L('শিক্ষক', 'Instructor'), game.hostName || '-')}
            {row(L('শুরু', 'Started'), new Date(game.createdAt).toLocaleString())}
            {row(L('শেষ', 'Ended'), game.endedAt ? new Date(game.endedAt).toLocaleString() : '-')}
            {row(L('পিন', 'PIN'), game.pin)}
            {row(L('প্রশ্ন', 'Questions'), report.questions.length)}
            {row(L('সেশন আইডি', 'Session ID'), game.id)}
          </tbody>
        </table>
        <table>
          <tbody>
            {row(L('খেলোয়াড়', 'Participants'), s.players)}
            {row(L('সম্পূর্ণ', 'Completion'), pct(s.completionRate))}
            {row(L('গড় / মধ্যমা স্কোর', 'Average / median'), `${Math.round(s.avgScore)} / ${Math.round(s.medianScore)}`)}
            {row(L('সর্বোচ্চ / সর্বনিম্ন', 'Highest / lowest'), `${s.highScore} / ${s.lowScore}`)}
            {row(L('গড় নির্ভুলতা', 'Average accuracy'), pct(s.avgAccuracy))}
            {row(L('গড় উত্তর সময়', 'Average answer time'), sec(s.avgMs))}
            {s.passed !== null && row(L('পাস / ফেল', 'Passed / failed'), `${s.passed} / ${s.failed}`)}
          </tbody>
        </table>
      </section>

      <section className="mt-6 grid gap-6">
        <div>
          <h2 className="text-xl font-extrabold">{L('স্কোরের বিস্তার', 'Spread of scores')}</h2>
          <ScoreHistogram percents={players.map((p) => p.percent)} />
        </div>
        <div>
          <h2 className="text-xl font-extrabold">{L('প্রতি প্রশ্নে সঠিক %', 'Correct % per question')}</h2>
          <BarChart items={report.questions.filter((q) => q.difficulty !== 'n/a').map((q) => ({ label: `${q.q + 1}`, value: q.correctPct }))} max={100} unit="%" color="var(--color-leaf)" />
        </div>
      </section>

      {report.teams.length > 0 && (
        <section className="mt-6 overflow-x-auto" data-print-teams>
          <h2 className="text-xl font-extrabold">{L('দলের অবস্থান (সদস্যদের গড় স্কোর)', 'Team standings (average score of the members)')}</h2>
          <table className="mt-2 w-full text-left">
            <thead>
              <tr className="border-b-2 border-ink/20">
                <th className="p-1">#</th>
                <th className="p-1">{L('দল', 'Team')}</th>
                <th className="p-1">{L('সদস্য', 'Members')}</th>
                <th className="p-1">{L('গড় স্কোর', 'Average score')}</th>
                <th className="p-1">{L('খেলোয়াড়', 'Players')}</th>
              </tr>
            </thead>
            <tbody>
              {report.teams.map((t) => (
                <tr key={t.team} className="border-b border-ink/10">
                  <td className="p-1">{t.rank}</td>
                  <td className="p-1">{teamName(t.team, lang)}</td>
                  <td className="p-1">{t.members}</td>
                  <td className="p-1">{t.score}</td>
                  <td className="p-1">
                    {players
                      .filter((p) => p.team === t.team)
                      .map((p) => p.nickname)
                      .join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      <section className="mt-6 overflow-x-auto">
        <h2 className="text-xl font-extrabold">{L('র‍্যাংকিং', 'Rankings')}</h2>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="border-b-2 border-ink/20">
              <th className="p-1">#</th>
              <th className="p-1">{L('খেলোয়াড়', 'Player')}</th>
              <th className="p-1">{L('স্কোর', 'Score')}</th>
              <th className="p-1">%</th>
              <th className="p-1">{L('সঠিক', 'Right')}</th>
              <th className="p-1">{L('ভুল', 'Wrong')}</th>
              <th className="p-1">{L('বাদ', 'Missed')}</th>
              <th className="p-1">{L('গড় সময়', 'Avg time')}</th>
            </tr>
          </thead>
          <tbody>
            {players.map((p) => (
              <tr key={p.uid} className="border-b border-ink/10">
                <td className="p-1">{p.rank}</td>
                <td className="p-1">
                  {p.nickname}
                  {p.studentId && ` (${p.studentId})`}
                </td>
                <td className="p-1">{p.score}</td>
                <td className="p-1">{pct(p.percent)}</td>
                <td className="p-1">{p.correct}</td>
                <td className="p-1">{p.wrong}</td>
                <td className="p-1">{p.unanswered}</td>
                <td className="p-1">{sec(p.avgMs)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="page-break" />
      <h2 className="mt-6 text-xl font-extrabold">{L('প্রশ্ন বিশ্লেষণ', 'Question analysis')}</h2>
      {report.questions.map((q) => (
        <section key={q.q} className="mt-4 rounded-2xl border border-ink/15 p-4">
          <p className="text-ink/70">
            {L('প্রশ্ন', 'Question')} {q.q + 1} · {q.difficulty !== 'n/a' && `${pct(q.correctPct)} ${L('সঠিক', 'right')} · `}
            {L('গড় সময়', 'avg time')} {sec(q.avgMs)} · {L('উত্তর দেয়নি', 'unanswered')} {q.unanswered}
          </p>
          <h3 className="text-lg font-extrabold">{promptText(q.question)}</h3>
          {q.correctText && (
            <p>
              {L('সঠিক উত্তর', 'Right answer')}: <b>{q.correctText}</b>
            </p>
          )}
          {q.counts.length > 0 && (
            <div className="mt-3">
              <DistributionChart q={game.questions[q.q]} counts={q.counts} correct={q.correctIdx} />
            </div>
          )}
          <QuestionExtra row={q} answers={report.answers} />
          {q.commonWrong.length > 0 && (
            <p className="text-ink/70">
              {L('সাধারণ ভুল', 'Common wrong answers')}: {q.commonWrong.map((w) => `${w.text} (${w.n})`).join(', ')}
            </p>
          )}
        </section>
      ))}

      <div className="page-break" />
      <h2 className="mt-6 text-xl font-extrabold">{L('প্রত্যেকের ফলাফল', 'Individual reports')}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {players.map((p) => (
          <section key={p.uid} className="rounded-2xl border border-ink/15 p-3">
            <h3 className="text-lg font-extrabold">
              {p.rank}. {p.nickname}
            </h3>
            <p>
              {L('স্কোর', 'Score')} {p.score} / {p.max} ({pct(p.percent)}) · {L('নির্ভুলতা', 'accuracy')} {pct(p.accuracy)}
            </p>
            <p className="mt-1 flex flex-wrap gap-1">
              {report.answers
                .filter((a) => a.uid === p.uid)
                .map((a) => (
                  <span key={a.q} className={`rounded px-1.5 text-sm ${!a.answered ? 'bg-ink/10' : a.correct ? 'bg-leaf/25' : 'bg-berry/20'}`} title={a.text}>
                    {a.q + 1}
                    {!a.answered ? '–' : a.correct ? '✓' : '✗'}
                  </span>
                ))}
            </p>
          </section>
        ))}
      </div>
      <p className="mt-8 text-center text-sm text-ink/70">
        {L('তৈরি', 'Generated')} {new Date().toLocaleString()} · খেলাঘর
      </p>
    </div>
  )
}
