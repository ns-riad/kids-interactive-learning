/** Math steps about numbers: count, compare, greater or less, number line, fill the gaps, ordinals, pairs, bonds. */
import { motion } from 'framer-motion'
import { useState } from 'react'
import type { MathStep, PatItem } from '../../../content/curriculum/types'
import { useT } from '../../../i18n/useT'
import { Blocks, Board, Choices, Emoji, Objects, Rounds, Shake, Solved } from './kit'
import { equation, numOptions, playCorrect, playPop, playTryAgain, useSay } from './helpers'

type Of<K extends MathStep['kind']> = Extract<MathStep, { kind: K }>

// ---------------- Count: tap each object, then pick how many ----------------
export function CountStep({ step, doneId }: { step: Of<'count'>; doneId: string }) {
  return (
    <Rounds
      count={step.rounds.length}
      doneId={doneId}
      prompt={() => ({ bn: 'প্রতিটি ছবিতে চাপ দিয়ে গোনো। তারপর বলো কয়টি।', en: 'Tap each one to count it. Then say how many.' })}
      render={(i, solved) => <CountRound {...step.rounds[i]} solved={solved} />}
    />
  )
}

function CountRound({ emoji, n, solved }: { emoji: string; n: number; solved: () => void }) {
  const { N, L } = useT()
  const say = useSay()
  const [order, setOrder] = useState<number[]>([])
  const [right, setRight] = useState(false)
  const all = order.length === n
  return (
    <>
      <Board className="flex flex-wrap justify-center gap-2">
        {Array.from({ length: n }, (_, k) => {
          const at = order.indexOf(k)
          return (
            <motion.button
              key={k}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                if (at >= 0) return
                playPop()
                say(N(order.length + 1))
                setOrder((o) => [...o, k])
              }}
              className={`relative flex h-16 w-16 items-center justify-center rounded-2xl sm:h-20 sm:w-20 ${at >= 0 ? 'bg-sun/40' : 'bg-cream hover:bg-sun/20'}`}
            >
              <Emoji e={emoji} className="text-4xl sm:text-5xl" />
              {at >= 0 && <span className="absolute -top-1 -right-1 flex h-7 min-w-7 items-center justify-center rounded-full bg-tiger px-1 text-lg font-extrabold text-white">{N(at + 1)}</span>}
            </motion.button>
          )
        })}
      </Board>
      {all && (
        <>
          <p className="text-2xl font-bold">{L('কয়টি হলো?', 'How many?')}</p>
          <Choices
            options={numOptions(n, 1).map(N)}
            answer={numOptions(n, 1).indexOf(n)}
            onRight={() => {
              setRight(true)
              solved()
            }}
          />
        </>
      )}
      {right && <Solved>{L(`${N(n)}টি`, `${n}`)}</Solved>}
    </>
  )
}

// ---------------- Compare pictures: tap the one that is more, bigger, taller... ----------------
export function CompareStep({ step, doneId }: { step: Of<'compare'>; doneId: string }) {
  return <Rounds count={step.rounds.length} doneId={doneId} prompt={(i) => step.rounds[i].ask} render={(i, solved) => <CompareRound round={step.rounds[i]} solved={solved} />} />
}

function CompareRound({ round, solved }: { round: Of<'compare'>['rounds'][number]; solved: () => void }) {
  const [wrong, setWrong] = useState<Record<number, number>>({})
  const [done, setDone] = useState(false)
  return (
    <div className="grid w-full max-w-3xl grid-cols-2 gap-3">
      {round.items.map((it, k) => (
        <Shake key={k} shake={wrong[k] ?? 0}>
          <button
            disabled={done}
            onClick={() => {
              if (k === round.answer) {
                playCorrect()
                setDone(true)
                solved()
              } else {
                playTryAgain()
                setWrong((w) => ({ ...w, [k]: (w[k] ?? 0) + 1 }))
              }
            }}
            className={`lift flex h-36 w-full items-center justify-center overflow-hidden rounded-3xl p-3 shadow sm:h-48 ${done && k === round.answer ? 'bg-leaf/25 ring-4 ring-leaf' : 'bg-white'}`}
          >
            {it.n ? (
              <Objects e={it.emoji} n={it.n} className="text-[1.75rem] sm:text-5xl" />
            ) : (
              <span className="emoji leading-none" style={{ fontSize: `${Math.round(64 * (it.size ?? 1))}px` }}>
                {it.emoji}
              </span>
            )}
          </button>
        </Shake>
      ))}
    </div>
  )
}

