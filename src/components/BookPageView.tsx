import { BookOpen, ChevronLeft, ChevronRight, Palette, ZoomIn, ZoomOut } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { pageUrl } from '../content/curriculum'
import type { Book } from '../content/curriculum/types'
import { useT } from '../i18n/useT'
import { PageDrawing } from './PageDrawing'

/**
 * The real textbook pages of a lesson, one at a time.
 * Tap the page (or the zoom button) to see it larger; swipe or use the arrows to turn pages.
 * "Draw and colour" turns the page into a colouring page (see PageDrawing).
 */
export function BookPageView({ book, pages, startDrawing = false }: { book: Book; pages: number[]; startDrawing?: boolean }) {
  const { L, N } = useT()
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [drawing, setDrawing] = useState(startDrawing)
  const [dir, setDir] = useState(1)
  const page = pages[i]

  const go = (d: number) => {
    const n = i + d
    if (n < 0 || n >= pages.length) return
    setDir(d)
    setI(n)
  }

  // Load the next page early so turning feels instant.
  useEffect(() => {
    if (pages[i + 1]) new Image().src = pageUrl(book, pages[i + 1])
  }, [book, pages, i])

  const btn = 'lift flex h-12 w-12 items-center justify-center rounded-full bg-white shadow disabled:opacity-30'

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-3">
        <button className={btn} onClick={() => go(-1)} disabled={i === 0} aria-label={L('আগের পৃষ্ঠা', 'Previous page')}>
          <ChevronLeft size={26} />
        </button>
        <span className="min-w-28 text-center text-lg font-bold">
          {L('পৃষ্ঠা', 'Page')} {N(page)}
          {pages.length > 1 && <span className="text-ink/50"> · {N(i + 1)}/{N(pages.length)}</span>}
        </span>
        <button className={btn} onClick={() => go(1)} disabled={i === pages.length - 1} aria-label={L('পরের পৃষ্ঠা', 'Next page')}>
          <ChevronRight size={26} />
        </button>
        {!drawing && (
          <button className={btn} onClick={() => setZoom((z) => !z)} aria-label={zoom ? L('ছোট করো', 'Zoom out') : L('বড় করো', 'Zoom in')}>
            {zoom ? <ZoomOut size={24} /> : <ZoomIn size={24} />}
          </button>
        )}
        <button
          onClick={() => setDrawing((d) => !d)}
          className={`lift flex h-12 items-center gap-2 rounded-full px-4 text-lg font-bold shadow ${drawing ? 'bg-white' : 'bg-berry text-white'}`}
        >
          {drawing ? <BookOpen size={22} /> : <Palette size={22} />}
          <span className="hidden sm:inline">{drawing ? L('বই পড়ি', 'Read') : L('আঁকি ও রং করি', 'Draw & colour')}</span>
        </button>
      </div>

      {drawing ? (
        <PageDrawing key={page} book={book} page={page} />
      ) : (

      <div className={`w-full overflow-auto rounded-3xl bg-white p-2 shadow-md ${zoom ? 'max-h-none' : ''}`}>
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.img
            key={page}
            src={pageUrl(book, page)}
            alt={L(`বইয়ের ${N(page)} নম্বর পৃষ্ঠা`, `Book page ${page}`)}
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.2 }}
            drag={zoom ? false : 'x'}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60) go(1)
              else if (info.offset.x > 60) go(-1)
            }}
            onClick={() => setZoom((z) => !z)}
            draggable={false}
            className={`mx-auto block select-none ${zoom ? 'w-[160%] max-w-none cursor-zoom-out' : 'w-full cursor-zoom-in sm:max-h-[78dvh] sm:w-auto'}`}
          />
        </AnimatePresence>
      </div>
      )}
      <p className="text-center text-sm text-ink/50">
        {L('পৃষ্ঠা: জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি), বাংলাদেশ', 'Pages: National Curriculum and Textbook Board (NCTB), Bangladesh')}
      </p>
    </div>
  )
}
