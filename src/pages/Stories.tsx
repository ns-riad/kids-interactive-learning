import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BookOpen, ChevronDown, Highlighter, Library, NotebookPen, PenLine, Volume2, X } from 'lucide-react'
import { useState } from 'react'
import { Page } from '../components/Page'
import { ComingSoonSign } from '../components/ShelfArt'
import { StoryCover, StorySpine } from '../components/stories/StoryCover'
import { classNos, classTitle } from '../content/curriculum/subjects'
import type { ClassNo } from '../content/curriculum/types'
import { booksFor, classCategories, storyCategories, type StoryBook, type StoryCategory } from '../content/stories/shelf'
import { useT } from '../i18n/useT'
import { useProgress } from '../lib/progress/ProgressContext'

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
  const toggle = (c: ClassNo) =>
    setOpen((s) => {
      const n = new Set(s)
      if (n.has(c)) n.delete(c)
      else n.add(c)
      return n
    })
  // The learner's class first, then the others in order.
  const order = [own, ...classNos.filter((c) => c !== own)]

  return (
    <Page title={L('গল্পসল্প', 'Story books')} backTo="/">
      <div className="mx-auto max-w-5xl px-3 sm:px-4">
        <Intro />
        <div className="mt-4 flex flex-col gap-3">
          {order.map((c) => (
            <ClassShelf
              key={c}
              classNo={c}
              own={c === own}
              open={open.has(c)}
              onToggle={() => toggle(c)}
              onOpenBook={setSelectedBook}
            />
          ))}
        </div>
        <p className="mt-6 rounded-2xl bg-white/80 px-4 py-3 text-sm leading-relaxed text-ink/70">
          {L(
            'এখানের সব গল্প কপিরাইটমুক্ত (অনেক পুরনো লেখকের লেখা বা প্রচলিত লোককাহিনি) অথবা খোলা লাইসেন্সের। প্রতিটি বইয়ের প্রথম পাতায় লেখক, শিল্পী আর লাইসেন্সের কথা লেখা থাকবে।',
            'Every story here is in the public domain (by writers of long ago, or traditional tales) or openly licensed. Each book will name its writer, artist and licence on its first page.',
          )}
        </p>
      </div>
      <BookPreviewModal book={selectedBook} onClose={() => setSelectedBook(null)} />
    </Page>
  )
}

