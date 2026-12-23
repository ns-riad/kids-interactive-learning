/**
 * What each page of a story book shows: the front and back covers, a text page (words you can highlight and tap
 * to hear), a scanned page, the credit page, and a blank page. Each content page carries its marks (MarkLayer)
 * and a small source line at the foot.
 */
import { ExternalLink, Library } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { storyCategories } from '../../../content/stories/shelf'
import type { StoryBook, StoryData } from '../../../content/stories/types'
import { useT } from '../../../i18n/useT'
import { storyAsset } from '../../../lib/stories/load'
import { MarkLayer } from './MarkLayer'
import { stopFlip, useReader } from './tools'

/** Text size by reading level, in hundredths of the page height (cqh). */
const LEVEL_SIZE = [4.8, 4.1, 3.5, 3.05, 2.8]

/** The paper of every inside page, with the tone the reader chose. */
function Paper({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { paper } = useReader()
  return <div className={`story-paper story-paper--${paper} relative size-full overflow-hidden ${className}`}>{children}</div>
}

function Foot({ page, total, data }: { page: number; total: number; data: StoryData }) {
  const { N, L } = useT()
  return (
    <div className="story-foot pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-[6%] pb-[2.2%]">
      <span className="min-w-0 truncate" title={data.credit.url}>
        {L('উৎস', 'Source')}: {data.credit.site} · {data.credit.licence}
      </span>
      <span className="shrink-0 font-bold">
        {N(page)} / {N(total)}
      </span>
    </div>
  )
}

/** A text page: heading, picture, then the text set as large as fits the page. */
export function TextPage({ data, page, aspect }: { data: StoryData; page: number; aspect: number }) {
  const r = useReader()
  const p = data.pages[page - 1]
  const box = useRef<HTMLDivElement>(null)
  const [shrink, setShrink] = useState(1)
  const base = LEVEL_SIZE[data.level] * r.textScale
  const marks = r.notes.pages[page] ?? []

  // The largest text size that fits the page (a picture or a large text size can make it spill). Measured again
  // when the page is shown (page-flip hides pages it is not showing), resized, or the fonts arrive.
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => {
      if (!el.clientHeight) return
      let lo = 0.5
      let hi = 1
      el.style.fontSize = `${base}cqh`
      if (el.scrollHeight <= el.clientHeight + 1) return setShrink(1)
      for (let i = 0; i < 7; i++) {
        const mid = (lo + hi) / 2
        el.style.fontSize = `${base * mid}cqh`
        if (el.scrollHeight <= el.clientHeight + 1) lo = mid
        else hi = mid
      }
      el.style.fontSize = `${base * lo}cqh`
      setShrink(Math.floor(lo * 100) / 100)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    void document.fonts?.ready.then(fit)
    return () => ro.disconnect()
  }, [base, page])

  // The colour of each highlighted word (a later highlight lies on top).
  const hl = new Map<number, string>()
  for (const m of marks) if (m.t === 'hl') for (let i = m.from; i <= m.to; i++) hl.set(i, m.color)

  let w = 0
  const word = (text: string, key: string) => {
    const i = w++
    const color = hl.get(i)
    return (
      <span
        key={key}
        data-page={page}
        data-w={i}
        className={`story-word ${r.tool === 'read' ? 'cursor-pointer' : ''}`}
        style={color ? { background: color, boxShadow: `0 0 0 2px ${color}` } : undefined}
        onClick={r.tool === 'read' ? () => r.sayWord(text) : undefined}
      >
        {text}
      </span>
    )
  }
  // The space between two words of the same highlight is coloured too, so a highlight reads as one stroke.
  const space = (tok: string, key: string) => {
    const color = hl.get(w - 1)
    return color && hl.get(w) === color ? (
      <span key={key} style={{ background: color, boxShadow: `0 2px 0 0 ${color}, 0 -2px 0 0 ${color}` }}>
        {tok}
      </span>
    ) : (
      tok
    )
  }
  const para = (text: string, pi: number) => {
    const poem = text.includes('\n')
    const reading = r.speaking?.page === page && r.speaking.para === pi
    const lines = text.split('\n')
    return (
      <div key={pi} className={`story-para ${poem ? 'story-para--poem' : ''} ${reading ? 'story-para--reading' : ''}`}>
        {lines.map((line, li) => (
          <div key={li} className={poem ? 'story-line' : 'contents'}>
            {line.split(/(\s+)/).map((tok, ti) => (/\S/.test(tok) ? word(tok, `${li}-${ti}`) : space(tok, `${li}-${ti}`)))}
          </div>
        ))}
      </div>
    )
  }

  return (
    <Paper>
      <div className="story-page-inner absolute inset-0 flex flex-col px-[7%] pt-[6.5%] pb-[8.5%]" lang={data.lang}>
        {p.heading && <h2 className="story-heading shrink-0">{p.heading}</h2>}
        {p.img && (
          <div className={`story-picture flex min-h-0 shrink justify-center ${p.text?.length ? 'mb-[3%] max-h-[52%]' : 'flex-1'}`}>
            <img src={storyAsset(p.img)} alt="" draggable={false} className="max-h-full max-w-full object-contain" />
          </div>
        )}
        {!!p.text?.length && (
          <div ref={box} className="story-text min-h-0 flex-1 overflow-hidden" style={{ fontSize: `${base * shrink}cqh` }}>
            {p.text.map(para)}
          </div>
        )}
      </div>
      <Foot page={page} total={data.pages.length} data={data} />
      <MarkLayer page={page} aspect={aspect} textPage />
    </Paper>
  )
}

