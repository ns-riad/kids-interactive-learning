import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BookOpen, ChevronDown, ExternalLink, Highlighter, Info, KeyRound, Library, Lock, MessageSquarePlus, NotebookPen, PenLine, Shapes, Volume2, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Page } from '../components/Page'
import { StoryCover, StorySpine } from '../components/stories/StoryCover'
import { StoryPinGate, StoryPinModal } from '../components/stories/StoryPinGate'
import { classNos, classTitle } from '../content/curriculum/subjects'
import type { ClassNo } from '../content/curriculum/types'
import { booksFor, shelfCategories, storyBooks, storyCategories, type StoryBook, type StoryCategory } from '../content/stories/shelf'
import { useT } from '../i18n/useT'
import { useProgress } from '../lib/progress/ProgressContext'
import { useLocks, useStoryAccess } from '../lib/site/features'

const OAK_TEX = `${import.meta.env.BASE_URL}art/light-oak.webp`

/**
 * Story books (গল্পসল্প), as a 3D wooden bookshelf: every class has its shelf, the learner's own class open,
 * the others folded. Inside a class, each category has its own lit/dimmed wooden partition.
 * Pre-School & Class 1 show front-facing covers; Class 2 to 5 show side-view spines.
 */
export function Stories() {
  const { L } = useT()
  const data = useProgress()
  const own = (data.profiles.find((p) => p.id === data.activeId)?.classNo ?? 1) as ClassNo
  const [open, setOpen] = useState<Set<ClassNo>>(() => new Set([own]))
  const [selectedBook, setSelectedBook] = useState<StoryBook | null>(null)
  const [pendingUnlockBook, setPendingUnlockBook] = useState<StoryBook | null>(null)
  const [pinModalOpen, setPinModalOpen] = useState(false)
  const { isLocked, isHidden } = useLocks()
  const navigate = useNavigate()
  const launchBook = (b: StoryBook) => {
    if (b.ready && b.format !== 'link') navigate(`/stories/${b.id}`)
    else setSelectedBook(b)
  }
  // A book that can be read here opens the reader; locked books prompt for PIN first.
  const openBook = (b: StoryBook, classNo: ClassNo) => {
    if (isLocked(`stories.c${classNo}.${b.id}`)) {
      setPendingUnlockBook(b)
      setPinModalOpen(true)
      return
    }
    launchBook(b)
  }
  const toggle = (c: ClassNo) =>
    setOpen((s) => {
      const n = new Set(s)
      if (n.has(c)) n.delete(c)
      else n.add(c)
      return n
    })
  // The learner's class first, then the others in order.
  const order = [own, ...classNos.filter((c) => c !== own)]
  const visibleClasses = order.filter((c) => !isHidden(`stories.c${c}`) && booksFor(c).some((b) => !isHidden(`stories.c${c}.${b.id}`)))

  return (
    <StoryPinGate>
      <Page title={L('গল্পসল্প', 'Story books')} backTo="/">
      <div className="mx-auto max-w-5xl px-3 sm:px-4">
        <Intro />
        <div className="mt-4 flex flex-col gap-3">
          {visibleClasses.map((c) => (
            <ClassShelf key={c} classNo={c} own={c === own} open={open.has(c)} onToggle={() => toggle(c)} onOpenBook={(b) => openBook(b, c)} />
          ))}
        </div>
        <SourcesInfo />
      </div>
      <BookPreviewModal book={selectedBook} onClose={() => setSelectedBook(null)} />
      <StoryPinModal
        open={pinModalOpen}
        onClose={() => {
          setPinModalOpen(false)
          setPendingUnlockBook(null)
        }}
        onUnlocked={() => {
          const b = pendingUnlockBook
          setPendingUnlockBook(null)
          if (b) launchBook(b)
        }}
      />
    </Page>
    </StoryPinGate>
  )
}

