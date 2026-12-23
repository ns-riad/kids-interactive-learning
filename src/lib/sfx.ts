// Tiny sound effects made with the Web Audio API; only the page turn is a recording.
let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(freq: number, start: number, duration: number, type: OscillatorType = 'sine', volume = 0.15) {
  const a = audio()
  if (!a) return
  const osc = a.createOscillator()
  const gain = a.createGain()
  osc.type = type
  osc.frequency.value = freq
  const t = a.currentTime + start
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(volume, t + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration)
  osc.connect(gain).connect(a.destination)
  osc.start(t)
  osc.stop(t + duration + 0.05)
}

/** Happy rising arpeggio for a right answer. */
export function playCorrect() {
  ;[523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.25, 'triangle'))
}

/** Soft, gentle "try again", never a harsh buzzer. */
export function playTryAgain() {
  tone(392, 0, 0.18, 'sine', 0.1)
  tone(330, 0.15, 0.25, 'sine', 0.1)
}

export function playPop() {
  tone(880, 0, 0.08, 'square', 0.05)
}

/** A recorded page turn (public/stories/page-turn.mp3), decoded once and kept. */
let pageClip: AudioBuffer | null = null
let pageClipLoading: Promise<void> | null = null

/** Starts loading the page turn sound, so the first turn already sounds right. The reader calls it on opening. */
export function preloadPageTurn() {
  const a = audio()
  if (!a || pageClip || pageClipLoading) return
  pageClipLoading = fetch(`${import.meta.env.BASE_URL}stories/page-turn.mp3`)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((b) => a.decodeAudioData(b))
    .then((buf) => {
      pageClip = buf
    })
    .catch(() => {
      pageClipLoading = null
    })
}

/** A paper page turning: the recorded sound, a little faster or slower each time so turns never sound copied. */
export function playPageTurn() {
  const a = audio()
  if (!a) return
  if (!pageClip) {
    preloadPageTurn()
    return
  }
  const src = a.createBufferSource()
  src.buffer = pageClip
  src.playbackRate.value = 0.94 + Math.random() * 0.12
  const gain = a.createGain()
  gain.gain.value = 0.7
  src.connect(gain).connect(a.destination)
  src.start()
}
