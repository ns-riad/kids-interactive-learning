import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUp, BookOpen, ChevronRight, CloudOff, Flame, FlaskConical, GraduationCap, Info, ListOrdered, LoaderCircle, MapPin, Medal, Puzzle, Radio } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { TIERS } from '../../content/achievements'
import { classTitle } from '../../content/curriculum/subjects'
import type { ClassNo } from '../../content/curriculum/types'
import { countries, districts } from '../../content/site/places'
import { useT } from '../../i18n/useT'
import { importOrReload } from '../../lib/newVersion'
import { useProfile, useProgress, useStore } from '../../lib/progress/ProgressContext'
import type { AvatarId } from '../../lib/progress/ProgressStore'
import { branchWeights, leagueOf } from '../../lib/rating/engine.mjs'
import { entryFor } from '../../lib/rating/live'
import type { LiveEntry } from '../../lib/rating/learner'
import type { BoardFilter, Row, SortKey } from '../../lib/rating/liveCloud'
import type { Bi } from '../../lib/types'
import { Avatar } from '../Avatar'
import { Menu } from './BoardNavigation'

const cloud = () => importOrReload(() => import('../../lib/rating/liveCloud'))
const MEDALS = ['#f5b301', '#9aa6b2', '#c77b3f']
const SIZE = 50

const SORT_TITLES: Record<SortKey, Bi> = {
  rating: { bn: 'রেটিং', en: 'Rating' },
  tb: { bn: 'পাঠ্যবই', en: 'Textbook' },
  cz: { bn: 'সৃজনশীল জগৎ', en: 'Creative zone' },
  sp: { bn: 'বিজ্ঞান ল্যাব', en: 'Science lab' },
  stars: { bn: 'তারা', en: 'Stars' },
  xp: { bn: 'পয়েন্ট (XP)', en: 'XP' },
  streak: { bn: 'টানা দিন', en: 'Streak' },
  medals: { bn: 'পদক', en: 'Medals' },
  quizzes: { bn: 'কুইজ', en: 'Quizzes' },
}

/** Short column heads for the desktop table, so the learner's name has room; the full title is the tooltip. */
const SHORT_HEADS: Partial<Record<SortKey, Bi>> = {
  cz: { bn: 'সৃজনশীল', en: 'Creative' },
  sp: { bn: 'বিজ্ঞান', en: 'Science' },
  streak: { bn: 'টানা', en: 'Streak' },
}

/** An entry's value for a sort; Science lab points of entries sent before the `sp` field are in the model. */
const valueOf = (e: LiveEntry, k: SortKey) => (k === 'sp' ? (e.sp ?? e.m?.sp ?? 0) : e[k])

/** The class in a word for the table: "Pre" for Pre-School, otherwise just the number. */
const classShort = (cl: number, L: (bn: string, en: string) => string, N: (n: number) => string) => (cl === 0 ? L('প্রাক', 'Pre') : N(cl))

/** A league chip: the medal colour of a rating band. */
function League({ rating, compact = false }: { rating: number; compact?: boolean }) {
  const { pick } = useT()
  const t = TIERS[leagueOf(rating)]
  if (compact) return <span className="inline-block size-3 shrink-0 rounded-full align-middle" style={{ background: t.color }} title={pick(t.name)} aria-label={pick(t.name)} />
  return (
    <span className="inline-block rounded-full px-2 py-0.5 align-middle text-sm font-bold whitespace-nowrap" style={{ background: t.ring, color: '#1f2937' }}>
      {pick(t.name)}
    </span>
  )
}

function Change({ now, start }: { now: number; start: number }) {
  const { N, L } = useT()
  const d = now - start
  if (!d) return <span className="text-ink/40">0</span>
  const up = d > 0
  return (
    <span className={`inline-flex items-center gap-0.5 font-bold tabular-nums ${up ? 'text-emerald-700' : 'text-berry'}`} title={L('আজকের পরিবর্তন', 'Change today')}>
      {up ? <ArrowUp size={14} aria-hidden /> : <ArrowDown size={14} aria-hidden />}
      {N(Math.abs(d))}
    </span>
  )
}

