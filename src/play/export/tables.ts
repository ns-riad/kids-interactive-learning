/**
 * The report as tables. CSV, Excel and Google Sheets all use these, so every export shows the
 * same numbers as the report page (all worked out from the stored answers by buildReport).
 */
import { optionLabel, promptText } from '../engine/questions'
import type { Report } from '../engine/score'
import { SCORED, type QType } from '../engine/types'
import type { GameDoc } from '../firebase/api'
import { teamName } from '../engine/teams'
import { badgeText, gameBadges } from '../engine/badges'

export type Cell = string | number | boolean | null
/** `num2`: a number with two decimals (bonus marks). */
export type ColType = 'text' | 'int' | 'pct' | 'sec' | 'date' | 'num2'
export type Column = { header: string; type: ColType; width: number }
export type Table = { id: string; name: string; columns: Column[]; rows: Cell[][] }

const typeName: Record<QType, string> = {
  quiz: 'Quiz',
  multi: 'Multi-select',
  truefalse: 'True or false',
  type: 'Type answer',
  slider: 'Slider',
  order: 'Put in order',
  poll: 'Poll',
  wordcloud: 'Word cloud',
  blanks: 'Fill in the blanks',
  number: 'Number answer',
  match: 'Matching pairs',
  classify: 'Sort into groups',
  pin: 'Pin on picture',
  audio: 'Listen and answer',
  open: 'Long answer',
  expr: 'Maths answer',
  truth: 'Truth table',
  numline: 'Number line',
  code: 'Code',
  slide: 'Slide',
  rating: 'Rating',
  likert: 'Agree or disagree',
  brainstorm: 'Brainstorm',
}

/** Per-part results of a many-part question, e.g. "Blank 1: 80%; Blank 2: 40%". */
export function partsText(q: Report['questions'][number]): string {
  const t = q.question.type
  if (q.avgOff !== null) return `Average distance from the answer: ${round1(q.avgOff)}${t === 'pin' ? '% of the picture width' : ''}`
  if (!q.parts.length) return ''
  return q.parts
    .map((p, i) => {
      const label = t === 'blanks' ? `Blank ${i + 1}` : optionLabel(q.question.options[i], i)
      return `${label}: ${round1(p)}%`
    })
    .join('; ')
}

const sec = (msv: number | null) => (msv === null ? null : Math.round(msv / 100) / 10)
const date = (t: number | null) => (t ? new Date(t) : null)
const col = (header: string, type: ColType = 'text', width = 14): Column => ({ header, type, width })