/** Compact Story books bar with an expandable Info panel so the wooden bookshelf is the main focus. */
function Intro() {
  const { L, N } = useT()
  const [infoOpen, setInfoOpen] = useState(false)
  const ready = storyBooks.filter((b) => b.ready && b.format !== 'link').length
  const linked = storyBooks.filter((b) => b.ready && b.format === 'link').length
  const features = [
    { icon: BookOpen, text: L('পাতা ওল্টানো আসল বইয়ের মতো', 'Pages turn like a real book') },
    { icon: Volume2, text: L('পড়ে শোনানো, শব্দে চাপ দিলে শোনা', 'Read aloud, tap a word to hear it') },
    { icon: Highlighter, text: L('রং দিয়ে দাগাও', 'Highlight in colours') },
    { icon: PenLine, text: L('লেখো, আঁকো, আকার বসাও', 'Write, draw and add shapes') },
    { icon: MessageSquarePlus, text: L('মন্তব্য আর উত্তর', 'Comments and replies') },
    { icon: Shapes, text: L('স্টিকার আর বুকমার্ক', 'Stickers and bookmarks') },
  ]
  return (
    <section className="mt-2 rounded-2xl bg-gradient-to-r from-[#fff1dc] to-[#ffe0ec] px-3.5 py-2.5 shadow-sm sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/85 text-grape shadow-xs" aria-hidden>
            <Library size={20} />
          </span>
          <p className="truncate text-sm font-extrabold text-ink sm:text-base">
            {L(`${N(ready)}টি বই পড়ার জন্য তৈরি`, `${ready} books ready to read`)}
            {linked > 0 ? L(` · ${N(linked)}টি নিজের সাইটে`, ` · ${linked} on their own site`) : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInfoOpen((v) => !v)}
            aria-expanded={infoOpen}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-xs font-extrabold text-ink shadow-xs transition hover:bg-white"
          >
            <Info size={14} />
            {L('তথ্য', 'Info')}
            <ChevronDown size={13} className={`transition-transform ${infoOpen ? 'rotate-180' : ''}`} />
          </button>
          <Link to="/stories/mine" className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-grape sm:text-sm">
            <NotebookPen size={15} /> {L('আমার পড়া', 'My reading')}
          </Link>
        </div>
      </div>
      {infoOpen && (
        <div className="mt-3 border-t border-ink/10 pt-3">
          <p className="text-sm text-ink/75">
            {L(
              'প্রতিটি শ্রেণির জন্য আলাদা কাঠের তাক, ছড়া আর লোককাহিনি থেকে অভিযান আর বাংলা উপন্যাস। বইয়ে চাপ দিলেই খুলবে।',
              'A wooden bookshelf for every class, from rhymes and folk tales to adventure and Bangla novels. Tap a book to open it.',
            )}
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2 md:grid-cols-3">
            {features.map(({ icon: Icon, text }) => (
              <span key={text} className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-xs font-bold text-ink shadow-xs sm:justify-start">
                <Icon size={13} className="shrink-0 text-grape" aria-hidden /> <span className="truncate">{text}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

function SourcesInfo() {
  const { L } = useT()
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1.5 text-xs font-bold text-ink/75 shadow-xs hover:bg-white hover:text-ink"
      >
        <Info size={14} />
        {L('বইয়ের উৎস ও লাইসেন্স তথ্য', 'Sources & licence info')}
        <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <p className="mt-2 rounded-2xl bg-white/85 px-4 py-3 text-xs leading-relaxed text-ink/70 shadow-xs sm:text-sm">
          {L(
            'এখানে পড়ার বইগুলো কপিরাইটমুক্ত (অনেক পুরনো লেখকের লেখা বা প্রচলিত লোককাহিনি) অথবা খোলা লাইসেন্সের; প্রতিটি বইয়ের শেষে লেখক, শিল্পী, উৎস আর লাইসেন্সের কথা আছে, প্রতিটি পাতার নিচেও উৎস লেখা। নতুন যে বইয়ের কপিরাইট এখনো লেখক বা প্রকাশকের (যেমন সত্যজিৎ রায়, তিন গোয়েন্দা), সেটি খোলে বইটির নিজের ওয়েবসাইটে।',
            'The books read here are in the public domain (by writers of long ago, or traditional tales) or openly licensed; each names its writer, artist, source and licence at the end, and its source under every page. A newer book whose writer or publisher still holds the copyright (Satyajit Ray, Tin Goyenda) opens on its own website.',
          )}
        </p>
      )}
    </div>
  )
}

/** One class: a folding header, category filter (dropdown on mobile, tabs on desktop), and 3D wooden bookshelf. */
function ClassShelf({ classNo, own, open, onToggle, onOpenBook }: { classNo: ClassNo; own: boolean; open: boolean; onToggle: () => void; onOpenBook: (b: StoryBook) => void }) {
  const { L, N, pick } = useT()
  const reduce = useReducedMotion()
  const { isLocked, isHidden } = useLocks()
  const { hasPins } = useStoryAccess()
  const classLocked = isLocked(`stories.c${classNo}`)
  const [cat, setCat] = useState<StoryCategory | 'all'>('all')
  const [menuOpen, setMenuOpen] = useState(false)
  const cubbyRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const all = booksFor(classNo).filter((b) => !isHidden(`stories.c${classNo}.${b.id}`))
  const cats = shelfCategories(classNo).filter((c) => all.some((b) => b.category === c))
  const frontFacing = classNo <= 1
  const panel = `stories-class-${classNo}`
  const currentCatLabel = cat === 'all' ? L('সব বই', 'All books') : pick(storyCategories[cat].title)

  const selectCategory = (next: StoryCategory | 'all') => {
    setCat(next)
    setMenuOpen(false)
    if (next !== 'all') {
      requestAnimationFrame(() => {
        cubbyRefs.current[next]?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
      })
    }
  }

  return (
    <section className="rounded-[1.75rem] bg-white shadow">
      <button onClick={onToggle} aria-expanded={open} aria-controls={panel} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-cream/50 sm:px-5">
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2 text-xl font-extrabold text-ink">
            {pick(classTitle(classNo))}
            {own && <span className="rounded-full bg-sun/60 px-2 py-0.5 text-xs font-bold text-ink">{L('তোমার শ্রেণি', 'Your class')}</span>}
            {classLocked && (
              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold text-white ${hasPins ? 'bg-[#9d2b55]' : 'bg-ink/75'}`}>
                {hasPins ? <KeyRound size={11} /> : <Lock size={11} />}
                {hasPins ? L('পিন প্রয়োজন', 'PIN required') : L('বন্ধ', 'Locked')}
              </span>
            )}
          </span>
          <span className="block truncate text-sm text-ink/60">
            {L(`${N(cats.length)}টি বিভাগ · ${N(all.length)}টি বই`, `${cats.length} categories · ${all.length} books`)}: {cats.map((c) => pick(storyCategories[c].title)).join(', ')}
          </span>
        </span>
        <ChevronDown size={24} className={`shrink-0 text-ink/60 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panel}
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduce ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: menuOpen ? 'visible' : 'hidden' }}
          >
            <div className="border-t border-ink/10 px-3 pt-3 pb-4 sm:px-5">
              {/* Mobile dropdown navigation */}
              <div className="relative z-40 mb-3 sm:hidden">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-expanded={menuOpen}
                  aria-haspopup="listbox"
                  className="flex w-full items-center justify-between gap-2 rounded-2xl border border-[#8f5b32]/30 bg-cream/70 px-4 py-2.5 text-sm font-extrabold text-ink shadow-sm"
                >
                  <span className="truncate">{currentCatLabel}</span>
                  <ChevronDown size={18} className={`shrink-0 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
                </button>
                {menuOpen && (
                  <ul role="listbox" className="absolute right-0 left-0 z-50 mt-1.5 max-h-64 overflow-y-auto rounded-2xl border border-ink/10 bg-white p-1.5 shadow-2xl">
                    <li>
                      <button
                        type="button"
                        role="option"
                        aria-selected={cat === 'all'}
                        onClick={() => selectCategory('all')}
                        className={`w-full rounded-xl px-3 py-2 text-left text-sm font-bold ${cat === 'all' ? 'bg-ink text-white' : 'text-ink hover:bg-cream'}`}
                      >
                        {L('সব বই', 'All books')}
                      </button>
                    </li>
                    {cats.map((c) => (
                      <li key={c}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={cat === c}
                          onClick={() => selectCategory(c)}
                          className={`w-full rounded-xl px-3 py-2 text-left text-sm font-bold ${cat === c ? 'bg-ink text-white' : 'text-ink hover:bg-cream'}`}
                        >
                          {pick(storyCategories[c].title)}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Desktop category tabs */}
              <div role="tablist" aria-label={L('বিভাগ', 'Category')} className="drop-nav mb-3 hidden flex-wrap gap-1 rounded-[1.6rem] bg-cream/70 p-1 sm:flex">
                {(['all', ...cats] as const).map((c) => (
                  <button
                    key={c}
                    role="tab"
                    aria-selected={cat === c}
                    onClick={() => selectCategory(c)}
                    className={`rounded-full px-3.5 py-1.5 text-sm font-bold whitespace-nowrap transition-colors ${cat === c ? 'bg-ink text-white shadow' : 'text-ink/75 hover:text-ink'}`}
                  >
                    {c === 'all' ? L('সব বই', 'All books') : pick(storyCategories[c].title)}
                  </button>
                ))}
              </div>

              {/* How to tell the two kinds of book apart. */}
              <p className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 px-1 text-xs font-bold text-ink/65">
                <span className="inline-flex items-center gap-1.5">
                  <span className="flex size-5 items-center justify-center rounded-full bg-ink text-white">
                    <BookOpen size={11} strokeWidth={2.6} />
                  </span>
                  {L('এখানেই পড়ো', 'Read here')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="flex size-5 items-center justify-center rounded-full border border-ink/15 bg-white text-ink">
                    <ExternalLink size={11} strokeWidth={2.6} />
                  </span>
                  {L('বইটির নিজের ওয়েবসাইটে খোলে', 'Opens on its own website')}
                </span>
              </p>

              {/* The cabinet: light oak, one cubby per category. */}
              <div
                className="relative rounded-2xl border-[7px] border-[#c89a64] bg-[#dfc095] bg-cover bg-center p-2.5 shadow-[inset_0_2px_0_rgba(255,255,255,0.35),0_12px_26px_-6px_rgba(92,52,18,0.35)] sm:p-3.5"
                style={{ backgroundImage: `linear-gradient(180deg, rgba(255,245,230,0.12), rgba(110,65,20,0.14)), url("${OAK_TEX}")` }}
              >
                <div className={`grid gap-3 ${frontFacing ? 'grid-cols-1 md:grid-cols-2 md:[&>*:last-child:nth-child(odd)]:col-span-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
                  {cats.map((c) => {
                    const catBooks = all.filter((b) => b.category === c)
                    const lit = cat === 'all' || cat === c
                    return (
                      <Cubby
                        key={c}
                        cubbyRef={(el) => {
                          cubbyRefs.current[c] = el
                        }}
                        lit={lit}
                        label={pick(storyCategories[c].title)}
                        count={N(catBooks.length)}
                        labelTitle={cat === c ? L('সব বিভাগ দেখো', 'Show all categories') : L('এই তাকে আলো জ্বালাও', 'Light up this shelf')}
                        onLabel={() => selectCategory(cat === c ? 'all' : c)}
                        onWake={() => selectCategory(c)}
                      >
                        {frontFacing ? (
                          <div className="flex w-full items-end gap-2.5 px-1">
                            {catBooks.map((b) => {
                              const bookLocked = isLocked(`stories.c${classNo}.${b.id}`)
                              return (
                                <button
                                  key={b.id}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    if (!lit) setCat(c)
                                    onOpenBook(b)
                                  }}
                                  title={`${pick(b.title)} · ${pick(b.author)}${bookLocked ? ` (${hasPins ? L('পিন প্রয়োজন', 'PIN required') : L('বন্ধ', 'Locked')})` : ''}`}
                                  aria-label={pick(b.title)}
                                  className="group relative block w-[30%] max-w-[7.5rem] rounded-lg focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sun"
                                >
                                  <span className="pointer-events-none absolute -right-2 bottom-0 left-2 top-2 rounded-lg bg-black/30 blur-[5px]" aria-hidden />
                                  <span className={`relative block rounded-xl transition-transform duration-300 ease-out group-hover:-translate-y-1.5 motion-reduce:transition-none ${bookLocked ? 'opacity-80 saturate-75' : ''}`}>
                                    <StoryCover book={b} />
                                    {bookLocked && (
                                      <span className={`absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full text-white shadow ${hasPins ? 'bg-[#9d2b55]' : 'bg-ink/85'}`}>
                                        {hasPins ? <KeyRound size={11} /> : <Lock size={11} />}
                                      </span>
                                    )}
                                  </span>
                                </button>
                              )
                            })}
                          </div>
                        ) : (
                          <LeaningRow
                            books={catBooks}
                            reduce={!!reduce}
                            isBookLocked={(b) => isLocked(`stories.c${classNo}.${b.id}`)}
                            hasPins={hasPins}
                            label={(b) => ({ title: `${pick(b.title)} · ${pick(b.author)}`, aria: pick(b.title) })}
                            onOpen={(b) => {
                              if (!lit) setCat(c)
                              onOpenBook(b)
                            }}
                          />
                        )}
                      </Cubby>
                    )
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

/** How the spines lean: every book tips the same way, the first one's top against the left wall. */
const LEAN = 15
const SPINE_W = 48
// Every book in a leaning row has the same height; the lean angle gives the row its natural slope.
const SPINE_H = [184, 184, 184, 184]
const rad = (LEAN * Math.PI) / 180

/**
 * Where each leaning spine stands. Every book pivots on its lower left corner, tipped LEAN degrees to the left.
 * The first book's top corner touches the left wall, and each next book lies flat against the one before it,
 * so their faces stay parallel (each foot is SPINE_W / cos(LEAN) further along the shelf).
 */
function leanLayout(heights: number[], w = SPINE_W, lean = LEAN) {
  const r = (lean * Math.PI) / 180
  const feet: number[] = []
  heights.forEach((h, i) => feet.push(i === 0 ? h * Math.sin(r) : feet[i - 1] + w / Math.cos(r)))
  const width = heights.length ? feet[feet.length - 1] + w * Math.cos(r) : 0
  const height = Math.max(0, ...heights.map((h) => h * Math.cos(r) + w * Math.sin(r)))
  return { feet, width: Math.ceil(width), height: Math.ceil(height) }
}

/** A row of spines leaning against the left wall, one on another, never cut off. Hover slides a book a little
 *  way up out of the row, along its own lean, without standing it up. */
function LeaningRow({
  books,
  reduce,
  isBookLocked,
  hasPins,
  label,
  onOpen,
}: {
  books: StoryBook[]
  reduce: boolean
  isBookLocked: (b: StoryBook) => boolean
  hasPins: boolean
  label: (b: StoryBook) => { title: string; aria: string }
  onOpen: (b: StoryBook) => void
}) {
  const heights = books.map((_, i) => SPINE_H[i % SPINE_H.length])
  const { feet, width, height } = leanLayout(heights)
  // A full cubby shrinks the whole row to the room there is (standing on the shelf), so the last book is never cut off by the wall.
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => setScale(Math.min(1, el.clientWidth / width))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])
  return (
    <div ref={box} className="w-full" style={{ height: height + 14 }}>
      {/* Room above for the hover slide, so the top of a book is never cut off. */}
      <div className="relative origin-bottom-left" style={{ width, height: height + 14, transform: scale < 1 ? `scale(${scale})` : undefined }}>
        {books.map((b, i) => {
          const h = heights[i]
          const l = label(b)
          const bookLocked = isBookLocked(b)
          return (
            <span key={b.id}>
              {/* Contact shadow where the book's corner meets the shelf. */}
              <span className="pointer-events-none absolute bottom-[-3px] h-2 rounded-full bg-black/35 blur-[3px]" style={{ left: feet[i] - 4, width: SPINE_W * Math.cos(rad) + 6 }} aria-hidden />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onOpen(b)
                }}
                title={l.title}
                aria-label={l.aria}
                className="group absolute bottom-0 origin-bottom-left rounded-[3px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sun"
                style={{ left: feet[i], width: SPINE_W, height: h, transform: `rotate(${-LEAN}deg)`, zIndex: books.length - i }}
              >
                {/* Its shadow on the back wall and on the book it leans on (light from the upper left). */}
                <span className="pointer-events-none absolute inset-0 translate-x-[7px] translate-y-[3px] rounded-[3px] bg-[#2b1405]/40 blur-[4px]" aria-hidden />
                <span className={`relative block transition-[transform,filter] duration-300 ease-out group-hover:brightness-110 ${reduce ? '' : 'group-hover:-translate-y-2.5'} ${bookLocked ? 'opacity-80 saturate-75' : ''}`}>
                  <StorySpine book={b} width={SPINE_W} height={h} />
                  {bookLocked && (
                    <span className={`absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full text-white shadow ${hasPins ? 'bg-[#9d2b55]' : 'bg-ink/85'}`}>
                      {hasPins ? <KeyRound size={11} /> : <Lock size={11} />}
                    </span>
                  )}
                </span>
              </button>
            </span>
          )
        })}
      </div>
    </div>
  )
}

/**
 * One cubby of the cabinet, drawn as a box seen from the front: back wall, the two side walls and the ceiling
 * narrowing towards the back, and the floor the books stand on. Below it, the front edge of the shelf with a
 * label card held by two small bolts. A cubby that is not chosen has its light off.
 */
function Cubby({
  cubbyRef,
  lit,
  label,
  count,
  labelTitle,
  onLabel,
  onWake,
  children,
}: {
  cubbyRef?: (el: HTMLDivElement | null) => void
  lit: boolean
  label: string
  count: string
  labelTitle: string
  onLabel: () => void
  onWake: () => void
  children: ReactNode
}) {
  const D = 16 // how deep the cubby looks, in px at the front edge
  const oak = (shade: string) => ({ backgroundImage: `linear-gradient(${shade}, ${shade}), url("${OAK_TEX}")` })
  return (
    <div ref={cubbyRef} onClick={lit ? undefined : onWake} className={`relative scroll-mt-20 overflow-hidden rounded-lg ${lit ? '' : 'cursor-pointer'}`}>
      <div className="relative bg-[#c99b63] bg-cover bg-center" style={oak('rgba(70,38,10,0.22)')}>
        {/* Ceiling, side walls and floor, each a slice of the box in perspective. */}
        <span
          className="pointer-events-none absolute inset-x-0 top-0 bg-cover"
          style={{ height: D, clipPath: `polygon(0 0, 100% 0, calc(100% - ${D}px) 100%, ${D}px 100%)`, ...oak('rgba(40,20,4,0.55)') }}
          aria-hidden
        />
        <span
          className="pointer-events-none absolute inset-y-0 left-0 bg-cover"
          style={{ width: D, clipPath: `polygon(0 0, 100% ${D}px, 100% calc(100% - ${D}px), 0 100%)`, ...oak('rgba(255,236,200,0.16)') }}
          aria-hidden
        />
        <span
          className="pointer-events-none absolute inset-y-0 right-0 bg-cover"
          style={{ width: D, clipPath: `polygon(0 ${D}px, 100% 0, 100% 100%, 0 calc(100% - ${D}px))`, ...oak('rgba(55,28,6,0.38)') }}
          aria-hidden
        />
        <span
          className="pointer-events-none absolute inset-x-0 bottom-0 bg-cover"
          style={{ height: D, clipPath: `polygon(${D}px 0, calc(100% - ${D}px) 0, 100% 100%, 0 100%)`, ...oak('rgba(255,244,225,0.22)') }}
          aria-hidden
        />
        {/* Soft shade the ceiling throws on the back wall. */}
        <span className="pointer-events-none absolute bg-gradient-to-b from-[#3a1d06]/35 to-transparent" style={{ left: D, right: D, top: D, height: 34 }} aria-hidden />
        {/* Overhead light. */}
        <span
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{ opacity: lit ? 1 : 0, background: 'radial-gradient(ellipse 80% 70% at 50% 0%, rgba(255,250,225,0.42), rgba(255,235,185,0.12) 60%, transparent 85%)' }}
          aria-hidden
        />
        {/* Books stand on the middle of the floor, and lean on the left wall at that depth. */}
        <div className="relative z-10 flex min-h-24 items-end" style={{ padding: `${D + 6}px ${D}px ${D / 2}px ${D / 2}px` }}>
          {children}
        </div>
        {/* Light off. */}
        <span className={`pointer-events-none absolute inset-0 z-20 bg-[#1f1004] transition-opacity duration-300 ${lit ? 'opacity-0' : 'opacity-50'}`} aria-hidden />
      </div>
      {/* Front edge of the shelf, with the label card. */}
      <div
        className="relative flex items-center justify-center border-t border-white/40 bg-[#d5ad79] bg-cover bg-center px-3 py-2 shadow-[inset_0_-2px_3px_rgba(80,44,12,0.25)]"
        style={oak('rgba(110,65,22,0.16)')}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onLabel()
          }}
          title={labelTitle}
          className="relative inline-flex items-center gap-1.5 rounded-[4px] border border-[#a98457] bg-gradient-to-b from-[#fffaf0] to-[#f1e3c8] px-8 py-1 text-[0.95rem] leading-snug font-extrabold text-[#3f2104] shadow-[0_1px_2px_rgba(60,30,8,0.45),inset_0_1px_0_rgba(255,255,255,0.9)] transition-transform hover:-translate-y-px"
        >
          <Bolt className="left-2" />
          <span>{label}</span>
          <span className="font-bold text-[#3f2104]/60">({count})</span>
          <Bolt className="right-2" />
        </button>
      </div>
    </div>
  )
}

/** A small round-headed bolt with a slot, holding the label card to the shelf. */
function Bolt({ className }: { className: string }) {
  return (
    <span
      className={`absolute top-1/2 size-3 -translate-y-1/2 rounded-full shadow-[0_1px_1px_rgba(0,0,0,0.45)] ${className}`}
      style={{ background: 'radial-gradient(circle at 35% 30%, #ffffff, #c4c4c4 45%, #7a7a7a 85%)' }}
      aria-hidden
    >
      <span className="absolute inset-x-[2.5px] top-1/2 h-[1.5px] -translate-y-1/2 rotate-[35deg] rounded-full bg-[#4a4a4a]/80" />
    </span>
  )
}

/** Preview modal when a learner taps any book cover, spine, or book title. */
function BookPreviewModal({ book, onClose }: { book: StoryBook | null; onClose: () => void }) {
  const { L, pick } = useT()
  if (!book) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs" onClick={onClose} role="dialog" aria-modal="true">
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-md flex-col gap-4 rounded-[2rem] bg-white p-5 shadow-2xl sm:flex-row sm:items-center sm:p-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={L('বন্ধ করুন', 'Close')}
          className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-cream text-ink/70 hover:bg-ink/10"
        >
          <X size={18} />
        </button>
        <div className="mx-auto w-36 shrink-0 sm:mx-0">
          <StoryCover book={book} />
        </div>
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <span className="inline-block rounded-full bg-grape/10 px-2.5 py-0.5 text-xs font-extrabold text-grape">
            {pick(storyCategories[book.category].title)} · {book.lang === 'bn' ? L('বাংলায়', 'In Bangla') : L('ইংরেজিতে', 'In English')}
          </span>
          <h3 className="mt-2 text-xl font-extrabold text-ink">{pick(book.title)}</h3>
          <p className="mt-0.5 text-sm font-semibold text-ink/65">{pick(book.author)}</p>
          {book.ready && book.format === 'link' && book.source ? (
            <>
              <p className="mt-3 rounded-2xl bg-cream/80 px-3 py-2 text-xs leading-relaxed font-semibold text-ink/75">
                {L('এই বইয়ের কপিরাইট এখনো লেখক বা প্রকাশকের, তাই বইটি তাদের নিজের সাইটে খোলে।', 'Its writer or publisher still holds the copyright, so the book opens on their own site.')}
              </p>
              <a
                href={book.source.url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-extrabold text-white hover:bg-grape"
              >
                {L('পড়তে যাও', 'Open on')} {book.source.site} <ExternalLink size={14} />
              </a>
            </>
          ) : (
            <p className="mt-3 rounded-2xl bg-cream/80 px-3 py-2 text-xs leading-relaxed font-semibold text-ink/75">
              {L(
                'এই গল্পের বইটি শীঘ্রই আসছে! পড়ার সময় পাতা ওল্টানো, পড়ে শোনানো, রং দিয়ে দাগানো, আঁকা আর মন্তব্য লেখার সুবিধা থাকবে।',
                'This story book is coming soon! It will turn like a real book, read aloud, and let you highlight, draw and write comments.',
              )}
            </p>
          )}
        </div>
      </motion.div>
    </div>
  )
}
