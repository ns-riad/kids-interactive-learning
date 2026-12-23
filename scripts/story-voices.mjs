#!/usr/bin/env node
/**
 * Records every paragraph of the text story books with a natural voice (free Microsoft Edge Neural TTS:
 * bn-BD-NabanitaNeural for Bangla, en-US-JennyNeural for English), so Read aloud sounds the same on every
 * device and never depends on the browser's own voices.
 *
 *   npm run story:voices                       books for Pre-School to Class 2 (the default classes)
 *   npm run story:voices -- --classes=0,1,2,3  books of these classes
 *   npm run story:voices -- --only=a,b         just these books (any class)
 *   npm run story:voices -- --force            record again clips that already exist
 *
 * Writes public/stories/<id>/audio/<clip>.mp3, one per paragraph, named by textClip() of the paragraph, and
 * public/stories/<id>/audio/index.json listing them. The reader plays a listed clip and uses the device voice
 * for anything else, so a book whose text changed still reads (rerun this script to record the new text).
 * Needs edge-tts (pip install edge-tts); it looks in /tmp/edge-tts-venv first.
 */
import './ts-resolve.mjs'
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { spoken, textClip } from '../src/lib/clipId.ts'

const run = promisify(execFile)
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const DATA = join(root, 'src/content/stories/books')
const opt = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1]
const only = opt('only')?.split(',')
const classes = (opt('classes') ?? '0,1,2').split(',').map(Number)
const force = process.argv.includes('--force')

const bin = existsSync('/tmp/edge-tts-venv/bin/edge-tts') ? '/tmp/edge-tts-venv/bin/edge-tts' : 'edge-tts'
const VOICE = { bn: 'bn-BD-NabanitaNeural', en: 'en-US-JennyNeural' }
const RATE = { bn: '-15%', en: '-20%' }

const books = readdirSync(DATA)
  .filter((f) => f.endsWith('.meta.json'))
  .map((f) => JSON.parse(readFileSync(join(DATA, f), 'utf8')))
  .filter((m) => m.format === 'text' && (only ? only.includes(m.id) : m.classes.some((c) => classes.includes(c))))

let made = 0
let failed = 0
for (const meta of books) {
  const data = JSON.parse(readFileSync(join(DATA, `${meta.id}.json`), 'utf8'))
  const dir = join(root, 'public/stories', meta.id, 'audio')
  mkdirSync(dir, { recursive: true })
  const paras = [...new Set(data.pages.flatMap((p) => p.text ?? []))]
  const jobs = paras.map((text) => ({ text, name: textClip(text) }))
  const todo = jobs.filter((j) => force || !existsSync(join(dir, `${j.name}.mp3`)))
  let next = 0
  const worker = async () => {
    while (next < todo.length) {
      const j = todo[next++]
      const file = join(dir, `${j.name}.mp3`)
      const tmp = `${file}.part`
      try {
        await run(bin, ['--voice', VOICE[data.lang], `--rate=${RATE[data.lang]}`, '--text', spoken(j.text), '--write-media', tmp])
        renameSync(tmp, file)
        made++
      } catch (e) {
        rmSync(tmp, { force: true })
        failed++
        console.warn(`${meta.id}: ${j.name} failed: ${String(e.message ?? e).split('\n')[0]}`)
      }
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker))
  // Only clips of the current text are listed; files of old text are removed.
  const keep = new Set(jobs.map((j) => `${j.name}.mp3`))
  for (const f of readdirSync(dir)) if (f.endsWith('.mp3') && !keep.has(f)) rmSync(join(dir, f))
  const listed = jobs.filter((j) => existsSync(join(dir, `${j.name}.mp3`))).map((j) => j.name)
  writeFileSync(join(dir, 'index.json'), JSON.stringify(listed) + '\n')
  console.log(`${meta.id}: ${listed.length} of ${jobs.length} paragraphs recorded (${todo.length} new)`)
}
console.log(`Story voices: ${books.length} books, ${made} clips made${failed ? `, ${failed} failed (run again)` : ''}.`)
if (failed) process.exitCode = 1
