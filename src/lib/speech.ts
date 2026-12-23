import { useSyncExternalStore } from 'react'
import { phrases, type PhraseId } from '../content/phrases'
import { spoken, textClip } from './clipId'
import type { Lang } from './types'

/**
 * speak(): the single entry point for every spoken word in the app.
 *
 * 1. If a recorded clip exists at public/audio/<lang>/<clipId>.mp3 it is played.
 *    To replace text-to-speech with a real voice, just drop the file in. No code change needed.
 * 2. Otherwise the browser's text-to-speech (Web Speech API) reads the text.
 */

const clipExists = new Map<string, boolean>()
let current: HTMLAudioElement | null = null

export function clipUrl(lang: Lang, clipId: string) {
  // NFC: macOS, git and web servers must all agree on how Bangla file names are spelled.
  return `${import.meta.env.BASE_URL}audio/${lang}/${encodeURIComponent(clipId.normalize('NFC'))}.mp3`
}

async function hasClip(url: string): Promise<boolean> {
  const known = clipExists.get(url)
  if (known !== undefined) return known
  try {
    const res = await fetch(url, { method: 'HEAD' })
    const type = res.headers.get('content-type') ?? ''
    const ok = res.ok && type.startsWith('audio')
    clipExists.set(url, ok)
    return ok
  } catch {
    clipExists.set(url, false)
    return false
  }
}

function voiceFor(lang: Lang): SpeechSynthesisVoice | undefined {
  if (!('speechSynthesis' in window)) return undefined
  const prefix = lang === 'bn' ? 'bn' : 'en'
  const voices = speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith(prefix))
    // On-device voices first: online voices fail silently when the network blocks them.
    .sort((a, b) => Number(b.localService) - Number(a.localService))
  // Prefer Bangladesh / India Bangla, then any. English: a US woman's voice, matching the recorded clips.
  const preferred = lang === 'bn' ? ['bn-bd', 'bn-in'] : ['en-us', 'en-ca', 'en-gb', 'en-in']
  const female = /samantha|zira|aria|jenny|michelle|ava|allison|susan|google us english|female/i
  for (const p of preferred) {
    const inLang = voices.filter((x) => x.lang.toLowerCase().replace('_', '-') === p)
    const v = (lang === 'en' && inLang.find((x) => female.test(x.name))) || inLang[0]
    if (v) return v
  }
  return voices[0]
}

/** True if this device has a voice for the language (or we cannot tell yet). */
export function hasVoice(lang: Lang): boolean {
  if (!('speechSynthesis' in window)) return false
  if (speechSynthesis.getVoices().length === 0) return true // voices still loading
  return voiceFor(lang) !== undefined
}

// ---- Speech status, shown by the parent corner's sound check ----
export type SpeechResult = { at: number; lang: Lang; outcome: 'spoke' | 'clip' | 'retried' | 'failed'; detail?: string; voice?: string }
let lastResult: SpeechResult | null = null
const statusListeners = new Set<() => void>()
function report(r: Omit<SpeechResult, 'at'>) {
  lastResult = { ...r, at: Date.now() }
  statusListeners.forEach((l) => l())
}
export const speechStatus = {
  get: () => lastResult,
  subscribe(l: () => void) {
    statusListeners.add(l)
    return () => statusListeners.delete(l)
  },
}

const MUTED_KEY = 'khelaghor-muted'
let muted = (() => {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(MUTED_KEY) === '1'
  } catch {
    return false
  }
})()
const muteListeners = new Set<() => void>()

export function isMuted(): boolean {
  return muted
}

export function setMuted(next: boolean): void {
  if (muted === next) return
  muted = next
  try {
    if (typeof localStorage !== 'undefined') {
      if (next) localStorage.setItem(MUTED_KEY, '1')
      else localStorage.removeItem(MUTED_KEY)
    }
  } catch {
    // ignore storage errors
  }
  if (next) stopSpeaking()
  muteListeners.forEach((l) => l())
}

export function toggleMuted(): void {
  setMuted(!muted)
}

export function useSoundMuted(): boolean {
  return useSyncExternalStore(
    (l) => {
      muteListeners.add(l)
      return () => muteListeners.delete(l)
    },
    () => muted,
    () => false,
  )
}

/** Each speak() call gets a number, so a newer call silences retries of an older one. */
let generation = 0
/** Chrome can drop an utterance that nothing references before it finishes; keep it here. */
let liveUtterance: SpeechSynthesisUtterance | null = null

