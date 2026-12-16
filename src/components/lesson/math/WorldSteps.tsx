/** Math steps about the world: shapes, money, clocks, measuring, tally marks. */
import { motion } from 'framer-motion'
import { useState } from 'react'
import type { MathStep, MeasureRound, ShapeKind } from '../../../content/curriculum/types'
import { useT } from '../../../i18n/useT'
import type { Bi } from '../../../lib/types'
import { Board, Choices, Emoji, Rounds, Shake, Solved } from './kit'
import { numOptions, playCorrect, playPop, playTryAgain, useSay } from './helpers'

type Of<K extends MathStep['kind']> = Extract<MathStep, { kind: K }>

// ---------------- Shapes ----------------
const shapeName: Record<ShapeKind, Bi> = {
  round: { bn: 'গোল', en: 'round' },
  three: { bn: 'তিনকোনা', en: 'three-cornered (triangle)' },
  four: { bn: 'চারকোনা', en: 'four-cornered' },
}
const fills = ['#ff8a3d', '#4aa8ff', '#3bb273', '#e0526b', '#8e6cf0', '#ffcf4a']

function ShapeSvg({ kind, k }: { kind: ShapeKind; k: number }) {
  const f = fills[k % fills.length]
  const v = k % 2
  return (
    <svg viewBox="0 0 100 100" className="h-16 w-16 sm:h-20 sm:w-20">
      {kind === 'round' && (v ? <circle cx="50" cy="50" r="40" fill={f} /> : <circle cx="50" cy="50" r="30" fill={f} />)}
      {kind === 'three' && <polygon points={v ? '50,10 92,88 8,88' : '12,12 88,88 12,88'} fill={f} />}
      {kind === 'four' && (v ? <rect x="14" y="14" width="72" height="72" rx="3" fill={f} /> : <rect x="6" y="28" width="88" height="46" rx="3" fill={f} />)}
    </svg>
  )
}

export function ShapesStep({ step, doneId }: { step: Of<'shapes'>; doneId: string }) {
  return (
    <Rounds
      count={step.rounds.length}
      doneId={doneId}
      prompt={(i) => {
        const n = shapeName[step.rounds[i].target]
        return { bn: `সব ${n.bn} আকৃতি খুঁজে চাপ দাও।`, en: `Find and tap every ${n.en} shape.` }
      }}
      render={(i, solved) => <ShapesRound round={step.rounds[i]} solved={solved} />}
    />
  )
}

function ShapesRound({ round, solved }: { round: Of<'shapes'>['rounds'][number]; solved: () => void }) {
  const { L, N } = useT()
  const kindOf = (k: number) => {
    const it = round.items[k]
    return typeof it === 'string' ? it : it.shape
  }
  const targets = round.items.filter((_, k) => kindOf(k) === round.target).length
  const [found, setFound] = useState<number[]>([])
  const [wrong, setWrong] = useState<Record<number, number>>({})
  return (
    <>
      <Board className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {round.items.map((it, k) => (
          <Shake key={k} shake={wrong[k] ?? 0}>
            <button
              onClick={() => {
                if (found.includes(k) || found.length === targets) return
                if (kindOf(k) === round.target) {
                  const f = [...found, k]
                  setFound(f)
                  if (f.length === targets) {
                    playCorrect()
                    solved()
                  } else playPop()
                } else {
                  playTryAgain()
                  setWrong((w) => ({ ...w, [k]: (w[k] ?? 0) + 1 }))
                }
              }}
              className={`flex h-24 w-full items-center justify-center rounded-2xl sm:h-28 ${found.includes(k) ? 'bg-leaf/20 ring-4 ring-leaf' : 'bg-cream hover:bg-sun/30'}`}
            >
              {typeof it === 'string' ? <ShapeSvg kind={it} k={k} /> : <Emoji e={it.emoji} className="text-5xl sm:text-6xl" />}
            </button>
          </Shake>
        ))}
      </Board>
      <p className="text-xl font-bold text-ink/70">{L(`পেয়েছি ${N(found.length)} / ${N(targets)}`, `Found ${found.length} of ${targets}`)}</p>
    </>
  )
}

// ---------------- Money ----------------
const noteColor: Record<number, string> = { 10: '#f4a7b9', 20: '#9fd8a0', 50: '#c8c0dc', 100: '#8cc3ee', 200: '#f0c27a', 500: '#b9a3d6', 1000: '#c3b3f0' }

