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

/** Soft, gentle "try again", never a harsh buzzer. */
export function playTryAgain() {
  tone(392, 0, 0.18, 'sine', 0.1)
  tone(330, 0.15, 0.25, 'sine', 0.1)
}

export function playPop() {
  tone(880, 0, 0.08, 'square', 0.05)
}

/**
 * A paper page turning: a short burst of soft noise that sweeps from a low rustle to a light swish, made on the
 * spot (no audio file). Quiet, so it never startles.
 */
export function playPageTurn() {
  const a = audio()
  if (!a) return
  const len = 0.42
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * len), a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) {
    const t = i / d.length
    // Rustle: noise with a few small crinkles, loudest a third of the way through.
    const env = Math.sin(Math.PI * Math.min(1, t * 1.4)) ** 1.6 * (1 - t * 0.35)
    const crinkle = Math.random() < 0.004 ? 2.2 : 1
    d[i] = (Math.random() * 2 - 1) * env * crinkle
  }
  const src = a.createBufferSource()
  src.buffer = buf
  const band = a.createBiquadFilter()
  band.type = 'bandpass'
  band.Q.value = 0.8
  const t0 = a.currentTime
  band.frequency.setValueAtTime(900, t0)
  band.frequency.exponentialRampToValueAtTime(3800, t0 + len * 0.8)
  const high = a.createBiquadFilter()
  high.type = 'highpass'
  high.frequency.value = 350
  const gain = a.createGain()
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.exponentialRampToValueAtTime(0.22, t0 + 0.05)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + len)
  src.connect(band).connect(high).connect(gain).connect(a.destination)
  src.start(t0)
  src.stop(t0 + len + 0.02)
}
