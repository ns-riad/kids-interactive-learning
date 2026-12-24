/**
 * My reading (#/stories/mine): the books the learner is reading and has finished, their bookmarks, and a
 * notebook of every highlight, comment, text box, drawing and sticker they made, by book and page, like My
 * drawings. Tapping an entry opens the book at that page.
 */
import { motion } from 'framer-motion'
import { BookCheck, BookOpen, Bookmark, Highlighter, MessageSquare, NotebookPen, PenLine, Printer, Shapes, Sticker, Trash2, Type, type LucideIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Emoji } from '../components/Emoji'
import { Page } from '../components/Page'
import { StoryCover } from '../components/stories/StoryCover'
import { StoryPinGate } from '../components/stories/StoryPinGate'
import { storyById, storyCategories, type StoryBook } from '../content/stories/shelf'
import { useT } from '../i18n/useT'
import { useProgress } from '../lib/progress/ProgressContext'
import { shapePath } from '../lib/stories/geometry'
import { storyAsset } from '../lib/stories/load'
import { countMarks, deleteNotes, listNotes, saveNotes, STORY_NOTES_ARRIVED, type Mark, type MarkType, type SavedNotes } from '../lib/stories/notes'

type Tab = 'reading' | 'finished' | 'bookmarks' | 'notebook'
type Entry = { rec: SavedNotes; book: StoryBook; page: number; mark: Mark }

const TYPE_ICON: Record<MarkType, LucideIcon> = { hl: Highlighter, note: MessageSquare, text: Type, ink: PenLine, shape: Shapes, sticker: Sticker }

