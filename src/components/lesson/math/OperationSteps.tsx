/** Math steps with operations: add and take away, place value, equal groups. */
import { motion } from 'framer-motion'
import { Minus, Package, Plus } from 'lucide-react'
import { useState } from 'react'
import type { MathStep } from '../../../content/curriculum/types'
import { useT } from '../../../i18n/useT'
import { Block, Blocks, Board, Choices, Emoji, Rounds, Shake, Solved } from './kit'
import { equation, numOptions, places, playCorrect, playPop, playTryAgain, useSay } from './helpers'

type Of<K extends MathStep['kind']> = Extract<MathStep, { kind: K }>
type AddRound = Of<'addTake'>['rounds'][number]

// ---------------- Add and take away ----------------
export function AddTakeStep({ step, doneId }: { step: Of<'addTake'>; doneId: string }) {
  return (
    <Rounds
      count={step.rounds.length}
      doneId={doneId}
      prompt={(i) => {
        const r = step.rounds[i]
        if (r.story) return r.story
        const objects = withObjects(r)
        if (r.op === '+')
          return objects
            ? { bn: 'ডানের জিনিসগুলোতে চাপ দিয়ে বামের সাথে মেলাও। একসাথে কয়টি হলো?', en: 'Tap the things on the right to put them with the left. How many together?' }
            : { bn: '"একসাথে করি" চাপো, তারপর দশের দল বানাও। মোট কত হলো?', en: 'Press "Put together", then make tens. How many in all?' }
        return objects
          ? { bn: 'যতগুলো সরাতে হবে, ততগুলোতে চাপ দাও। কয়টি রইল?', en: 'Tap the ones to take away. How many are left?' }
          : { bn: 'যতগুলো দশ আর এক সরাতে হবে, সেগুলোতে চাপ দাও। দরকার হলে একটি দশ ভেঙে নাও।', en: 'Tap the tens and ones to take away. Break a ten if you need more ones.' }
      }}
      render={(i, solved) => {
        const r = step.rounds[i]
        return withObjects(r) ? <ObjectsRound round={r} solved={solved} /> : r.op === '+' ? <BlocksAdd round={r} solved={solved} /> : <BlocksTake round={r} solved={solved} />
      }}
    />
  )
}

/** Objects for small numbers (up to 20 with a picture), blocks for bigger ones. */
const withObjects = (r: AddRound) => !!r.emoji && Math.max(r.a, r.op === '+' ? r.a + r.b : 0) <= 20

function Question({ r, done, onRight }: { r: AddRound; done: boolean; onRight: () => void }) {
  const { N } = useT()
  const answer = r.op === '+' ? r.a + r.b : r.a - r.b
  const opts = numOptions(answer, 0, answer >= 30 ? 10 : 1)
  return (
    <>
      <p className="text-4xl font-extrabold">{equation(N, [r.a, r.op, r.b, '=', done ? N(answer) : '?'])}</p>
      <Choices options={opts.map(N)} answer={opts.indexOf(answer)} onRight={onRight} />
    </>
  )
}

