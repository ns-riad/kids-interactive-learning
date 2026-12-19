/**
 * Rule-based lesson content from a book's OCR text: no AI and no network. For each chapter it makes key-idea
 * and discussion steps (the book's own sentences), draw steps for drawing pages, math steps for math topics,
 * and a quiz (definitions, fill the gap, glossary meanings, true or false, which lesson). The output has the
 * same shape as the hand-written lessons (`LessonContent` in src/content/curriculum/types.ts).
 *
 * Everything is deterministic: the same text gives the same questions with the same ids, so spaced repetition
 * keeps each child's history when a new edition only changes a few chapters.
 */
import { createHash } from 'node:crypto'

const hash = (s, n = 8) => createHash('sha1').update(s).digest('hex').slice(0, n)

/** A small seeded random generator (mulberry32), so generated numbers never change between runs. */
export function rng(seedText) {
  let a = parseInt(hash(seedText, 8), 16) >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const intIn = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1))

const BN_DIGITS = '০১২৩৪৫৬৭৮৯'
export const bnNum = (n) => String(n).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)])

// ---------- text cleaning ----------

const BN_STOP = new Set(
  'ও এবং এই সেই সে তা তার তাদের এর এটি এটা ওই যে যা যার যেমন কী কি কেন কোন কোনো কীভাবে না নয় হয় হয়ে হলো হল হবে ছিল আছে থাকে থাকা করে করি করো করা করতে করেন দিয়ে দেয় থেকে জন্য সাথে সঙ্গে মধ্যে ওপর উপর নিচে পরে আগে আমরা আমি আমাদের আমার তুমি তোমরা তোমার তোমাদের আপনি তিনি তারা একটি একটা এরা ওরা যারা এগুলো এসব এমন এমনি অপর একই এক দুই অনেক সব সকল বিভিন্ন কিছু প্রতি প্রত্যেক বা অথবা কিন্তু তবে তাই যদি তখন এখন এখানে সেখানে আরও খুব বেশি কম মতো মত নিজের নিজ অন্য অন্যান্য হিসেবে দ্বারা চলো এসো নিচের পাশের ছবি ছবিটি লিখি লেখো বলি বলো পড়ি পড়ো দেখি দেখো জানি জানব শিখি কাজ উত্তর প্রশ্ন'.split(
    ' ',
  ),
)
const EN_STOP = new Set(
  'a an the and or but if then than that this these those is are was were be been being am do does did to of in on at by for with from up down out into over under again once here there when where why how all any both each few more most other some such no nor not only own same so too very can will just should now you your we our they their he she it its his her i me my what which who whom let lets look talk read write answer listen say draw page unit lesson couldn wouldn shouldn didn doesn isn aren wasn weren haven hasn hadn'.split(
    ' ',
  ),
)

/** Letters of the book's script: Bangla block for Bangla books, Latin for English books. */
const scriptShare = (s, lang) => {
  const latin = (s.match(/[A-Za-z]/g) ?? []).length
  const bangla = (s.match(/[\u0980-\u09FF]/g) ?? []).length
  if (!latin && !bangla) return 0
  return (lang === 'en' ? latin : bangla) / (latin + bangla)
}