export function stopSpeaking() {
  generation++
  current?.pause()
  current = null
  // Only when something is queued: Safari silently skips an utterance spoken straight after cancel(), so a
  // cancel before every sentence left reading aloud quiet on a Mac while the highlight still moved on.
  if ('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel()
}

export type SpeakOptions = {
  /** File name (without .mp3) of a recorded clip to prefer over TTS. Defaults to textClip(text). */
  clipId?: string
  rate?: number
  /**
   * Text with no recorded clip (story books): skip the clip lookup and speak at once. Safari only lets a page
   * speak straight from a tap or click; waiting for the lookup first makes it stay silent.
   */
  ttsOnly?: boolean
  /**
   * A recorded clip known to exist (story books list theirs): played at once, with no lookup, through one shared
   * audio element. Safari lets an element that has played after a click play again later, so a whole page can be
   * read one paragraph after another. Falls back to text-to-speech if the file fails.
   */
  src?: string
}

let player: HTMLAudioElement | null = null

/** Speaks text; resolves when finished (or immediately if speech is unavailable or muted). */
export async function speak(text: string, lang: Lang, opts: SpeakOptions = {}): Promise<void> {
  if (muted) return
  stopSpeaking()
  const myGen = generation
  const clipId = opts.clipId ?? textClip(text)

  if (opts.src) {
    const a = (player ??= new Audio())
    current = a
    const played = await new Promise<boolean>((resolve) => {
      a.onended = () => resolve(true)
      a.onerror = () => resolve(false)
      a.src = opts.src!
      a.play().catch((e: unknown) => resolve(e instanceof DOMException && e.name === 'AbortError'))
    })
    if (myGen !== generation) return
    if (played) {
      report({ lang, outcome: 'clip', detail: opts.src })
      return
    }
  } else if (!opts.ttsOnly) {
    const url = clipUrl(lang, clipId)
    if (await hasClip(url)) {
      if (myGen !== generation) return
      const played = await new Promise<boolean>((resolve) => {
        const a = new Audio(url)
        current = a
        a.onended = () => resolve(true)
        a.onerror = () => resolve(false)
        a.play().catch((e: unknown) => {
          // Autoplay blocked, or cut short by a newer tap (pause() during play()), is not a broken file.
          resolve(e instanceof DOMException && (e.name === 'NotAllowedError' || e.name === 'AbortError'))
        })
      })
      if (played) {
        report({ lang, outcome: 'clip', detail: clipId })
        return
      }
      // A newer speak() took over: stay quiet, and keep the clip (it is not broken).
      if (myGen !== generation) return
      clipExists.set(url, false) // broken file: use text-to-speech from now on
    }
  }

  // While developing, name every sentence that has no recorded clip yet (scripts/generate-voices.mjs makes them).
  if (import.meta.env.DEV && !opts.ttsOnly && !opts.src) console.info(`[voice] no clip ${lang}/${clipId}: ${text}`)
  if (!('speechSynthesis' in window)) {
    report({ lang, outcome: 'failed', detail: 'This browser has no text-to-speech' })
    return
  }
  if (myGen !== generation) return
  return ttsSpeak(spoken(text), lang, opts.rate ?? (lang === 'en' ? 0.8 : 0.85), myGen)
}

/**
 * Text-to-speech with Chrome workarounds:
 * resume() un-sticks a paused engine (common after the computer sleeps), and if speech
 * has not started after a moment we retry once with the system's default voice.
 */
function ttsSpeak(text: string, lang: Lang, rate: number, myGen: number): Promise<void> {
  return new Promise((resolve) => {
    let finished = false
    const finish = () => {
      if (finished) return
      finished = true
      resolve()
    }

    const attempt = (n: 0 | 1) => {
      if (myGen !== generation) return finish()
      const u = new SpeechSynthesisUtterance(text)
      const v = n === 0 ? voiceFor(lang) : undefined
      if (v) u.voice = v
      u.lang = lang === 'bn' ? 'bn-BD' : 'en-US'
      u.rate = rate // a little slower for small children
      u.pitch = 1.1
      let started = false
      const watchdog = window.setTimeout(() => {
        if (started || myGen !== generation) return
        speechSynthesis.cancel()
        if (n === 0) attempt(1)
        else {
          report({ lang, outcome: 'failed', detail: 'Speech never started (engine stuck or blocked)' })
          finish()
        }
      }, 2500)
      u.onstart = () => {
        started = true
        report({ lang, outcome: n === 0 ? 'spoke' : 'retried', voice: u.voice?.name ?? 'system default' })
      }
      u.onend = () => {
        window.clearTimeout(watchdog)
        if (liveUtterance === u) liveUtterance = null
        finish()
      }
      u.onerror = (e) => {
        window.clearTimeout(watchdog)
        if (e.error === 'interrupted' || e.error === 'canceled') return finish()
        if (n === 0 && !started) return attempt(1)
        report({ lang, outcome: 'failed', detail: e.error })
        finish()
      }
      liveUtterance = u
      speechSynthesis.resume()
      speechSynthesis.speak(u)
    }
    attempt(0)
  })
}

/** Names of the voices this device has for a language (for the sound check). */
export function voiceNames(lang: Lang): string[] {
  if (!('speechSynthesis' in window)) return []
  const prefix = lang === 'bn' ? 'bn' : 'en'
  return speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith(prefix))
    .map((v) => `${v.name} (${v.lang}${v.localService ? '' : ', online'})`)
}

export const chosenVoice = (lang: Lang) => voiceFor(lang)?.name

/** Speaks one of the fixed phrases in src/content/phrases.ts (recorded clip if present). */
export function sayPhrase(id: PhraseId, lang: Lang) {
  return speak(phrases[id][lang], lang, { clipId: `phrase-${id}` })
}

// Some browsers load voices asynchronously; touching getVoices() starts loading.
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  speechSynthesis.getVoices()
}