function ObjectsRound({ round: r, solved }: { round: AddRound; solved: () => void }) {
  const { N, L } = useT()
  const say = useSay()
  // For adding: how many of b have moved to the left. For taking away: which have gone.
  const [moved, setMoved] = useState(0)
  const [gone, setGone] = useState<number[]>([])
  const [done, setDone] = useState(false)
  const ready = r.op === '+' ? moved === r.b : gone.length === r.b
  const e = r.emoji!
  const cell = 'flex h-12 w-12 items-center justify-center sm:h-14 sm:w-14'
  return (
    <>
      {r.op === '+' ? (
        <div className="flex w-full max-w-3xl items-stretch gap-2">
          <Board className="flex flex-1 flex-wrap content-start justify-center gap-1">
            {Array.from({ length: r.a + moved }, (_, k) => (
              <motion.span key={k} layout initial={k >= r.a ? { scale: 0.4 } : false} animate={{ scale: 1 }} className={`${cell} rounded-xl ${k >= r.a ? 'bg-sun/40' : ''}`}>
                <Emoji e={e} className="text-4xl" />
              </motion.span>
            ))}
          </Board>
          <span className="flex items-center">
            <Plus size={32} className="text-tiger" />
          </span>
          <Board className="flex flex-1 flex-wrap content-start justify-center gap-1">
            {Array.from({ length: r.b - moved }, (_, k) => (
              <button
                key={k}
                onClick={() => {
                  playPop()
                  say(N(r.a + moved + 1))
                  setMoved((m) => m + 1)
                }}
                className={`${cell} rounded-xl bg-cream hover:bg-sun/40`}
              >
                <Emoji e={e} className="text-4xl" />
              </button>
            ))}
            {moved === r.b && <span className="self-center text-lg font-bold text-ink/50">{L('সব মিলেছে', 'All moved')}</span>}
          </Board>
        </div>
      ) : (
        <Board className="flex flex-wrap justify-center gap-1">
          {Array.from({ length: r.a }, (_, k) => {
            const out = gone.includes(k)
            return (
              <button
                key={k}
                onClick={() => {
                  if (out || ready) return
                  playPop()
                  setGone((g) => [...g, k])
                }}
                className={`${cell} relative rounded-xl ${out ? 'opacity-30' : 'bg-cream hover:bg-berry/20'}`}
              >
                <Emoji e={e} className="text-4xl" />
                {out && <span className="absolute inset-0 flex items-center justify-center text-5xl font-extrabold text-berry">✕</span>}
              </button>
            )
          })}
        </Board>
      )}
      {ready && (
        <Question
          r={r}
          done={done}
          onRight={() => {
            setDone(true)
            solved()
          }}
        />
      )}
    </>
  )
}

/** Blocks of a number, by place, as counts [hundreds, tens, ones]. */
const BlockRow = ({ have, onTap, faded }: { have: number[]; onTap?: (p: 0 | 1 | 2) => void; faded?: number[] }) => (
  <div className="flex flex-wrap items-end justify-center gap-1">
    {([0, 1, 2] as const).map((p) => (
      <span key={p} className={`flex flex-wrap items-end gap-0.5 ${p === 2 ? 'max-w-40' : ''}`}>
        {Array.from({ length: have[p] }, (_, k) => (
          <Block key={k} place={p} onClick={onTap ? () => onTap(p) : undefined} faded={faded ? k < faded[p] : false} />
        ))}
      </span>
    ))}
  </div>
)

function BlocksAdd({ round: r, solved }: { round: AddRound; solved: () => void }) {
  const { L, N } = useT()
  const [have, setHave] = useState<number[] | null>(null)
  const [done, setDone] = useState(false)
  const carry = have ? (have[2] >= 10 ? 2 : have[1] >= 10 ? 1 : -1) : -1
  return (
    <>
      {!have ? (
        <>
          <div className="flex w-full max-w-3xl items-center gap-2">
            <Board className="flex flex-1 flex-col items-center gap-1">
              <Blocks n={r.a} />
              <span className="text-3xl font-extrabold">{N(r.a)}</span>
            </Board>
            <Plus size={32} className="shrink-0 text-tiger" />
            <Board className="flex flex-1 flex-col items-center gap-1">
              <Blocks n={r.b} />
              <span className="text-3xl font-extrabold">{N(r.b)}</span>
            </Board>
          </div>
          <button
            onClick={() => {
              playPop()
              const pa = places(r.a)
              const pb = places(r.b)
              setHave([pa[0] + pb[0], pa[1] + pb[1], pa[2] + pb[2]])
            }}
            className="lift rounded-full bg-sky px-6 py-3 text-xl font-bold text-white shadow"
          >
            {L('একসাথে করি', 'Put together')}
          </button>
        </>
      ) : (
        <>
          <Board className="flex flex-col items-center gap-2">
            <BlockRow have={have} />
            <p className="text-xl font-bold text-ink/70">
              {have[0] > 0 && L(`${N(have[0])} শতক, `, `${have[0]} hundreds, `)}
              {L(`${N(have[1])} দশক, ${N(have[2])} একক`, `${have[1]} tens, ${have[2]} ones`)}
            </p>
          </Board>
          {carry >= 0 ? (
            <button
              onClick={() => {
                playPop()
                setHave((h) => h!.map((x, p) => (p === carry ? x - 10 : p === carry - 1 ? x + 1 : x)))
              }}
              className="lift flex items-center gap-2 rounded-full bg-tiger px-6 py-3 text-xl font-bold text-white shadow"
            >
              <Package size={22} /> {carry === 2 ? L('১০টি একক দিয়ে ১টি দশক বানাই', 'Make a ten from 10 ones') : L('১০টি দশক দিয়ে ১টি শতক বানাই', 'Make a hundred from 10 tens')}
            </button>
          ) : (
            <Question
              r={r}
              done={done}
              onRight={() => {
                setDone(true)
                solved()
              }}
            />
          )}
        </>
      )}
    </>
  )
}