/** A simple drawn taka coin (1, 2, 5) or note (10 and up), not a picture of real money. */
export function Taka({ v, small }: { v: number; small?: boolean }) {
  const { N } = useT()
  if (v < 10)
    return (
      <span
        className={`flex shrink-0 items-center justify-center rounded-full border-4 font-extrabold ${small ? 'h-11 w-11 text-base' : 'h-16 w-16 text-2xl'} ${v === 5 ? 'border-ink/40 bg-[#b8bec6]' : 'border-ink/25 bg-[#e3e6ea]'}`}
      >
        ৳{N(v)}
      </span>
    )
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-lg border-2 border-ink/25 font-extrabold shadow-sm ${small ? 'h-9 w-16 text-base' : 'h-14 w-28 text-2xl'}`}
      style={{ background: noteColor[v] ?? '#ddd' }}
    >
      ৳{N(v)}
    </span>
  )
}

export function MoneyStep({ step, doneId }: { step: Of<'money'>; doneId: string }) {
  const { N } = useT()
  return (
    <Rounds
      count={step.rounds.length}
      doneId={doneId}
      prompt={(i) => ({ bn: `ঠিক ${N(step.rounds[i].target)} টাকা দাও। কয়েন বা নোটে চাপ দাও।`, en: `Pay exactly ${step.rounds[i].target} taka. Tap the coins and notes.` })}
      render={(i, solved) => <MoneyRound round={step.rounds[i]} solved={solved} />}
    />
  )
}

function MoneyRound({ round, solved }: { round: Of<'money'>['rounds'][number]; solved: () => void }) {
  const { L, N } = useT()
  const say = useSay()
  const [tray, setTray] = useState<number[]>([])
  const [done, setDone] = useState(false)
  const total = tray.reduce((a, b) => a + b, 0)
  const put = (next: number[]) => {
    setTray(next)
    const t = next.reduce((a, b) => a + b, 0)
    if (t === round.target) {
      playCorrect()
      setDone(true)
      solved()
    } else if (t > round.target) playTryAgain()
    else {
      playPop()
      say(N(t))
    }
  }
  return (
    <>
      <Board className="flex min-h-28 flex-col items-center gap-2">
        <p className="text-lg font-bold text-ink/60">{L('আমার দেওয়া টাকা (সরাতে চাপ দাও)', 'Money I give (tap to take back)')}</p>
        <div className="flex min-h-16 flex-wrap items-center justify-center gap-2">
          {tray.map((v, k) => (
            <motion.button key={k} initial={{ scale: 0.5 }} animate={{ scale: 1 }} disabled={done} onClick={() => put(tray.filter((_, j) => j !== k))}>
              <Taka v={v} />
            </motion.button>
          ))}
        </div>
        <p className={`text-3xl font-extrabold ${total > round.target ? 'text-berry' : done ? 'text-leaf' : ''}`}>{L(`মোট ${N(total)} টাকা`, `Total ${total} taka`)}</p>
        {total > round.target && <p className="text-lg text-berry">{L('বেশি হয়ে গেছে, একটি সরাও।', 'Too much: take one back.')}</p>}
      </Board>
      {!done && (
        <div className="flex flex-wrap justify-center gap-3">
          {round.use.map((v) => (
            <button key={v} onClick={() => put([...tray, v])} className="lift rounded-2xl bg-white p-2 shadow">
              <Taka v={v} />
            </button>
          ))}
        </div>
      )}
      {done && <Solved>{L(`${tray.map(N).join(' + ')} = ${N(total)} টাকা`, `${tray.join(' + ')} = ${total} taka`)}</Solved>}
    </>
  )
}

// ---------------- Clock ----------------
function ClockFace({ h, m, onHour, hl }: { h: number; m: number; onHour?: (h: number) => void; hl?: number }) {
  const { N } = useT()
  const at = (deg: number, r: number) => [100 + r * Math.sin((deg * Math.PI) / 180), 100 - r * Math.cos((deg * Math.PI) / 180)]
  const hourDeg = (h % 12) * 30 + m / 2
  const [hx, hy] = at(hourDeg, 45)
  const [mx, my] = at(m * 6, 68)
  return (
    <svg viewBox="0 0 200 200" className="h-64 w-64 sm:h-72 sm:w-72">
      <circle cx="100" cy="100" r="95" fill="#fff8ec" stroke="#b07a3c" strokeWidth="8" />
      {Array.from({ length: 12 }, (_, k) => {
        const n = k + 1
        const [x, y] = at(n * 30, 76)
        return (
          <g key={n} onClick={onHour ? () => onHour(n) : undefined} className={onHour ? 'cursor-pointer' : ''}>
            <circle cx={x} cy={y} r="14" fill={hl === n ? '#ffcf4a' : onHour ? '#fff' : 'transparent'} stroke={onHour ? '#2b1a1033' : 'none'} />
            <text x={x} y={y + 7} textAnchor="middle" fontSize="20" fontWeight="800" fill="#2b1a10">
              {N(n)}
            </text>
          </g>
        )
      })}
      <line x1="100" y1="100" x2={mx} y2={my} stroke="#4aa8ff" strokeWidth="5" strokeLinecap="round" />
      <line x1="100" y1="100" x2={hx} y2={hy} stroke="#2b1a10" strokeWidth="8" strokeLinecap="round" />
      <circle cx="100" cy="100" r="6" fill="#2b1a10" />
    </svg>
  )
}

export function ClockStep({ step, doneId }: { step: Of<'clock'>; doneId: string }) {
  const { N } = useT()
  return (
    <Rounds
      count={step.rounds.length}
      doneId={doneId}
      prompt={(i) => {
        const r = step.rounds[i]
        return r.mode === 'read'
          ? { bn: 'ঘড়িতে কয়টা বাজে?', en: 'What time is it?' }
          : { bn: `ঘড়িতে ${N(r.h)}টা বাজাও: ঘণ্টার কাঁটা কোন সংখ্যায় যাবে, সেখানে চাপ দাও।`, en: `Make it ${r.h} o'clock: tap the number the hour hand points to.` }
      }}
      render={(i, solved) => <ClockRound round={step.rounds[i]} solved={solved} />}
    />
  )
}