export default function MyReading() {
  const { L, N, pick } = useT()
  const { activeId } = useProgress()
  const [list, setList] = useState<SavedNotes[] | null>(null)
  const [tab, setTab] = useState<Tab>('reading')
  const [type, setType] = useState<MarkType | 'all'>('all')
  const [color, setColor] = useState<string | 'all'>('all')
  const [asking, setAsking] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    const load = () => void listNotes(activeId ?? 'guest').then((d) => live && setList(d))
    load()
    window.addEventListener(STORY_NOTES_ARRIVED, load)
    return () => {
      live = false
      window.removeEventListener(STORY_NOTES_ARRIVED, load)
    }
  }, [activeId])

  const books = useMemo(
    () =>
      (list ?? [])
        .flatMap((rec) => {
          const book = storyById(rec.bookId)
          return book?.ready ? [{ rec, book }] : []
        })
        .sort((a, b) => b.rec.notes.at - a.rec.notes.at),
    [list],
  )
  const reading = books.filter((b) => b.rec.notes.seen.length > 0 && !b.rec.notes.finishedAt)
  const finished = books.filter((b) => b.rec.notes.finishedAt)
  const bookmarks = books.flatMap((b) => b.rec.notes.bookmarks.map((page) => ({ ...b, page })))
  const entries: Entry[] = books.flatMap(({ rec, book }) =>
    Object.entries(rec.notes.pages)
      .sort(([a], [b]) => Number(a) - Number(b))
      .flatMap(([page, marks]) => marks.map((mark) => ({ rec, book, page: Number(page), mark }))),
  )
  const colorOf = (m: Mark) => (m.t === 'ink' || m.t === 'hl' || m.t === 'note' || m.t === 'text' ? m.color : m.t === 'shape' ? m.stroke : null)
  const colors = [...new Set(entries.map((e) => colorOf(e.mark)).filter((c): c is string => !!c))]
  const shown = entries.filter((e) => (type === 'all' || e.mark.t === type) && (color === 'all' || colorOf(e.mark) === color))

  const saveRec = async (rec: SavedNotes, pages: SavedNotes['notes']['pages']) => {
    const notes = { ...rec.notes, pages, at: Date.now() }
    await saveNotes(rec.key, notes)
    setList((l) => (l ?? []).map((r) => (r.key === rec.key ? { ...r, notes } : r)))
  }
  const removeMark = (e: Entry) => {
    const pages = { ...e.rec.notes.pages }
    pages[e.page] = (pages[e.page] ?? []).filter((m) => m.id !== e.mark.id)
    if (!pages[e.page].length) delete pages[e.page]
    void saveRec(e.rec, pages)
  }
  const removeBook = async (rec: SavedNotes) => {
    await deleteNotes(rec.key)
    setAsking(null)
    setList((l) => (l ?? []).filter((r) => r.key !== rec.key))
  }

  const tabs: { id: Tab; icon: LucideIcon; label: string; n: number }[] = [
    { id: 'reading', icon: BookOpen, label: L('পড়ছি', 'Reading now'), n: reading.length },
    { id: 'finished', icon: BookCheck, label: L('পড়া শেষ', 'Finished'), n: finished.length },
    { id: 'bookmarks', icon: Bookmark, label: L('বুকমার্ক', 'Bookmarks'), n: bookmarks.length },
    { id: 'notebook', icon: NotebookPen, label: L('আমার খাতা', 'My notebook'), n: entries.length },
  ]
  const typeLabel: Record<MarkType, string> = {
    hl: L('রাঙানো শব্দ', 'Highlights'),
    note: L('মন্তব্য', 'Comments'),
    text: L('লেখা', 'Text'),
    ink: L('আঁকা', 'Drawings'),
    shape: L('আকার', 'Shapes'),
    sticker: L('স্টিকার', 'Stickers'),
  }
  const open = (book: StoryBook, page: number) => `/stories/${book.id}?page=${page}`

  return (
    <StoryPinGate>
      <Page title={L('আমার পড়া', 'My reading')} backTo="/stories">
      <div role="tablist" className="drop-nav mt-3 grid grid-cols-2 gap-1 rounded-[1.6rem] bg-white p-1 shadow sm:grid-cols-4 print:hidden">
        {tabs.map(({ id, icon: Icon, label, n }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold transition-colors ${tab === id ? 'bg-ink text-white shadow' : 'text-ink/75 hover:bg-cream'}`}
          >
            <Icon size={16} /> {label} <span className="opacity-60">({N(n)})</span>
          </button>
        ))}
      </div>

      {list === null ? null : tab === 'reading' || tab === 'finished' ? (
        <BookGrid
          items={tab === 'reading' ? reading : finished}
          empty={tab === 'reading' ? L('এখনো কোনো বই পড়া শুরু হয়নি। গল্পসল্পের তাক থেকে একটা বই খোলো!', 'No book started yet. Open one from the story shelf!') : L('এখনো কোনো বই শেষ হয়নি।', 'No book finished yet.')}
          asking={asking}
          setAsking={setAsking}
          onRemove={removeBook}
        />
      ) : tab === 'bookmarks' ? (
        bookmarks.length ? (
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {bookmarks.map((b) => (
              <li key={`${b.book.id}-${b.page}`}>
                <Link to={open(b.book, b.page)} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow transition-transform hover:-translate-y-0.5">
                  <Bookmark className="shrink-0 text-berry" size={20} />
                  <span className="min-w-0 flex-1 truncate font-bold text-ink">{pick(b.book.title)}</span>
                  <span className="shrink-0 text-sm font-bold text-ink/60">
                    {L('পাতা', 'Page')} {N(b.page)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty text={L('বই পড়ার সময় উপরের বুকমার্ক চাপলে পাতাটি এখানে থাকবে।', 'Tap the bookmark while reading and the page will be kept here.')} />
        )
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-1.5 print:hidden">
            <button type="button" onClick={() => setType('all')} className={chip(type === 'all')}>
              {L('সব', 'All')}
            </button>
            {(Object.keys(typeLabel) as MarkType[]).map((t) => {
              const Icon = TYPE_ICON[t]
              return (
                <button key={t} type="button" onClick={() => setType(t)} className={chip(type === t)}>
                  <Icon size={14} /> {typeLabel[t]}
                </button>
              )
            })}
            <span className="mx-1 h-6 w-px bg-ink/10" aria-hidden />
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(color === c ? 'all' : c)}
                className={`size-7 rounded-full ring-2 transition-transform hover:scale-110 ${color === c ? 'ring-ink ring-offset-2' : 'ring-white'}`}
                style={{ background: c }}
                aria-label={c}
                aria-pressed={color === c}
              />
            ))}
            <button type="button" onClick={() => window.print()} className={`${chip(false)} ml-auto`}>
              <Printer size={14} /> {L('প্রিন্ট', 'Print')}
            </button>
          </div>
          {shown.length ? (
            <div className="mt-3 flex flex-col gap-4">
              {groupBy(shown, (e) => e.book.id).map(([, items]) => (
                <section key={items[0].book.id} className="rounded-3xl bg-white p-3 shadow sm:p-4">
                  <h2 className="mb-2 flex items-center gap-2 text-lg font-extrabold text-ink">
                    <span className="size-3 rounded-full" style={{ background: storyCategories[items[0].book.category].from }} />
                    {pick(items[0].book.title)}
                  </h2>
                  <ul className="flex flex-col gap-2">
                    {items.map((e) => (
                      <motion.li key={e.mark.id} layout className="flex items-start gap-3 rounded-2xl bg-cream/50 p-2">
                        <Link to={open(e.book, e.page)} className="shrink-0">
                          <MarkThumb entry={e} />
                        </Link>
                        <Link to={open(e.book, e.page)} className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5 text-xs font-extrabold text-ink/55">
                            {(() => {
                              const Icon = TYPE_ICON[e.mark.t]
                              return <Icon size={13} />
                            })()}
                            {typeLabel[e.mark.t]} · {L('পাতা', 'Page')} {N(e.page)}
                          </span>
                          <MarkText mark={e.mark} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeMark(e)}
                          className="flex size-8 shrink-0 items-center justify-center rounded-full text-ink/45 hover:bg-berry/10 hover:text-berry print:hidden"
                          aria-label={L('মুছে ফেলো', 'Delete')}
                        >
                          <Trash2 size={15} />
                        </button>
                      </motion.li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <Empty text={L('বই পড়ার সময় রাঙানো শব্দ, মন্তব্য, লেখা আর আঁকা সব এখানে জমা হবে।', 'Your highlights, comments, notes and drawings from every book will gather here.')} />
          )}
        </>
      )}
    </Page>
    </StoryPinGate>
  )
}

const chip = (active: boolean) =>
  `inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-bold transition-colors ${active ? 'bg-ink text-white shadow' : 'bg-white text-ink/75 shadow-sm hover:bg-cream'}`

function groupBy<T>(items: T[], key: (t: T) => string): [string, T[]][] {
  const m = new Map<string, T[]>()
  for (const i of items) m.set(key(i), [...(m.get(key(i)) ?? []), i])
  return [...m]
}

function Empty({ text }: { text: string }) {
  const { L } = useT()
  return (
    <div className="mt-6 flex flex-col items-center gap-3 rounded-3xl bg-white/80 p-8 text-center text-ink/65 shadow">
      <NotebookPen size={40} className="text-grape/60" />
      <p className="max-w-md font-semibold">{text}</p>
      <Link to="/stories" className="rounded-full bg-ink px-4 py-2 text-sm font-bold text-white hover:bg-grape">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen size={16} /> {L('গল্পসল্পের তাক', 'The story shelf')}
        </span>
      </Link>
    </div>
  )
}

function BookGrid({
  items,
  empty,
  asking,
  setAsking,
  onRemove,
}: {
  items: { rec: SavedNotes; book: StoryBook }[]
  empty: string
  asking: string | null
  setAsking: (k: string | null) => void
  onRemove: (rec: SavedNotes) => void
}) {
  const { L, N, pick } = useT()
  if (!items.length) return <Empty text={empty} />
  return (
    <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map(({ rec, book }) => {
        const total = book.pages ?? 1
        const done = Math.min(1, rec.notes.seen.length / total)
        const c = countMarks(rec.notes)
        const marks = c.hl + c.note + c.text + c.ink + c.shape + c.sticker
        return (
          <li key={rec.key} className="flex flex-col gap-2 rounded-3xl bg-white p-3 shadow">
            <Link to={`/stories/${book.id}?page=${rec.notes.lastPage}`} className="group block">
              <span className="block transition-transform duration-300 group-hover:-translate-y-1">
                {book.cover ? (
                  <img src={storyAsset(book.cover)} alt="" className="aspect-[3/4] w-full rounded-xl bg-cream object-cover shadow" />
                ) : (
                  <StoryCover book={book} soon={false} />
                )}
              </span>
              <span className="mt-2 block truncate font-extrabold text-ink">{pick(book.title)}</span>
            </Link>
            <span className="h-2 overflow-hidden rounded-full bg-cream" role="progressbar" aria-valuenow={Math.round(done * 100)} aria-valuemin={0} aria-valuemax={100}>
              <span className="block h-full rounded-full bg-gradient-to-r from-sun to-berry" style={{ width: `${done * 100}%` }} />
            </span>
            <span className="flex items-center justify-between text-xs font-bold text-ink/60">
              <span>
                {L('পাতা', 'Page')} {N(rec.notes.lastPage)} / {N(total)}
              </span>
              {marks > 0 && (
                <span className="inline-flex items-center gap-1">
                  <NotebookPen size={12} /> {N(marks)}
                </span>
              )}
            </span>
            {asking === rec.key ? (
              <span className="flex gap-1">
                <button type="button" onClick={() => onRemove(rec)} className="flex-1 rounded-full bg-berry px-2 py-1 text-xs font-bold text-white">
                  {L('হ্যাঁ, মুছে দাও', 'Yes, delete')}
                </button>
                <button type="button" onClick={() => setAsking(null)} className="flex-1 rounded-full bg-cream px-2 py-1 text-xs font-bold text-ink">
                  {L('না', 'No')}
                </button>
              </span>
            ) : (
              <button type="button" onClick={() => setAsking(rec.key)} className="inline-flex items-center justify-center gap-1 rounded-full px-2 py-1 text-xs font-bold text-ink/50 hover:bg-berry/10 hover:text-berry">
                <Trash2 size={12} /> {L('পড়া আর দাগ মুছে দাও', 'Forget reading and marks')}
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/** What a mark says, in a line or two. */
function MarkText({ mark }: { mark: Mark }) {
  const { L, N } = useT()
  switch (mark.t) {
    case 'hl':
      return (
        <q className="mt-0.5 line-clamp-3 rounded px-1 font-semibold text-ink" style={{ background: `${mark.color}99` }}>
          {mark.text}
        </q>
      )
    case 'note':
      return (
        <span className="mt-0.5 block text-ink">
          <span className="line-clamp-3 font-semibold whitespace-pre-wrap">{mark.text || L('(খালি মন্তব্য)', '(empty comment)')}</span>
          {!!mark.replies?.length && <span className="text-xs font-bold text-grape">{L(`${N(mark.replies.length)}টি উত্তর`, `${mark.replies.length} replies`)}</span>}
        </span>
      )
    case 'text':
      return <span className="mt-0.5 line-clamp-3 block font-semibold whitespace-pre-wrap" style={{ color: mark.color }}>{mark.text}</span>
    case 'sticker':
      return <Emoji char={mark.emoji} size={28} className="mt-0.5" />
    default:
      return <span className="mt-0.5 block text-sm text-ink/60">{L('পাতায় আঁকা', 'Drawn on the page')}</span>
  }
}

/** The page the mark is on, small, with the mark drawn on it (scanned books), or a coloured tile. */
function MarkThumb({ entry }: { entry: Entry }) {
  const { N } = useT()
  const [aspect, setAspect] = useState(0.72)
  const { book, page, mark } = entry
  const img = book.format === 'scan' || book.format === 'pictures' ? `stories/${book.id}/p${String(page).padStart(3, '0')}.webp` : null
  const W = 1000
  const H = W / aspect
  return (
    <span className="relative block w-16 overflow-hidden rounded-lg bg-[#fffdf7] shadow ring-1 ring-ink/10" style={{ aspectRatio: aspect }}>
      {img ? (
        <img src={storyAsset(img)} alt="" className="absolute inset-0 size-full object-contain" onLoad={(e) => setAspect(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)} />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-lg font-extrabold text-ink/25">{N(page)}</span>
      )}
      {(mark.t === 'ink' || mark.t === 'shape') && (
        <svg className="absolute inset-0 size-full" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
          {mark.t === 'ink' ? (
            <polyline
              points={mark.pts.reduce<string[]>((a, v, i) => (i % 2 ? (a[a.length - 1] += `,${v * H}`, a) : [...a, `${v * W}`]), []).join(' ')}
              fill="none"
              stroke={mark.color}
              strokeWidth={Math.max(mark.w * W, 12)}
              strokeLinecap="round"
              opacity={mark.tool === 'marker' ? 0.5 : 1}
            />
          ) : (
            <path d={shapePath(mark.kind, mark.x1 * W, mark.y1 * H, mark.x2 * W, mark.y2 * H)} fill={mark.fill ?? 'none'} fillOpacity={0.35} stroke={mark.stroke} strokeWidth={Math.max(mark.w * W, 12)} />
          )}
        </svg>
      )}
    </span>
  )
}