function BlocksTake({ round: r, solved }: { round: AddRound; solved: () => void }) {
  const { L, N } = useT()
  const need = places(r.b)
  const [have, setHave] = useState<number[]>(() => places(r.a))
  const [took, setTook] = useState([0, 0, 0])
  const [shake, setShake] = useState(0)
  const [broke, setBroke] = useState(false)
  const [done, setDone] = useState(false)
  const ready = took.every((t, p) => t === need[p])
  const left = (p: number) => have[p] - took[p]
  const tap = (p: 0 | 1 | 2) => {
    if (ready) return
    if (took[p] < need[p] && left(p) > 0) {
      playPop()
      setTook((t) => t.map((x, q) => (q === p ? x + 1 : x)))
      return
    }
    // Break this block into ten of the next place, if a lower place is short.
    const short = [1, 2].some((q) => q > p && left(q) < need[q] - took[q])
    if (p < 2 && left(p) > 0 && took[p] >= need[p] && short) {
      playPop()
      setBroke(true)
      setHave((h) => h.map((x, q) => (q === p ? x - 1 : q === p + 1 ? x + 10 : x)))
      return
    }
    playTryAgain()
    setShake((s) => s + 1)
  }
  return (
    <>
      <Board className="flex flex-col items-center gap-2">
        <Shake shake={shake}>
          <BlockRow have={have} onTap={tap} faded={took} />
        </Shake>
        <p className="text-center text-xl font-bold text-ink/70">
          {L('সরাতে হবে: ', 'Take away: ')}
          {need[0] > 0 && L(`${N(need[0])} শতক, `, `${need[0]} hundreds, `)}
          {L(`${N(need[1])} দশক, ${N(need[2])} একক`, `${need[1]} tens, ${need[2]} ones`)}
        </p>
        {broke && <p className="text-lg text-grape">{L('একটি বড় ব্লক ভেঙে দশটি ছোট ব্লক হলো।', 'A big block broke into ten small ones.')}</p>}
      </Board>
      {ready && (
        <Question
          r={r}
          done={done}
          onRight={() => {
            setDone(true)
            solved()
          }}
        />
      )}
    </>
  )
}

// ---------------- Place value ----------------
export function PlaceValueStep({ step, doneId }: { step: Of<'placeValue'>; doneId: string }) {
  const { N } = useT()
  return (
    <Rounds
      count={step.rounds.length}
      doneId={doneId}
      prompt={(i) => {
        const r = step.rounds[i]
        return r.mode === 'build'
          ? { bn: `ব্লক দিয়ে ${N(r.n)} বানাও।`, en: `Make ${r.n} with blocks.` }
          : { bn: 'দশটি করে কাঠি নিয়ে বান্ডিল বানাও। তারপর বলো মোট কয়টি কাঠি।', en: 'Bundle the sticks in tens. Then say how many sticks there are.' }
      }}
      render={(i, solved) => {
        const r = step.rounds[i]
        return r.mode === 'build' ? <BuildRound n={r.n} solved={solved} /> : <BundleRound n={r.n} solved={solved} />
      }}
    />
  )
}

