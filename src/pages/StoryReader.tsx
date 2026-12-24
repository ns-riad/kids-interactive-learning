/**
 * The story reader (#/stories/:id, docs/plans/storybooks.md): a book whose pages turn like paper, one page or two,
 * with the marking tools beside it, reading aloud, zoom, paper tones and full screen. The learner's marks and
 * where they stopped are kept per learner and book (src/lib/stories/notes.ts).
 *
 * `?page=n` opens at page n (My reading links here). Books that may not be copied (ia-embed) open Internet
 * Archive's own viewer instead; link books open the source site from the shelf.
 */
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router-dom'
import { TopBar } from '../components/TopBar'
import { FlipBook, type FlipBookHandle, type FlipPage } from '../components/stories/reader/FlipBook'
import { BackCover, BlankPage, CreditPage, FrontCover, ScanPage, TextPage } from '../components/stories/reader/StoryPages'
import { Toolbar } from '../components/stories/reader/Toolbar'
import { defaultOptions, ReaderContext, type Paper, type ReaderCtx, type Tool, type ToolOptions } from '../components/stories/reader/tools'
import '../components/stories/reader/reader.css'
import { storyById } from '../content/stories/shelf'
import type { StoryData } from '../content/stories/types'
import { useT } from '../i18n/useT'
import { useFullscreen } from '../lib/fullscreen'
import { useProgress } from '../lib/progress/ProgressContext'
import { playPageTurn, preloadPageTurn } from '../lib/sfx'
import { isMuted, speak, stopSpeaking } from '../lib/speech'
import { textClip } from '../lib/clipId'
import { loadStory, storyAsset } from '../lib/stories/load'
import { emptyNotes, loadNotes, notesKey, saveNotes, type Mark, type StoryNotes } from '../lib/stories/notes'

const PREFS_KEY = 'khelaghor.reader.v1'
type Prefs = { paper: Paper; textScale: number; twoPage?: boolean; opts: ToolOptions }
function loadPrefs(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}') as Partial<Prefs>
    return { paper: p.paper ?? 'white', textScale: p.textScale ?? 1, twoPage: p.twoPage, opts: { ...defaultOptions, ...p.opts } }
  } catch {
    return { paper: 'white', textScale: 1, opts: defaultOptions }
  }
}
const TEXT_SCALES = [0.85, 1, 1.15, 1.3]
const ZOOMS = [1, 1.25, 1.5, 2]
/** Shape of a text book's page: a little taller than A5. */
const TEXT_ASPECT = 0.7

type Step = { page: number; before: Mark[]; after: Mark[] }

export default function StoryReader() {
  const { id = '' } = useParams()
  const book = storyById(id)
  const [data, setData] = useState<StoryData | null | undefined>(undefined)
  useEffect(() => {
    let live = true
    void loadStory(id).then((d) => live && setData(d))
    return () => {
      live = false
    }
  }, [id])
  if (!book || data === null) return <Navigate to="/stories" replace />
  if (book.format === 'link') return <Navigate to="/stories" replace />
  if (data === undefined) return <ReaderLoading />
  if (data.format === 'embed') return <EmbedReader title={book.title} data={data} />
  return <Reader key={id} bookId={id} data={data} />
}

function ReaderLoading() {
  const { L } = useT()
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar title={L('গল্পসল্প', 'Story books')} backTo="/stories" />
      <div className="flex flex-1 items-center justify-center text-ink/60">
        <Loader2 className="animate-spin" aria-label={L('বই খুলছে', 'Opening the book')} />
      </div>
    </div>
  )
}

/** A book that may not be copied: Internet Archive's own viewer, with its credit. */
function EmbedReader({ title, data }: { title: { bn: string; en: string }; data: StoryData }) {
  const { L, pick } = useT()
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar title={pick(title)} backTo="/stories" />
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-2 px-3 pb-4 sm:px-6">
        <p className="rounded-2xl bg-white/85 px-4 py-2 text-sm text-ink/70">
          {L(
            'এই বইটি ইন্টারনেট আর্কাইভের নিজের পাঠকে খোলা হয়েছে, কারণ বইটির কপিরাইট এখনো প্রকাশকের। তাই এখানে দাগানো আর নোট রাখা যাবে না।',
            'This book opens in Internet Archive’s own reader because its publisher still holds the copyright, so highlighting and notes are not available here.',
          )}{' '}
          <a href={data.credit.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-grape underline">
            {data.credit.site} <ExternalLink size={13} />
          </a>
        </p>
        <iframe src={data.embed} title={pick(title)} className="min-h-[70dvh] w-full flex-1 rounded-2xl bg-white shadow" allowFullScreen />
      </div>
    </div>
  )
}