function ClockRound({ round, solved }: { round: Of<'clock'>['rounds'][number]; solved: () => void }) {
  const { L, N } = useT()
  const [h, setH] = useState(round.mode === 'read' ? round.h : round.h === 12 ? 3 : 12)
  const [shake, setShake] = useState(0)
  const [done, setDone] = useState(false)
  const m = round.m ?? 0
  const name = (x: number) => (m === 30 ? L(`সাড়ে ${N(x)}টা`, `half past ${x}`) : L(`${N(x)}টা`, `${x} o'clock`))
  const hours = [round.h, (round.h % 12) + 1, ((round.h + 10) % 12) + 1].sort((a, b) => a - b)
  return (
    <>
      <Board className="flex flex-col items-center gap-1">
        <Shake shake={shake}>
          <ClockFace
            h={h}
            m={m}
            hl={done ? round.h : undefined}
            onHour={
              round.mode === 'set' && !done
                ? (x) => {
                    setH(x)
                    if (x === round.h) {
                      playCorrect()
                      setDone(true)
                      solved()
                    } else {
                      playTryAgain()
                      setShake((s) => s + 1)
                    }
                  }
                : undefined
            }
          />
        </Shake>
        <p className="text-lg text-ink/70">{L('ছোট মোটা কাঁটা ঘণ্টার, লম্বা নীল কাঁটা মিনিটের।', 'The short thick hand shows the hour, the long blue hand the minutes.')}</p>
      </Board>
      {round.mode === 'read' && (
        <Choices
          options={hours.map(name)}
          answer={hours.indexOf(round.h)}
          className="text-2xl"
          onRight={() => {
            setDone(true)
            solved()
          }}
        />
      )}
      {done && <Solved>{name(round.h)}</Solved>}
    </>
  )
}

// ---------------- Measuring ----------------
export function MeasureStep({ step, doneId }: { step: Of<'measure'>; doneId: string }) {
  return (
    <Rounds
      count={step.rounds.length}
      doneId={doneId}
      prompt={(i) => {
        const r = step.rounds[i]
        if (r.type === 'length')
          return { bn: `জিনিসটির নিচের ঘরগুলোতে চাপ দিয়ে ${r.unit.bn} বসাও। কত ${r.unit.bn} লম্বা?`, en: `Tap the boxes under it to lay ${r.unit.en} along it. How many ${r.unit.en} long?` }
        if (r.type === 'weigh') return { bn: 'কোনটি বেশি ভারী? সেই পাল্লায় চাপ দাও।', en: 'Which one is heavier? Tap its pan.' }
        return { bn: 'কাপে চাপ দিয়ে পানি ঢালো। পাত্রটি ভরতে কয় কাপ লাগল?', en: 'Tap the cup to pour water. How many cups fill the jug?' }
      }}
      render={(i, solved) => {
        const r = step.rounds[i]
        return r.type === 'length' ? <LengthRound r={r} solved={solved} /> : r.type === 'weigh' ? <WeighRound r={r} solved={solved} /> : <PourRound r={r} solved={solved} />
      }}
    />
  )
}

