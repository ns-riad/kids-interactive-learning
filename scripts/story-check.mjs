#!/usr/bin/env node
/**
 * Checks the story books (docs/plans/storybooks.md): every books/stories/<id>/book.json follows the rights rule
 * and has its credit fields, every built book has its pages, pictures and cover, and every wish-list entry is
 * well formed. Run after `npm run story:build`. Exit code 1 when something is wrong.
 *
 *   npm run story:check
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { checkBookJson, COPIED } from './lib/storyBook.mjs'
import { wishlist } from '../src/content/stories/catalogue/wishlist.ts'

const root = new URL('..', import.meta.url).pathname
const problems = []
const fail = (id, msg) => problems.push(`${id}: ${msg}`)

function findStoryBookDirs(base) {
  if (!existsSync(base)) return []
  const out = []
  for (const d of readdirSync(base, { withFileTypes: true })) {
    if (!d.isDirectory()) continue
    const p = join(base, d.name)
    if (existsSync(join(p, 'book.json'))) {
      out.push(p)
    } else if (/^c[0-5]$/.test(d.name)) {
      for (const cat of readdirSync(p, { withFileTypes: true })) {
        if (!cat.isDirectory()) continue
        const catDir = join(p, cat.name)
        for (const book of readdirSync(catDir, { withFileTypes: true })) {
          if (book.isDirectory() && existsSync(join(catDir, book.name, 'book.json'))) out.push(join(catDir, book.name))
        }
      }
    }
  }
  return out
}

const srcDir = join(root, 'books/stories')
const dataDir = join(root, 'src/content/stories/books')
const sources = findStoryBookDirs(srcDir)
const ids = new Set()
for (const dir of sources) {
  const d = basename(dir)
  const b = JSON.parse(readFileSync(join(dir, 'book.json'), 'utf8'))
  for (const e of checkBookJson(b)) fail(b.id ?? d, e)
  if (b.id !== d) fail(b.id ?? d, `the folder name (${d}) and the id must be the same`)
  if (ids.has(b.id)) fail(b.id, 'two books with this id')
  ids.add(b.id)
  const dataFile = join(dataDir, `${b.id}.json`)
  const metaFile = join(dataDir, `${b.id}.meta.json`)
  if (!existsSync(dataFile) || !existsSync(metaFile)) {
    fail(b.id, 'not built yet: npm run story:build -- --only=' + b.id)
    continue
  }
  const data = JSON.parse(readFileSync(dataFile, 'utf8'))
  const meta = JSON.parse(readFileSync(metaFile, 'utf8'))
  for (const k of ['category', 'lang', 'rights', 'level']) if (meta[k] !== b[k]) fail(b.id, `built ${k} (${meta[k]}) differs from book.json (${b[k]}): build it again`)
  if (JSON.stringify(meta.classes) !== JSON.stringify(b.classes)) fail(b.id, 'built classes differ from book.json: build it again')
  if (!data.credit?.site || !data.credit?.url || !data.credit?.licence || !data.credit?.authors?.length) fail(b.id, 'credit needs site, url, licence and authors')
  if (COPIED.includes(b.rights)) {
    if (!data.pages.length) fail(b.id, 'no pages')
    data.pages.forEach((p, i) => {
      if (!p.img && !p.text?.length && !p.heading) fail(b.id, `page ${i + 1} is empty`)
      if (p.img && !existsSync(join(root, 'public', p.img))) fail(b.id, `page ${i + 1}: missing ${p.img}`)
      if (p.img && !(p.ratio > 0.2 && p.ratio < 5)) fail(b.id, `page ${i + 1}: odd picture shape ${p.ratio}`)
    })
  } else {
    if (data.pages.length) fail(b.id, `${b.rights} books are not copied in, so they must have no pages`)
    if (b.rights === 'ia-embed' && !/^https:\/\/archive\.org\/embed\//.test(data.embed ?? '')) fail(b.id, 'ia-embed needs the archive.org/embed address')
    if (b.rights === 'link' && !data.link) fail(b.id, 'link needs the address to open')
  }
  if (meta.cover && !existsSync(join(root, 'public', meta.cover))) fail(b.id, `missing cover ${meta.cover}`)
}
// Built files without a source folder.
if (existsSync(dataDir))
  for (const f of readdirSync(dataDir).filter((f) => f.endsWith('.meta.json'))) {
    const id = f.replace('.meta.json', '')
    if (!ids.has(id)) fail(id, `src/content/stories/books/${f} has no books/stories/${id}/book.json: delete it or add the source`)
  }
// Wish lists.
const wishIds = new Set()
for (const w of wishlist) {
  if (wishIds.has(w.id)) fail(w.id, 'listed twice in the wish lists')
  wishIds.add(w.id)
  if (w.ready) fail(w.id, 'a wish-list entry is never ready: built books come from books/stories/')
}

const copied = sources.length
console.log(`Story books: ${copied} built from books/stories/, ${wishlist.length} on the wish lists.`)
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n  - ${problems.join('\n  - ')}`)
  process.exit(1)
}
console.log('All story books pass.')