/** Baghu with the "Coming soon" board, and what the reader will do. */
function Intro() {
  const { L } = useT()
  const features = [
    { icon: BookOpen, text: L('ছবির পর ছবি, নিচে ছোট লেখা', 'Picture by picture, a short line under each') },
    { icon: Volume2, text: L('পড়ে শোনানো', 'Read aloud') },
    { icon: Highlighter, text: L('রং দিয়ে দাগাও', 'Highlight in colours') },
    { icon: PenLine, text: L('লেখো আর নোট রাখো', 'Write and add notes') },
    { icon: NotebookPen, text: L('আমার দাগানো আর নোটের খাতা', 'My highlights and notes') },
  ]
  return (
    <section className="mt-3 flex flex-col items-center gap-4 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#fff1dc] to-[#ffe0ec] p-4 shadow sm:flex-row sm:p-6">
      <ComingSoonSign className="h-32 w-auto shrink-0 sm:h-40" />
      <div className="min-w-0 text-center sm:text-left">
        <h2 className="flex items-center justify-center gap-2 text-2xl font-extrabold text-ink sm:justify-start">
          <Library className="text-berry" size={26} aria-hidden /> {L('গল্পসল্প আসছে', 'Story books are coming')}
        </h2>
        <p className="mt-1 text-base text-ink/70">
          {L(
            'প্রতিটি শ্রেণির জন্য আলাদা কাঠের তাক: ঈশপের গল্প, লোককাহিনি, রূপকথা থেকে অভিযান, রহস্য আর বাংলা উপন্যাস। বইয়ে বা নামে চাপ দিলেই বইয়ের বিবরণ দেখা যাবে।',
            'A wooden bookshelf for every class: Aesop’s fables, folk and fairy tales, up to adventure, mystery and Bangla novels. Tap any book or title to preview it.',
          )}
        </p>
        <ul className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
          {features.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-sm font-bold text-ink/75 shadow-sm">
              <Icon size={15} className="text-grape" aria-hidden /> {text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** One class: a folding header, category filter (dropdown on mobile, tabs on desktop), and 3D wooden bookshelf. */
function ClassShelf({
  classNo,
  own,
  open,
  onToggle,
  onOpenBook,
}: {
  classNo: ClassNo
  own: boolean
  open: boolean
  onToggle: () => void
  onOpenBook: (b: StoryBook) => void
}) {
  const { L, N, pick } = useT()
  const reduce = useReducedMotion()
  const [cat, setCat] = useState<StoryCategory | 'all'>('all')
  const [menuOpen, setMenuOpen] = useState(false)
  const cats = classCategories[classNo]
  const all = booksFor(classNo)
  const frontFacing = classNo <= 1
  const panel = `stories-class-${classNo}`
  const currentCatLabel = cat === 'all' ? L('সব বই (সব বাতি জ্বালানো)', 'All books (all lights on)') : pick(storyCategories[cat].title)

  return (
    <section className="overflow-hidden rounded-[1.75rem] bg-white shadow">
      <button onClick={onToggle} aria-expanded={open} aria-controls={panel} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-cream/50 sm:px-5">
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2 text-xl font-extrabold text-ink">
            {pick(classTitle(classNo))}
            {own && <span className="rounded-full bg-sun/60 px-2 py-0.5 text-xs font-bold text-ink">{L('তোমার শ্রেণি', 'Your class')}</span>}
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
            className="overflow-hidden"
          >
            <div className="border-t border-ink/10 px-3 pt-3 pb-4 sm:px-5">
              {/* Mobile dropdown navigation */}
              <div className="relative mb-3 sm:hidden">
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
                  <ul role="listbox" className="absolute right-0 left-0 z-20 mt-1.5 max-h-64 overflow-y-auto rounded-2xl border border-ink/10 bg-white p-1.5 shadow-xl">
                    <li>
                      <button
                        type="button"
                        role="option"
                        aria-selected={cat === 'all'}
                        onClick={() => {
                          setCat('all')
                          setMenuOpen(false)
                        }}
                        className={`w-full rounded-xl px-3 py-2 text-left text-sm font-bold ${cat === 'all' ? 'bg-ink text-white' : 'text-ink hover:bg-cream'}`}
                      >
                        {L('সব বই (সব বাতি জ্বালানো)', 'All books (all lights on)')}
                      </button>
                    </li>
                    {cats.map((c) => (
                      <li key={c}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={cat === c}
                          onClick={() => {
                            setCat(c)
                            setMenuOpen(false)
                          }}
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
              <div role="tablist" aria-label={L('বিভাগ', 'Category')} className="mb-3 hidden flex-wrap gap-2 sm:flex">
                {(['all', ...cats] as const).map((c) => (
                  <button
                    key={c}
                    role="tab"
                    aria-selected={cat === c}
                    onClick={() => setCat(c)}
                    className={`rounded-full px-3.5 py-1.5 text-sm font-bold whitespace-nowrap transition-colors ${cat === c ? 'bg-ink text-white shadow' : 'bg-cream/80 text-ink/75 hover:bg-cream'}`}
                  >
                    {c === 'all' ? L('সব বই', 'All books') : pick(storyCategories[c].title)}
                  </button>
                ))}
              </div>

              {/* 3D Light Honey-Oak Wooden Bookshelf */}
              <div
                className="relative overflow-hidden rounded-2xl border-[7px] border-[#c79358] bg-[#b47c44] p-2.5 shadow-[inset_0_8px_20px_rgba(70,38,12,0.35),0_10px_24px_rgba(92,52,18,0.22)] sm:p-3.5"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, rgba(110,60,18,0.06) 0px, rgba(110,60,18,0.06) 2px, transparent 2px, transparent 11px), repeating-linear-gradient(0deg, rgba(255,240,210,0.06) 0px, rgba(255,240,210,0.06) 1px, transparent 1px, transparent 19px), linear-gradient(180deg, #deb582 0%, #c79358 100%)',
                }}
              >
                {/* Top wooden cornice bevel */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-b from-white/35 to-transparent" aria-hidden />

                <div className={`grid gap-3 ${frontFacing ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
                  {cats.map((c) => {
                    const catBooks = booksFor(classNo, c)
                    const lit = cat === 'all' || cat === c
                    return (
                      <div
                        key={c}
                        onClick={() => {
                          if (!lit) setCat(c)
                        }}
                        className={`relative flex flex-col justify-end overflow-hidden rounded-xl border-x-[6px] border-t-[6px] border-[#c48d52] bg-[#b57e46] transition-all duration-300 ${
                          lit
                            ? 'shadow-[inset_0_14px_24px_rgba(68,36,10,0.38),0_0_0_1px_rgba(255,235,180,0.4)]'
                            : 'cursor-pointer opacity-45 brightness-65 saturate-75 hover:opacity-65'
                        }`}
                        style={{
                          backgroundImage:
                            'repeating-linear-gradient(0deg, rgba(85,45,12,0.06) 0px, rgba(85,45,12,0.06) 2px, transparent 2px, transparent 14px), linear-gradient(180deg, #9d6834 0%, #b8824a 55%, #c79259 100%)',
                        }}
                      >
                        {/* Overhead partition spotlight */}
                        <div
                          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                          style={{
                            opacity: lit ? 1 : 0,
                            background: 'radial-gradient(ellipse 90% 72% at 50% 0%, rgba(255,248,215,0.45), rgba(255,230,170,0.16) 58%, transparent 82%)',
                          }}
                          aria-hidden
                        />

                        {/* Books standing strictly perpendicular & flush on the wooden shelf surface */}
                        {frontFacing ? (
                          <div className="relative z-10 grid grid-cols-3 items-end gap-2 px-3 pt-5 pb-0">
                            {catBooks.map((b) => (
                              <motion.button
                                key={b.id}
                                type="button"
                                whileHover={reduce || !lit ? undefined : { y: -5 }}
                                whileTap={lit ? { scale: 0.98 } : undefined}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  if (!lit) setCat(c)
                                  onOpenBook(b)
                                }}
                                title={`${pick(b.title)} · ${pick(b.author)}`}
                                aria-label={pick(b.title)}
                                className="group relative block w-full origin-bottom text-left focus:outline-none"
                              >
                                {/* Cast shadow on back wall and base */}
                                <span
                                  className="pointer-events-none absolute -right-1.5 bottom-0 left-1 top-1.5 rounded-r-xl bg-black/30 blur-[3px]"
                                  aria-hidden
                                />
                                <span className="relative block overflow-hidden rounded-t-lg rounded-b-[2px] shadow-[0_2px_4px_rgba(0,0,0,0.45)] ring-1 ring-black/15">
                                  <StoryCover book={b} />
                                </span>
                              </motion.button>
                            ))}
                          </div>
                        ) : (
                          <div className="relative z-10 flex items-end justify-center gap-2 px-3 pt-5 pb-0">
                            {catBooks.map((b, idx) => (
                              <motion.button
                                key={b.id}
                                type="button"
                                whileHover={reduce || !lit ? undefined : { y: -6 }}
                                whileTap={lit ? { scale: 0.98 } : undefined}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  if (!lit) setCat(c)
                                  onOpenBook(b)
                                }}
                                title={`${pick(b.title)} · ${pick(b.author)}`}
                                aria-label={pick(b.title)}
                                className="relative block origin-bottom focus:outline-none"
                              >
                                {/* Realistic side & back-wall shadow cast by standing spine */}
                                <span
                                  className="pointer-events-none absolute -right-1.5 bottom-0 left-1 top-1 rounded-sm bg-black/35 blur-[3px]"
                                  aria-hidden
                                />
                                <span className="relative block">
                                  <StorySpine book={b} tall={idx % 2 === 0} />
                                </span>
                              </motion.button>
                            ))}
                          </div>
                        )}

                        {/* 3D Wooden Shelf Plank ("basement") with Category Label on the front face */}
                        <div className="relative z-20">
                          {/* Top horizontal shelf ledge where books rest */}
                          <div
                            className="h-3 border-t border-white/35 bg-[#e6bd88] shadow-[inset_0_-2px_4px_rgba(92,50,14,0.22)]"
                            style={{
                              backgroundImage: 'linear-gradient(180deg, #efd0a4 0%, #d8a76b 100%)',
                            }}
                          />
                          {/* Front vertical plank face with the category plaque */}
                          <div
                            className="flex items-center justify-between gap-2 border-t border-[#aa7339]/50 bg-[#c58e52] px-3 py-1.5 shadow-[0_4px_8px_rgba(60,30,8,0.35)]"
                            style={{
                              backgroundImage:
                                'repeating-linear-gradient(90deg, rgba(105,58,16,0.08) 0px, rgba(105,58,16,0.08) 3px, transparent 3px, transparent 16px), linear-gradient(180deg, #cc965a 0%, #b0793f 100%)',
                            }}
                          >
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setCat(cat === c ? 'all' : c)
                              }}
                              title={lit && cat === c ? L('সব বিভাগ দেখুন', 'Show all categories') : L('এই বিভাগটি আলোকিত করুন', 'Highlight this partition')}
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-extrabold shadow-sm transition-colors ${
                                lit
                                  ? 'border-[#8f5c1a] bg-gradient-to-b from-[#fff2c6] to-[#f2cb72] text-[#3f2104]'
                                  : 'border-[#7c5025] bg-[#8e5f32]/85 text-amber-100/80'
                              }`}
                            >
                              <span className={`size-2 rounded-full ${lit ? 'bg-emerald-600 shadow-[0_0_5px_#10b981]' : 'bg-stone-500'}`} />
                              {pick(storyCategories[c].title)}
                            </button>
                            <span className="text-[11px] font-extrabold text-[#3f2104]/80">{L(`${N(catBooks.length)}টি`, `${catBooks.length}`)}</span>
                          </div>
                        </div>
                      </div>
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
          <p className="mt-3 rounded-2xl bg-cream/80 px-3 py-2 text-xs leading-relaxed font-semibold text-ink/75">
            {L(
              'এই গল্পের বইটি শীঘ্রই আসছে! পড়ার সময় প্রতিটি লাইন শুনে পড়া, রং দিয়ে দাগানো ও নোট লেখার সুবিধা থাকবে।',
              'This story book is coming soon! You will be able to listen line by line, highlight in colours, and save notes.',
            )}
          </p>
        </div>
      </motion.div>
    </div>
  )
}