function Reader({ bookId, data }: { bookId: string; data: StoryData }) {
  const { N, pick } = useT()
  useEffect(preloadPageTurn, [])
  const book = storyById(bookId)!
  const { activeId } = useProgress()
  const key = notesKey(activeId ?? 'guest', bookId)
  const [params] = useSearchParams()
  const [notes, setNotes] = useState<StoryNotes | null>(null)
  const [prefs, setPrefs] = useState(loadPrefs)
  const [tool, setTool] = useState<Tool>('read')
  const [selected, setSelected] = useState<ReaderCtx['selected']>(null)
  const [editing, setEditing] = useState<ReaderCtx['editing']>(null)
  const [speaking, setSpeaking] = useState<ReaderCtx['speaking']>(null)
  const [zoom, setZoom] = useState(1)
  const [contents, setContents] = useState(false)
  const [history, setHistory] = useState<{ undo: Step[]; redo: Step[] }>({ undo: [], redo: [] })
  const flipRef = useRef<FlipBookHandle>(null)
  const frame = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 })
  const fs = useFullscreen(frame)
  const textBook = data.format === 'text'
  const total = data.pages.length

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
    } catch {
      /* private mode: the choices last for this visit */
    }
  }, [prefs])

  // The learner's marks and reading place.
  useEffect(() => {
    let live = true
    void loadNotes(key).then((n) => live && setNotes(n))
    return () => {
      live = false
    }
  }, [key])

  // Save soon after a change; `quiet` changes (only the reading place) do not wake the sync.
  const saveTimer = useRef<number | undefined>(undefined)
  const pendingLoud = useRef(false)
  const persist = useCallback(
    (n: StoryNotes, quiet: boolean) => {
      if (!quiet) pendingLoud.current = true
      window.clearTimeout(saveTimer.current)
      saveTimer.current = window.setTimeout(() => {
        const loud = pendingLoud.current
        pendingLoud.current = false
        void saveNotes(key, n, !loud)
      }, 500)
    },
    [key],
  )
  useEffect(() => () => window.clearTimeout(saveTimer.current), [])

  const update = useCallback(
    (fn: (n: StoryNotes) => StoryNotes, quiet = false) => {
      setNotes((prev) => {
        const next = { ...fn(prev ?? emptyNotes()), at: Date.now() }
        persist(next, quiet)
        return next
      })
    },
    [persist],
  )

  const setMarks = useCallback(
    (page: number, marks: Mark[]) => {
      setNotes((prev) => {
        const n = prev ?? emptyNotes()
        const before = n.pages[page] ?? []
        setHistory((h) => ({ undo: [...h.undo.slice(-49), { page, before, after: marks }], redo: [] }))
        const pages = { ...n.pages }
        if (marks.length) pages[page] = marks
        else delete pages[page]
        const next = { ...n, pages, at: Date.now() }
        persist(next, false)
        return next
      })
    },
    [persist],
  )
  const applyStep = (page: number, marks: Mark[]) =>
    update((n) => {
      const pages = { ...n.pages }
      if (marks.length) pages[page] = marks
      else delete pages[page]
      return { ...n, pages }
    })
  const undo = () => {
    const s = history.undo.at(-1)
    if (!s) return
    applyStep(s.page, s.before)
    setHistory((h) => ({ undo: h.undo.slice(0, -1), redo: [...h.redo, s] }))
    setSelected(null)
  }
  const redo = () => {
    const s = history.redo.at(-1)
    if (!s) return
    applyStep(s.page, s.after)
    setHistory((h) => ({ undo: [...h.undo, s], redo: h.redo.slice(0, -1) }))
  }

  // Book size: as large as the stage allows, one page or two.
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const ro = new ResizeObserver(() => setStageSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const wide = stageSize.w >= 900
  const twoPage = (prefs.twoPage ?? wide) && stageSize.w >= 560
  const aspect = textBook ? TEXT_ASPECT : (data.pages[0]?.ratio ?? TEXT_ASPECT)
  const fit = (() => {
    const availW = Math.max(0, stageSize.w - 16) / (twoPage ? 2 : 1)
    const availH = Math.max(0, stageSize.h - 16)
    let h = Math.min(availH, availW / aspect)
    h = Math.floor(h * zoom)
    return { w: Math.floor(h * aspect), h }
  })()

  // The pages of the book: cover, the story, the credit page, a blank to even up, and the back cover.
  const flipPages = useMemo<FlipPage[]>(() => {
    const list: FlipPage[] = [{ key: 'cover', hard: true, render: () => <FrontCover book={book} /> }]
    data.pages.forEach((_, i) =>
      list.push({ key: `p${i + 1}`, render: () => (textBook ? <TextPage data={data} page={i + 1} aspect={aspect} /> : <ScanPage data={data} page={i + 1} aspect={aspect} />) }),
    )
    list.push({ key: 'credit', render: () => <CreditPage book={book} data={data} /> })
    if (list.length % 2 === 1) list.push({ key: 'blank', render: () => <BlankPage /> })
    list.push({ key: 'back', hard: true, render: () => <BackCover book={book} /> })
    return list
  }, [book, data, textBook, aspect])

  // Where to open: ?page=, else where the learner stopped.
  // A book never opened before starts on its cover.
  const startPage = Number(params.get('page')) || (notes?.seen.length ? notes.lastPage : 0)
  const [index, setIndex] = useState(0)
  /** Story pages showing now (1-based), one or two. */
  const visible = useMemo(() => {
    const out: number[] = []
    if (twoPage) {
      const left = index % 2 === 1 ? index : index - 1
      for (const i of [left, left + 1]) if (i >= 1 && i <= total) out.push(i)
    } else if (index >= 1 && index <= total) out.push(index)
    return out
  }, [index, twoPage, total])
  const current = visible[0] ?? (index > total ? total : 1)

  // Remember where the learner is, and which pages they have seen.
  useEffect(() => {
    if (!notes || !visible.length) return
    const seen = [...new Set([...notes.seen, ...visible])].sort((a, b) => a - b)
    if (seen.length === notes.seen.length && notes.lastPage === visible[0]) return
    const finished = !notes.finishedAt && visible.includes(total) && seen.length >= Math.ceil(total * 0.8)
    update((n) => ({ ...n, lastPage: visible[0], seen, ...(finished ? { finishedAt: Date.now() } : {}) }), true)
  }, [visible, notes, total, update])

  const onFlip = useCallback((i: number) => {
    setIndex(i)
    setSelected(null)
    setEditing(null)
  }, [])
  const onTurnStart = useCallback(() => {
    lastTurnAt.current = Date.now()
    if (!isMuted()) playPageTurn()
  }, [])
  const go = (page: number) => flipRef.current?.go(page)

  // Keys: arrows turn pages; Escape puts the pen down; Delete removes the selected mark; Ctrl+Z / Ctrl+Y.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, [contenteditable]')) return
      if (e.key === 'ArrowRight') flipRef.current?.next()
      else if (e.key === 'ArrowLeft') flipRef.current?.prev()
      else if (e.key === 'Escape') {
        setTool('read')
        setSelected(null)
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selected) {
        setMarks(
          selected.page,
          (notes?.pages[selected.page] ?? []).filter((m) => m.id !== selected.id),
        )
        setSelected(null)
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        redo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Reading aloud: every paragraph of the pages in view, one after another; stops when the page turns.
  const readGen = useRef(0)
  // Paragraphs recorded with a natural voice (`npm run story:voices`): stories/<id>/audio/index.json lists them.
  // Loaded when the book opens, so a click can play the clip at once (Safari needs that).
  const [voiced, setVoiced] = useState<Set<string>>(() => new Set())
  useEffect(() => {
    let live = true
    fetch(`${import.meta.env.BASE_URL}stories/${data.id}/audio/index.json`)
      .then((r) => (r.ok && (r.headers.get('content-type') ?? '').includes('json') ? r.json() : []))
      .then((names: string[]) => live && setVoiced(new Set(names)))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [data.id])
  const sayPara = (text: string) => {
    const name = textClip(text)
    const src = voiced.has(name) ? `${import.meta.env.BASE_URL}stories/${data.id}/audio/${name}.mp3` : undefined
    return speak(text, data.lang, src ? { src } : { ttsOnly: true })
  }
  const stopReading = useCallback(() => {
    readGen.current++
    stopSpeaking()
    setSpeaking(null)
  }, [])
  useEffect(() => stopReading, [index, stopReading])
  const readAloud = async () => {
    if (speaking) return stopReading()
    const gen = ++readGen.current
    for (const page of visible) {
      const paras = data.pages[page - 1]?.text ?? []
      for (let i = 0; i < paras.length; i++) {
        if (gen !== readGen.current) return
        setSpeaking({ page, para: i })
        await sayPara(paras[i])
      }
    }
    if (gen === readGen.current) {
      setSpeaking(null)
      if (index + visible.length <= total) flipRef.current?.next()
    }
  }

  const bookmarked = !!notes?.bookmarks.includes(current)
  const toggleBookmark = () => update((n) => ({ ...n, bookmarks: bookmarked ? n.bookmarks.filter((b) => b !== current) : [...n.bookmarks, current].sort((a, b) => a - b) }))
  const clearPage = () => {
    for (const p of visible) if ((notes?.pages[p] ?? []).length) setMarks(p, [])
  }

  const ctx: ReaderCtx | null = notes
    ? {
        tool,
        opts: prefs.opts,
        notes,
        lang: data.lang,
        paper: prefs.paper,
        textScale: prefs.textScale,
        selected,
        select: setSelected,
        setMarks,
        editing,
        setEditing,
        speaking,
        sayWord: (w) => void speak(w.replace(/[^\p{L}\p{N}\p{M}'’-]/gu, ''), data.lang, { ttsOnly: true }),
      }
    : null

  const headings = textBook ? data.pages.flatMap((p, i) => (p.heading ? [{ page: i + 1, text: p.heading }] : [])) : []
  const nextPaper: Record<Paper, Paper> = { white: 'sepia', sepia: 'night', night: 'white' }
  const bookOuterW = fit.h > 40 ? Math.max(320, Math.round((twoPage ? fit.w * 2 : fit.w) + 16)) : undefined
  const touchStart = useRef<{ x: number; y: number; idx: number; turnAt: number } | null>(null)
  const lastTurnAt = useRef(0)
  const [touchPeek, setTouchPeek] = useState<'left' | 'right' | null>(null)
  const dockToolbar = wide && !!ctx && zoom === 1 && stageSize.w >= (bookOuterW ?? 0) + 136
  const toolbarProps = {
    tool,
    setTool: (t: Tool) => {
      setTool(t)
      setSelected(null)
    },
    opts: prefs.opts,
    setOpts: (o: Partial<ToolOptions>) => setPrefs((p) => ({ ...p, opts: { ...p.opts, ...o } })),
    canUndo: history.undo.length > 0,
    canRedo: history.redo.length > 0,
    onUndo: undo,
    onRedo: redo,
    onClearPage: clearPage,
    textBook,
    canTwoPage: stageSize.w >= 560,
    twoPage,
    onToggleTwoPage: () => setPrefs((p) => ({ ...p, twoPage: !twoPage })),
    canZoomOut: zoom > ZOOMS[0],
    canZoomIn: zoom < ZOOMS.at(-1)!,
    onZoomOut: () => setZoom((z) => ZOOMS[Math.max(0, ZOOMS.indexOf(z) - 1)]),
    onZoomIn: () => setZoom((z) => ZOOMS[Math.min(ZOOMS.length - 1, ZOOMS.indexOf(z) + 1)]),
    paper: prefs.paper,
    onCyclePaper: () => setPrefs((p) => ({ ...p, paper: nextPaper[p.paper] })),
    onCycleTextScale: () => setPrefs((p) => ({ ...p, textScale: TEXT_SCALES[(TEXT_SCALES.indexOf(p.textScale) + 1) % TEXT_SCALES.length] })),
    speaking: !!speaking,
    onReadAloud: () => void readAloud(),
    hasContents: headings.length > 1,
    onToggleContents: () => setContents((c) => !c),
    canBookmark: index > 0 && index <= total,
    bookmarked,
    onToggleBookmark: toggleBookmark,
    fullscreen: fs.full,
    onToggleFullscreen: () => void (fs.full ? fs.exit() : fs.enter()),
  }

  return (
    <div ref={frame} className={`story-reader flex h-dvh flex-col overflow-hidden ${fs.mode === 'page' ? 'fixed inset-0 z-[90]' : ''}`} data-paper={prefs.paper}>
      {!fs.full && <TopBar title={pick(book.title)} backTo="/stories" />}

      {contents && (
        <div className="relative z-50 mx-auto w-[calc(100%-1rem)] max-w-6xl sm:w-[calc(100%-2rem)]" style={bookOuterW ? { maxWidth: bookOuterW } : undefined}>
          <ul className="absolute right-2 mt-1 max-h-[60dvh] w-64 overflow-y-auto rounded-2xl bg-white p-1.5 shadow-xl ring-1 ring-ink/10">
            {headings.map((h) => (
              <li key={h.page}>
                <button
                  type="button"
                  onClick={() => {
                    go(h.page)
                    setContents(false)
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-left text-sm font-bold text-ink hover:bg-cream"
                >
                  <span className="truncate">{h.text}</span>
                  <span className="shrink-0 text-ink/50">{N(h.page)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* The book, with the single control bar hugged closely beside it on a wide screen. */}
      <div className="relative flex min-h-0 flex-1 gap-2 px-2 py-2 sm:px-4">
        {wide && ctx && !dockToolbar && (
          <div className="z-30 flex shrink-0 items-start pt-2">
            <Toolbar vertical {...toolbarProps} />
          </div>
        )}
        <div ref={stage} className={`story-stage relative min-w-0 flex-1 ${zoom > 1 ? 'overflow-auto' : 'overflow-hidden'}`}>
          <div className="flex min-h-full min-w-full items-center justify-center p-2" style={zoom > 1 ? { width: 'max-content', height: 'max-content' } : undefined}>
            {ctx && fit.h > 40 && (
              <div
                className="relative flex items-center justify-center"
                onPointerDown={(e) => {
                  if (e.pointerType === 'touch' && tool === 'read' && zoom === 1) {
                    const rect = e.currentTarget.getBoundingClientRect()
                    const relX = (e.clientX - rect.left) / Math.max(1, rect.width)
                    if (relX <= 0.36 && index > 0) setTouchPeek('left')
                    else if (relX >= 0.64 && index <= total) setTouchPeek('right')
                    else setTouchPeek(null)
                    touchStart.current = { x: e.clientX, y: e.clientY, idx: flipRef.current?.index() ?? index, turnAt: lastTurnAt.current }
                  } else {
                    setTouchPeek(null)
                    touchStart.current = null
                  }
                }}
                onPointerCancel={() => {
                  setTouchPeek(null)
                  touchStart.current = null
                }}
                onPointerUp={(e) => {
                  setTouchPeek(null)
                  const st = touchStart.current
                  touchStart.current = null
                  if (!st || tool !== 'read' || zoom !== 1) return
                  const dx = e.clientX - st.x
                  const dy = e.clientY - st.y
                  const rect = e.currentTarget.getBoundingClientRect()
                  const relX = (e.clientX - rect.left) / Math.max(1, rect.width)
                  // StPageFlip handles drags/swipes directly; only handle clean taps if StPageFlip didn't already flip.
                  if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
                    window.setTimeout(() => {
                      if (lastTurnAt.current > st.turnAt || (flipRef.current?.index() ?? index) !== st.idx) return
                      if (relX <= 0.36) flipRef.current?.prev()
                      else if (relX >= 0.64) flipRef.current?.next()
                    }, 30)
                  }
                }}
              >
                {dockToolbar && (
                  <div className="absolute top-2 right-full z-30 mr-3">
                    <Toolbar vertical {...toolbarProps} />
                  </div>
                )}
                <ReaderContext.Provider value={ctx}>
                  <FlipBook
                    ref={flipRef}
                    pages={flipPages}
                    pageW={fit.w}
                    pageH={fit.h}
                    twoPage={twoPage}
                    start={Math.min(startPage, total)}
                    dragToFlip={tool === 'read' && zoom === 1}
                    onFlip={onFlip}
                    onTurnStart={onTurnStart}
                  />
                </ReaderContext.Provider>
                {/* Mobile corner-curl hints that peel slightly when touching the left or right side of the book. */}
                {!wide && tool === 'read' && zoom === 1 && (
                  <>
                    {index > 0 && (
                      <span
                        aria-hidden
                        className={`pointer-events-none absolute bottom-0 left-0 z-20 origin-bottom-left rounded-tr-2xl bg-gradient-to-tr from-[#d9c9b2]/90 via-[#f7efe3]/90 to-transparent shadow-sm transition-transform duration-150 ${
                          touchPeek === 'left' ? 'size-12 scale-110' : 'size-6'
                        }`}
                      />
                    )}
                    {index <= total && (
                      <span
                        aria-hidden
                        className={`pointer-events-none absolute right-0 bottom-0 z-20 origin-bottom-right rounded-tl-2xl bg-gradient-to-tl from-[#d9c9b2]/90 via-[#f7efe3]/90 to-transparent shadow-sm transition-transform duration-150 ${
                          touchPeek === 'right' ? 'size-12 scale-110' : 'size-6'
                        }`}
                      />
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Turning pages, and the tools on a phone, aligned to the book's width. */}
      <div
        className="mx-auto flex w-[calc(100%-1rem)] max-w-6xl flex-col gap-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:w-[calc(100%-2rem)]"
        style={bookOuterW ? { maxWidth: bookOuterW } : undefined}
      >
        {!wide && ctx && (
          <div className="flex min-w-0 justify-center">
            <Toolbar vertical={false} {...toolbarProps} />
          </div>
        )}
        <PageSlider
          data={data}
          index={index}
          visible={visible}
          total={total}
          onPrev={() => flipRef.current?.prev()}
          onNext={() => flipRef.current?.next()}
          onGo={go}
        />
      </div>
    </div>
  )
}

/** Previous and next, and a slider whose round handle carries the current page number. */
function PageSlider({
  data,
  index,
  visible,
  total,
  onPrev,
  onNext,
  onGo,
}: {
  data: StoryData
  index: number
  visible: number[]
  total: number
  onPrev: () => void
  onNext: () => void
  onGo: (i: number) => void
}) {
  const { L, N } = useT()
  const [drag, setDrag] = useState<number | null>(null)
  const shown = drag ?? Math.min(Math.max(index, 0), total)
  const pct = total > 0 ? (shown / total) * 100 : 0
  const peek = drag !== null && drag >= 1 ? data.pages[drag - 1] : null
  const pillText =
    drag !== null
      ? drag === 0
        ? L('প্রচ্ছদ', 'Cover')
        : N(drag)
      : index === 0
        ? L('প্রচ্ছদ', 'Cover')
        : index > total
          ? N(total)
          : visible.length > 1
            ? `${N(visible[0])}–${N(visible[1])}`
            : N(visible[0] ?? 1)
  const btn = 'flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-ink shadow ring-1 ring-ink/10 transition-transform hover:-translate-y-0.5 disabled:opacity-30'
  return (
    <div className="relative flex items-center gap-2">
      <button type="button" className={btn} onClick={onPrev} disabled={index === 0} aria-label={L('আগের পাতা', 'Previous page')}>
        <ChevronLeft size={22} />
      </button>
      <div className="relative flex h-10 min-w-0 flex-1 items-center">
        {/* Track */}
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/80 shadow-inner ring-1 ring-ink/10">
          <div className="h-full rounded-full bg-grape/75" style={{ width: `${pct}%` }} />
        </div>
        {/* Round thumb handle showing the page number */}
        <div
          className="pointer-events-none absolute top-1/2 flex h-8 min-w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-grape px-2 text-xs font-extrabold whitespace-nowrap text-white shadow-md ring-2 ring-white"
          style={{ left: `calc(${pct}% * 0.92 + 4%)` }}
          aria-hidden
        >
          {pillText}
        </div>
        <input
          type="range"
          min={0}
          max={total}
          value={shown}
          onChange={(e) => setDrag(Number(e.target.value))}
          onPointerUp={() => {
            if (drag !== null) onGo(drag)
            setDrag(null)
          }}
          onKeyUp={() => {
            if (drag !== null) onGo(drag)
            setDrag(null)
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          aria-label={L('পাতায় যাও', 'Go to page')}
          aria-valuetext={drag === 0 || index === 0 ? L('প্রচ্ছদ', 'Cover') : `${pillText} / ${N(total)}`}
        />
      </div>
      <button type="button" className={btn} onClick={onNext} disabled={index >= total + 2} aria-label={L('পরের পাতা', 'Next page')}>
        <ChevronRight size={22} />
      </button>
      {drag !== null && (
        <div className="pointer-events-none absolute bottom-full left-1/2 mb-2 w-36 -translate-x-1/2 rounded-xl bg-white p-1.5 text-center shadow-xl ring-1 ring-ink/10">
          {peek?.img ? (
            <img src={storyAsset(peek.img)} alt="" className="mx-auto max-h-40 rounded" />
          ) : (
            <p className="line-clamp-4 text-xs text-ink/70">{drag === 0 ? L('বইয়ের প্রচ্ছদ', 'Book cover') : (peek?.heading ?? peek?.text?.[0])}</p>
          )}
          <span className="mt-1 block text-xs font-extrabold text-ink">{drag === 0 ? L('প্রচ্ছদ', 'Cover') : `${L('পাতা', 'Page')} ${N(drag)}`}</span>
        </div>
      )}
    </div>
  )
}