// ---------------- Greater, less or equal ----------------
export function SignStep({ step, doneId }: { step: Of<'sign'>; doneId: string }) {
  return (
    <Rounds
      count={step.rounds.length}
      doneId={doneId}
      prompt={() => ({ bn: 'মাঝে কোন চিহ্ন বসবে? বড় (>), ছোট (<) নাকি সমান (=)?', en: 'Which sign goes in the middle: greater (>), less (<) or equal (=)?' })}
      render={(i, solved) => <SignRound round={step.rounds[i]} solved={solved} />}
    />
  )
}

function SignRound({ round, solved }: { round: Of<'sign'>['rounds'][number]; solved: () => void }) {
  const { N, L } = useT()
  const [sign, setSign] = useState<string | null>(null)
  const right = round.a > round.b ? '>' : round.a < round.b ? '<' : '='
  const side = (n: number) => (
    <div className="flex min-h-40 flex-1 flex-col items-center justify-end gap-2 rounded-3xl bg-white p-3 shadow">
      {round.blocks ? <Blocks n={n} /> : round.emoji ? <Objects e={round.emoji} n={n} className="text-2xl sm:text-4xl" /> : null}
      <span className="text-5xl font-extrabold">{N(n)}</span>
    </div>
  )
  return (
    <>
      <div className="flex w-full max-w-3xl items-center gap-2">
        {side(round.a)}
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-4 border-dashed border-tiger text-5xl font-extrabold text-tiger">{sign ?? '?'}</span>
        {side(round.b)}
      </div>
      <Choices
        options={['>', '<', '=']}
        answer={['>', '<', '='].indexOf(right)}
        className="text-5xl"
        onRight={() => {
          setSign(right)
          solved()
        }}
      />
      {sign && (
        <Solved>
          {N(round.a)} {sign} {N(round.b)}: {N(round.a)} {right === '>' ? L('বড়', 'is greater') : right === '<' ? L('ছোট', 'is less') : L('সমান', 'is equal')}
        </Solved>
      )}
    </>
  )
}

// ---------------- Number line: hop one number at a time ----------------
export function NumberLineStep({ step, doneId }: { step: Of<'numberLine'>; doneId: string }) {
  const { N } = useT()
  return (
    <Rounds
      count={step.rounds.length}
      doneId={doneId}
      prompt={(i) => {
        const r = step.rounds[i]
        const k = Math.abs(r.move)
        return r.move > 0
          ? { bn: `ব্যাঙ আছে ${N(r.start)}-এ। সামনে ${N(k)} লাফ দাও: পরের সংখ্যায় চাপ দাও।`, en: `The frog is on ${r.start}. Hop ${k} forward: tap the next number.` }
          : { bn: `ব্যাঙ আছে ${N(r.start)}-এ। পেছনে ${N(k)} লাফ দাও: আগের সংখ্যায় চাপ দাও।`, en: `The frog is on ${r.start}. Hop ${k} back: tap the number before.` }
      }}
      render={(i, solved) => <LineRound round={step.rounds[i]} solved={solved} />}
    />
  )
}