function PlaceTable({ h, t, o, showH }: { h: number; t: number; o: number; showH: boolean }) {
  const { L, N } = useT()
  const cols = [...(showH ? [[L('শতক', 'Hundreds'), h] as const] : []), [L('দশক', 'Tens'), t] as const, [L('একক', 'Ones'), o] as const]
  return (
    <div className="flex overflow-hidden rounded-2xl border-2 border-ink/20 text-center">
      {cols.map(([name, v]) => (
        <span key={name} className="flex w-20 flex-col border-r-2 border-ink/20 last:border-r-0 sm:w-24">
          <span className="bg-cream text-lg font-bold">{name}</span>
          <span className="text-3xl font-extrabold">{N(v)}</span>
        </span>
      ))}
    </div>
  )
}

function BuildRound({ n, solved }: { n: number; solved: () => void }) {
  const { L, N } = useT()
  const [h, setH] = useState(0)
  const [t, setT] = useState(0)
  const [o, setO] = useState(0)
  const [done, setDone] = useState(false)
  const showH = n >= 100
  const set = (p: number, d: number) => {
    if (done) return
    const nh = p === 0 ? Math.max(0, Math.min(9, h + d)) : h
    const nt = p === 1 ? Math.max(0, Math.min(9, t + d)) : t
    const no = p === 2 ? Math.max(0, Math.min(9, o + d)) : o
    playPop()
    setH(nh)
    setT(nt)
    setO(no)
    if (nh * 100 + nt * 10 + no === n) {
      playCorrect()
      setDone(true)
      solved()
    }
  }
  const [th, tt, to] = places(n)
  const row = (p: number, label: string, v: number) => (
    <span key={p} className="flex items-center gap-1 rounded-full bg-cream p-1">
      <button
        onClick={() => set(p, -1)}
        aria-label={L(`${label} কমাই`, `Fewer ${label}`)}
        className="lift flex h-11 w-11 items-center justify-center rounded-full bg-white shadow disabled:opacity-40"
        disabled={v === 0}
      >
        <Minus size={22} />
      </button>
      <span className="min-w-14 text-center text-lg font-bold">{label}</span>
      <button onClick={() => set(p, 1)} aria-label={L(`${label} বাড়াই`, `More ${label}`)} className="lift flex h-11 w-11 items-center justify-center rounded-full bg-tiger text-white shadow">
        <Plus size={22} />
      </button>
    </span>
  )
  return (
    <>
      <Board className="flex min-h-32 flex-col items-center justify-center gap-3">
        <Blocks n={h * 100 + t * 10 + o} />
        <PlaceTable h={h} t={t} o={o} showH={showH} />
      </Board>
      <div className="flex flex-wrap justify-center gap-2">
        {showH && row(0, L('শতক', 'Hundreds'), h)}
        {row(1, L('দশক', 'Tens'), t)}
        {row(2, L('একক', 'Ones'), o)}
      </div>
      {done && (
        <Solved>
          {N(n)} = {th > 0 && L(`${N(th)} শতক `, `${th} hundreds `)}
          {L(`${N(tt)} দশক ${N(to)} একক`, `${tt} tens ${to} ones`)}
        </Solved>
      )}
    </>
  )
}

const Stick = () => <span className="inline-block h-12 w-1.5 rounded-full bg-tiger/80" />

