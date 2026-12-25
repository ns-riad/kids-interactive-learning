/**
 * The reader's single unified control bar: marking tools plus page/view actions.
 * A floating vertical bar beside the book on a wide screen, or a compact horizontal row under it on a phone.
 * Each tool's options popover opens directly beside its own button.
 */
import {
  ArrowUpRight,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronRight,
  Circle,
  Eraser,
  FileText,
  Hand,
  Highlighter,
  List,
  Maximize2,
  MessageSquarePlus,
  Minimize2,
  Minus,
  Moon,
  MousePointer2,
  NotebookPen,
  Pause,
  PenLine,
  Redo2,
  Shapes,
  Square,
  Star,
  Sticker,
  Sun,
  Trash2,
  Type,
  Undo2,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
  type LucideIcon,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { ShapeKind } from '../../../lib/stories/notes'
import { useT } from '../../../i18n/useT'
import { Emoji } from '../../Emoji'
import { HIGHLIGHTS, INKS, PEN_SIZES, SHAPES, STICKERS, type Paper, type Tool, type ToolOptions } from './tools'

const SHAPE_ICON: Record<ShapeKind, LucideIcon> = { rect: Square, ellipse: Circle, line: Minus, arrow: ArrowUpRight, star: Star, tick: Check, cross: X }

type Props = {
  tool: Tool
  setTool: (t: Tool) => void
  opts: ToolOptions
  setOpts: (o: Partial<ToolOptions>) => void
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
  onClearPage: () => void
  /** Text books: the highlighter snaps to words. */
  textBook: boolean
  vertical: boolean
  /** On mobile, tools sit in a wrapped bar at the bottom while view controls sit in ReaderTopControls at the top. */
  toolsOnly?: boolean
  // Reader view & page controls merged into the single bar on desktop:
  canTwoPage: boolean
  twoPage: boolean
  onToggleTwoPage: () => void
  canZoomOut: boolean
  canZoomIn: boolean
  onZoomOut: () => void
  onZoomIn: () => void
  /** Zoom buttons; off on a phone, where two fingers pinch the page instead. */
  showZoom?: boolean
  paper: Paper
  onCyclePaper: () => void
  onCycleTextScale: () => void
  speaking: boolean
  onReadAloud: () => void
  hasContents: boolean
  onToggleContents: () => void
  canBookmark: boolean
  bookmarked: boolean
  onToggleBookmark: () => void
  fullscreen: boolean
  onToggleFullscreen: () => void
}

export function Toolbar({
  tool,
  setTool,
  opts,
  setOpts,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onClearPage,
  textBook,
  vertical,
  toolsOnly = false,
  canTwoPage,
  twoPage,
  onToggleTwoPage,
  canZoomOut,
  canZoomIn,
  onZoomOut,
  onZoomIn,
  showZoom = true,
  paper,
  onCyclePaper,
  onCycleTextScale,
  speaking,
  onReadAloud,
  hasContents,
  onToggleContents,
  canBookmark,
  bookmarked,
  onToggleBookmark,
  fullscreen,
  onToggleFullscreen,
}: Props) {
  const { L } = useT()
  const [open, setOpen] = useState(true)
  const [mobilePage, setMobilePage] = useState<0 | 1 | 2>(0)
  const [anchorTop, setAnchorTop] = useState(0)
  const barRef = useRef<HTMLDivElement>(null)

  const choose = (id: Tool, el: HTMLButtonElement) => {
    if (barRef.current) {
      setAnchorTop(Math.max(0, el.offsetTop - barRef.current.scrollTop))
    }
    if (id === tool) setOpen((o) => !o)
    else {
      setTool(id)
      setOpen(true)
    }
  }

  const tools: { id: Tool; icon: LucideIcon; label: string }[] = [
    { id: 'read', icon: Hand, label: L('পড়ো ও পাতা ওল্টাও', 'Read and turn pages') },
    { id: 'select', icon: MousePointer2, label: L('বেছে নাও ও সরাও', 'Select and move') },
    { id: 'highlight', icon: Highlighter, label: textBook ? L('শব্দ রাঙাও', 'Highlight words') : L('রং দিয়ে দাগাও', 'Highlighter') },
    { id: 'pen', icon: PenLine, label: L('কলম', 'Pen') },
    { id: 'shape', icon: Shapes, label: L('আকার', 'Shapes') },
    { id: 'text', icon: Type, label: L('লেখার বাক্স', 'Text box') },
    { id: 'note', icon: MessageSquarePlus, label: L('মন্তব্য', 'Comment') },
    { id: 'sticker', icon: Sticker, label: L('স্টিকার', 'Sticker') },
    { id: 'eraser', icon: Eraser, label: L('রাবার', 'Eraser') },
  ]
  const btn = (active: boolean) =>
    `flex ${vertical ? 'size-9' : 'size-8'} shrink-0 items-center justify-center rounded-xl transition-all ${active ? 'bg-ink text-white shadow-md' : 'text-ink/75 hover:-translate-y-0.5 hover:bg-cream hover:text-ink'} disabled:opacity-30`

  const toolMap = Object.fromEntries(tools.map((t) => [t.id, t])) as Record<Tool, (typeof tools)[number]>
  const renderToolBtn = (id: Tool) => {
    const { icon: Icon, label } = toolMap[id]
    return (
      <button key={id} type="button" onClick={(e) => choose(id, e.currentTarget)} className={btn(tool === id)} aria-pressed={tool === id} title={label} aria-label={label}>
        <Icon size={vertical ? 18 : 16} />
      </button>
    )
  }

  if (!vertical) {
    // Mobile: guaranteed single-row bar with an angle-bracket pager (`>`) to cycle through 3 compact control pages.
    const nextPage = () => setMobilePage((p) => ((p + 1) % 3) as 0 | 1 | 2)
    return (
      <div className="story-toolbar relative flex w-full max-w-full min-w-0 justify-center">
        <div
          ref={barRef}
          className="drop-nav flex max-w-full flex-nowrap items-center justify-center gap-0.5 rounded-2xl bg-white/90 p-1 shadow-lg ring-1 ring-ink/10 backdrop-blur"
          role="toolbar"
          aria-orientation="horizontal"
          aria-label={L('বই ও লেখার সরঞ্জাম', 'Reader and marking tools')}
        >
          {mobilePage === 0 && (
            <>
              {renderToolBtn('read')}
              {renderToolBtn('highlight')}
              {renderToolBtn('pen')}
              <button type="button" className={btn(false)} onClick={onCyclePaper} aria-label={L('পাতার রং', 'Paper colour')} title={L('পাতার রং: সাদা, পুরনো কাগজ, রাত', 'Paper: white, sepia, night')}>
                {paper === 'night' ? <Moon size={16} /> : <Sun size={16} />}
              </button>
              {textBook && (
                <button
                  type="button"
                  className={`${btn(false)} ${speaking ? 'bg-sun/60' : ''}`}
                  onClick={onReadAloud}
                  aria-label={speaking ? L('থামো', 'Stop') : L('পড়ে শোনাও', 'Read aloud')}
                  title={speaking ? L('থামো', 'Stop') : L('পড়ে শোনাও', 'Read aloud')}
                >
                  {speaking ? <Pause size={16} /> : <Volume2 size={16} />}
                </button>
              )}
              {hasContents && (
                <button type="button" className={btn(false)} onClick={onToggleContents} aria-label={L('সূচি', 'Contents')} title={L('সূচি', 'Contents')}>
                  <List size={16} />
                </button>
              )}
              <button
                type="button"
                className={`${btn(false)} ${bookmarked ? 'text-berry' : ''}`}
                onClick={onToggleBookmark}
                disabled={!canBookmark}
                aria-label={bookmarked ? L('বুকমার্ক তুলে নাও', 'Remove bookmark') : L('বুকমার্ক', 'Bookmark')}
                title={bookmarked ? L('বুকমার্ক তুলে নাও', 'Remove bookmark') : L('বুকমার্ক', 'Bookmark')}
              >
                {bookmarked ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
              </button>
              <button
                type="button"
                className={btn(false)}
                onClick={onToggleFullscreen}
                aria-label={fullscreen ? L('ছোট পর্দা', 'Exit full screen') : L('পুরো পর্দা', 'Full screen')}
                title={fullscreen ? L('ছোট পর্দা', 'Exit full screen') : L('পুরো পর্দা', 'Full screen')}
              >
                {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            </>
          )}

          {mobilePage === 1 && <>{tools.map((t) => renderToolBtn(t.id))}</>}

          {mobilePage === 2 && (
            <>
              <button type="button" onClick={onUndo} disabled={!canUndo} className={btn(false)} title={L('আগের মতো', 'Undo')} aria-label={L('আগের মতো', 'Undo')}>
                <Undo2 size={16} />
              </button>
              <button type="button" onClick={onRedo} disabled={!canRedo} className={btn(false)} title={L('আবার করো', 'Redo')} aria-label={L('আবার করো', 'Redo')}>
                <Redo2 size={16} />
              </button>
              <button type="button" onClick={onClearPage} className={btn(false)} title={L('এই পাতার সব দাগ মোছো', 'Clear this page')} aria-label={L('এই পাতার সব দাগ মোছো', 'Clear this page')}>
                <Trash2 size={16} />
              </button>
              {showZoom && (
                <>
                  <button type="button" className={btn(false)} onClick={onZoomOut} disabled={!canZoomOut} aria-label={L('ছোট করো', 'Zoom out')} title={L('ছোট করো', 'Zoom out')}>
                    <ZoomOut size={16} />
                  </button>
                  <button type="button" className={btn(false)} onClick={onZoomIn} disabled={!canZoomIn} aria-label={L('বড় করো', 'Zoom in')} title={L('বড় করো', 'Zoom in')}>
                    <ZoomIn size={16} />
                  </button>
                </>
              )}
              {textBook && (
                <button type="button" className={btn(false)} onClick={onCycleTextScale} aria-label={L('লেখার মাপ', 'Text size')} title={L('লেখার মাপ', 'Text size')}>
                  <Type size={16} />
                </button>
              )}
              <Link to="/stories/mine" className={btn(false)} aria-label={L('আমার পড়া', 'My reading')} title={L('আমার পড়া', 'My reading')}>
                <NotebookPen size={16} />
              </Link>
            </>
          )}

          <span className="mx-0.5 h-5 w-px shrink-0 bg-ink/15" aria-hidden />
          <button
            type="button"
            onClick={nextPage}
            aria-label={L('আরও সরঞ্জাম', 'More tools')}
            title={L('আরও সরঞ্জাম', 'More tools')}
            className="flex h-8 shrink-0 items-center gap-0.5 rounded-xl bg-cream/80 px-1.5 text-ink/80 transition hover:bg-cream hover:text-ink"
          >
            <span className="text-[10px] font-extrabold">{mobilePage + 1}/3</span>
            <ChevronRight size={15} />
          </button>
        </div>
        {open && <Options tool={tool} opts={opts} setOpts={setOpts} vertical={false} anchorTop={anchorTop} />}
      </div>
    )
  }

  return (
    <div className="story-toolbar relative flex flex-col items-center">
      <div
        ref={barRef}
        className={`drop-nav flex rounded-2xl bg-white/90 shadow-lg ring-1 ring-ink/10 backdrop-blur ${
          vertical ? 'max-h-[calc(100dvh-7.5rem)] flex-col gap-1 overflow-y-auto p-1.5' : 'max-w-full flex-wrap justify-center gap-0.5 p-1 sm:gap-1 sm:p-1.5'
        }`}
        role="toolbar"
        aria-orientation={vertical ? 'vertical' : 'horizontal'}
        aria-label={L('বই ও লেখার সরঞ্জাম', 'Reader and marking tools')}
      >
        {tools.map(({ id, icon: Icon, label }) => (
          <button key={id} type="button" onClick={(e) => choose(id, e.currentTarget)} className={btn(tool === id)} aria-pressed={tool === id} title={label} aria-label={label}>
            <Icon size={vertical ? 18 : 16} />
          </button>
        ))}
        <span className={vertical ? 'my-0.5 h-px w-7 shrink-0 bg-ink/10' : 'mx-0.5 hidden h-7 w-px shrink-0 bg-ink/10 sm:block'} aria-hidden />
        <button type="button" onClick={onUndo} disabled={!canUndo} className={btn(false)} title={L('আগের মতো', 'Undo')} aria-label={L('আগের মতো', 'Undo')}>
          <Undo2 size={18} />
        </button>
        <button type="button" onClick={onRedo} disabled={!canRedo} className={btn(false)} title={L('আবার করো', 'Redo')} aria-label={L('আবার করো', 'Redo')}>
          <Redo2 size={18} />
        </button>
        <button type="button" onClick={onClearPage} className={btn(false)} title={L('এই পাতার সব দাগ মোছো', 'Clear this page')} aria-label={L('এই পাতার সব দাগ মোছো', 'Clear this page')}>
          <Trash2 size={18} />
        </button>
        {!toolsOnly && (
          <>
            <span className={vertical ? 'my-0.5 h-px w-7 shrink-0 bg-ink/10' : 'mx-0.5 hidden h-7 w-px shrink-0 bg-ink/10 sm:block'} aria-hidden />
            {canTwoPage && (
              <button
                type="button"
                className={btn(false)}
                onClick={onToggleTwoPage}
                title={twoPage ? L('এক পাতা', 'One page') : L('দুই পাতা', 'Two pages')}
                aria-label={twoPage ? L('এক পাতা', 'One page') : L('দুই পাতা', 'Two pages')}
              >
                {twoPage ? <FileText size={18} /> : <BookOpen size={18} />}
              </button>
            )}
            {showZoom && (
              <>
                <button type="button" className={btn(false)} onClick={onZoomOut} disabled={!canZoomOut} aria-label={L('ছোট করো', 'Zoom out')} title={L('ছোট করো', 'Zoom out')}>
                  <ZoomOut size={18} />
                </button>
                <button type="button" className={btn(false)} onClick={onZoomIn} disabled={!canZoomIn} aria-label={L('বড় করো', 'Zoom in')} title={L('বড় করো', 'Zoom in')}>
                  <ZoomIn size={18} />
                </button>
              </>
            )}
            <button type="button" className={btn(false)} onClick={onCyclePaper} aria-label={L('পাতার রং', 'Paper colour')} title={L('পাতার রং: সাদা, পুরনো কাগজ, রাত', 'Paper: white, sepia, night')}>
              {paper === 'night' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            {textBook && (
              <button type="button" className={btn(false)} onClick={onCycleTextScale} aria-label={L('লেখার মাপ', 'Text size')} title={L('লেখার মাপ', 'Text size')}>
                <Type size={18} />
              </button>
            )}
            {textBook && (
              <button
                type="button"
                className={`${btn(false)} ${speaking ? 'bg-sun/60' : ''}`}
                onClick={onReadAloud}
                aria-label={speaking ? L('থামো', 'Stop') : L('পড়ে শোনাও', 'Read aloud')}
                title={speaking ? L('থামো', 'Stop') : L('পড়ে শোনাও', 'Read aloud')}
              >
                {speaking ? <Pause size={18} /> : <Volume2 size={18} />}
              </button>
            )}
            {hasContents && (
              <button type="button" className={btn(false)} onClick={onToggleContents} aria-label={L('সূচি', 'Contents')} title={L('সূচি', 'Contents')}>
                <List size={18} />
              </button>
            )}
            <button
              type="button"
              className={`${btn(false)} ${bookmarked ? 'text-berry' : ''}`}
              onClick={onToggleBookmark}
              disabled={!canBookmark}
              aria-label={bookmarked ? L('বুকমার্ক তুলে নাও', 'Remove bookmark') : L('বুকমার্ক', 'Bookmark')}
              title={bookmarked ? L('বুকমার্ক তুলে নাও', 'Remove bookmark') : L('বুকমার্ক', 'Bookmark')}
            >
              {bookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
            </button>
            <Link to="/stories/mine" className={btn(false)} aria-label={L('আমার পড়া', 'My reading')} title={L('আমার পড়া', 'My reading')}>
              <NotebookPen size={18} />
            </Link>
            <button
              type="button"
              className={btn(false)}
              onClick={onToggleFullscreen}
              aria-label={fullscreen ? L('ছোট পর্দা', 'Exit full screen') : L('পুরো পর্দা', 'Full screen')}
              title={fullscreen ? L('ছোট পর্দা', 'Exit full screen') : L('পুরো পর্দা', 'Full screen')}
            >
              {fullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
          </>
        )}
      </div>
      {open && <Options tool={tool} opts={opts} setOpts={setOpts} vertical={vertical} anchorTop={anchorTop} />}
    </div>
  )
}

/** Compact top view/reading bar for mobile, keeping all options visible without horizontal scrolling. */
export function ReaderTopControls({
  textBook,
  canTwoPage,
  twoPage,
  onToggleTwoPage,
  paper,
  onCyclePaper,
  onCycleTextScale,
  speaking,
  onReadAloud,
  hasContents,
  onToggleContents,
  canBookmark,
  bookmarked,
  onToggleBookmark,
  fullscreen,
  onToggleFullscreen,
}: Pick<
  Props,
  | 'textBook'
  | 'canTwoPage'
  | 'twoPage'
  | 'onToggleTwoPage'
  | 'paper'
  | 'onCyclePaper'
  | 'onCycleTextScale'
  | 'speaking'
  | 'onReadAloud'
  | 'hasContents'
  | 'onToggleContents'
  | 'canBookmark'
  | 'bookmarked'
  | 'onToggleBookmark'
  | 'fullscreen'
  | 'onToggleFullscreen'
>) {
  const { L } = useT()
  const btn = 'flex size-9 shrink-0 items-center justify-center rounded-xl text-ink/75 transition-all hover:bg-cream hover:text-ink disabled:opacity-30'
  return (
    <div className="mx-auto mt-1 flex flex-wrap items-center justify-center gap-1 rounded-2xl bg-white/90 px-2 py-1 shadow-sm ring-1 ring-ink/10 backdrop-blur">
      {canTwoPage && (
        <button
          type="button"
          className={btn}
          onClick={onToggleTwoPage}
          title={twoPage ? L('এক পাতা', 'One page') : L('দুই পাতা', 'Two pages')}
          aria-label={twoPage ? L('এক পাতা', 'One page') : L('দুই পাতা', 'Two pages')}
        >
          {twoPage ? <FileText size={18} /> : <BookOpen size={18} />}
        </button>
      )}
      <button type="button" className={btn} onClick={onCyclePaper} aria-label={L('পাতার রং', 'Paper colour')} title={L('পাতার রং: সাদা, পুরনো কাগজ, রাত', 'Paper: white, sepia, night')}>
        {paper === 'night' ? <Moon size={18} /> : <Sun size={18} />}
      </button>
      {textBook && (
        <button type="button" className={btn} onClick={onCycleTextScale} aria-label={L('লেখার মাপ', 'Text size')} title={L('লেখার মাপ', 'Text size')}>
          <Type size={18} />
        </button>
      )}
      {textBook && (
        <button
          type="button"
          className={`${btn} ${speaking ? 'bg-sun/60' : ''}`}
          onClick={onReadAloud}
          aria-label={speaking ? L('থামো', 'Stop') : L('পড়ে শোনাও', 'Read aloud')}
          title={speaking ? L('থামো', 'Stop') : L('পড়ে শোনাও', 'Read aloud')}
        >
          {speaking ? <Pause size={18} /> : <Volume2 size={18} />}
        </button>
      )}
      {hasContents && (
        <button type="button" className={btn} onClick={onToggleContents} aria-label={L('সূচি', 'Contents')} title={L('সূচি', 'Contents')}>
          <List size={18} />
        </button>
      )}
      <button
        type="button"
        className={`${btn} ${bookmarked ? 'text-berry' : ''}`}
        onClick={onToggleBookmark}
        disabled={!canBookmark}
        aria-label={bookmarked ? L('বুকমার্ক তুলে নাও', 'Remove bookmark') : L('বুকমার্ক', 'Bookmark')}
        title={bookmarked ? L('বুকমার্ক তুলে নাও', 'Remove bookmark') : L('বুকমার্ক', 'Bookmark')}
      >
        {bookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
      </button>
      <Link to="/stories/mine" className={btn} aria-label={L('আমার পড়া', 'My reading')} title={L('আমার পড়া', 'My reading')}>
        <NotebookPen size={18} />
      </Link>
      <button
        type="button"
        className={btn}
        onClick={onToggleFullscreen}
        aria-label={fullscreen ? L('ছোট পর্দা', 'Exit full screen') : L('পুরো পর্দা', 'Full screen')}
        title={fullscreen ? L('ছোট পর্দা', 'Exit full screen') : L('পুরো পর্দা', 'Full screen')}
      >
        {fullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
      </button>
    </div>
  )
}

/** The chosen tool's colours, sizes and kinds, anchored right next to the selected tool button. */
function Options({ tool, opts, setOpts, vertical, anchorTop }: { tool: Tool; opts: ToolOptions; setOpts: (o: Partial<ToolOptions>) => void; vertical: boolean; anchorTop: number }) {
  const { L } = useT()
  if (tool === 'read' || tool === 'select') return null
  const swatch = (c: string, active: boolean, onClick: () => void, label: string) => (
    <button
      key={c}
      type="button"
      onClick={onClick}
      className={`size-7 shrink-0 rounded-full ring-2 transition-transform hover:scale-110 ${active ? 'ring-ink ring-offset-2' : 'ring-white'}`}
      style={{ background: c }}
      aria-label={label}
      aria-pressed={active}
    />
  )
  const chip = (active: boolean) => `flex h-8 min-w-8 shrink-0 items-center justify-center rounded-lg px-1.5 ${active ? 'bg-ink text-white' : 'bg-cream/70 text-ink/75 hover:bg-cream'}`
  const colors = tool === 'highlight' || tool === 'note' ? HIGHLIGHTS : INKS
  const colorKey = tool === 'highlight' || tool === 'note' ? 'hlColor' : 'inkColor'

  return (
    <div
      style={vertical ? { top: anchorTop } : undefined}
      className={`absolute z-40 flex gap-2 rounded-2xl bg-white p-2.5 shadow-xl ring-1 ring-ink/10 ${
        vertical ? 'left-full ml-2 w-52 flex-col' : 'bottom-full left-1/2 mb-2 w-[min(22rem,92vw)] -translate-x-1/2 flex-col'
      }`}
    >
      {tool === 'sticker' ? (
        <div className="grid grid-cols-8 gap-1 sm:grid-cols-4">
          {STICKERS.map((s) => (
            <button key={s} type="button" onClick={() => setOpts({ sticker: s })} className={chip(opts.sticker === s)} aria-pressed={opts.sticker === s}>
              <Emoji char={s} size={22} />
            </button>
          ))}
        </div>
      ) : tool === 'eraser' ? (
        <div className="flex gap-1">
          <button type="button" onClick={() => setOpts({ eraseMode: 'whole' })} className={`${chip(opts.eraseMode === 'whole')} flex-1 text-xs font-bold`}>
            {L('পুরোটা মোছো', 'Whole mark')}
          </button>
          <button type="button" onClick={() => setOpts({ eraseMode: 'rub' })} className={`${chip(opts.eraseMode === 'rub')} flex-1 text-xs font-bold`}>
            {L('ঘষে মোছো', 'Rub out')}
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5">{colors.map((c) => swatch(c, opts[colorKey] === c, () => setOpts({ [colorKey]: c }), c))}</div>
          {(tool === 'pen' || tool === 'shape' || tool === 'highlight') && (
            <div className="flex items-center gap-1">
              {PEN_SIZES.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setOpts({ penSize: s })}
                  className={chip(opts.penSize === s)}
                  aria-pressed={opts.penSize === s}
                  aria-label={L(['সরু', 'মাঝারি', 'মোটা'][i], ['Thin', 'Medium', 'Thick'][i])}
                >
                  <span className="rounded-full bg-current" style={{ width: 6 + i * 6, height: 6 + i * 6 }} />
                </button>
              ))}
            </div>
          )}
          {tool === 'shape' && (
            <div className="flex flex-wrap gap-1">
              {SHAPES.map((k) => {
                const Icon = SHAPE_ICON[k]
                return (
                  <button key={k} type="button" onClick={() => setOpts({ shape: k })} className={chip(opts.shape === k)} aria-pressed={opts.shape === k} aria-label={k}>
                    <Icon size={16} />
                  </button>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