/**
 * The live leaderboard: every learner's Khelaghor Learning Rating, updated the moment anyone plays. Filter by
 * class and place, sort by the rating or any of its parts. The learner's own card is worked out on the device,
 * so it moves straight after an answer, even before the board catches up.
 */
export function LiveBoard({ params, set }: { params: URLSearchParams; set: (k: string, v: string | null) => void }) {
  const { L, pick, N } = useT()
  const reduce = useReducedMotion()
  const store = useStore()
  const data = useProgress()
  const profile = useProfile()
  const myClass = profile?.classNo ?? null
  const country = profile?.country ?? 'BD'
  const district = country === 'BD' ? profile?.district : undefined

  const clParam = params.get('class')
  // One board for every class by default, with the class in its own column; or one class.
  const cl = clParam && clParam !== 'all' ? Number(clParam) : null
  const sort = ((params.get('sort') as SortKey) || 'rating') as SortKey
  const where = params.get('where') ?? 'all'
  const filter: BoardFilter = useMemo(
    () => ({ cl: Number.isInteger(cl) ? cl : null, co: where === 'country' ? country : null, di: where === 'district' && district ? district : null, sort }),
    [cl, where, country, district, sort],
  )
  const key = JSON.stringify(filter)

  const mine = useMemo(() => (profile ? entryFor(store, profile.id) : null), [store, profile, data]) // eslint-disable-line react-hooks/exhaustive-deps
  const [board, setBoard] = useState<{ key: string; rows: Row[] } | { key: string; error: true } | null>(null)
  useEffect(() => {
    let stop = () => {}
    let live = true
    cloud()
      .then((c) => {
        if (!live) return
        stop = c.watchBoard(
          filter,
          SIZE,
          (rows) => live && setBoard({ key, rows }),
          () => live && setBoard({ key, error: true }),
        )
      })
      .catch(() => live && setBoard({ key, error: true }))
    return () => {
      live = false
      stop()
    }
  }, [key, filter])

  // The learner's own place on this board, from their own value (two count reads, again when it changes).
  const myValue = mine ? valueOf(mine, sort) : 0
  // The Science lab board holds Class 3 to 5 only.
  const onThisBoard = !!mine && (sort !== 'sp' || branchWeights(mine.cl).s > 0) && (filter.cl == null || filter.cl === mine.cl) && (!filter.di || filter.di === mine.di) && (!filter.co || filter.co === mine.co)
  const [place, setPlace] = useState<{ key: string; place: number; total: number } | null>(null)
  useEffect(() => {
    if (!onThisBoard || !myValue) return
    let live = true
    const t = setTimeout(() => {
      cloud()
        .then((c) => c.placeOn(filter, myValue))
        .then((p) => live && setPlace({ key: `${key}:${myValue}`, ...p }))
        .catch(() => {})
    }, 400)
    return () => {
      live = false
      clearTimeout(t)
    }
  }, [key, filter, myValue, onThisBoard])

  const rows = board && 'rows' in board && board.key === key ? board.rows : null
  const loading = !board || board.key !== key
  const myCode = mine?.k
  const myRow = rows?.findIndex((r) => r.k === myCode) ?? -1
  const myPlace = myRow >= 0 ? myRow + 1 : place?.key === `${key}:${myValue}` ? place.place : null
  const w = branchWeights(profile?.classNo ?? 1)
  const pctOf = (x: number) => Math.round(x * 100)

  const classOptions = [{ id: 'all', title: { bn: 'সব শ্রেণি', en: 'All classes' } }, ...([0, 1, 2, 3, 4, 5] as ClassNo[]).map((c) => ({ id: String(c), title: classTitle(c) }))]
  const whereOptions = [
    { id: 'all', title: { bn: 'সবাই', en: 'Everyone' } },
    { id: 'country', title: countries.find((c) => c.code === country)?.name ?? { bn: country, en: country } },
    ...(district ? [{ id: 'district', title: districts.find((d) => d.en === district) ?? { bn: district, en: district } }] : []),
  ]
  const sortOptions = (Object.keys(SORT_TITLES) as SortKey[]).map((id) => ({ id, title: SORT_TITLES[id] }))
  const fmt = (k: SortKey, v: number) => (k === 'streak' ? L(`${N(v)} দিন`, `${v} ${v === 1 ? 'day' : 'days'}`) : N(v))

  return (
    <>
      {profile && mine && (
        <section className="mt-3 rounded-[2rem] bg-gradient-to-r from-grape to-sky p-4 text-white shadow-lg">
          <div className="flex items-center gap-3">
            <Avatar profile={profile} size={52} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xl font-extrabold">{profile.name || L('তুমি', 'You')}</p>
              <p className="text-base text-white/85">
                {myPlace
                  ? L(`${N(myPlace)} নম্বরে${place?.total ? ` · ${N(place.total)} জনের মধ্যে` : ''}`, `Place ${myPlace}${place?.total ? ` of ${place.total}` : ''}`)
                  : L('খেলতে থাকো, বোর্ডে উঠে যাবে!', 'Keep playing to climb the board!')}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <motion.p key={mine.rating} initial={reduce ? false : { scale: 1.25 }} animate={{ scale: 1 }} className="text-3xl leading-none font-extrabold tabular-nums">
                {N(mine.rating)}
              </motion.p>
              <p className="mt-1 flex items-center justify-end gap-1.5 text-sm">
                <span className="rounded-full bg-white/90 px-1.5 py-0.5">
                  <Change now={mine.rating} start={mine.d0} />
                </span>
                <League rating={mine.rating} />
              </p>
            </div>
            {myPlace && myPlace <= 3 && <Medal size={36} className="shrink-0" style={{ color: MEDALS[myPlace - 1] }} />}
          </div>
          <div className={`mt-2.5 grid gap-1.5 text-sm sm:mt-3 sm:gap-2 ${w.s > 0 ? 'grid-cols-3' : 'grid-cols-2'}`}>
            <Part
              icon={<BookOpen size={15} className="shrink-0" />}
              shortTitle={L(`বই · ${N(pctOf(w.t))}%`, `Book · ${pctOf(w.t)}%`)}
              title={L(`পাঠ্যবই · ${N(pctOf(w.t))}%`, `Textbook · ${pctOf(w.t)}%`)}
              value={N(mine.tb)}
            />
            <Part
              icon={<Puzzle size={15} className="shrink-0" />}
              shortTitle={L(`সৃজনশীল · ${N(pctOf(w.c))}%`, `Creative · ${pctOf(w.c)}%`)}
              title={L(`সৃজনশীল জগৎ · ${N(pctOf(w.c))}%`, `Creative zone · ${pctOf(w.c)}%`)}
              value={N(mine.cz)}
            />
            {w.s > 0 && (
              <Part
                icon={<FlaskConical size={15} className="shrink-0" />}
                shortTitle={L(`বিজ্ঞান · ${N(pctOf(w.s))}%`, `Science · ${pctOf(w.s)}%`)}
                title={L(`বিজ্ঞান ল্যাব · ${N(pctOf(w.s))}%`, `Science lab · ${pctOf(w.s)}%`)}
                value={N(valueOf(mine, 'sp'))}
              />
            )}
          </div>
        </section>
      )}

      <div className="board-controls mt-3 grid grid-cols-2 gap-2 rounded-[1.75rem] bg-white p-2 shadow sm:grid-cols-3 [&>label:last-child]:col-span-2 sm:[&>label:last-child]:col-span-1">
        <Menu
          icon={<GraduationCap size={18} className="text-grape" />}
          label={L('শ্রেণি', 'Class')}
          name="live-class"
          value={filter.cl == null ? 'all' : String(filter.cl)}
          options={classOptions}
          onChange={(v) => set('class', v)}
          pick={pick}
        />
        <Menu
          icon={<MapPin size={18} className="text-berry" />}
          label={L('কোথায়', 'Where')}
          name="live-where"
          value={where}
          options={whereOptions}
          onChange={(v) => set('where', v === 'all' ? null : v)}
          pick={pick}
        />
        <Menu
          icon={<ListOrdered size={18} className="text-sun" />}
          label={L('কী দিয়ে সাজাবো', 'Sort by')}
          name="live-sort"
          value={sort}
          options={sortOptions}
          onChange={(v) => set('sort', v === 'rating' ? null : v)}
          pick={pick}
        />
      </div>
      {myClass !== null && filter.cl !== myClass && (
        <button onClick={() => set('class', String(myClass))} className="lift mt-2 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-sm font-bold text-grape shadow">
          <GraduationCap size={16} /> {L('আমার শ্রেণির বোর্ড', 'My class board')}
        </button>
      )}

      <section className="mt-3 rounded-[2rem] bg-white p-3 shadow sm:p-4">
        <h2 className="flex items-center gap-2 text-xl font-extrabold sm:text-2xl">
          <Radio className="text-emerald-600" size={22} aria-hidden />
          {L('লাইভ রেটিং', 'Live rating')}
          <span className="relative ml-1 flex size-2.5" aria-hidden>
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
          </span>
          <span className="ml-auto text-sm font-bold text-ink/60">{pick(SORT_TITLES[sort])}</span>
        </h2>
        {loading ? (
          <LoaderCircle className="mx-auto my-8 animate-spin text-grape" size={36} />
        ) : !rows ? (
          <div className="py-6 text-center">
            <CloudOff className="mx-auto text-berry" size={32} />
            <p className="mt-2 text-lg font-bold">{L('লিডারবোর্ড দেখতে ইন্টারনেট লাগবে।', 'The leaderboard needs the internet.')}</p>
          </div>
        ) : rows.length === 0 ? (
          <p className="py-8 text-center text-xl text-ink/60">
            {sort === 'sp' && filter.cl != null && branchWeights(filter.cl).s === 0
              ? L('বিজ্ঞান ল্যাব রেটিংয়ে গোনা হয় তৃতীয় থেকে পঞ্চম শ্রেণিতে।', 'The Science lab counts in the rating from Class 3 to Class 5.')
              : L('এখানে এখনো কেউ নেই। প্রথম হও তুমিই!', 'Nobody here yet. You could be the first!')}
          </p>
        ) : (
          <div className="mt-2">
            {/* Phone and tablet: what the small icons under each name mean. */}
            <p className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-xs font-bold text-ink/60 lg:hidden">
              <span className="inline-flex items-center gap-1">
                <BookOpen size={12} aria-hidden /> {pick(SORT_TITLES.tb)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Puzzle size={12} aria-hidden /> {L('সৃজনশীল', 'Creative')}
              </span>
              <span className="inline-flex items-center gap-1">
                <FlaskConical size={12} aria-hidden /> {L('বিজ্ঞান (৩য় থেকে ৫ম শ্রেণি)', 'Science (Class 3 to 5)')}
              </span>
            </p>
            <div className="hidden grid-cols-[2.5rem_minmax(0,1fr)_3rem_5.5rem_3.25rem_repeat(7,3.5rem)] lg:gap-1.5 items-center gap-2 px-3 pb-1 text-xs font-bold text-ink/55 lg:grid">
              <span>#</span>
              <span>{L('শিক্ষার্থী', 'Learner')}</span>
              <span className="text-center">{L('শ্রেণি', 'Class')}</span>
              {(['rating'] as SortKey[]).map((k) => (
                <Head key={k} k={k} sort={sort} />
              ))}
              <span className="text-right">{L('আজ', 'Today')}</span>
              {/* Science lab: Class 3 to 5 only, "-" for the others. */}
              {(['tb', 'cz', 'sp'] as SortKey[]).map((k) => (
                <Head key={k} k={k} sort={sort} />
              ))}
              {(['stars', 'streak', 'medals', 'quizzes'] as SortKey[]).map((k) => (
                <Head key={k} k={k} sort={sort} />
              ))}
            </div>
            <ol className="flex flex-col gap-1.5">
              <AnimatePresence initial={false}>
                {rows.map((r, i) => {
                  const isMe = r.k === myCode
                  const rank = i + 1
                  return (
                    <motion.li
                      key={r.id}
                      layout={!reduce}
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                      className={`grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-2 rounded-2xl px-3 py-2 lg:grid-cols-[2.5rem_minmax(0,1fr)_3rem_5.5rem_3.25rem_repeat(7,3.5rem)] lg:gap-1.5 ${isMe ? 'bg-sun/30 ring-2 ring-sun' : i < 3 ? 'bg-cream' : 'bg-cream/50'}`}
                    >
                      <span className="flex justify-center text-lg font-extrabold tabular-nums">
                        {rank <= 3 ? <Medal size={28} style={{ color: MEDALS[rank - 1] }} aria-label={N(rank)} /> : N(rank)}
                      </span>
                      <span className="flex min-w-0 items-center gap-2">
                        <Avatar profile={{ avatar: r.a as AvatarId, color: r.c }} size={36} />
                        <span className="min-w-0">
                          {/* The whole nickname, wrapped onto a second line when long: never cut off. */}
                          <span className="block text-lg leading-tight font-bold [overflow-wrap:anywhere]">
                            {r.n || L('শিক্ষার্থী', 'Learner')}
                            {isMe && <span className="ml-1 text-sm text-ink/60">({L('তুমি', 'you')})</span>}
                          </span>
                          <span className="block text-sm text-ink/60 lg:hidden">
                            {pick(classTitle(r.cl as ClassNo))}
                            {sort !== 'rating' && <> · {L(`রেটিং ${N(r.rating)}`, `rating ${r.rating}`)}</>}
                          </span>
                          {/* Phone and tablet: the parts of the rating, as the desktop columns show them (science for Class 3 to 5). */}
                          <span className="mt-0.5 flex flex-wrap items-center gap-x-2.5 text-xs font-bold text-ink/65 tabular-nums lg:hidden">
                            <span className="inline-flex items-center gap-0.5" title={pick(SORT_TITLES.tb)}>
                              <BookOpen size={12} aria-label={pick(SORT_TITLES.tb)} /> {N(r.tb)}
                            </span>
                            <span className="inline-flex items-center gap-0.5" title={pick(SORT_TITLES.cz)}>
                              <Puzzle size={12} aria-label={pick(SORT_TITLES.cz)} /> {N(r.cz)}
                            </span>
                            {branchWeights(r.cl).s > 0 && (
                              <span className="inline-flex items-center gap-0.5" title={L('বিজ্ঞান ল্যাব', 'Science lab')}>
                                <FlaskConical size={12} aria-label={L('বিজ্ঞান ল্যাব', 'Science lab')} /> {N(valueOf(r, 'sp'))}
                              </span>
                            )}
                          </span>
                        </span>
                      </span>
                      {/* Phone and tablet: the sorted value, the league colour and the change today. */}
                      <span className="flex flex-col items-end lg:hidden">
                        <span className="flex items-center gap-1.5 text-lg font-extrabold tabular-nums">
                          {fmt(sort, valueOf(r, sort))}
                          {sort === 'rating' && <League rating={r.rating} compact />}
                        </span>
                        <span className="text-xs">
                          <Change now={r.rating} start={r.d0} />
                        </span>
                      </span>
                      {/* Desktop: every column. */}
                      <span className="hidden text-center text-sm font-bold lg:block" title={pick(classTitle(r.cl as ClassNo))}>
                        {classShort(r.cl, L, N)}
                      </span>
                      <Cell on={sort === 'rating'}>
                        <span className="inline-flex items-center gap-1.5">
                          {N(r.rating)} <League rating={r.rating} compact />
                        </span>
                      </Cell>
                      <span className="hidden text-right text-sm lg:block">
                        <Change now={r.rating} start={r.d0} />
                      </span>
                      <Cell on={sort === 'tb'}>{N(r.tb)}</Cell>
                      <Cell on={sort === 'cz'}>{N(r.cz)}</Cell>
                      <Cell on={sort === 'sp'}>{branchWeights(r.cl).s > 0 ? N(valueOf(r, 'sp')) : '-'}</Cell>
                      <Cell on={sort === 'stars'}>{N(r.stars)}</Cell>
                      <Cell on={sort === 'streak'}>
                        <span className="inline-flex items-center gap-0.5">
                          {r.streak > 0 && <Flame size={14} className="text-berry" aria-hidden />}
                          {N(r.streak)}
                        </span>
                      </Cell>
                      <Cell on={sort === 'medals'}>{N(r.medals)}</Cell>
                      <Cell on={sort === 'quizzes'}>{N(r.quizzes)}</Cell>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ol>
          </div>
        )}
      </section>

      <footer className="mt-5 flex flex-col gap-2.5 border-t border-ink/10 pt-4 text-sm text-ink/70">
        <Link to="/leaderboards/how" className="lift flex items-start gap-2.5 rounded-2xl bg-sky/15 px-3.5 py-2.5 text-ink">
          <Info className="mt-0.5 shrink-0 text-grape" size={18} />
          <span className="flex-1 leading-relaxed">
            <b>{L('খেলাঘর লার্নিং রেটিং:', 'Khelaghor Learning Rating:')}</b>{' '}
            {L(
              'দক্ষতা মাপা হয় Glicko-2 রেটিং পদ্ধতিতে (প্রতিটি প্রশ্নের কঠিনতা Elo ও Rasch মডেলে), আর অগ্রগতি OECD-এর যৌগিক সূচক পদ্ধতিতে। কীভাবে হিসাব হয় দেখো।',
              'skill is measured with the Glicko-2 rating system (each question’s difficulty by the Elo and Rasch model), and progress with the OECD composite indicator method. See how it works.',
            )}
          </span>
          <ChevronRight className="mt-0.5 shrink-0" size={18} />
        </Link>
        <p className="text-center text-ink/60">{L('কেউ খেললেই সাথে সাথে হালনাগাদ হয়। শুধু ডাকনাম আর ছবি দেখানো হয়।', 'Updated the moment anyone plays. Only nicknames and pictures are shown.')}</p>
      </footer>
    </>
  )
}

function Head({ k, sort }: { k: SortKey; sort: SortKey }) {
  const { pick } = useT()
  return (
    <span className={`truncate text-right ${k === sort ? 'text-grape' : ''}`} title={pick(SORT_TITLES[k])}>
      {pick(SHORT_HEADS[k] ?? SORT_TITLES[k])}
    </span>
  )
}

function Cell({ on, children }: { on: boolean; children: ReactNode }) {
  return <span className={`hidden text-right tabular-nums lg:block ${on ? 'text-lg font-extrabold text-grape' : 'text-base font-bold'}`}>{children}</span>
}

function Part({ icon, shortTitle, title, value }: { icon: ReactNode; shortTitle?: string; title: string; value: string }) {
  return (
    <div className="min-w-0 rounded-2xl bg-white/15 px-2 py-1.5 sm:px-3 sm:py-2">
      <p className="flex items-center gap-1 text-xs text-white/85 sm:gap-1.5 sm:text-sm">
        {icon}
        {shortTitle ? (
          <>
            <span className="truncate sm:hidden">{shortTitle}</span>
            <span className="hidden truncate sm:inline">{title}</span>
          </>
        ) : (
          <span className="truncate">{title}</span>
        )}
      </p>
      <p className="text-lg font-extrabold tabular-nums sm:text-xl">{value}</p>
    </div>
  )
}