function LengthRound({ r, solved }: { r: Extract<MeasureRound, { type: 'length' }>; solved: () => void }) {
  const { L, N, pick } = useT()
  const say = useSay()
  const [laid, setLaid] = useState(0)
  const [done, setDone] = useState(false)
  const opts = numOptions(r.units, 1)
  return (
    <>
      <Board className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Emoji e={r.emoji} className="text-4xl" />
          <span className="text-lg font-bold text-ink/60">{L('এটি কত লম্বা?', 'How long is it?')}</span>
        </div>
        <div className="h-6 rounded-full bg-gradient-to-r from-tiger to-sun" style={{ width: `${(r.units / 10) * 100}%` }} />
        <div className="flex">
          {Array.from({ length: r.units }, (_, k) => (
            <button
              key={k}
              onClick={() => {
                if (k !== laid) {
                  if (k > laid) playTryAgain()
                  return
                }
                playPop()
                say(N(k + 1))
                setLaid(k + 1)
              }}
              className={`flex h-12 items-center justify-center border-2 text-lg font-extrabold ${k < laid ? 'border-sky bg-sky/60 text-white' : k === laid ? 'border-dashed border-tiger bg-sun/20' : 'border-dashed border-ink/20'}`}
              style={{ width: '10%' }}
            >
              {k < laid ? N(k + 1) : ''}
            </button>
          ))}
        </div>
      </Board>
      {laid === r.units && (
        <>
          <Choices
            options={opts.map((n) => `${N(n)} ${pick(r.unit)}`)}
            answer={opts.indexOf(r.units)}
            className="text-2xl"
            onRight={() => {
              setDone(true)
              solved()
            }}
          />
          {done && <Solved>{`${N(r.units)} ${pick(r.unit)}`}</Solved>}
        </>
      )}
    </>
  )
}

function WeighRound({ r, solved }: { r: Extract<MeasureRound, { type: 'weigh' }>; solved: () => void }) {
  const [tilt, setTilt] = useState(0)
  const [shake, setShake] = useState(0)
  const pan = (side: 'left' | 'right', e: string) => (
    <button
      onClick={() => {
        if (tilt) return
        if (side === r.heavier) {
          playCorrect()
          setTilt(side === 'left' ? -12 : 12)
          solved()
        } else {
          playTryAgain()
          setShake((s) => s + 1)
        }
      }}
      className="lift flex h-24 w-28 flex-col items-center justify-end rounded-b-full border-b-8 border-ink/50 bg-sun/20 sm:w-36"
    >
      <Emoji e={e} className="mb-2 text-5xl" />
    </button>
  )
  return (
    <Board className="flex flex-col items-center">
      <Shake shake={shake}>
        <motion.div animate={{ rotate: tilt }} className="flex flex-col items-center">
          <div className="h-2 w-72 rounded-full bg-ink/70 sm:w-96" />
          <div className="flex w-72 justify-between sm:w-96">
            {pan('left', r.left)}
            {pan('right', r.right)}
          </div>
        </motion.div>
      </Shake>
      <div className="h-16 w-3 bg-ink/70" />
      <div className="h-3 w-32 rounded-full bg-ink/70" />
    </Board>
  )
}

function PourRound({ r, solved }: { r: Extract<MeasureRound, { type: 'pour' }>; solved: () => void }) {
  const { N } = useT()
  const say = useSay()
  const [cups, setCups] = useState(0)
  const [done, setDone] = useState(false)
  const opts = numOptions(r.cups, 1)
  return (
    <>
      <Board className="flex items-end justify-center gap-6">
        <div className="flex flex-col items-center gap-1">
          <Emoji e={r.jug} className="text-5xl" />
          <div className="relative h-48 w-24 overflow-hidden rounded-b-3xl border-4 border-t-0 border-ink/40 bg-cream">
            <motion.div className="absolute right-0 bottom-0 left-0 bg-sky/70" animate={{ height: `${(cups / r.cups) * 100}%` }} />
            {Array.from({ length: r.cups - 1 }, (_, k) => (
              <span key={k} className="absolute right-0 h-0.5 w-3 bg-ink/40" style={{ bottom: `${((k + 1) / r.cups) * 100}%` }} />
            ))}
          </div>
        </div>
        <button
          disabled={cups === r.cups}
          onClick={() => {
            playPop()
            say(N(cups + 1))
            setCups((c) => c + 1)
          }}
          className="lift flex flex-col items-center rounded-3xl bg-white p-3 shadow disabled:opacity-40"
        >
          <Emoji e="🥛" className="text-5xl" />
          <span className="text-2xl font-extrabold">{N(cups)}</span>
        </button>
      </Board>
      {cups === r.cups && (
        <>
          <Choices
            options={opts.map(N)}
            answer={opts.indexOf(r.cups)}
            onRight={() => {
              setDone(true)
              solved()
            }}
          />
          {done && <Solved>{N(r.cups)} 🥛</Solved>}
        </>
      )}
    </>
  )
}

