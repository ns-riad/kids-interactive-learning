#!/usr/bin/env node
/**
 * Creates the voice clips the site plays (public/audio/<lang>/<clip>.mp3) with ElevenLabs.
 * Runs on your computer only: your API key is never put into the website.
 *
 *   npm run voices -- --dry-run          list what would be made and count characters
 *   npm run voices -- --limit=3          make just 3 clips to test the voice
 *   npm run voices                       make every missing clip
 *   npm run voices -- --only=bn          only Bangla (or --only=en)
 *   npm run voices -- --force            remake clips that already exist
 *   npm run voices -- --match=rhyme-     only clips whose name contains this text
 *   npm run voices -- --book=c1-bangla   only clips of one textbook's lessons (or --book=preschool)
 *   npm run voices -- --quiz             only quiz questions (the most heard clips)
 *   npm run voices -- --provider=edge    use free Microsoft Edge Neural TTS (bn-BD-NabanitaNeural) instead of ElevenLabs
 *
 * Settings go in .env.local (never uploaded to GitHub):
 *   ELEVENLABS_API_KEY=...        from elevenlabs.io, Developers, API Keys
 *   ELEVENLABS_VOICE_BN=...       voice ID used for Bangla
 *   ELEVENLABS_VOICE_EN=...       voice ID used for English
 *   ELEVENLABS_MODEL=eleven_v3    optional (eleven_v3 supports Bengali)
 *   ELEVENLABS_TEMPO_BN=1         optional speed for Bangla clips (0.85 = 15% slower)
 *   ELEVENLABS_TEMPO_EN=0.85      optional speed for English clips
 *   A tempo other than 1 needs ffmpeg (brew install ffmpeg); the pitch stays natural.
 *
 * Free ElevenLabs plan: non-commercial use only and ElevenLabs must be credited.
 * Recorded human clips can be dropped into public/audio at any time instead.
 */
import './ts-resolve.mjs'
import { execFile, execFileSync } from 'node:child_process'
import { promisify } from 'node:util'
const execFileAsync = promisify(execFile)
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { banglaConsonants, banglaVowels } from '../src/content/bangla-alphabet.ts'
import { englishLetters } from '../src/content/english-alphabet.ts'
import { numbers } from '../src/content/numbers.ts'
import { phrases } from '../src/content/phrases.ts'
import { rhymes } from '../src/content/rhymes.ts'
import { letterSentence } from '../src/components/letterSpeech.ts'
import { spoken, textClip } from '../src/lib/clipId.ts'
import { bnWords } from '../src/content/wordbank/bn.ts'
// Imported after ts-resolve.mjs is registered: these files import without extensions.
const { lessonContent } = await import('../src/content/curriculum/index.ts')
const { preschoolQuizzes } = await import('../src/content/preschool-quiz.ts')

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// ---- options ----
const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const opt = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=')
const dryRun = flag('dry-run')
const force = flag('force')
const only = opt('only')
const match = opt('match')
const limit = Number(opt('limit') ?? Infinity)
const book = opt('book')
const quizOnly = flag('quiz')
const provider = opt('provider') || 'elevenlabs'
const concurrency = Number(opt('concurrency') ?? (provider === 'edge' ? 12 : 1))

// ---- settings from .env.local (or the environment) ----
const envFile = join(root, '.env.local')
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}
const apiKey = process.env.ELEVENLABS_API_KEY
const voices = { bn: process.env.ELEVENLABS_VOICE_BN, en: process.env.ELEVENLABS_VOICE_EN }
const model = process.env.ELEVENLABS_MODEL || 'eleven_v3'
const tempo = { bn: Number(process.env.ELEVENLABS_TEMPO_BN || 1), en: Number(process.env.ELEVENLABS_TEMPO_EN || 1) }

// ---- every clip the site uses (must match the clipIds in src/) ----
/** @type {{lang: 'bn'|'en', id: string, text: string}[]} */
const clips = []
const add = (lang, id, text, from = {}) => clips.push({ lang, id: id.normalize('NFC'), text: spoken(text), ...from })

for (const [lang, items] of [['bn', [...banglaVowels, ...banglaConsonants]], ['en', englishLetters]]) {
  for (const it of items) {
    add(lang, it.letter, letterSentence(it, lang)) // letter card: "অ। অ-তে অজগর"
    add(lang, `name-${it.letter}`, it.say ?? it.letter) // just the letter's name
    add(lang, `word-${it.word}`, it.word) // the picture word
  }
}
for (const n of numbers) add('bn', `num-${n.value}`, n.bnWord)
for (const r of rhymes) r.lines.forEach((line, i) => add(r.lang, `rhyme-${r.id}-${i + 1}`, line))
for (const [id, text] of Object.entries(phrases)) {
  add('bn', `phrase-${id}`, text.bn)
  add('en', `phrase-${id}`, text.en)
}

