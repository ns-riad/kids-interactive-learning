import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BookOpen, ChevronDown, Highlighter, Library, NotebookPen, PenLine, Volume2 } from 'lucide-react'
import { useState } from 'react'
import { Page } from '../components/Page'
import { ComingSoonSign } from '../components/ShelfArt'
import { StoryCover } from '../components/stories/StoryCover'
import { classNos, classTitle } from '../content/curriculum/subjects'
import type { ClassNo } from '../content/curriculum/types'
import { booksFor, classCategories, storyCategories, type StoryCategory } from '../content/stories/shelf'
import { useT } from '../i18n/useT'
import { useProgress } from '../lib/progress/ProgressContext'

/**
 * Story books (গল্পসল্প), as a preview: every class has its shelf, the learner's own class open, the others folded.
 * Inside a class, a row of categories (All, Aesop's fables, folk tales ... by class). Every book shows "Coming
 * soon" until it is ready (docs/plans/storybooks.md).
 */
export function Stories() {
  const { L } = useT()
  const data = useProgress()
  const own = (data.profiles.find((p) => p.id === data.activeId)?.classNo ?? 1) as ClassNo
  const [open, setOpen] = useState<Set<ClassNo>>(() => new Set([own]))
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
      <div className="mx-auto max-w-5xl px-4">
        <Intro />
        <div className="mt-4 flex flex-col gap-3">
          {order.map((c) => (
            <ClassShelf key={c} classNo={c} own={c === own} open={open.has(c)} onToggle={() => toggle(c)} />
          ))}
        </div>
        <p className="mt-6 rounded-2xl bg-white/80 px-4 py-3 text-sm leading-relaxed text-ink/70">
          {L(
            'এখানের সব গল্প কপিরাইটমুক্ত (অনেক পুরনো লেখকের লেখা বা প্রচলিত লোককাহিনি) অথবা খোলা লাইসেন্সের। প্রতিটি বইয়ের প্রথম পাতায় লেখক, শিল্পী আর লাইসেন্সের কথা লেখা থাকবে।',
            'Every story here is in the public domain (by writers of long ago, or traditional tales) or openly licensed. Each book will name its writer, artist and licence on its first page.',
          )}
        </p>
      </div>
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
            'প্রতিটি শ্রেণির জন্য আলাদা তাক: ঈশপের গল্প, লোককাহিনি, রূপকথা থেকে অভিযান, রহস্য আর বাংলা উপন্যাস। নিচের বইগুলো নমুনা, শীঘ্রই পড়া যাবে।',
            'A shelf for every class: Aesop’s fables, folk and fairy tales, up to adventure, mystery and Bangla novels. The books below are a preview; you can read them soon.',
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

/** One class: a header that folds, then the category row and the books. */
function ClassShelf({ classNo, own, open, onToggle }: { classNo: ClassNo; own: boolean; open: boolean; onToggle: () => void }) {
  const { L, N, pick } = useT()
  const reduce = useReducedMotion()
  const [cat, setCat] = useState<StoryCategory | 'all'>('all')
  const cats = classCategories[classNo]
  const all = booksFor(classNo)
  const books = cat === 'all' ? all : booksFor(classNo, cat)
  const panel = `stories-class-${classNo}`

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
            <div className="border-t border-ink/10 px-4 pt-3 pb-4 sm:px-5">
              <div role="tablist" aria-label={L('বিভাগ', 'Category')} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
                {(['all', ...cats] as const).map((c) => (
                  <button
                    key={c}
                    role="tab"
                    aria-selected={cat === c}
                    onClick={() => setCat(c)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-bold whitespace-nowrap transition-colors ${cat === c ? 'bg-ink text-white shadow' : 'bg-cream/80 text-ink/75 hover:bg-cream'}`}
                  >
                    {c === 'all' ? L('সব বই', 'All books') : pick(storyCategories[c].title)}
                  </button>
                ))}
              </div>
              <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {books.map((b) => (
                  <motion.li key={b.id} whileHover={reduce ? undefined : { y: -4 }} className="flex flex-col gap-1.5" aria-label={`${pick(b.title)}: ${L('শীঘ্রই আসছে', 'Coming soon')}`}>
                    <StoryCover book={b} />
                    <span className="text-sm leading-snug font-bold text-ink">{pick(b.title)}</span>
                    <span className="text-xs leading-snug text-ink/60">{pick(b.author)}</span>
                    <span className="text-[0.7rem] font-bold text-grape">
                      {pick(storyCategories[b.category].title)} · {b.lang === 'bn' ? L('বাংলায়', 'In Bangla') : L('ইংরেজিতে', 'In English')}
                    </span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
