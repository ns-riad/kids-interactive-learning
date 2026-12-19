import { motion, useReducedMotion } from 'framer-motion'
import { Calendar, CloudOff, EyeOff, Flag, LoaderCircle, Medal, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { BoardControls } from '../components/leaderboards/BoardNavigation'
import { Page } from '../components/Page'
import { classTitle } from '../content/curriculum/subjects'
import { countries, districts } from '../content/site/places'
import { useT } from '../i18n/useT'
import { studentCode } from '../lib/analytics/studentCode'
import { bandOf, myScore as scoreOf, PROVISIONAL, rankOn, START, type BoardDoc, type Mine } from '../lib/analytics/boardMath'
import { TIERS } from '../content/achievements'
import { useProfile } from '../lib/progress/ProgressContext'
import type { AvatarId } from '../lib/progress/ProgressStore'
import type { ClassNo } from '../content/curriculum/types'
import { importOrReload } from '../lib/newVersion'
import { GAMES } from '../thinking/ladder'
import type { Bi } from '../lib/types'

type Cat = { id: string; title: Bi; unit: 'xp' | 'stars' | 'points' | 'rating' }
const PERIODS: { id: string; title: Bi }[] = [
  { id: 'week', title: { bn: 'এই সপ্তাহ', en: 'Week' } },
  { id: 'month', title: { bn: 'এই মাস', en: 'Month' } },
  { id: 'all', title: { bn: 'সব সময়', en: 'All time' } },
]
const MEDALS = ['#f5b301', '#9aa6b2', '#c77b3f']

const cloud = () => importOrReload(() => import('../lib/analytics/boardsCloud'))

/**
 * Leaderboards for children: the top 20 and the learner's own place, by week, month or all time, for
 * everyone, their country or their district, overall or by class, subject, Creative zone game or live
 * quiz. Nickname and picture only. Updated once a night by the daily job.
 * Rating mode shows all-time ratings (like chess ratings) once a learner has played enough questions.
 */
export function Leaderboards() {
  const { L, pick, N, lang } = useT()
  const reduce = useReducedMotion()
  const profile = useProfile()
  const [params, setParams] = useSearchParams()
  const classNo = profile?.classNo ?? 1
  const cats: Cat[] = [
    { id: 'xp', title: { bn: 'সব মিলিয়ে', en: 'Overall' }, unit: 'xp' },
    { id: `class${classNo}`, title: { bn: `আমার শ্রেণি (${classTitle(classNo as ClassNo).bn})`, en: `My class (${classTitle(classNo as ClassNo).en})` }, unit: 'xp' },
    { id: 'bangla', title: { bn: 'বাংলা', en: 'Bangla' }, unit: 'xp' },
    { id: 'english', title: { bn: 'ইংরেজি', en: 'English' }, unit: 'xp' },
    { id: 'math', title: { bn: 'গণিত', en: 'Math' }, unit: 'xp' },
    { id: 'science', title: { bn: 'বিজ্ঞান', en: 'Science' }, unit: 'xp' },
    { id: 'bgs', title: { bn: 'বিশ্বপরিচয়', en: 'Global Studies' }, unit: 'xp' },
    { id: 'religion', title: { bn: 'ধর্ম', en: 'Religion' }, unit: 'xp' },
    ...GAMES.map((g): Cat => ({ id: `game-${g.id}`, title: g.title, unit: 'stars' })),
    { id: 'live', title: { bn: 'লাইভ কুইজ', en: 'Live quiz' }, unit: 'points' },
  ]
  const ratingCats: Cat[] = [
    { id: 'rating-quiz', title: { bn: 'সব প্রশ্ন', en: 'All questions' }, unit: 'rating' },
    { id: 'rating-bangla', title: { bn: 'বাংলা', en: 'Bangla' }, unit: 'rating' },
    { id: 'rating-english', title: { bn: 'ইংরেজি', en: 'English' }, unit: 'rating' },
    { id: 'rating-math', title: { bn: 'গণিত', en: 'Math' }, unit: 'rating' },
    { id: 'rating-science', title: { bn: 'বিজ্ঞান', en: 'Science' }, unit: 'rating' },
    { id: 'rating-bgs', title: { bn: 'বিশ্বপরিচয়', en: 'Global Studies' }, unit: 'rating' },
    { id: 'rating-religion', title: { bn: 'ধর্ম', en: 'Religion' }, unit: 'rating' },
    ...GAMES.map((g): Cat => ({ id: `rating-game-${g.id}`, title: g.title, unit: 'rating' })),
  ]
  const rating = params.get('mode') === 'rating'
  const shown = rating ? ratingCats : cats
  const cat = shown.find((c) => c.id === params.get('cat')) ?? shown[0]
  const period = rating ? 'all' : (PERIODS.find((p) => p.id === params.get('period'))?.id ?? 'week')
  const country = profile?.country ?? 'BD'
  const district = country === 'BD' ? profile?.district : undefined
  const scopes = [
    { id: 'all', title: { bn: 'সবাই', en: 'Everyone' } },
    { id: `c-${country.replace(/[^A-Za-z0-9]+/g, '_')}`, title: countries.find((c) => c.code === country)?.name ?? { bn: country, en: country } },
    ...(district ? [{ id: `d-${district.replace(/[^A-Za-z0-9]+/g, '_')}`, title: districts.find((d) => d.en === district) ?? { bn: district, en: district } }] : []),
  ]
  const scope = scopes.find((s) => s.id === params.get('scope'))?.id ?? 'all'
  // Each change starts from the address bar, not the last render, so two quick taps never undo each other.
  const update = (change: (p: URLSearchParams) => void) => {
    const p = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
    change(p)
    setParams(p, { replace: true })
  }
  const set = (k: string, v: string) => update((p) => p.set(k, v))
  // One switch for when: a period of points, or the all-time rating (which has its own boards).
  const setView = (v: string) =>
    update((p) => {
      if ((v === 'rating') !== (p.get('mode') === 'rating')) p.delete('cat')
      if (v === 'rating') p.set('mode', 'rating')
      else {
        p.delete('mode')
        p.set('period', v)
      }
    })

  const [state, setState] = useState<{ key: string; board: BoardDoc | null; mine: Mine | null } | { key: string; error: true } | null>(null)
  const want = `${period}_${scope}`
  useEffect(() => {
    let live = true
    cloud()
      .then((c) => Promise.all([c.loadBoard(period, scope), profile ? c.loadMine(profile.id).catch(() => null) : null]))
      .then(([board, mine]) => live && setState({ key: want, board, mine }))
      .catch(() => live && setState({ key: want, error: true }))
    return () => {
      live = false
    }
  }, [want, period, scope, profile])

  const loading = !state || state.key !== want
  const board = state && 'board' in state ? state.board : null
  const b = board?.boards[cat.id]
  const unit = (n: number) =>
    cat.unit === 'rating' ? N(n) : cat.unit === 'xp' ? `${N(n)} XP` : cat.unit === 'stars' ? L(`${N(n)} তারা`, `${n} ${n === 1 ? 'star' : 'stars'}`) : L(`${N(n)} পয়েন্ট`, `${n} points`)
  const me = profile ? studentCode(profile.id) : null
  const mine = state && 'mine' in state ? state.mine : null
  // Only the site owner hides a name; a grown-up's request waits for the owner's decision.
  const hidden = !!mine?.adminHidden
  const myScore = board && profile ? scoreOf(mine, period, board.key, cat.id, profile.classNo) : 0
  const myRank = b && myScore > 0 ? rankOn(b.ladder, myScore) : null
  const myRating = rating ? mine?.ratings?.[cat.id.slice(7)] : undefined
  const toGo = PROVISIONAL - (myRating?.n ?? 0)
  const band = (r: number) => {
    const t = TIERS[bandOf(r)]
    return (
      <span className="ml-1 inline-block rounded-full px-2 py-0.5 align-middle text-sm font-bold" style={{ background: t.ring, color: '#1f2937' }}>
        {pick(t.name)}
      </span>
    )
  }

  const since = (() => {
    if (!board) return ''
    if (board.period === 'week')
      return L(
        `${new Date(board.key + 'T00:00:00Z').toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', timeZone: 'UTC' })} থেকে শুরু হওয়া সপ্তাহ`,
        `Week starting ${new Date(board.key + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })}`,
      )
    if (board.period === 'month') return new Date(board.key + '-01T00:00:00Z').toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    return L('শুরু থেকে আজ পর্যন্ত', 'Since the start')
  })()
  const updated = board?.date ? new Date(board.date + 'T00:00:00Z').toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }) : null

  return (
    <Page title={L('লিডারবোর্ড', 'Leaderboards')} backTo="/">
      <BoardControls
        views={[...PERIODS, { id: 'rating', title: { bn: 'রেটিং', en: 'Rating' } }]}
        view={rating ? 'rating' : period}
        onView={setView}
        categories={shown}
        cat={cat.id}
        onCat={(id) => set('cat', id)}
        scopes={scopes}
        scope={scope}
        onScope={(id) => set('scope', id)}
      />

      {loading ? (
        <LoaderCircle className="mx-auto mt-10 animate-spin text-grape" size={36} />
      ) : state && 'error' in state ? (
        <div className="mx-auto mt-6 max-w-md rounded-[2rem] bg-white p-6 text-center shadow">
          <CloudOff className="mx-auto text-berry" size={36} />
          <p className="mt-2 text-xl font-bold">{L('লিডারবোর্ড দেখতে ইন্টারনেট লাগবে।', 'The leaderboards need the internet.')}</p>
        </div>
      ) : (
        <>
          {profile && (
            <section className="mt-3 flex items-center gap-3 rounded-[2rem] bg-gradient-to-r from-grape to-sky p-4 text-white shadow-lg">
              <Avatar profile={profile} size={52} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xl font-extrabold">{profile.name || L('তুমি', 'You')}</p>
                <p className="text-lg">
                  {hidden ? (
                    <span className="inline-flex items-center gap-1">
                      <EyeOff size={18} /> {L('তোমার নাম লিডারবোর্ডে দেখানো হয় না।', 'Your name is not shown on the leaderboards.')}
                    </span>
                  ) : rating && toGo > 0 ? (
                    L(`আর ${N(toGo)}টি প্রশ্ন বা ধাপ খেললেই তোমার রেটিং তৈরি হবে।`, `Play ${toGo} more ${toGo === 1 ? 'question or level' : 'questions or levels'} to get your rating.`)
                  ) : myRank ? (
                    <>
                      {L(
                        `${N(b?.total ?? 0)} জনের মধ্যে ${b?.exact ? '' : 'প্রায় '}${N(myRank)} নম্বরে · ${rating ? 'রেটিং ' : ''}${unit(myScore)}`,
                        `Place ${b?.exact ? '' : 'about '}${myRank} of ${b?.total ?? 0} · ${rating ? 'rating ' : ''}${unit(myScore)}`,
                      )}
                      {rating && band(myScore)}
                    </>
                  ) : rating && myRating ? (
                    <>
                      {L(`তোমার রেটিং ${N(Math.round(myRating.r))}, কাল লিডারবোর্ডে দেখা যাবে।`, `Your rating is ${Math.round(myRating.r)}; see your place here tomorrow.`)}
                      {band(myRating.r)}
                    </>
                  ) : (
                    L('এখনো পয়েন্ট নেই। একটি কুইজ বা খেলা শেষ করো, কাল এখানে দেখা যাবে!', 'No points yet. Finish a quiz or a game and see yourself here tomorrow!')
                  )}
                </p>
              </div>
              {myRank && myRank <= 3 && !hidden && <Medal size={40} style={{ color: MEDALS[myRank - 1] }} />}
            </section>
          )}

          <section className="mt-3 rounded-[2rem] bg-white p-4 shadow">
            <h2 className="flex items-center gap-2 text-2xl font-extrabold">
              <Trophy className="text-sun" /> {pick(cat.title)}
            </h2>
            <p className="flex items-center gap-1 text-base text-ink/60">
              <Calendar size={16} /> {rating ? L('সব সময়', 'All time') : since}
            </p>
            {!b ? (
              <p className="py-8 text-center text-xl text-ink/60">{L('এখানে এখনো কেউ নেই। প্রথম হও তুমিই!', 'Nobody here yet. You could be the first!')}</p>
            ) : (
              <ol className="mt-3 flex flex-col gap-2">
                {b.top.map((e, i) => {
                  const isMe = e.k === me && !hidden
                  return (
                    <motion.li
                      key={`${e.k}-${i}`}
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i, 10) * 0.03 }}
                      className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${isMe ? 'bg-sun/30 ring-2 ring-sun' : i < 3 ? 'bg-cream' : 'bg-cream/50'}`}
                    >
                      <span className="flex w-10 shrink-0 justify-center text-xl font-extrabold tabular-nums">
                        {e.rank <= 3 ? <Medal size={30} style={{ color: MEDALS[e.rank - 1] }} aria-label={N(e.rank)} /> : N(e.rank)}
                      </span>
                      <Avatar profile={{ avatar: e.a as AvatarId, color: e.c }} size={40} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xl font-bold">
                          {e.n || L('শিক্ষার্থী', 'Learner')}
                          {isMe && <span className="ml-1 text-base text-ink/60">({L('তুমি', 'you')})</span>}
                        </span>
                        <span className="block text-sm text-ink/60">{pick(classTitle(e.cl as ClassNo))}</span>
                      </span>
                      <span className="shrink-0 text-lg font-extrabold whitespace-nowrap tabular-nums">
                        {unit(e.s)}
                        {rating && <span className="hidden sm:inline">{band(e.s)}</span>}
                        {rating && (
                          <span className="ml-1.5 inline-block size-3 rounded-full align-middle sm:hidden" style={{ background: TIERS[bandOf(e.s)].color }} title={pick(TIERS[bandOf(e.s)].name)} />
                        )}
                      </span>
                    </motion.li>
                  )
                })}
              </ol>
            )}
          </section>

          <footer className="mt-5 flex flex-col gap-2.5 border-t border-ink/10 pt-4 text-sm text-ink/70">
            {period === 'week' && (
              <div className="flex items-start gap-2.5 rounded-2xl bg-sun/15 px-3.5 py-2.5">
                <Flag className="mt-0.5 shrink-0 text-berry" size={18} />
                <p className="leading-relaxed">
                  <b className="text-ink">{L('সাপ্তাহিক চ্যালেঞ্জ:', 'Weekly challenge:')}</b>{' '}
                  {L(
                    'রবিবার রাতের হিসাবে প্রতিটি শ্রেণির প্রথম ১০ জন একটি পদক পাবে। পদকগুলো অর্জন পাতার পদক অংশে থাকবে।',
                    'the top 10 of each class by Sunday night win a medal. Find your medals under Achievements.',
                  )}{' '}
                  {cat.id !== `class${classNo}` && (
                    <button onClick={() => set('cat', `class${classNo}`)} className="font-bold text-grape underline underline-offset-4">
                      {L('আমার শ্রেণির বোর্ড', 'My class board')}
                    </button>
                  )}
                </p>
              </div>
            )}
            {rating && (
              <p className="rounded-2xl bg-white/70 px-3.5 py-2.5 leading-relaxed">
                {L(
                  `দাবার মতো রেটিং: সবাই ${N(START)} থেকে শুরু করে, কঠিন প্রশ্নে ঠিক উত্তর দিলে বেশি বাড়ে। ${N(PROVISIONAL)}টি প্রশ্ন বা ধাপ খেলার পর বোর্ডে ওঠে।`,
                  `Like chess ratings: everyone starts at ${START}, and a right answer to a hard question counts more. A rating joins the board after ${PROVISIONAL} questions or levels.`,
                )}
              </p>
            )}
            <p className="text-center text-ink/60">
              {L('প্রতি রাতে একবার হালনাগাদ হয়', 'Updated once every night')}
              {updated ? L(` (শেষ হিসাব: ${updated})`, ` (last counted: ${updated})`) : ''}. {L('শুধু ডাকনাম আর ছবি দেখানো হয়।', 'Only nicknames and pictures are shown.')}
            </p>
          </footer>
        </>
      )}
    </Page>
  )
}
