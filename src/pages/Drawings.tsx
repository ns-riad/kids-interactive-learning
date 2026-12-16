/**
 * "My drawings": every book page the active child has coloured, grouped by book.
 * Open a drawing to keep colouring, save it as a picture, or delete it.
 */
import { motion } from 'framer-motion'
import { Download, Palette, PenLine, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { BookPageView } from '../components/BookPageView'
import { Page } from '../components/Page'
import { bookById, books, lessonsOf, pageUrl } from '../content/curriculum'
import type { Book } from '../content/curriculum/types'
import { useT } from '../i18n/useT'
import { deleteDrawing, DRAWINGS_ARRIVED, listDrawings, type SavedDrawing } from '../lib/drawings'
import { useProgress } from '../lib/progress/ProgressContext'

type Shown = SavedDrawing & { url: string; book: Book }

export function Drawings() {
  const { L, N, pick } = useT()
  const { activeId } = useProgress()
  const [list, setList] = useState<SavedDrawing[] | null>(null)
  const [asking, setAsking] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    const load = () => void listDrawings(activeId ?? 'guest').then((d) => live && setList(d))
    load()
    // Drawings made on another device show up as soon as they arrive.
    window.addEventListener(DRAWINGS_ARRIVED, load)
    return () => {
      live = false
      window.removeEventListener(DRAWINGS_ARRIVED, load)
    }
  }, [activeId])

  // Object URLs for the thumbnails, freed when the list changes or the page closes.
  const shown = useMemo<Shown[]>(
    () =>
      (list ?? []).flatMap((d) => {
        const book = bookById(d.bookId)
        return book ? [{ ...d, book, url: URL.createObjectURL(d.png) }] : []
      }),
    [list],
  )
  useEffect(() => () => shown.forEach((d) => URL.revokeObjectURL(d.url)), [shown])

  const groups = books.map((b) => ({ book: b, items: shown.filter((d) => d.book.id === b.id).sort((x, y) => x.page - y.page) })).filter((g) => g.items.length)

  const remove = async (key: string) => {
    await deleteDrawing(key)
    setAsking(null)
    setList((l) => (l ?? []).filter((d) => d.key !== key))
  }

  const lessonOf = (book: Book, page: number) => lessonsOf(book).find((l) => l.pages.includes(page))

  return (
    <Page title={L('আমার আঁকা ছবি', 'My drawings')} backTo="/">
      {list === null ? (
        <p className="py-10 text-center text-xl text-ink/60">{L('লোড হচ্ছে...', 'Loading...')}</p>
      ) : groups.length === 0 ? (
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-12 text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-white shadow">
            <Palette size={40} className="text-tiger" />
          </span>
          <p className="text-2xl font-extrabold">{L('এখনও কোনো ছবি নেই', 'No drawings yet')}</p>
          <p className="text-lg text-ink/70">
            {L('বইয়ের যেকোনো পাতায় "আঁকি ও রং করি" চাপো, তারপর রং করো। ছবিটি এখানে জমা থাকবে।', 'Press "Draw & colour" on any book page and colour it in. Your picture is kept here.')}
          </p>
          <Link to="/" className="lift mt-2 rounded-full bg-tiger px-6 py-3 text-lg font-bold text-white shadow">
            {L('বই খুলি', 'Open a book')}
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-8 py-4">
          <p className="text-center text-lg text-ink/70">{L(`মোট ${N(shown.length)}টি ছবি। এই ডিভাইসে জমা থাকে।`, `${shown.length} drawing${shown.length === 1 ? '' : 's'}, kept on this device.`)}</p>
          {groups.map(({ book, items }) => (
            <section key={book.id}>
              <h2 className="mb-3 text-2xl font-extrabold">
                {pick(book.title)} <span className="text-lg font-bold text-ink/55">· {L(`ক্লাস ${N(book.classNo)}`, `Class ${book.classNo}`)}</span>
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {items.map((d, i) => {
                  const lesson = lessonOf(book, d.page)
                  return (
                    <motion.article
                      key={d.key}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i, 8) * 0.04 }}
                      className="lift flex flex-col overflow-hidden rounded-3xl bg-white shadow"
                    >
                      <Link to={`/drawings/${book.id}/${d.page}`} className="relative block bg-cream/40" aria-label={L(`পৃষ্ঠা ${N(d.page)} খুলুন`, `Open page ${d.page}`)}>
                        <img src={pageUrl(book, d.page)} alt="" loading="lazy" className="block w-full" />
                        <img src={d.url} alt="" className="absolute inset-0 size-full" style={{ mixBlendMode: 'multiply' }} />
                      </Link>
                      <div className="flex flex-1 flex-col gap-2 p-3">
                        <p className="leading-snug">
                          <b>{L(`পৃষ্ঠা ${N(d.page)}`, `Page ${d.page}`)}</b>
                          {lesson && <span className="block truncate text-sm text-ink/60">{pick(lesson.title)}</span>}
                        </p>
                        {asking === d.key ? (
                          <div className="mt-auto grid grid-cols-2 gap-2">
                            <button className="rounded-full bg-cream py-2 font-bold" onClick={() => setAsking(null)}>
                              {L('না', 'No')}
                            </button>
                            <button className="rounded-full bg-berry py-2 font-bold text-white" onClick={() => void remove(d.key)}>
                              {L('মুছে দাও', 'Delete')}
                            </button>
                          </div>
                        ) : (
                          <div className="mt-auto grid grid-cols-3 gap-2">
                            <Link
                              to={`/drawings/${book.id}/${d.page}`}
                              className="flex items-center justify-center rounded-full bg-tiger py-2 text-white"
                              aria-label={L('আবার আঁকো', 'Keep drawing')}
                              title={L('আবার আঁকো', 'Keep drawing')}
                            >
                              <PenLine size={20} />
                            </Link>
                            <button
                              className="flex items-center justify-center rounded-full bg-cream py-2"
                              onClick={() => void saveAsPicture(book, d)}
                              aria-label={L('ছবি হিসেবে সংরক্ষণ', 'Save as a picture')}
                              title={L('ছবি হিসেবে সংরক্ষণ', 'Save as a picture')}
                            >
                              <Download size={20} />
                            </button>
                            <button
                              className="flex items-center justify-center rounded-full bg-cream py-2 text-berry"
                              onClick={() => setAsking(d.key)}
                              aria-label={L('মুছুন', 'Delete')}
                              title={L('মুছুন', 'Delete')}
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.article>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </Page>
  )
}

/** One saved drawing, opened for more colouring. */
export function DrawingPage() {
  const { bookId = '', page = '' } = useParams()
  const { L, N, pick } = useT()
  const book = bookById(bookId)
  const n = Number(page)
  if (!book || !Number.isInteger(n) || n < 1) return <Navigate to="/drawings" replace />
  return (
    // The same frame as a lesson's reader, so the page and tools are laid out as in the book.
    <Page title={L(`পৃষ্ঠা ${N(n)}`, `Page ${n}`)} backTo="/drawings" className="lesson-reader pb-10">
      <section className="py-3">
        <div className="reader-pages flex flex-col gap-3">
          <BookPageView book={book} pages={[n]} startDrawing />
        </div>
        <p className="mt-2 text-center text-ink/60">{pick(book.title)}</p>
      </section>
    </Page>
  )
}

/** The page with the colours on top, as one PNG file. */
async function saveAsPicture(book: Book, d: SavedDrawing) {
  const load = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = src
    })
  const paintUrl = URL.createObjectURL(d.png)
  try {
    const [pageImg, paint] = await Promise.all([load(pageUrl(book, d.page)), load(paintUrl)])
    const c = document.createElement('canvas')
    c.width = pageImg.naturalWidth
    c.height = pageImg.naturalHeight
    const g = c.getContext('2d')!
    g.fillStyle = '#fff'
    g.fillRect(0, 0, c.width, c.height)
    g.drawImage(pageImg, 0, 0)
    g.globalCompositeOperation = 'multiply'
    g.drawImage(paint, 0, 0, c.width, c.height)
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'))
    if (!blob) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${book.id}-page-${d.page}.png`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  } finally {
    URL.revokeObjectURL(paintUrl)
  }
}
