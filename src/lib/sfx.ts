// Tiny sound effects made with the Web Audio API, so no audio files are needed.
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

/** Soft, gentle "try again" — never a harsh buzzer. */
export function playTryAgain() {
  tone(392, 0, 0.18, 'sine', 0.1)
  tone(330, 0.15, 0.25, 'sine', 0.1)
}

export function playPop() {
  tone(880, 0, 0.08, 'square', 0.05)
}
