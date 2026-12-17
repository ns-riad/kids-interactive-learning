import { useState } from 'react'
import { emojiUrl } from '../content/emoji'

/**
 * A sticker or picture as sharp vector artwork (bundled Noto Color Emoji SVG), sized by `size` in px or by
 * the font size of the surrounding text (1em). Falls back to the device's own emoji if a file is missing.
 */
export function Emoji({ char, size, className = '' }: { char: string; size?: number | string; className?: string }) {
  const [broken, setBroken] = useState(false)
  // With no size the class sets it (for example size-40); without either, it is one text line high.
  const box = size === undefined ? undefined : typeof size === 'number' ? `${size}px` : size
  const fit = size === undefined && !/\bsize-|\bw-|\bh-/.test(className) ? 'size-[1em]' : ''
  if (broken) {
    return (
      <span className={`emoji inline-block ${className}`} style={{ fontSize: box ?? '1em', lineHeight: 1 }} aria-hidden>
        {char}
      </span>
    )
  }
  return (
    <img
      src={emojiUrl(char)}
      alt=""
      draggable={false}
      decoding="async"
      onError={() => setBroken(true)}
      className={`inline-block select-none ${fit} ${className}`}
      style={box ? { width: box, height: box } : undefined}
      aria-hidden
    />
  )
}