// Textbook lessons: word bank, letter cards, read lines and quiz prompts.
for (const w of bnWords) add('bn', `word-${w.bn}`, w.bn)
for (const [book, lessons] of Object.entries(lessonContent)) {
  for (const lesson of Object.values(lessons)) {
    for (const step of lesson.steps) {
      if (step.kind === 'letters') {
        for (const l of step.letters) {
          const text = `${l.letter}। ${l.sentence ?? l.word}`
          add('bn', textClip(text), text, { book })
        }
      }
      if (step.kind === 'read') for (const line of step.lines) add(step.lang ?? 'bn', textClip(line), line, { book })
    }
    for (const q of lesson.quiz ?? []) if (q.say) add(q.say.lang, q.say.clip ?? textClip(q.say.text), q.say.text, { book, quiz: true })
  }
}
// Pre-School quizzes (--book=preschool).
for (const items of Object.values(preschoolQuizzes)) {
  for (const q of items) if (q.say) add(q.say.lang, q.say.clip ?? textClip(q.say.text), q.say.text, { book: 'preschool', quiz: true })
}

// Same word on two letter cards (e.g. a repeated picture word) needs only one clip.
const byFile = new Map()
for (const c of clips) {
  const k = `${c.lang}/${c.id}`
  const had = byFile.get(k)
  byFile.set(k, had ? { ...had, book: had.book ?? c.book, quiz: had.quiz || c.quiz } : c)
}
const unique = [...byFile.values()]

const fileFor = (c) => join(root, 'public', 'audio', c.lang, `${c.id}.mp3`)
const todo = unique
  .filter((c) => !only || c.lang === only)
  .filter((c) => !match || c.id.includes(match))
  .filter((c) => !book || c.book === book)
  .filter((c) => !quizOnly || c.quiz)
  .filter((c) => force || !existsSync(fileFor(c)))
  .slice(0, limit)

const chars = todo.reduce((n, c) => n + c.text.length, 0)
console.log(`${unique.length} clips in total; ${todo.length} to make (${chars} characters).`)

if (dryRun) {
  for (const c of todo) console.log(`  ${c.lang}/${c.id}.mp3  "${c.text}"`)
  process.exit(0)
}

// ---- check settings ----
if (provider === 'elevenlabs') {
  const missing = []
  if (!apiKey) missing.push('ELEVENLABS_API_KEY')
  for (const lang of new Set(todo.map((c) => c.lang))) if (!voices[lang]) missing.push(`ELEVENLABS_VOICE_${lang.toUpperCase()}`)
  if (missing.length) {
    console.error(`Missing in .env.local: ${missing.join(', ')}`)
    process.exit(1)
  }
}

const edgeBin = existsSync('/tmp/edge-tts-venv/bin/edge-tts') ? '/tmp/edge-tts-venv/bin/edge-tts' : 'edge-tts'
const edgeVoices = { bn: 'bn-BD-NabanitaNeural', en: 'en-US-JennyNeural' }

/** Changes speed without changing pitch (ffmpeg's atempo filter). */
function slowDown(file, factor) {
  const tmp = `${file}.tmp.mp3`
  try {
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', file, '-filter:a', `atempo=${factor}`, '-codec:a', 'libmp3lame', '-b:a', '64k', tmp])
    renameSync(tmp, file)
  } catch {
    console.error('Could not change the speed: is ffmpeg installed? (brew install ffmpeg) The clip was kept at normal speed.')
  }
}

// ---- generate ----
let made = 0
let failed = 0

async function makeEdge(c, file) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await execFileAsync(edgeBin, ['--voice', edgeVoices[c.lang], '--rate=-15%', '--text', c.text, '--write-media', file])
      return
    } catch (err) {
      if (attempt === 3) throw err
      await new Promise((r) => setTimeout(r, attempt * 600))
    }
  }
}

if (provider === 'edge') {
  let cursor = 0
  const workers = Array.from({ length: Math.min(concurrency, Math.max(1, todo.length)) }, async () => {
    while (cursor < todo.length) {
      const c = todo[cursor++]
      const file = fileFor(c)
      mkdirSync(dirname(file), { recursive: true })
      try {
        await makeEdge(c, file)
        made++
        if (made % 100 === 0 || made === todo.length) console.log(`  [${made}/${todo.length}] ${c.lang}/${c.id}.mp3`)
      } catch (err) {
        failed++
        console.error(`  FAILED ${c.lang}/${c.id}: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
  })
  await Promise.all(workers)
  console.log(`\nDone: ${made} clips saved in public/audio/${failed ? ` (${failed} failed)` : ''}.`)
  if (failed) process.exit(1)
} else {
  for (const c of todo) {
    const url = `https://api.elevenlabs.io/v1/text-to-speech/${voices[c.lang]}?output_format=mp3_44100_64`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text: c.text, model_id: model }),
    })
    if (!res.ok) {
      console.error(`\nStopped at ${c.lang}/${c.id}: ElevenLabs said ${res.status} ${await res.text()}`)
      console.error(`${made} clips were saved. Run the same command again later to continue.`)
      process.exit(1)
    }
    const file = fileFor(c)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, Buffer.from(await res.arrayBuffer()))
    if (tempo[c.lang] !== 1) slowDown(file, tempo[c.lang])
    made++
    console.log(`  [${made}/${todo.length}] ${c.lang}/${c.id}.mp3`)
  }
  console.log(`\nDone: ${made} clips saved in public/audio/.`)
}