function BundleRound({ n, solved }: { n: number; solved: () => void }) {
  const { L, N } = useT()
  const [bundles, setBundles] = useState(0)
  const [done, setDone] = useState(false)
  const loose = n - bundles * 10
  const opts = numOptions(n, 1, 10)
  return (
    <>
      <Board className="flex flex-wrap items-end justify-center gap-3">
        {Array.from({ length: bundles }, (_, k) => (
          <motion.span key={k} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="relative flex gap-px rounded-md bg-sun/30 p-1">
            {Array.from({ length: 10 }, (_, j) => (
              <Stick key={j} />
            ))}
            <span className="absolute top-1/2 right-0 left-0 h-1.5 bg-berry" />
          </motion.span>
        ))}
        <span className="flex flex-wrap gap-1.5">
          {Array.from({ length: loose }, (_, k) => (
            <Stick key={k} />
          ))}
        </span>
      </Board>
      {loose >= 10 ? (
        <button
          onClick={() => {
            playPop()
            setBundles((b) => b + 1)
          }}
          className="lift flex items-center gap-2 rounded-full bg-tiger px-6 py-3 text-xl font-bold text-white shadow"
        >
          <Package size={22} /> {L('১০টি কাঠি দিয়ে বান্ডিল বানাই', 'Bundle 10 sticks')}
        </button>
      ) : (
        <>
          <PlaceTable h={0} t={bundles} o={loose} showH={false} />
          <Choices
            options={opts.map(N)}
            answer={opts.indexOf(n)}
            onRight={() => {
              setDone(true)
              solved()
            }}
          />
          {done && <Solved>{L(`${N(bundles)} দশ ${N(loose)} = ${N(n)}`, `${bundles} tens ${loose} = ${n}`)}</Solved>}
        </>
      )}
    </>
  )
}

// ---------------- Equal groups (multiplying) ----------------
export function GroupsStep({ step, doneId }: { step: Of<'groups'>; doneId: string }) {
  const { N } = useT()
  return (
    <Rounds
      count={step.rounds.length}
      doneId={doneId}
      prompt={(i) => {
        const r = step.rounds[i]
        return { bn: `প্রতিটি থালায় ${N(r.each)}টি করে রাখো (থালায় চাপ দাও)। মোট কয়টি হলো?`, en: `Put ${r.each} on each plate (tap a plate). How many in all?` }
      }}
      render={(i, solved) => <GroupsRound {...step.rounds[i]} solved={solved} />}
    />
  )
}

function GroupsRound({ groups, each, emoji, solved }: { groups: number; each: number; emoji: string; solved: () => void }) {
  const { N } = useT()
  const [on, setOn] = useState<number[]>(() => Array(groups).fill(0))
  const [shake, setShake] = useState<number[]>(() => Array(groups).fill(0))
  const [done, setDone] = useState(false)
  const full = on.every((x) => x === each)
  const total = groups * each
  const opts = numOptions(total, 1, each)
  return (
    <>
      <div className="grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3">
        {on.map((x, g) => (
          <Shake key={g} shake={shake[g]}>
            <button
              onClick={() => {
                if (x >= each) {
                  playTryAgain()
                  setShake((s) => s.map((v, j) => (j === g ? v + 1 : v)))
                  return
                }
                playPop()
                setOn((o) => o.map((v, j) => (j === g ? v + 1 : v)))
              }}
              className={`flex min-h-28 w-full flex-wrap content-center items-center justify-center gap-0.5 rounded-full border-4 p-3 ${x === each ? 'border-leaf bg-leaf/10' : 'border-sky/50 bg-white hover:bg-sky/10'}`}
            >
              {Array.from({ length: x }, (_, k) => (
                <Emoji key={k} e={emoji} className="text-3xl" />
              ))}
            </button>
          </Shake>
        ))}
      </div>
      {full && (
        <>
          <p className="text-center text-3xl font-extrabold">{Array(groups).fill(N(each)).join(' + ')} = ?</p>
          <Choices
            options={opts.map(N)}
            answer={opts.indexOf(total)}
            onRight={() => {
              setDone(true)
              solved()
            }}
          />
          {done && (
            <Solved>
              {N(each)} × {N(groups)} = {N(total)}
            </Solved>
          )}
        </>
      )}
    </>
  )
}