/** A page of a scanned book, as printed. */
export function ScanPage({ data, page, aspect }: { data: StoryData; page: number; aspect: number }) {
  const p = data.pages[page - 1]
  return (
    <Paper className="story-paper--scan">
      <img src={storyAsset(p.img!)} alt="" draggable={false} className="absolute inset-0 size-full object-contain p-[2%] pb-[6%]" />
      <Foot page={page} total={data.pages.length} data={data} />
      <MarkLayer page={page} aspect={aspect} textPage={false} />
    </Paper>
  )
}

/** The front cover: the category's colours, the book's picture, its title and writer. */
export function FrontCover({ book }: { book: StoryBook }) {
  const { pick } = useT()
  const c = storyCategories[book.category]
  const title = book.lang === 'bn' ? book.title.bn : book.title.en
  return (
    <div
      className="story-cover relative flex size-full flex-col items-center overflow-hidden px-[9%] py-[9%] text-center text-white"
      style={{ background: `linear-gradient(155deg, ${c.from}, ${c.to})` }}
      lang={book.lang}
    >
      <span className="absolute inset-y-0 left-0 w-[5%] bg-black/20" aria-hidden />
      <span className="absolute inset-y-0 left-[5%] w-px bg-white/30" aria-hidden />
      <span className="absolute -top-[12%] -right-[14%] size-[55%] rounded-full bg-white/10" aria-hidden />
      <span className="story-cover-kicker rounded-full bg-white/20 px-[5%] py-[1.2%] font-extrabold">{pick(c.title)}</span>
      <div className="mt-[7%] flex min-h-0 w-full flex-1 items-center justify-center">
        {book.cover ? (
          <img src={storyAsset(book.cover)} alt="" draggable={false} className="max-h-full max-w-full rounded-[4%] bg-white object-contain p-[2%] shadow-[0_10px_24px_rgba(0,0,0,0.3)]" />
        ) : (
          <Library className="size-[45%] opacity-80" aria-hidden />
        )}
      </div>
      <h1 className="story-cover-title mt-[7%] font-extrabold">{title}</h1>
      <p className="story-cover-author mt-[2%] font-bold opacity-90">{pick(book.author)}</p>
    </div>
  )
}

export function BackCover({ book }: { book: StoryBook }) {
  const { L } = useT()
  const c = storyCategories[book.category]
  return (
    <div className="story-cover relative flex size-full flex-col items-center justify-end overflow-hidden pb-[10%] text-white" style={{ background: `linear-gradient(205deg, ${c.from}, ${c.to})` }}>
      <span className="absolute inset-y-0 right-0 w-[5%] bg-black/20" aria-hidden />
      <span className="story-cover-author font-extrabold opacity-90">{L('গল্পসল্প · খেলাঘর', 'Story books · Khelaghor')}</span>
    </div>
  )
}

/** Who made the book, where it is from and under what licence. */
export function CreditPage({ book, data }: { book: StoryBook; data: StoryData }) {
  const { L, pick } = useT()
  const c = data.credit
  const row = (label: string, value?: ReactNode) =>
    value ? (
      <div className="story-credit-row">
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ) : null
  const names = (list?: { bn: string; en: string }[]) => (list?.length ? list.map(pick).join(', ') : undefined)
  return (
    <Paper>
      <div className="absolute inset-0 flex flex-col px-[8%] py-[9%]">
        <h2 className="story-heading">{L('বইটির কথা', 'About this book')}</h2>
        <dl className="story-credit mt-[4%] flex flex-col gap-[2.5%]">
          {row(L('বই', 'Book'), pick(book.title))}
          {row(L('লেখক', 'Written by'), names(c.authors))}
          {row(L('ছবি', 'Pictures by'), names(c.illustrators))}
          {row(L('অনুবাদ', 'Translated by'), names(c.translators))}
          {row(L('সংস্করণ', 'Edition'), c.edition)}
          {row(
            L('লাইসেন্স', 'Licence'),
            c.licenceUrl ? (
              <a href={c.licenceUrl} target="_blank" rel="noreferrer">
                {c.licence}
              </a>
            ) : (
              c.licence
            ),
          )}
          {row(L('যা বদলানো হয়েছে', 'What we changed'), c.changed)}
          {row(
            L('কোথা থেকে', 'From'),
            <a ref={stopFlip} href={c.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
              {c.site} <ExternalLink size="0.9em" className="pointer-events-none" />
            </a>,
          )}
        </dl>
        <p className="story-credit-note mt-auto">
          {L(
            'খেলাঘরে শুধু কপিরাইটমুক্ত বা খোলা লাইসেন্সের বই রাখা হয়, উৎস ও লেখকের নাম সহ। ধন্যবাদ যাঁরা বইটি সবার জন্য খুলে দিয়েছেন।',
            'Khelaghor keeps only public-domain or openly licensed books here, with their source and makers named. Thank you to everyone who made this book free for all.',
          )}
        </p>
      </div>
    </Paper>
  )
}

export function BlankPage() {
  return <Paper>{null}</Paper>
}
