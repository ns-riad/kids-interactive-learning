import { bookById, pageUrl } from '../content/curriculum'
import type { BookId, Pic } from '../content/curriculum/types'

/**
 * Shows a picture: an emoji, or a part of a textbook page.
 * Crops are cut out by CSS from the page image, so no extra files are needed.
 * Crops use the Class 1 Bangla book unless `book` says otherwise.
 */
export function PicView({ pic, book = 'c1-bangla', className = 'h-28 w-36', emojiClass = 'text-7xl' }: { pic: Pic; book?: BookId; className?: string; emojiClass?: string }) {
  if ('emoji' in pic) {
    return (
      <span className={`flex items-center justify-center ${className}`}>
        <span className={`emoji ${emojiClass}`}>{pic.emoji}</span>
      </span>
    )
  }
  const b = bookById(book)!
  const { page, x, y, w, h } = pic.crop
  // Pages are about 1088 x 1425: keep the crop's real proportions.
  const ratio = (w * 1088) / (h * 1425)
  return (
    <span className={`flex items-center justify-center ${className}`} style={{ containerType: 'size' }}>
      {/* As large as fits the box on both sides, keeping the crop's shape. */}
      <span className="relative block overflow-hidden rounded-xl" style={{ aspectRatio: ratio, width: `min(100cqw, ${ratio * 100}cqh)` }}>
        <img
          src={pageUrl(b, page)}
          alt=""
          draggable={false}
          className="absolute max-w-none select-none"
          style={{ width: `${10000 / w}%`, left: `${(-x * 100) / w}%`, top: `${(-y * 100) / h}%` }}
        />
      </span>
    </span>
  )
}