function LineRound({ round, solved }: { round: Of<'numberLine'>['rounds'][number]; solved: () => void }) {
  const { N } = useT()
  const say = useSay()
  const [at, setAt] = useState(round.start)
  const [shake, setShake] = useState(0)
  const dir = Math.sign(round.move)
  const end = round.start + round.move
  const ticks = Array.from({ length: round.max - round.min + 1 }, (_, k) => round.min + k)
  const pos = (n: number) => `${((n - round.min) / (round.max - round.min)) * 100}%`
  return (
    <>
      <Board>
        <Shake shake={shake} className="relative mx-auto h-36 w-[calc(100%-2.5rem)]">
          <motion.span className="absolute top-1 -ml-6 w-12 text-center" initial={false} animate={{ left: pos(at) }} transition={{ duration: 0.4 }}>
            <motion.span key={at} className="emoji inline-block text-5xl" animate={{ y: [0, -24, 0] }} transition={{ duration: 0.4 }}>
              🐸
            </motion.span>
          </motion.span>
          <span className="absolute top-[4.6rem] right-0 left-0 h-1.5 rounded-full bg-ink/70" />
          {ticks.map((n) => (
            <button
              key={n}
              onClick={() => {
                if (at === end) return
                if (n === at + dir) {
                  playPop()
                  say(N(n))
                  setAt(n)
                  if (n === end) {
                    playCorrect()
                    solved()
                  }
                } else {
                  playTryAgain()
                  setShake((s) => s + 1)
                }
              }}
              style={{ left: pos(n) }}
              className="absolute top-16 -ml-5 flex w-10 flex-col items-center"
            >
              <span className="h-6 w-1.5 rounded bg-ink/70" />
              <span
                className={`mt-1 flex h-10 w-10 items-center justify-center rounded-full text-xl font-extrabold sm:text-2xl ${n === at ? 'bg-leaf text-white' : n === round.start ? 'bg-sun/60' : 'hover:bg-sun/40'}`}
              >
                {N(n)}
              </span>
            </button>
          ))}
        </Shake>
      </Board>
      {at === end && <Solved>{equation(N, [round.start, round.move > 0 ? '+' : '-', Math.abs(round.move), '=', end])}</Solved>}
    </>
  )
}

// ---------------- Fill the gaps of a row ----------------
export function PatternStep({ step, doneId }: { step: Of<'pattern'>; doneId: string }) {
  return (
    <Rounds
      count={step.rounds.length}
      doneId={doneId}
      prompt={() => ({ bn: 'খালি ঘরে কী বসবে? নিচ থেকে বেছে চাপ দাও।', en: 'What goes in the empty box? Tap it below.' })}
      render={(i, solved) => <PatternRound round={step.rounds[i]} solved={solved} />}
    />
  )
}

function PatItemView({ item }: { item: PatItem }) {
  const { N, pick } = useT()
  if (typeof item === 'number') return <span className="text-3xl font-extrabold sm:text-4xl">{N(item)}</span>
  if (typeof item === 'object') return <span className="text-xl font-bold sm:text-2xl">{pick(item)}</span>
  // Short text with no letters is a picture (emoji or a sign).
  return /\p{L}/u.test(item) ? <span className="text-2xl font-bold">{item}</span> : <Emoji e={item} className="text-4xl sm:text-5xl" />
}

function PatternRound({ round, solved }: { round: Of<'pattern'>['rounds'][number]; solved: () => void }) {
  const [filled, setFilled] = useState(0)
  const [shake, setShake] = useState(0)
  const nextHide = round.hide[filled]
  const done = filled === round.hide.length
  return (
    <>
      <Board className="flex flex-wrap items-center justify-center gap-2">
        {round.items.map((it, k) => {
          const hidden = round.hide.indexOf(k)
          const open = hidden >= 0 && hidden >= filled
          return (
            <span
              key={k}
              className={`flex min-h-16 min-w-16 items-center justify-center rounded-2xl px-2 ${open ? `border-4 border-dashed ${k === nextHide ? 'border-tiger bg-sun/20' : 'border-ink/20'}` : hidden >= 0 ? 'bg-leaf/20' : 'bg-cream'}`}
            >
              {open ? <span className="text-3xl font-extrabold text-tiger">?</span> : <PatItemView item={it} />}
            </span>
          )
        })}
      </Board>
      {!done && (
        <Shake shake={shake} className="flex flex-wrap justify-center gap-3">
          {round.choices.map((c, k) => (
            <button
              key={k}
              onClick={() => {
                if (JSON.stringify(c) === JSON.stringify(round.items[nextHide])) {
                  playPop()
                  const f = filled + 1
                  setFilled(f)
                  if (f === round.hide.length) {
                    playCorrect()
                    solved()
                  }
                } else {
                  playTryAgain()
                  setShake((s) => s + 1)
                }
              }}
              className="lift flex min-h-16 min-w-20 items-center justify-center rounded-2xl bg-white px-3 shadow"
            >
              <PatItemView item={c} />
            </button>
          ))}
        </Shake>
      )}
    </>
  )
}