export function reportTables(g: GameDoc, r: Report): Table[] {
  const s = r.summary
  const durationMs = g.endedAt && g.createdAt ? g.endedAt - g.createdAt : null
  const started = g.logs.length ? Math.min(...g.logs.map((l) => l.startedAt)) : g.createdAt
  const players = r.players.filter((p) => !p.removed)
  // Badges as the participants saw them: whole-game badges once the game is over.
  const badges = gameBadges(r, { final: g.state?.phase === 'ended', goal: g.game?.goal })
  const hasBadges = Object.values(badges).some((b) => b.length > 0)
  const hasIds = players.some((p) => p.studentId)
  const hasCustom = players.some((p) => p.custom)
  // Long answers still waiting for the teacher's mark (the column only appears while there are some).
  const hasPending = players.some((p) => p.pending > 0)
  const customName = g.game.customField || 'Extra'
  // Team mode: a Team column and a Teams sheet.
  const hasTeams = r.teams.length > 0
  const team = (t: number | undefined) => (t === undefined ? '' : teamName(t, 'en'))

  const summary: Table = {
    id: 'summary',
    name: 'Session Summary',
    columns: [col('Item', 'text', 28), col('Value', 'text', 40)],
    rows: [
      ['Session ID', g.id],
      ['Quiz', g.title],
      ['Instructor', g.hostName],
      ['Game PIN', g.pin],
      ['Mode', g.mode === 'homework' ? 'Homework (self-paced)' : 'Live'],
      ...(g.mode === 'homework' ? [['Open until', date(g.closesAt)?.toLocaleString() ?? ''] as Cell[]] : []),
      ['Started', date(started)?.toLocaleString() ?? ''],
      ['Ended', date(g.endedAt)?.toLocaleString() ?? 'Not ended'],
      ['Duration (minutes)', durationMs ? Math.round(durationMs / 600) / 100 : null],
      ['Questions played', r.questions.length],
      ['Participants', s.players],
      ['Completed all questions', s.completed],
      ['Completion rate (%)', round1(s.completionRate)],
      ['Maximum possible score', s.maxScore],
      ['Average score', round1(s.avgScore)],
      ['Median score', round1(s.medianScore)],
      ['Highest score', s.highScore],
      ['Lowest score', s.lowScore],
      ['Standard deviation', round1(s.stdDev)],
      ['Average accuracy (%)', round1(s.avgAccuracy)],
      ['Average response time (s)', sec(s.avgMs)],
      ['Pass mark (%)', g.settings.passPercent || 'None'],
      ['Passed', s.passed ?? 'n/a'],
      ['Failed', s.failed ?? 'n/a'],
      ['Scoring', g.settings.scoring === 'speed' ? 'Accuracy and speed' : 'Accuracy only'],
      ...(hasTeams
        ? ([
            ['Teams', r.teams.length],
            [
              'Winning team',
              r.teams
                .filter((t) => t.rank === 1 && t.members > 0)
                .map((t) => team(t.team))
                .join(', '),
            ],
            ['Team score', "Average of the members' scores"],
          ] as Cell[][])
        : []),
    ],
  }

  const participants: Table = {
    id: 'participants',
    name: 'Participant Results',
    columns: [
      col('Rank', 'int', 7),
      col('Player', 'text', 22),
      ...(hasIds ? [col('Student ID', 'text', 14)] : []),
      ...(hasCustom ? [col(customName, 'text', 14)] : []),
      ...(hasTeams ? [col('Team', 'text', 14)] : []),
      col('Score', 'int', 9),
      col('Max score', 'int', 10),
      col('Score %', 'pct', 9),
      col('Accuracy %', 'pct', 10),
      col('Correct', 'int', 8),
      col('Incorrect', 'int', 9),
      col('Unanswered', 'int', 11),
      ...(hasPending ? [col('To mark', 'int', 8)] : []),
      col('Avg time (s)', 'sec', 11),
      col('Total time (s)', 'sec', 12),
      col('Completed', 'text', 10),
      col('Passed', 'text', 8),
      col('Best streak', 'int', 10),
      ...(hasBadges ? [col('Badges', 'text', 34)] : []),
      col('Joined', 'date', 18),
      col('Last answer', 'date', 18),
    ],
    rows: players.map((p) => [
      p.rank,
      p.nickname,
      ...(hasIds ? [p.studentId] : []),
      ...(hasCustom ? [p.custom] : []),
      ...(hasTeams ? [team(p.team)] : []),
      p.score,
      p.max,
      round1(p.percent),
      round1(p.accuracy),
      p.correct,
      p.wrong,
      p.unanswered,
      ...(hasPending ? [p.pending] : []),
      sec(p.avgMs),
      sec(p.totalMs),
      p.completed ? 'Yes' : 'No',
      p.passed === null ? '' : p.passed ? 'Yes' : 'No',
      p.streak,
      ...(hasBadges ? [(badges[p.uid] ?? []).map(badgeText).join('; ')] : []),
      date(p.joinedAt)?.toLocaleString() ?? '',
      date(p.lastAt)?.toLocaleString() ?? '',
    ]),
  }

  const questions: Table = {
    id: 'questions',
    name: 'Question Analysis',
    columns: [
      col('No.', 'int', 5),
      col('Question', 'text', 40),
      col('Type', 'text', 13),
      col('Correct answer', 'text', 24),
      col('Answered', 'int', 9),
      col('Correct %', 'pct', 10),
      col('Incorrect %', 'pct', 11),
      col('Unanswered %', 'pct', 12),
      col('Avg time (s)', 'sec', 11),
      col('Fastest (s)', 'sec', 10),
      col('Slowest (s)', 'sec', 10),
      col('Difficulty', 'text', 10),
      col('Common wrong answers', 'text', 30),
      col('Points awarded', 'int', 12),
      col('Full / part / no credit', 'text', 18),
      col('Right per part', 'text', 30),
      col('Source lesson', 'text', 16),
    ],
    rows: r.questions
      .filter((q) => q.question.type !== 'slide')
      .map((q) => [
        q.q + 1,
        promptText(q.question),
        typeName[q.question.type],
        q.correctText,
        q.answered,
        SCORED[q.question.type] ? round1(q.correctPct) : null,
        SCORED[q.question.type] ? round1(q.wrongPct) : null,
        round1(q.unansweredPct),
        sec(q.avgMs),
        sec(q.minMs),
        sec(q.maxMs),
        q.difficulty,
        q.commonWrong.map((w) => `${w.text} (${w.n})`).join('; '),
        q.pointsAwarded,
        `${q.partial.full} / ${q.partial.part} / ${q.partial.none}`,
        partsText(q),
        q.question.source?.lessonId ?? '',
      ]),
  }

  const nick = new Map(r.players.map((p) => [p.uid, p.nickname]))
  const responses: Table = {
    id: 'responses',
    name: 'Individual Responses',
    columns: [
      col('Player', 'text', 22),
      col('Question no.', 'int', 11),
      col('Question', 'text', 36),
      col('Answer', 'text', 26),
      col('Correct', 'text', 8),
      col('Credit %', 'pct', 9),
      col('Points', 'int', 8),
      col('Streak bonus', 'int', 11),
      col('Time (s)', 'sec', 9),
    ],
    rows: r.answers
      .filter((a) => players.some((p) => p.uid === a.uid))
      .map((a) => {
        const q = r.questions.find((x) => x.q === a.q)?.question ?? g.questions[a.q]
        return [
          nick.get(a.uid) ?? a.uid,
          a.q + 1,
          promptText(q),
          a.answered ? a.text : '(no answer)',
          !SCORED[q.type] ? '' : a.pending ? 'To mark' : a.fraction > 0 && a.fraction < 1 && q.type === 'open' ? 'Partly' : a.correct ? 'Yes' : 'No',
          round1(a.fraction * 100),
          a.points,
          a.streakBonus,
          sec(a.ms),
        ]
      }),
  }

  const leaderboard: Table = {
    id: 'leaderboard',
    name: 'Leaderboard',
    columns: [col('Rank', 'int', 7), col('Player', 'text', 24), col('Score', 'int', 10), col('Correct', 'int', 9), col('Accuracy %', 'pct', 11)],
    rows: players.map((p) => [p.rank, p.nickname, p.score, p.correct, round1(p.accuracy)]),
  }

  const distribution: Table = {
    id: 'distribution',
    name: 'Answer Distribution',
    columns: [col('No.', 'int', 5), col('Question', 'text', 36), col('Option', 'text', 26), col('Right answer', 'text', 12), col('Chosen by', 'int', 10), col('Share %', 'pct', 9)],
    rows: r.questions.flatMap((q) => {
      if (!q.counts.length) return []
      const labels = q.question.type === 'truefalse' ? ['True', 'False'] : q.question.options.map((o, i) => optionLabel(o, i))
      return labels.map((label, i) => [
        q.q + 1,
        promptText(q.question),
        label,
        q.correctIdx.includes(i) ? 'Yes' : '',
        q.counts[i] ?? 0,
        q.answered ? round1(((q.counts[i] ?? 0) / q.answered) * 100) : 0,
      ])
    }),
  }

  const insights: Table = {
    id: 'insights',
    name: 'Learning Insights',
    columns: [col('Insight', 'text', 28), col('Detail', 'text', 70)],
    rows: insightRows(r, g),
  }

  const teams: Table = {
    id: 'teams',
    name: 'Teams',
    columns: [
      col('Rank', 'int', 7),
      col('Team', 'text', 16),
      col('Members', 'int', 9),
      col('Team score (average)', 'int', 20),
      col('Total of members', 'int', 16),
      col('Accuracy %', 'pct', 11),
      col('Players', 'text', 50),
    ],
    rows: r.teams.map((t) => [
      t.rank,
      team(t.team),
      t.members,
      t.score,
      t.total,
      round1(t.accuracy),
      players
        .filter((p) => p.team === t.team)
        .map((p) => p.nickname)
        .join(', '),
    ]),
  }

  return [summary, participants, questions, responses, leaderboard, ...(hasTeams ? [teams] : []), distribution, insights]
}