// ---------------- Tally ----------------
export function TallyStep({ step, doneId }: { step: Of<'tally'>; doneId: string }) {
  return (
    <Rounds
      count={1}
      doneId={doneId}
      prompt={() => ({ bn: 'প্রতিটি জিনিসে চাপ দাও: সেটি তার সারিতে একটি দাগ হবে।', en: 'Tap each thing: it becomes a tally mark in its row.' })}
      render={(_, solved) => <TallyRound step={step} solved={solved} />}
    />
  )
}

/** Tally marks: groups of four lines with a fifth across. */
export function TallyMarks({ n }: { n: number }) {
  return (
    <span className="flex flex-wrap gap-3">
      {Array.from({ length: Math.ceil(n / 5) }, (_, g) => {
        const k = Math.min(5, n - g * 5)
        return (
          <svg key={g} viewBox="0 0 44 36" className="h-9 w-11">
            {Array.from({ length: Math.min(4, k) }, (_, j) => (
              <line key={j} x1={6 + j * 10} y1="3" x2={6 + j * 10} y2="33" stroke="#2b1a10" strokeWidth="3.5" strokeLinecap="round" />
            ))}
            {k === 5 && <line x1="1" y1="30" x2="43" y2="6" stroke="#e0526b" strokeWidth="3.5" strokeLinecap="round" />}
          </svg>
        )
      })}
    </span>
  )
}

function TallyRound({ step, solved }: { step: Of<'tally'>; solved: () => void }) {
  const { L, N } = useT()
  const kinds = [...new Set(step.items)]
  const [taken, setTaken] = useState<number[]>([])
  const [done, setDone] = useState(false)
  const count = (e: string) => step.items.filter((x, k) => x === e && taken.includes(k)).length
  const full = (e: string) => step.items.filter((x) => x === e).length
  const all = taken.length === step.items.length
  const values = kinds.map(full)
  const answer = values.indexOf(step.ask === 'fewest' ? Math.min(...values) : Math.max(...values))
  return (
    <>
      <Board className="flex min-h-20 flex-wrap justify-center gap-1">
        {step.items.map((e, k) =>
          taken.includes(k) ? null : (
            <button
              key={k}
              onClick={() => {
                playPop()
                setTaken((t) => [...t, k])
              }}
              className="flex h-14 w-14 items-center justify-center rounded-xl bg-cream hover:bg-sun/40"
            >
              <Emoji e={e} className="text-4xl" />
            </button>
          ),
        )}
        {all && <span className="self-center text-lg font-bold text-ink/50">{L('সব সাজানো হয়েছে', 'All sorted')}</span>}
      </Board>
      <Board className="flex flex-col gap-1">
        {kinds.map((e) => (
          <div key={e} className="flex items-center gap-3 border-b border-ink/10 py-1 last:border-b-0">
            <Emoji e={e} className="text-3xl" />
            <span className="min-w-0 flex-1">
              <TallyMarks n={count(e)} />
            </span>
            <span className="w-10 text-right text-2xl font-extrabold">{all ? N(count(e)) : ''}</span>
          </div>
        ))}
      </Board>
      {all && (
        <>
          <p className="text-2xl font-bold">{step.ask === 'fewest' ? L('কোনটি সবচেয়ে কম?', 'Which has the fewest?') : L('কোনটি সবচেয়ে বেশি?', 'Which has the most?')}</p>
          <Choices
            options={kinds.map((e) => (
              <Emoji key={e} e={e} className="text-4xl" />
            ))}
            answer={answer}
            onRight={() => {
              setDone(true)
              solved()
            }}
          />
          {done && (
            <Solved>
              <Emoji e={kinds[answer]} className="text-3xl" /> {N(values[answer])}
            </Solved>
          )}
        </>
      )}
    </>
  )
}