// ---------------- Ordinals: who is third from the left? ----------------
const ordinalBn = ['প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ', 'পঞ্চম', 'ষষ্ঠ', 'সপ্তম', 'অষ্টম', 'নবম', 'দশম']
const ordinalEn = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth']

export function OrdinalStep({ step, doneId }: { step: Of<'ordinal'>; doneId: string }) {
  return (
    <Rounds
      count={step.rounds.length}
      doneId={doneId}
      prompt={(i) => {
        const r = step.rounds[i]
        return r.from === 'left'
          ? { bn: `বাম দিক থেকে ${ordinalBn[r.pos - 1]} কে? তাকে চাপ দাও।`, en: `Who is ${ordinalEn[r.pos - 1]} from the left? Tap it.` }
          : { bn: `ডান দিক থেকে ${ordinalBn[r.pos - 1]} কে? তাকে চাপ দাও।`, en: `Who is ${ordinalEn[r.pos - 1]} from the right? Tap it.` }
      }}
      render={(i, solved) => <OrdinalRound line={step.line} round={step.rounds[i]} solved={solved} />}
    />
  )
}

function OrdinalRound({ line, round, solved }: { line: string[]; round: Of<'ordinal'>['rounds'][number]; solved: () => void }) {
  const { L, pick } = useT()
  const [wrong, setWrong] = useState<Record<number, number>>({})
  const [done, setDone] = useState(false)
  const target = round.from === 'left' ? round.pos - 1 : line.length - round.pos
  const count = (k: number) => (round.from === 'left' ? k + 1 : line.length - k)
  return (
    <Board>
      <div className="mb-2 flex justify-between text-lg font-bold text-ink/60">
        <span className={round.from === 'left' ? 'text-tiger' : ''}>{L('← বাম দিক', '← Left')}</span>
        <span className={round.from === 'right' ? 'text-tiger' : ''}>{L('ডান দিক →', 'Right →')}</span>
      </div>
      <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
        {line.map((e, k) => (
          <Shake key={k} shake={wrong[k] ?? 0}>
            <button
              disabled={done}
              onClick={() => {
                if (k === target) {
                  playCorrect()
                  setDone(true)
                  solved()
                } else {
                  playTryAgain()
                  setWrong((w) => ({ ...w, [k]: (w[k] ?? 0) + 1 }))
                }
              }}
              className={`lift flex w-[3.4rem] flex-col items-center rounded-2xl p-1 sm:w-20 ${done && k === target ? 'bg-leaf/25 ring-4 ring-leaf' : 'bg-cream'}`}
            >
              <Emoji e={e} className="text-4xl sm:text-5xl" />
              {done && count(k) <= round.pos && (
                <span className="text-sm leading-tight font-bold whitespace-nowrap text-ink/70">{pick({ bn: ordinalBn[count(k) - 1], en: ordinalEn[count(k) - 1] })}</span>
              )}
            </button>
          </Shake>
        ))}
      </div>
    </Board>
  )
}

// ---------------- Pairs: even or odd ----------------
export function PairsStep({ step, doneId }: { step: Of<'pairs'>; doneId: string }) {
  return (
    <Rounds
      count={step.rounds.length}
      doneId={doneId}
      prompt={() => ({ bn: 'দুটি দুটি করে চাপ দিয়ে জোড়া বানাও। সবাই জোড়া পেল কি?', en: 'Tap two at a time to make pairs. Does everyone get a partner?' })}
      render={(i, solved) => <PairsRound {...step.rounds[i]} solved={solved} />}
    />
  )
}

const pairColors = ['bg-sky/30', 'bg-tiger/30', 'bg-leaf/30', 'bg-grape/30', 'bg-berry/25']

