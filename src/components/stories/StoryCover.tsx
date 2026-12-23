import {
  Bird,
  BookOpen,
  Castle,
  ExternalLink,
  Crown,
  Feather,
  Fish,
  Flower2,
  Ghost,
  Globe,
  House,
  Map,
  Moon,
  PawPrint,
  Rabbit,
  Rocket,
  Search,
  Ship,
  Star,
  Sun,
  TreePine,
  type LucideIcon,
} from 'lucide-react'
import { storyCategories, type CoverMotif, type StoryBook } from '../../content/stories/shelf'
import { useT } from '../../i18n/useT'
import { storyAsset } from '../../lib/stories/asset'

const MOTIFS: Record<CoverMotif, LucideIcon> = {
  lion: PawPrint,
  rabbit: Rabbit,
  bird: Bird,
  moon: Moon,
  star: Star,
  crown: Crown,
  castle: Castle,
  tree: TreePine,
  ship: Ship,
  map: Map,
  globe: Globe,
  search: Search,
  rocket: Rocket,
  ghost: Ghost,
  feather: Feather,
  book: BookOpen,
  flower: Flower2,
  fish: Fish,
  house: House,
  sun: Sun,
}

/**
 * A drawn cover for a story book that has no printed cover yet: the category's colours, a spine, the motif large
 * in the middle and the title in the book's own language. Pure CSS and an icon, so it is sharp at any size.
 */
export function StoryCover({ book, soon = !book.ready }: { book: StoryBook; soon?: boolean }) {
  const { L } = useT()
  const c = storyCategories[book.category]
  // A built book with its own picture: the picture, with the title on a band of the category's colour.
  if (book.ready && book.cover)
    return (
      <span className="@container relative flex aspect-[3/4] w-full flex-col overflow-hidden rounded-xl bg-white shadow-[0_6px_14px_rgba(0,0,0,0.18)]" lang={book.lang} aria-hidden>
        <img src={storyAsset(book.cover)} alt="" loading="lazy" draggable={false} className="min-h-0 w-full flex-1 object-cover" />
        <span className="absolute inset-y-0 left-0 w-2 bg-black/20" />
        <span className="relative px-[7%] py-[6%] text-center text-white" style={{ background: `linear-gradient(155deg, ${c.from}, ${c.to})` }}>
          <span className="block text-[clamp(0.6rem,11.5cqw,0.92rem)] leading-snug font-extrabold [overflow-wrap:anywhere]">{book.lang === 'bn' ? book.title.bn : book.title.en}</span>
        </span>
      </span>
    )
  const Icon = MOTIFS[book.motif]
  const title = book.lang === 'bn' ? book.title.bn : book.title.en
  return (
    <span
      className="@container relative flex aspect-[3/4] w-full flex-col overflow-hidden rounded-xl text-white shadow-[0_6px_14px_rgba(0,0,0,0.18)]"
      style={{ background: `linear-gradient(155deg, ${c.from}, ${c.to})` }}
      lang={book.lang}
      aria-hidden
    >
      {/* Spine, page edge and soft shapes, so it reads as a book. */}
      <span className="absolute inset-y-0 left-0 w-2.5 bg-black/20" />
      <span className="absolute inset-y-0 left-2.5 w-px bg-white/25" />
      <span className="absolute -top-8 -right-8 size-28 rounded-full bg-white/12" />
      <span className="absolute -bottom-10 -left-4 size-28 rounded-full bg-black/10" />
      <span className="relative flex flex-1 items-center justify-center pt-3">
        <span className="flex size-[46%] items-center justify-center rounded-full bg-white/18 ring-4 ring-white/15">
          <Icon className="size-[58%]" strokeWidth={1.6} />
        </span>
      </span>
      <span className="relative px-[8%] pb-[8%] text-center">
        <span className="block text-[clamp(0.62rem,12.5cqw,0.95rem)] leading-snug font-extrabold [overflow-wrap:anywhere] drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]">{title}</span>
      </span>
      {book.ready && book.format === 'link' && <WebBadge />}
      {soon && <span className="absolute top-2.5 -right-9 w-32 rotate-45 bg-sun py-0.5 text-center text-[0.62rem] font-extrabold tracking-wide text-ink shadow">{L('শীঘ্রই', 'Soon')}</span>}
    </span>
  )
}

/** The mark of a book that opens on its own website (still under copyright): a white tag in the top corner. */
function WebBadge() {
  const { L } = useT()
  return (
    <span className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[0.62rem] font-extrabold text-ink shadow">
      <ExternalLink size={10} strokeWidth={2.6} />
      {L('ওয়েবসাইটে', 'Website')}
    </span>
  )
}

/**
 * A 3D side-view book spine for upper-class shelves: category gradient, raised spine bands,
 * motif emblem at the top, and vertical title along the spine.
 */
export function StorySpine({ book, width = 44, height = 176, soon = !book.ready }: { book: StoryBook; width?: number; height?: number; soon?: boolean }) {
  const { L } = useT()
  const c = storyCategories[book.category]
  const Icon = MOTIFS[book.motif]
  const title = book.lang === 'bn' ? book.title.bn : book.title.en
  const fit = spineFit(title, width, height, book.lang)
  return (
    <span
      className="relative flex flex-col items-center justify-between overflow-hidden rounded-[3px] py-2 text-white shadow-[inset_1px_0_1px_rgba(255,255,255,0.3),inset_-1px_0_1px_rgba(0,0,0,0.25)]"
      style={{
        width,
        height,
        background: `linear-gradient(90deg, rgba(0,0,0,0.22) 0%, rgba(255,255,255,0.14) 22%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.26) 100%), linear-gradient(180deg, ${c.from}, ${c.to})`,
      }}
      lang={book.lang}
      aria-hidden
    >
      {/* Top & bottom raised cloth bands */}
      <span className="w-full border-y border-white/25 bg-black/15 py-1 flex items-center justify-center">
        <Icon size={14} strokeWidth={2} />
      </span>

      <span className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden px-1.5 py-2">
        <span
          className="text-center font-extrabold drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)] [overflow-wrap:anywhere]"
          style={{ writingMode: 'vertical-rl', textOrientation: 'sideways', fontSize: fit.size, lineHeight: 1.12, maxHeight: '100%' }}
        >
          {title}
        </span>
      </span>

      <span className="flex w-full flex-col items-center gap-0.5 border-t border-white/20 bg-black/20 px-0.5 py-1">
        {soon ? (
          <span className="text-[0.68rem] font-extrabold uppercase tracking-wider text-sun">{L('শীঘ্রই', 'Soon')}</span>
        ) : book.format === 'link' ? (
          <span className="flex size-5 items-center justify-center rounded-full bg-white text-ink">
            <ExternalLink size={11} strokeWidth={2.6} />
          </span>
        ) : (
          <BookOpen size={13} strokeWidth={2.4} className="text-white" />
        )}
      </span>
    </span>
  )
}

/**
 * The largest title size that fits a spine, on one line or wrapped onto two. The length along the spine is its
 * height less the two bands and some padding; across, the width less padding holds one or two lines.
 */
function spineFit(title: string, width: number, height: number, lang: 'bn' | 'en') {
  const along = height - 34 - 26 - 16
  const across = width - 12
  const charW = lang === 'bn' ? 0.62 : 0.56 // average glyph width, in em
  const chars = Math.max(1, [...title].length)
  const best = [1, 2].map((lines) => Math.min(across / (lines * 1.12), (along * lines) / (chars * charW * 1.08)))
  const size = Math.max(9, Math.min(18, Math.floor(Math.max(...best))))
  return { size }
}