const round1 = (x: number) => Math.round(x * 10) / 10

/** Plain-language findings, all taken from the data. */
function insightRows(r: Report, g: GameDoc): Cell[][] {
  const out: Cell[][] = []
  const scored = r.questions.filter((q) => SCORED[q.question.type] && q.answered > 0)
  const hard = [...scored]
    .sort((a, b) => a.correctPct - b.correctPct)
    .slice(0, 3)
    .filter((q) => q.correctPct < 60)
  const easy = [...scored]
    .sort((a, b) => b.correctPct - a.correctPct)
    .slice(0, 3)
    .filter((q) => q.correctPct >= 80)
  for (const q of hard)
    out.push([`Needs review: question ${q.q + 1}`, `${round1(q.correctPct)}% right. "${promptText(q.question)}"${q.commonWrong[0] ? `. Most common wrong answer: ${q.commonWrong[0].text}` : ''}`])
  for (const q of easy) out.push([`Well understood: question ${q.q + 1}`, `${round1(q.correctPct)}% right. "${promptText(q.question)}"`])
  const mark = g.settings.passPercent || 50
  const support = r.players.filter((p) => !p.removed && p.percent < mark)
  if (support.length) out.push([`Below ${mark}%`, support.map((p) => `${p.nickname} (${round1(p.percent)}%)`).join(', ')])
  const missed = r.players.filter((p) => !p.removed && p.unanswered > 0)
  if (missed.length) out.push(['Missed questions', missed.map((p) => `${p.nickname} (${p.unanswered})`).join(', ')])
  const toMark = r.questions.filter((q) => q.pending > 0)
  if (toMark.length) out.push(['Long answers to mark', toMark.map((q) => `question ${q.q + 1} (${q.pending})`).join(', ')])
  if (r.summary.avgMs !== null) out.push(['Average answer time', `${sec(r.summary.avgMs)} seconds`])
  if (!out.length) out.push(['No findings yet', 'Play some questions to see insights.'])
  return out
}