function PairsRound({ n, emoji, solved }: { n: number; emoji: string; solved: () => void }) {
  const { L, N } = useT()
  const [pairOf, setPairOf] = useState<number[]>(() => Array(n).fill(-1))
  const [picked, setPicked] = useState<number | null>(null)
  const [right, setRight] = useState(false)
  const pairs = Math.floor(pairOf.filter((p) => p >= 0).length / 2)
  const ready = pairs === Math.floor(n / 2)
  const even = n % 2 === 0
  return (
    <>
      <Board className="flex flex-wrap justify-center gap-2">
        {Array.from({ length: n }, (_, k) => (
          <button
            key={k}
            onClick={() => {
              if (pairOf[k] >= 0 || ready) return
              if (picked === null || picked === k) {
                playPop()
                setPicked(picked === k ? null : k)
                return
              }
              playPop()
              setPairOf((p) => p.map((x, j) => (j === k || j === picked ? pairs : x)))
              setPicked(null)
            }}
            className={`flex h-16 w-16 items-center justify-center rounded-2xl ${pairOf[k] >= 0 ? pairColors[pairOf[k] % pairColors.length] : picked === k ? 'bg-sun ring-4 ring-tiger' : 'bg-cream hover:bg-sun/30'}`}
          >
            <Emoji e={emoji} className="text-4xl" />
          </button>
        ))}
      </Board>
      {ready && (
        <>
          <p className="text-center text-2xl font-bold">
            {L(`${N(pairs)}টি জোড়া${even ? '' : ', একটি একা'}। ${N(n)} কোন সংখ্যা?`, `${pairs} pairs${even ? '' : ', one left alone'}. What kind of number is ${n}?`)}
          </p>
          <Choices
            options={[L('জোড়', 'Even'), L('বিজোড়', 'Odd')]}
            answer={even ? 0 : 1}
            className="text-3xl"
            onRight={() => {
              setRight(true)
              solved()
            }}
          />
          {right && <Solved>{even ? L(`${N(n)} জোড় সংখ্যা`, `${n} is even`) : L(`${N(n)} বিজোড় সংখ্যা`, `${n} is odd`)}</Solved>}
        </>
      )}
    </>
  )
}

// ---------------- Number bonds ----------------
export function BondStep({ step, doneId }: { step: Of<'bond'>; doneId: string }) {
  return (
    <Rounds
      count={step.rounds.length}
      doneId={doneId}
      prompt={(i) =>
        step.rounds[i].hide === 'whole'
          ? { bn: 'দুটি অংশ মিলে কত হয়?', en: 'What do the two parts make together?' }
          : { bn: 'আর কত হলে উপরের সংখ্যাটি হবে?', en: 'Which part is missing to make the top number?' }
      }
      render={(i, solved) => <BondRound round={step.rounds[i]} solved={solved} />}
    />
  )
}

function BondRound({ round, solved }: { round: Of<'bond'>['rounds'][number]; solved: () => void }) {
  const { N } = useT()
  const [done, setDone] = useState(false)
  const answer = round.hide === 'whole' ? round.whole : round.parts[round.hide === 'left' ? 0 : 1]
  const opts = numOptions(answer, 0)
  const circle = (n: number, hidden: boolean, cls: string) => (
    <span className={`flex h-20 w-20 items-center justify-center rounded-full border-4 text-4xl font-extrabold sm:h-24 sm:w-24 ${hidden && !done ? 'border-dashed border-tiger text-tiger' : cls}`}>
      {hidden && !done ? '?' : N(n)}
    </span>
  )
  return (
    <>
      <Board className="flex flex-col items-center">
        {circle(round.whole, round.hide === 'whole', 'border-grape bg-grape/10')}
        <svg viewBox="0 0 200 40" className="h-10 w-52">
          <line x1="100" y1="0" x2="40" y2="40" stroke="#2b1a10" strokeWidth="4" />
          <line x1="100" y1="0" x2="160" y2="40" stroke="#2b1a10" strokeWidth="4" />
        </svg>
        <div className="flex gap-16 sm:gap-24">
          {circle(round.parts[0], round.hide === 'left', 'border-sky bg-sky/10')}
          {circle(round.parts[1], round.hide === 'right', 'border-leaf bg-leaf/10')}
        </div>
      </Board>
      <Choices
        options={opts.map(N)}
        answer={opts.indexOf(answer)}
        onRight={() => {
          setDone(true)
          solved()
        }}
      />
      {done && <Solved>{equation(N, [round.parts[0], '+', round.parts[1], '=', round.whole])}</Solved>}
    </>
  )
}
