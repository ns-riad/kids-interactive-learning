import type { Lang } from './types'

/**
 * speak(): the single entry point for every spoken word in the app.
 *
 * 1. If a recorded clip exists at public/audio/<lang>/<clipId>.mp3 it is played.
 *    To replace text-to-speech with a real voice, just drop the file in — no code change.
 * 2. Otherwise the browser's text-to-speech (Web Speech API) reads the text.
 */

const clipExists = new Map<string, boolean>()
let current: HTMLAudioElement | null = null

export function clipUrl(lang: Lang, clipId: string) {
  return `${import.meta.env.BASE_URL}audio/${lang}/${encodeURIComponent(clipId)}.mp3`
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
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(prefix))
  // Prefer Bangladesh / India Bangla, then any; prefer en-GB/en-US for English.
  const preferred = lang === 'bn' ? ['bn-bd', 'bn-in'] : ['en-gb', 'en-us', 'en-in']
  for (const p of preferred) {
    const v = voices.find((x) => x.lang.toLowerCase().replace('_', '-') === p)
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

export function stopSpeaking() {
  current?.pause()
  current = null
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}

export type SpeakOptions = {
  /** File name (without .mp3) of a recorded clip to prefer over TTS. */
  clipId?: string
  rate?: number
}

/** Speaks text; resolves when finished (or immediately if speech is unavailable). */
export async function speak(text: string, lang: Lang, opts: SpeakOptions = {}): Promise<void> {
  stopSpeaking()

  if (opts.clipId) {
    const url = clipUrl(lang, opts.clipId)
    if (await hasClip(url)) {
      const played = await new Promise<boolean>((resolve) => {
        const a = new Audio(url)
        current = a
        a.onended = () => resolve(true)
        a.onerror = () => resolve(false)
        a.play().catch((e: unknown) => {
          // Autoplay blocked is not a broken file; anything else is.
          resolve(e instanceof DOMException && e.name === 'NotAllowedError')
        })
      })
      if (played) return
      clipExists.set(url, false) // broken file: use text-to-speech from now on
    }
  }

  if (!('speechSynthesis' in window)) return
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text)
    const v = voiceFor(lang)
    if (v) u.voice = v
    u.lang = lang === 'bn' ? 'bn-BD' : 'en-US'
    u.rate = opts.rate ?? 0.85 // a little slower for small children
    u.pitch = 1.1
    u.onend = () => resolve()
    u.onerror = () => resolve()
    speechSynthesis.speak(u)
  })
}

// Some browsers load voices asynchronously; touching getVoices() starts loading.
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  speechSynthesis.getVoices()
}
