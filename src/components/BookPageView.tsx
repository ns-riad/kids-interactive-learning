import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Palette, ZoomIn, ZoomOut } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { pageUrl } from '../content/curriculum'
import { parsePageNumber } from '../content/numbers'
import type { Book } from '../content/curriculum/types'
import { useT } from '../i18n/useT'
import { PageDrawing } from './PageDrawing'
import './BookPageView.css'

/**
 * The real textbook pages of a lesson, one at a time.
 * Tap the page (or the zoom button) to see it larger; swipe or use the arrows to turn pages.
 * "Draw and colour" turns the page into a colouring page (see PageDrawing).
 * The lesson player may hold the page number (index, onIndex) so its own buttons can turn pages too.
 */
export function BookPageView({
  book,
  pages,
  startDrawing = false,
  index,
  onIndex,
  onJumpPage,
}: {
  book: Book
  pages: number[]
  startDrawing?: boolean
  index?: number
  onIndex?: (i: number) => void
  onJumpPage?: (printedPage: number) => void
}) {
  const { L, N } = useT()
  const [own, setOwn] = useState(0)
  const i = Math.min(Math.max(index ?? own, 0), pages.length - 1)
  const setI = onIndex ?? setOwn
  const [zoom, setZoom] = useState(false)
  const [drawing, setDrawing] = useState(startDrawing)
  const [editingPage, setEditingPage] = useState(false)
  const [draftPage, setDraftPage] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const skipBlurRef = useRef(false)
  // Turn direction for the slide, also when the page is turned from outside.
  const [dir, setDir] = useState(1)
  const [prev, setPrev] = useState(i)
  if (i !== prev) {
    setPrev(i)
    setDir(i > prev ? 1 : -1)
  }
  const page = pages[i]

  const go = (d: number) => {
    const n = i + d
    if (n < 0 || n >= pages.length) return
    setEditingPage(false)
    setI(n)
  }

  const commitPage = (raw: string) => {
    setEditingPage(false)
    if (!onJumpPage) return
    const parsed = parsePageNumber(raw)
    if (parsed === null) return
    const clamped = Math.max(1, Math.min(book.lastPage, parsed))
    if (clamped !== page) onJumpPage(clamped)
  }

  const onSubmitPage = (e: FormEvent) => {
    e.preventDefault()
    skipBlurRef.current = true
    commitPage(draftPage)
    inputRef.current?.blur()
  }

  const shownDraft = editingPage ? draftPage : N(page)
  const parsedDraft = parsePageNumber(shownDraft)
  const hasEdited = editingPage && parsedDraft !== null && parsedDraft !== page

  // Load the next page early so turning feels instant.
  useEffect(() => {
    if (pages[i + 1]) new Image().src = pageUrl(book, pages[i + 1])
  }, [book, pages, i])

  // The same controls sit above the page on phones and beside it on desktop.
  const pill = 'flex h-9 items-center justify-center rounded-full bg-white/85 shadow backdrop-blur hover:bg-white disabled:opacity-30'
  const zoomLabel = zoom ? L('ছোট করো', 'Zoom out') : L('বড় করো', 'Zoom in')
  const overlay = (
    <div className="book-controls pointer-events-none absolute inset-x-2 top-2 z-[1] flex items-start justify-between gap-2">
      <div className="pointer-events-auto flex items-center gap-1">
        {pages.length > 1 && (
          <button type="button" className={`${pill} w-9`} onClick={() => go(-1)} disabled={i === 0} aria-label={L('আগের পৃষ্ঠা', 'Previous page')}>
            <ChevronLeft size={20} />
          </button>
        )}
        {onJumpPage ? (
          <form onSubmit={onSubmitPage} className="book-page-form flex h-9 items-center gap-1 rounded-full bg-white/90 px-2.5 text-sm font-bold shadow backdrop-blur">
            <label htmlFor="reader-page-jump" className="text-ink/70 select-none">
              {L('পৃ.', 'p.')}
            </label>
            <input
              ref={inputRef}
              id="reader-page-jump"
              type="text"
              inputMode="numeric"
              value={shownDraft}
              onFocus={(e) => {
                setDraftPage(N(page))
                setEditingPage(true)
                e.currentTarget.select()
              }}
              onChange={(e) => setDraftPage(e.target.value)}
              onBlur={() => {
                if (skipBlurRef.current) {
                  skipBlurRef.current = false
                  return
                }
                if (editingPage) commitPage(draftPage)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  skipBlurRef.current = true
                  setEditingPage(false)
                  inputRef.current?.blur()
                }
              }}
              aria-label={L(`বইয়ের পৃষ্ঠা নম্বর লিখুন (১-${N(book.lastPage)})`, `Jump to book page (1-${book.lastPage})`)}
              title={L(`বইয়ের যেকোনো পৃষ্ঠায় যান (১-${N(book.lastPage)})`, `Jump to any page in this book (1-${book.lastPage})`)}
              className="w-10 rounded-lg border border-ink/20 bg-cream/70 px-1 py-0.5 text-center text-sm font-extrabold text-ink focus:border-tiger focus:bg-white focus:outline-none focus:ring-2 focus:ring-tiger/30"
            />
            {hasEdited ? (
              <button
                type="submit"
                onMouseDown={(e) => e.preventDefault()}
                aria-label={L('পৃষ্ঠায় যান', 'Go to page')}
                title={L('পৃষ্ঠায় যান', 'Go to page')}
                className="book-page-go flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tiger text-white shadow-sm"
              >
                <ArrowRight size={14} strokeWidth={2.5} />
              </button>
            ) : (
              <span className="text-ink/50 select-none">/{N(book.lastPage)}</span>
            )}
          </form>
        ) : (
          <span className="flex h-9 items-center rounded-full bg-white/85 px-3 text-sm font-bold shadow backdrop-blur">
            {L('পৃ.', 'p.')} {N(page)}
            {pages.length > 1 && (
              <span className="ml-1 text-ink/50">
                {N(i + 1)}/{N(pages.length)}
              </span>
            )}
          </span>
        )}
        {pages.length > 1 && (
          <button type="button" className={`${pill} w-9`} onClick={() => go(1)} disabled={i === pages.length - 1} aria-label={L('পরের পৃষ্ঠা', 'Next page')}>
            <ChevronRight size={20} />
          </button>
        )}
      </div>
      <div className="pointer-events-auto flex items-center gap-1">
        {!drawing && (
          <button type="button" className={`${pill} w-9`} onClick={() => setZoom((z) => !z)} aria-label={zoomLabel}>
            {zoom ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
            <span className="hidden lg:inline">{zoomLabel}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setDrawing((d) => !d)}
          aria-label={drawing ? L('বই পড়ি', 'Read') : L('আঁকি ও রং করি', 'Draw & colour')}
          className={`${pill} gap-1 px-3 text-sm font-bold ${drawing ? '' : '!bg-berry text-white'}`}
        >
          {drawing ? <BookOpen size={18} /> : <Palette size={18} />}
          <span className="hidden sm:inline">{drawing ? L('বই পড়ি', 'Read') : L('আঁকি ও রং করি', 'Draw & colour')}</span>
        </button>
      </div>
    </div>
  )

  if (drawing) return <PageDrawing key={page} book={book} page={page} overlay={overlay} />

  return (
    <div className="book-viewport">
      <div className={`book-sheet relative mx-auto max-w-full ${zoom ? 'w-full' : 'w-fit'}`}>
        {overlay}
        <div className={`book-paper rounded-3xl bg-white shadow-md ${zoom ? 'book-zoom overflow-auto' : 'overflow-hidden'}`}>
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
              className={`block select-none ${zoom ? 'w-[160%] max-w-none cursor-zoom-out' : 'max-h-[calc(100dvh-13rem)] w-auto max-w-full cursor-zoom-in'}`}
            />
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