/** Tidy an OCR sentence: straight spacing, no stray symbols, no long dash. */
export function tidy(s) {
  return s
    .replace(/[\u2014]/g, ', ')
    .replace(/[|•●■□►▪¥©®™*_~`^<>{}\\[\]]/g, ' ')
    .replace(/\s+([,।?!.;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Drop list numbers, stray symbols and OCR scraps before the first real word of a sentence. */
function cleanStart(p, lang) {
  const re = lang === 'en' ? /^[^A-Za-z"“‘]*(?:\b[A-Za-z]\b[^A-Za-z]+)*/ : /^[^\u0980-\u09FF]*/
  return p
    .replace(/^[\d০-৯]+[.)]\s*/, '')
    .replace(re, '')
    .replace(/^[\u0980-\u09FF]+\s*\)\s*/, '')
    .trim()
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** The word on its own (not inside a longer word): a space, punctuation or the start and end around it. */
export const wholeWord = (w) => new RegExp(`(^|[\\s,।?!;:'"“‘(\\-])${escapeRe(w)}(?=$|[\\s,।?!;:'"”’)\\-])`)

const wordsOf = (s) => s.split(/[\s,।?!.;:'"“”‘’()\-–]+/).filter(Boolean)

/**
 * The usable sentences of a chapter: OCR lines joined into paragraphs and split at sentence ends, kept only
 * when they are mostly in the book's script, read with good confidence, and of a sensible length.
 */
/** Exercise instructions and numbered exercise items are not facts to learn or quiz on. */
const INSTRUCTION_RE = {
  bn: /(^\(?([কখগঘঙচছজ]|[০-৯\d]{1,2})[.)।]\s)|\/|নিচের|শূন্যস্থান|সঠিক উত্তর|প্রশ্নের উত্তর|উত্তর দিই|(লিখি|বলি|পড়ি|শুনি|আঁকি|মিলাই|বাছাই করি|খুঁজে বের করি|আলোচনা করি)[।!]$/,
  en: /^(\(?([a-h]|\d{1,2})[.)]\s)|\/|done for you|for example|^example\b|English for Today|^(write|read|say|talk|match|fill|answer|look|listen|ask|tick|circle|draw|complete|work|copy|choose|find|discuss|practise|practice)\b/i,
}

export function sentencesOf(lines, lang, { minWords = 4, maxWords = 24, minConf = 75 } = {}) {
  const out = []
  let buf = []
  const flush = () => {
    if (!buf.length) return
    const text = tidy(buf.map((l) => l.text).join(' '))
    const conf = buf.reduce((s, l) => s + l.conf, 0) / buf.length
    buf = []
    const parts = text.split(lang === 'en' ? /(?<!\b(?:Mr|Mrs|Ms|Dr|St)\.)(?<=[.?!])\s+/ : /(?<=[।?!])\s*/)
    for (let p of parts) {
      if (INSTRUCTION_RE[lang === 'en' ? 'en' : 'bn'].test(p.trim())) continue
      p = cleanStart(p.trim(), lang)
      if (INSTRUCTION_RE[lang === 'en' ? 'en' : 'bn'].test(p)) continue
      // A sentence that starts in lower case lost its beginning at a line or column break.
      if (lang === 'en' && /^[a-z]/.test(p)) continue
      const n = wordsOf(p).length
      if (n < minWords || n > maxWords) continue
      if (conf < minConf) continue
      if (scriptShare(p, lang) < (lang === 'en' ? 0.9 : 1)) continue
      if (!/[।?!.]$/.test(p)) continue
      if ((p.match(/\(/g) ?? []).length !== (p.match(/\)/g) ?? []).length) continue
      if (/\.{2,}|…/.test(p)) continue
      out.push(p)
    }
  }
  let prev = null
  for (const l of lines) {
    // A new paragraph when the text size changes a lot or there is a big vertical gap.
    if (prev && (Math.abs(l.wordHeight - prev.wordHeight) > prev.wordHeight * 0.35 || l.y - (prev.y + prev.h) > prev.h * 1.6 || l.y < prev.y)) flush()
    buf.push(l)
    prev = l
  }
  flush()
  return [...new Set(out)]
}

// ---------- terms and definitions ----------

/** "…কে X বলে।", "… হলো X।", "X হলো …।", "… is called X." */
export function definitionsOf(sentences, lang) {
  const out = []
  for (const s of sentences) {
    let m
    if (lang === 'en') {
      if ((m = /^(.{12,}?)\s+(?:is|are)\s+called\s+(?:an?\s+|the\s+)?([A-Za-z][A-Za-z-]*(?:\s[A-Za-z-]+)?)\.$/i.exec(s))) out.push({ term: m[2], def: m[1], sentence: s })
      else if ((m = /^([A-Z][a-z-]+(?:\s[a-z-]+)?)\s+(?:is|are|means)\s+(.{12,})\.$/.exec(s))) out.push({ term: m[1], def: m[2], sentence: s })
      continue
    }
    if ((m = /^(.{10,}?)(?:কে|-কে)\s+(\S+(?:\s\S+)?)\s+বলে।$/.exec(s))) out.push({ term: m[2], def: m[1], sentence: s })
    else if ((m = /^(.{10,}?)\s+হলো\s+(\S+(?:\s\S+)?)।$/.exec(s))) out.push({ term: m[2], def: m[1].replace(/ই$/, ''), sentence: s })
    else if ((m = /^(\S+(?:\s\S+)?)\s+(?:হলো|হচ্ছে)\s+(.{10,})।$/.exec(s))) out.push({ term: m[1], def: m[2], sentence: s })
  }
  const stop = lang === 'en' ? EN_STOP : BN_STOP
  return out.filter((d) => {
    const ws = wordsOf(d.term)
    return ws.length >= 1 && ws.length <= 2 && d.term.length >= 3 && !/[:;,()]/.test(d.term) && !ws.some((w) => stop.has(w.toLowerCase())) && wordsOf(d.def).length >= 3
  })
}

/** Key words per chapter by how much more often they appear there than in the rest of the book. */
export function keywordsByChapter(chapterSentences, lang) {
  const stop = lang === 'en' ? EN_STOP : BN_STOP
  const norm = (w) => (lang === 'en' ? w.toLowerCase() : w)
  const counts = chapterSentences.map((ss) => {
    const m = new Map()
    for (const s of ss) for (const w of wordsOf(s)) if (w.length >= 3 && !stop.has(norm(w)) && !/[0-9০-৯]/.test(w) && scriptShare(w, lang) === 1) m.set(w, (m.get(w) ?? 0) + 1)
    return m
  })
  const df = new Map()
  for (const m of counts) for (const w of m.keys()) df.set(w, (df.get(w) ?? 0) + 1)
  const n = counts.length
  return counts.map((m) =>
    [...m.entries()]
      .filter(([, c]) => c >= 2)
      .map(([w, c]) => ({ w, score: c * Math.log((n + 1) / (df.get(w) ?? 1)) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.w.localeCompare(b.w))
      .slice(0, 25)
      .map((x) => x.w),
  )
}

/** Word and meaning pairs from glossary lines ("শব্দ - অর্থ", "শব্দ : অর্থ", "word: meaning"). */
export function glossaryPairs(lines, lang) {
  const out = []
  for (const l of lines) {
    const t = tidy(l.text)
    const m = /^([^\s:–\-]{2,}(?:\s[^\s:–\-]+)?)\s*[:–\-]\s*(.{3,80})$/.exec(t)
    if (!m || l.conf < 70) continue
    if (scriptShare(m[1], lang) < 1) continue
    out.push({ word: m[1].trim(), meaning: m[2].replace(/[।.]$/, '').trim() })
  }
  return out
}

// ---------- questions ----------

const PROMPTS = {
  define: { bn: 'নিচের বর্ণনাটি কোন শব্দের?', en: 'Which word matches this description?' },
  fill: { bn: 'খালি জায়গায় কোন শব্দ বসবে?', en: 'Which word fits the gap?' },
  meaning: (w) => ({ bn: `"${w}" শব্দের অর্থ কী?`, en: `What does "${w}" mean?` }),
  truth: { bn: 'কথাটি সত্য না মিথ্যা?', en: 'Is this true or false?' },
  which: { bn: 'কোন কথাটি এই পাঠে আছে?', en: 'Which sentence is from this lesson?' },
  title: { bn: 'এই পাঠের নাম কী?', en: 'What is this lesson called?' },
}

/** One question in the app's shape: right choice first (the quiz shuffles), spoken in the book's language. */
function question(lessonId, kind, stem, prompt, right, wrong, lang, show) {
  const choices = []
  for (const c of [right, ...wrong]) if (c && !choices.some((x) => x.text.toLowerCase() === c.toLowerCase())) choices.push({ text: c })
  return {
    id: `${lessonId}:${kind}-${hash(`${stem}|${right}`)}`,
    prompt,
    say: lang === 'en' ? { text: show ?? prompt.en, lang: 'en' } : { text: show ? show.replace(/_+/g, ' ... ') : prompt.bn, lang: 'bn' },
    ...(show ? { show: { text: show } } : {}),
    choices,
    answer: 0,
  }
}

/** Pick `n` distractors: from the chapter's own terms first (same topic), then the whole book. */
export function distractorsNear(own, pool, right, n, seedText, avoid = '') {
  const first = distractors(own, right, n, seedText, avoid)
  return first.length >= n
    ? first
    : [
        ...first,
        ...distractors(
          pool.filter((x) => !first.includes(x)),
          right,
          n - first.length,
          `${seedText}+`,
          avoid,
        ),
      ]
}

/** Pick `n` distractors near the right answer's length from a pool, in a fixed order for the seed. */
export function distractors(pool, right, n, seedText, avoid = '') {
  const r = rng(seedText)
  const low = right.toLowerCase()
  const cand = [...new Set(pool)].filter((x) => x && x.toLowerCase() !== low && !avoid.includes(x) && !low.includes(x.toLowerCase()) && !x.toLowerCase().includes(low))
  cand.sort((a, b) => Math.abs(a.length - right.length) - Math.abs(b.length - right.length) || a.localeCompare(b))
  const near = cand.slice(0, Math.max(n * 3, 6))
  const out = []
  while (out.length < n && near.length) out.push(near.splice(Math.floor(r() * near.length), 1)[0])
  return out
}

// ---------- math ----------

const MATH_TOPICS = [
  ['count', /গণনা|গুনি|গুনে|count/i],
  ['compare', /তুলনা|ছোট.?বড়|বড়.?ছোট|compar|bigger|smaller/i],
  ['add', /যোগ|addition|\badd/i],
  ['sub', /বিয়োগ|subtract/i],
  ['mul', /গুণ(?!িতক|নীয়ক)|multipl/i],
  ['div', /ভাগ|divi/i],
  ['place', /স্থানীয় মান|সংখ্যা|place value|numbers?\b/i],
  ['fraction', /ভগ্নাংশ|fraction/i],
  ['decimal', /দশমিক|decimal/i],
  ['factor', /গুণিতক|উৎপাদক|গুণনীয়ক|multiple|factor/i],
  ['time', /সময়|ঘড়ি|\btime\b|clock/i],
  ['money', /টাকা|মুদ্রা|money|taka/i],
  ['measure', /পরিমাপ|দৈর্ঘ্য|ওজন|তরল|measure|length|weight/i],
  ['shape', /জ্যামিতি|আকৃতি|আকার|কোণ|ত্রিভুজ|চতুর্ভুজ|বৃত্ত|shape|geometr|angle/i],
  ['data', /উপাত্ত|তথ্য|লেখচিত্র|ট্যালি|tally|data|graph|chart/i],
  ['pattern', /প্যাটার্ন|ধারা|নকশা|pattern/i],
]

/** Math topics of a chapter from its title and text. */
export function mathTopicsOf(title, text) {
  const inTitle = MATH_TOPICS.filter(([, re]) => re.test(title)).map(([k]) => k)
  if (inTitle.length) return inTitle
  return MATH_TOPICS.filter(([, re]) => (text.match(new RegExp(re.source, 'gi')) ?? []).length >= 4)
    .map(([k]) => k)
    .slice(0, 2)
}

/** Number range for a class: how big the numbers in questions get. */
const rangeFor = (classNo) => ({ 1: 20, 2: 100, 3: 1000, 4: 10000, 5: 100000 })[classNo] ?? 1000

/** Interactive math steps (existing kinds, within the limits that mathSteps.ts checks) for a chapter's topics. */
export function mathSteps(topics, classNo, seed) {
  const r = rng(seed)
  const steps = []
  const small = Math.min(rangeFor(classNo), 999)
  for (const t of topics) {
    if (steps.length >= 3) break
    if (t === 'add' || t === 'sub') {
      const rounds = Array.from({ length: 4 }, () => {
        const a = intIn(r, Math.floor(small / 4), Math.floor(small / 2))
        const b = intIn(r, 1, Math.floor(small / 3))
        return t === 'add' ? { a, b, op: '+' } : { a: a + b, b, op: '-' }
      })
      steps.push({ kind: 'addTake', rounds })
    } else if (t === 'mul') steps.push({ kind: 'groups', rounds: Array.from({ length: 3 }, () => ({ groups: intIn(r, 2, 6), each: intIn(r, 2, 9), emoji: ['🍎', '⭐', '🌸', '🐟'][intIn(r, 0, 3)] })) })
    else if (t === 'place') steps.push({ kind: 'placeValue', rounds: Array.from({ length: 4 }, () => ({ n: classNo <= 2 ? intIn(r, 11, Math.min(99, rangeFor(classNo) * 5)) : intIn(r, 101, 999), mode: 'build' })) })
    else if (t === 'time') steps.push({ kind: 'clock', rounds: Array.from({ length: 4 }, (_, i) => ({ h: intIn(r, 1, 12), ...(i % 2 ? { m: 30, mode: 'read' } : { mode: 'set' }) })) })
    else if (t === 'money') steps.push({ kind: 'money', rounds: Array.from({ length: 3 }, () => ({ target: intIn(r, 3, 50) * 10, use: [10, 20, 50, 100] })) })
    else if (t === 'measure')
      steps.push({
        kind: 'measure',
        rounds: [
          { type: 'length', emoji: '✏️', units: intIn(r, 3, 9), unit: { bn: 'সেমি', en: 'cm' } },
          { type: 'weigh', left: '🍉', right: '🍒', heavier: 'left' },
          { type: 'pour', jug: '🫙', cups: intIn(r, 3, 8) },
        ],
      })
    else if (t === 'shape')
      steps.push({
        kind: 'shapes',
        rounds: ['round', 'three', 'four'].map((target) => ({ target, items: ['round', 'three', 'four', 'round', 'three', 'four', { emoji: '⚽', shape: 'round' }, { emoji: '📘', shape: 'four' }] })),
      })
    else if (t === 'data') steps.push({ kind: 'tally', items: ['🍎', '🍎', '🍎', '🍎', '🍎', '🍌', '🍌', '🍌', '🍊', '🍊'] })
    else if (t === 'pattern' || t === 'count') {
      // Counting is a pattern that goes up by one (Class 1) or by small steps.
      const rounds = Array.from({ length: 3 }, () => {
        const start = intIn(r, 1, t === 'count' ? Math.max(2, rangeFor(classNo) - 6) : 20)
        const stepBy = t === 'count' ? (classNo <= 1 ? 1 : intIn(r, 1, 2)) : intIn(r, 2, 10)
        const items = Array.from({ length: 6 }, (_, i) => start + i * stepBy)
        const hide = [intIn(r, 2, 5)]
        const v = items[hide[0]]
        return { items, hide, choices: [...new Set([v, v + 1, v - 1, v + stepBy, v + 2])].slice(0, 4) }
      })
      steps.push({ kind: 'pattern', rounds })
    }
  }
  return steps
}

/** Arithmetic questions for a chapter's math topics, with near-miss wrong answers. */
export function mathQuestions(lessonId, topics, classNo, lang, seed, max = 6) {
  const r = rng(seed)
  const N = rangeFor(classNo)
  const fmt = (n) => (lang === 'bn' ? bnNum(n) : String(n))
  const out = []
  const ask = (kind, expr, ans, wrong) => {
    const show = `${expr} = ?`
    out.push(
      question(
        lessonId,
        kind,
        expr,
        { bn: 'উত্তর কত?', en: 'What is the answer?' },
        fmt(ans),
        [...new Set(wrong)]
          .filter((w) => w !== ans && w >= 0)
          .slice(0, 3)
          .map(fmt),
        lang,
        lang === 'bn' ? show.replace(/[0-9]/g, (d) => BN_DIGITS[d]) : show,
      ),
    )
  }
  for (let i = 0; out.length < max && i < max * 3; i++) {
    const t = topics[i % Math.max(1, topics.length)] ?? 'add'
    const a = intIn(r, Math.ceil(N / 10), Math.floor(N / 2))
    const b = intIn(r, 2, Math.floor(N / 4))
    if (t === 'add') ask('add', `${a} + ${b}`, a + b, [a + b + 10, a + b - 1, a + b + 1, a + b - 10])
    else if (t === 'sub') ask('sub', `${a + b} - ${b}`, a, [a + 10, a - 1, a + 1, a - 10])
    else if (t === 'mul' || t === 'factor') {
      const x = intIn(r, 2, classNo <= 2 ? 10 : 12)
      const y = intIn(r, 2, classNo <= 2 ? 10 : 25)
      if (t === 'mul') ask('mul', `${x} × ${y}`, x * y, [x * y + x, x * y - y, x * (y + 1), x + y])
      else {
        const prompt = { bn: `কোনটি ${fmt(x)}-এর গুণিতক?`, en: `Which is a multiple of ${x}?` }
        out.push(question(lessonId, 'mult', `${x}|${y}`, prompt, fmt(x * y), [x * y + 1, x * y - 1, x * y + Math.ceil(x / 2)].filter((v) => v % x).map(fmt), lang))
      }
    } else if (t === 'div') {
      const x = intIn(r, 2, 10)
      const y = intIn(r, 2, classNo <= 2 ? 10 : 50)
      ask('div', `${x * y} ÷ ${x}`, y, [y + 1, y - 1, y + x, x])
    } else if (t === 'count' || (t === 'place' && classNo <= 1)) {
      const n = intIn(r, 1, N - 2)
      const prompt = { bn: `${fmt(n)}-এর পরের সংখ্যা কোনটি?`, en: `Which number comes after ${n}?` }
      out.push(question(lessonId, 'next', String(n), prompt, fmt(n + 1), [n - 1, n + 2, n + 10].filter((v) => v >= 0).map(fmt), lang))
    } else if (t === 'compare') {
      const x = intIn(r, 1, N)
      let y = intIn(r, 1, N)
      if (y === x) y = x === N ? x - 1 : x + 1
      const prompt = { bn: 'কোন সংখ্যাটি বড়?', en: 'Which number is bigger?' }
      out.push(question(lessonId, 'cmp', `${x}|${y}`, prompt, fmt(Math.max(x, y)), [fmt(Math.min(x, y))], lang))
    } else if (t === 'place' && N < 1000) {
      const n = intIn(r, 11, Math.min(99, N * 5))
      const prompt = { bn: `${fmt(n)} সংখ্যায় দশকের ঘরে কোন অঙ্ক?`, en: `Which digit is in the tens place of ${n}?` }
      const d = String(n)
      out.push(question(lessonId, 'place', String(n), prompt, fmt(d[0]), [...new Set([d[1], String((+d[0] + 1) % 10), String(Math.max(0, +d[0] - 1))].filter((c) => c !== d[0]))].slice(0, 3).map(fmt), lang))
    } else if (t === 'place') {
      const n = intIn(r, 1000, Math.max(1001, Math.min(N, 99999)))
      const d = String(n)
      const idx = d.length - 3
      const prompt = { bn: `${fmt(n)} সংখ্যায় শতকের ঘরে কোন অঙ্ক?`, en: `Which digit is in the hundreds place of ${n}?` }
      const right = d[idx]
      out.push(question(lessonId, 'place', String(n), prompt, fmt(right), [...new Set(d.split('').filter((c) => c !== right))].slice(0, 3).map(fmt), lang))
    } else if (t === 'fraction') {
      const x = intIn(r, 2, 9)
      const y = x + intIn(r, 1, 4)
      const prompt = { bn: 'কোন ভগ্নাংশটি বড়?', en: 'Which fraction is bigger?' }
      out.push(question(lessonId, 'frac', `${x}/${y}`, prompt, fmt(`1/${x}`), [fmt(`1/${y}`)], lang))
    } else if (t === 'decimal') {
      const x = intIn(r, 11, 99) / 10
      const y = intIn(r, 11, 99) / 10
      ask('dec', `${x} + ${y}`, Math.round((x + y) * 10) / 10, [Math.round((x + y + 1) * 10) / 10, Math.round((x + y - 0.1) * 10) / 10, Math.round((x + y + 0.1) * 10) / 10])
    } else if (t === 'time') {
      const h = intIn(r, 1, 10)
      const m = intIn(r, 1, 5) * 10
      const prompt = { bn: `${fmt(h)} ঘণ্টা = কত মিনিট?`, en: `${h} hours = how many minutes?` }
      out.push(question(lessonId, 'time', String(h), prompt, fmt(h * 60), [h * 60 + m, h * 100, (h + 1) * 60].map(fmt), lang))
    } else if (t === 'money' || t === 'measure') {
      const x = intIn(r, 1, 9)
      const prompt = t === 'money' ? { bn: `${fmt(x)} টাকা = কত পয়সা?`, en: `${x} taka = how many paisa?` } : { bn: `${fmt(x)} মিটার = কত সেন্টিমিটার?`, en: `${x} metres = how many centimetres?` }
      out.push(question(lessonId, t, String(x), prompt, fmt(x * 100), [x * 10, x * 1000, x * 100 + 10].map(fmt), lang))
    } else ask('add', `${a} + ${b}`, a + b, [a + b + 10, a + b - 1, a + b + 1])
  }
  return out.filter((q) => q.choices.length >= 2)
}

// ---------- chapters ----------

const DRAW_RE = /(আঁক|আঁকো|আঁকি|রং কর|রং করি|draw|colou?r)/i
const TASK_RE = /(\?|লেখো|লিখি|বলো|বলি|আলোচনা|পর্যবেক্ষণ|খুঁজে|discuss|talk|tell|find)/i

/**
 * Lesson content for every chapter.
 * `chapters`: [{ no, title: { bn, en }, pages: [printed...], lines: OCR lines of those pages in order, linesByPage }]
 * Returns { lessons: Record<no, LessonContent>, stats }.
 */
export function generateBook({ bookId, classNo, subject, lang, chapters, glossaryLines = [] }) {
  const L = lang === 'en' ? 'en' : 'bn'
  const sentences = chapters.map((c) => sentencesOf(c.lines, L))
  const stop = L === 'en' ? EN_STOP : BN_STOP
  const defs = sentences.map((ss) => definitionsOf(ss, L))
  const glossary = glossaryPairs(glossaryLines, L)
  const titles = chapters.map((c) => c.title[L] ?? c.title.bn)
  // Key words: frequent in the chapter, rare elsewhere, and long enough to be a real term (not "এমন" or "উঠব").
  const keywords = keywordsByChapter(sentences, L).map((k) => k.filter((w) => [...w].length >= (L === 'en' ? 5 : 5)))
  const titleWords = titles.flatMap((t) => wordsOf(t)).filter((w) => [...w].length >= 4 && !stop.has(w.toLowerCase()))
  // Every answer and every wrong choice comes from this pool of real terms.
  const allTerms = [...new Set([...defs.flat().map((d) => d.term), ...glossary.map((g) => g.word), ...titleWords, ...keywords.flat()])]
  const lessons = {}
  const stats = { questions: 0, steps: 0, thin: [] }

  chapters.forEach((ch, i) => {
    const lessonId = `${bookId}:${ch.no}`
    const ss = sentences[i]
    const kw = keywords[i]
    const text = ss.join(' ')
    // Statements to learn and quiz on; the book's own questions go to the discussion step.
    const facts = ss.filter((s) => !s.endsWith('?'))
    const quiz = []
    const seen = new Set()
    const add = (q) => {
      if (!q || q.choices.length < 2 || seen.has(q.id)) return
      seen.add(q.id)
      quiz.push(q)
    }

    const ownTerms = [...new Set([...defs[i].map((d) => d.term), ...kw])]
    const used = new Set()
    // Definitions: description shown, pick the word.
    for (const d of defs[i].slice(0, 4)) {
      used.add(d.sentence)
      add(question(lessonId, 'def', d.sentence, PROMPTS.define, d.term, distractorsNear(ownTerms, allTerms, d.term, 3, d.sentence, d.def), L, d.def))
    }

    // Math topics: computed questions.
    const topics = subject === 'math' ? mathTopicsOf(titles[i], text) : []
    if (topics.length) for (const q of mathQuestions(lessonId, topics, classNo, L, lessonId, 5)) add(q)

    // Fill the gap: a sentence with one of the chapter's key words taken out.
    const pool = [...kw, ...allTerms]
    for (const s of facts) {
      if (quiz.length >= 10) break
      if (used.has(s)) continue
      const w = ownTerms.find((k) => s.split(k).length === 2 && wholeWord(k).test(s))
      if (!w) continue
      used.add(s)
      const gap = s.replace(wholeWord(w), (m, pre) => `${pre}_____`)
      add(question(lessonId, 'fill', s, PROMPTS.fill, w, distractorsNear(ownTerms, pool, w, 3, s, s), L, gap))
    }

    // Glossary words used in this chapter.
    for (const g of glossary) {
      if (quiz.length >= 11) break
      if (!text.includes(g.word)) continue
      add(
        question(
          lessonId,
          'mean',
          g.word,
          PROMPTS.meaning(g.word),
          g.meaning,
          distractors(
            glossary.map((x) => x.meaning),
            g.meaning,
            3,
            g.word,
          ),
          L,
        ),
      )
    }

    // True or false from definitions: the real sentence, or one with another term in its place.
    const tf = L === 'en' ? ['True', 'False'] : ['সত্য', 'মিথ্যা']
    defs[i].slice(0, 2).forEach((d, k) => {
      if (k % 2 === 0) add(question(lessonId, 'tf', d.sentence, PROMPTS.truth, tf[0], [tf[1]], L, d.sentence))
      else {
        const other = distractorsNear(ownTerms, allTerms, d.term, 1, `tf${d.sentence}`, d.sentence)[0]
        if (other) add(question(lessonId, 'tf', `${d.sentence}|${other}`, PROMPTS.truth, tf[1], [tf[0]], L, d.sentence.replace(d.term, other)))
      }
    })

    // Which sentence is from this lesson (the others come from other chapters), then the lesson's name.
    const otherSentences = sentences.flatMap((x, j) => (j === i ? [] : x))
    for (const s of facts.slice(0, 6)) {
      if (quiz.length >= 6) break
      add(question(lessonId, 'which', s, PROMPTS.which, s, distractors(otherSentences, s, 2, s), L))
    }
    // A picture-heavy Maths chapter (Class 1 and 2) has little text to quiz on: top it up with computed questions.
    if (subject === 'math' && quiz.length < 5) {
      const fill = topics.length ? topics : classNo <= 2 ? ['count', 'compare', 'add'] : ['add', 'sub', 'mul']
      for (const q of mathQuestions(lessonId, fill, classNo, L, `${lessonId}+fill`, 8)) if (quiz.length < 6) add(q)
    }
    if (quiz.length < 5 && titles.length >= 3) add(question(lessonId, 'title', titles[i], PROMPTS.title, titles[i], distractors(titles, titles[i], 3, titles[i]), L))

    // Steps: key ideas (definitions first), discussion prompts from the book, drawing pages, math.
    const keyLines = [...new Set([...defs[i].map((d) => d.sentence), ...facts.filter((s) => kw.slice(0, 8).some((k) => s.includes(k)))])].slice(0, 6)
    const discuss = [...ss.filter((s) => s.endsWith('?')), ...ss.filter((s) => !s.endsWith('?') && TASK_RE.test(s))].slice(0, 4)
    const steps = []
    if (keyLines.length) steps.push({ kind: 'read', title: { bn: 'পাঠের মূল কথা', en: 'Key ideas' }, lines: keyLines, ...(L === 'en' ? { lang: 'en' } : {}) })
    if (discuss.length) steps.push({ kind: 'read', title: { bn: 'ভেবে দেখি ও আলোচনা করি', en: 'Think and discuss' }, lines: discuss, ...(L === 'en' ? { lang: 'en' } : {}) })
    if (topics.length) steps.push(...mathSteps(topics, classNo, lessonId))
    const drawPages = ch.pages.filter((p) => (ch.linesByPage?.[p] ?? []).some((l) => DRAW_RE.test(l.text))).slice(0, 2)
    if (drawPages.length) steps.push({ kind: 'draw', title: { bn: 'আঁকি ও রং করি', en: 'Draw and colour' }, pages: drawPages })

    const terms = [...new Set([...defs[i].map((d) => d.term), ...kw])].slice(0, 5)
    const pagesText = { bn: `${bnNum(ch.pages[0])} থেকে ${bnNum(ch.pages[ch.pages.length - 1])}`, en: `${ch.pages[0]} to ${ch.pages[ch.pages.length - 1]}` }
    const teacherNotes = {
      bn: `"${ch.title.bn}" পাঠটি বইয়ের ${pagesText.bn} পৃষ্ঠায়। শিশুর সঙ্গে পৃষ্ঠাগুলো একসঙ্গে পড়ুন${terms.length ? `, মূল শব্দগুলো (${terms.join(', ')}) নিয়ে কথা বলুন` : ''}, তারপর ছবিগুলো দেখিয়ে নিজের ভাষায় বলতে দিন।`,
      en: `"${ch.title.en}" is on pages ${pagesText.en} of the book. Read the pages together${terms.length ? `, talk about the key words (${terms.join(', ')})` : ''}, then point at the pictures and let the child explain in their own words.`,
    }

    lessons[ch.no] = { steps, quiz: quiz.slice(0, 12), teacherNotes }
    stats.questions += lessons[ch.no].quiz.length
    stats.steps += steps.length
    if (lessons[ch.no].quiz.length < 5) stats.thin.push(ch.no)
  })
  return { lessons, stats }
}
