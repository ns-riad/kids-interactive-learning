/**
 * Downloads the Noto Color Emoji SVG for every sticker and learner picture into public/emoji, so they are
 * sharp at any size and work offline. Only missing files are fetched. Run: npm run emoji
 * Artwork: Noto Emoji by Google, Apache License 2.0 (see CREDITS.md).
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { albums } from '../src/content/stickers.ts'
import { avatarEmoji } from '../src/content/avatars.ts'
import { emojiFile } from '../src/content/emoji.ts'

const out = new URL('../public/emoji/', import.meta.url)
mkdirSync(out, { recursive: true })
const all = [...new Set([...albums.flatMap((a) => a.stickers), ...Object.values(avatarEmoji)])]

let fetched = 0
const missing = []
for (const e of all) {
  const name = emojiFile(e)
  const file = new URL(`${name}.svg`, out)
  if (existsSync(file)) continue
  // Google serves each Noto emoji as an SVG; try the name with and without the variation selector.
  const tries = [name, [...e].map((c) => c.codePointAt(0).toString(16)).join('_')]
  let ok = false
  for (const t of [...new Set(tries)]) {
    const res = await fetch(`https://fonts.gstatic.com/s/e/notoemoji/latest/${t}/emoji.svg`)
    if (res.ok) {
      writeFileSync(file, Buffer.from(await res.arrayBuffer()))
      ok = true
      fetched++
      break
    }
  }
  if (!ok) missing.push(`${e} ${name}`)
}
console.log(`${all.length} emoji, ${fetched} downloaded, ${missing.length} missing`)
if (missing.length) console.log(missing.join('\n'))
