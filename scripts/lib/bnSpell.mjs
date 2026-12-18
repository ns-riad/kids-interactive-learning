/**
 * Corrects the usual Bangla OCR slips (শত্তি for শক্তি, অঞ্চুরোদৃগম for অঙ্কুরোদ্‌গম, স্বিতি for স্থিতি)
 * against a lexicon of correctly spelled words. The lexicon is every Bangla word in the site's hand-checked
 * content (lessons, notes, word bank), so it grows with the site. A word is changed only when it is not in the
 * lexicon and a spelling with one or two known swaps is (directly or with a common ending).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

/** [read as, meant]: letter groups Tesseract's Bangla model confuses. */
export const BN_CONFUSIONS = [
  ['ত্ত', 'ক্ত'],
  ['স্ব', 'স্থ'],
  ['ড্ড', 'ণ্ড'],
  ['ড', 'ণ্ড'],
  ['ঞ্চ', 'ঙ্ক'],
  ['ঞ্ক', 'ঙ্ক'],
  ['ঞ্জ্র', 'ঙ্ক'],
  ['ঞ্জ', 'ঙ্ক'],
  ['দৃ', 'দ্‌'],
  ['খ', 'ধ'],
  ['ব', 'র'],
  ['র', 'ব'],
  ['ু', 'ূ'],
  ['ূ', 'ু'],
  ['ন্ন', 'ন্ম'],
  ['ত্র', 'ত্ত'],
  ['ী', 'াঁ'],
  ['া', 'াঁ'],
  ['ট', 'চ'],
  ['ক্ব', 'ক্র'],
  ['দর', 'দ্র'],
  ['ুু', 'ু'],
]

/** Endings that may follow a lexicon word ("শক্তি" + "র"). Longest first. */
const ENDINGS = ['গুলোর', 'গুলো', 'দের', 'ের', 'এর', 'কে', 'তে', 'টি', 'টা', 'রা', 'র', 'য়', 'ে', 'ও', 'ই']

const WORD_RE = /[ঀ-৿‌]+/g

/** Every Bangla word in the .ts files under the given folders. */
export function buildLexicon(dirs) {
  const words = new Set()
  const walk = (dir) => {
    let entries
    try {
      entries = readdirSync(dir)
    } catch {
      return
    }
    for (const e of entries) {
      const p = join(dir, e)
      if (statSync(p).isDirectory()) walk(p)
      else if (/\.ts$/.test(e) && !/\.test\.ts$/.test(e)) for (const m of readFileSync(p, 'utf8').matchAll(WORD_RE)) if (m[0].length >= 2) words.add(m[0])
    }
  }
  for (const d of dirs) walk(d)
  return words
}

const stemOf = (w, lex) => ENDINGS.map((e) => (w.length > e.length + 1 && w.endsWith(e) ? w.slice(0, -e.length) : null)).find((s) => s && lex.has(s))
const known = (w, lex) => lex.has(w) || !!stemOf(w, lex)
/** A swap made `c` known: a whole lexicon word, or a known stem that the swap itself changed (not only the ending, so "ভুলব" never becomes "ভুলর"). */
const fixedBy = (c, w, lex) => lex.has(c) || (!!stemOf(c, lex) && !w.startsWith(stemOf(c, lex)))

function swaps(w) {
  const out = []
  for (const [a, b] of BN_CONFUSIONS) {
    let i = w.indexOf(a)
    while (i !== -1) {
      out.push(w.slice(0, i) + b + w.slice(i + a.length))
      i = w.indexOf(a, i + 1)
    }
  }
  return out
}

/** A corrector bound to a lexicon (and optionally the book's own word counts), with a cache. */
export function makeCorrector(lexicon, vocab = new Map()) {
  const cache = new Map()
  const fixWord = (w) => {
    if (w.length < 2 || known(w, lexicon)) return w
    if (cache.has(w)) return cache.get(w)
    let best = w
    const first = swaps(w)
    const hit = first.find((c) => fixedBy(c, w, lexicon)) ?? first.flatMap(swaps).find((c) => fixedBy(c, w, lexicon))
    if (hit) best = hit
    else {
      // Not in the lexicon either way: trust a spelling the book itself uses much more often.
      let bestCount = vocab.get(w) ?? 0
      for (const c of first) {
        const n = vocab.get(c) ?? 0
        if (n >= Math.max(3, bestCount * 3)) {
          best = c
          bestCount = n
        }
      }
    }
    cache.set(w, best)
    return best
  }
  return (text) => text.replace(WORD_RE, fixWord)
}
