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

              {/* 3D Wooden Bookshelf */}
              <div
                className="relative overflow-hidden rounded-2xl border-[6px] border-[#5d3316] bg-[#3a1f0d] p-2.5 shadow-[inset_0_10px_24px_rgba(0,0,0,0.65),0_10px_24px_rgba(45,22,8,0.28)] sm:p-3.5"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 2px, transparent 2px, transparent 14px), linear-gradient(180deg, #4b2912 0%, #311909 100%)',
                }}
              >
                {/* Top wooden cornice highlight */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-b from-white/15 to-transparent" aria-hidden />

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
                        className={`relative flex flex-col justify-between overflow-hidden rounded-xl border-x-[5px] border-t-[4px] border-[#6a3b1a] bg-[#2a1508] transition-all duration-300 ${
                          lit ? 'shadow-[inset_0_14px_26px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,220,130,0.28)]' : 'cursor-pointer opacity-45 brightness-60 saturate-75 hover:opacity-65'
                        }`}
                      >
                        {/* Overhead partition spotlight */}
                        <div
                          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                          style={{
                            opacity: lit ? 1 : 0,
                            background: 'radial-gradient(ellipse 85% 65% at 50% 0%, rgba(255,232,165,0.34), rgba(255,210,115,0.1) 55%, transparent 80%)',
                          }}
                          aria-hidden
                        />

                        {/* Partition brass/wood category plaque */}
                        <div className="relative z-10 flex items-center justify-between gap-2 px-3 pt-2.5 pb-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setCat(cat === c ? 'all' : c)
                            }}
                            title={lit && cat === c ? L('সব বিভাগ দেখুন', 'Show all categories') : L('এই বিভাগটি আলোকিত করুন', 'Highlight this partition')}
                            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-extrabold shadow-sm transition-colors ${
                              lit
                                ? 'border-[#a8741a] bg-gradient-to-b from-[#ffe79e] to-[#d99b2a] text-[#3b1e03]'
                                : 'border-[#6d4525] bg-[#4d2c14] text-[#d6b796]'
                            }`}
                          >
                            <span className={`size-2 rounded-full ${lit ? 'bg-emerald-600 shadow-[0_0_6px_#10b981]' : 'bg-stone-500'}`} />
                            {pick(storyCategories[c].title)}
                          </button>
                          <span className="text-[11px] font-bold text-amber-100/70">{L(`${N(catBooks.length)}টি`, `${catBooks.length}`)}</span>
                        </div>

                        {/* Books standing on the wooden shelf */}
                        {frontFacing ? (
                          <div className="relative z-10 grid grid-cols-3 gap-2 px-2.5 pt-2 pb-1.5">
                            {catBooks.map((b) => (
                              <div key={b.id} className="flex flex-col items-center">
                                <motion.button
                                  type="button"
                                  whileHover={reduce || !lit ? undefined : { y: -5, scale: 1.03 }}
                                  whileTap={lit ? { scale: 0.97 } : undefined}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    if (!lit) setCat(c)
                                    onOpenBook(b)
                                  }}
                                  className="group relative w-full text-left focus:outline-none"
                                  aria-label={pick(b.title)}
                                >
                                  <div className="relative rounded-xl shadow-[0_8px_12px_rgba(0,0,0,0.55)] ring-1 ring-white/10">
                                    <StoryCover book={b} />
                                  </div>
                                </motion.button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    if (!lit) setCat(c)
                                    onOpenBook(b)
                                  }}
                                  className="mt-1.5 line-clamp-2 w-full text-center text-[11px] leading-tight font-bold text-amber-50 hover:text-sun hover:underline"
                                >
                                  {pick(b.title)}
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="relative z-10 flex items-end justify-center gap-2.5 px-3 pt-2 pb-0.5">
                            {catBooks.map((b, idx) => (
                              <div key={b.id} className="flex flex-col items-center">
                                <motion.button
                                  type="button"
                                  whileHover={reduce || !lit ? undefined : { y: -7 }}
                                  whileTap={lit ? { scale: 0.97 } : undefined}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    if (!lit) setCat(c)
                                    onOpenBook(b)
                                  }}
                                  title={`${pick(b.title)} · ${pick(b.author)}`}
                                  aria-label={pick(b.title)}
                                  className="focus:outline-none"
                                >
                                  <StorySpine book={b} tall={idx % 2 === 0} />
                                </motion.button>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* 3D Wooden Shelf Plank Ledge */}
                        <div className="relative z-10">
                          <div className="h-3 bg-gradient-to-b from-[#a86a38] to-[#874f24] shadow-[0_-2px_6px_rgba(0,0,0,0.45)_inset]" />
                          <div className="h-2 bg-gradient-to-b from-[#693a17] to-[#4e290d] shadow-[0_3px_6px_rgba(0,0,0,0.5)]" />
                          {!frontFacing && (
                            <div className="flex flex-wrap justify-center gap-x-2 gap-y-1 bg-[#3f210b]/95 px-2 py-1.5">
                              {catBooks.map((b) => (
                                <button
                                  key={b.id}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    if (!lit) setCat(c)
                                    onOpenBook(b)
                                  }}
                                  className="max-w-[120px] truncate rounded bg-amber-950/60 px-1.5 py-0.5 text-[11px] font-bold text-amber-100 hover:bg-amber-800/70 hover:text-sun"
                                >
                                  {pick(b.title)}
                                </button>
                              ))}
                            </div>
                          )}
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
