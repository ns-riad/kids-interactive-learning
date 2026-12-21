import type { ReactNode } from 'react'
import { Arrow, Bench, Fade, Label, Shift, Sun, Tag, type SceneProps } from './kit'
import { C, n, on, tr } from './draw'

/** Class 4 drawings added in phase 6 (the rest of the inventory). */

const hi = (active: boolean) => ({ ...tr, opacity: active ? 1 : 0.35 })

/** A seedling in a pot; `health` 1 green and tall, `pale` yellow and thin, `wilt` drooping. */
function Seedling({ x, day, kind }: { x: number; day: number; kind: 'good' | 'dark' | 'dry' }) {
  const grow = Math.min(1, day / 6)
  const h = kind === 'good' ? 30 + grow * 40 : kind === 'dark' ? 30 + grow * 48 : 30 + grow * 6
  const leaf = kind === 'good' ? C.leaf : kind === 'dark' ? '#d9d27a' : '#9c8a4a'
  const droop = kind === 'dry' ? grow * 50 : 0
  return (
    <g>
      <path d={`M${x - 26} 140 L${x - 20} 170 H${x + 20} L${x + 26} 140 Z`} fill="#c2410c" />
      <rect x={x - 28} y={134} width={56} height={8} rx={3} fill={kind === 'dry' ? '#b08a5e' : '#6b4423'} />
      <path d={`M${x} 136 V${136 - h}`} stroke={kind === 'dark' ? '#cfc878' : C.stem} strokeWidth={kind === 'dark' ? 2.5 : 4} style={{ transition: 'd 900ms ease' }} />
      <g style={{ ...tr, transform: `rotate(${droop}deg)`, transformOrigin: `${x}px ${136 - h}px` }}>
        <path d={`M${x} ${136 - h} q-16 -10 -22 2 q10 8 22 -2`} fill={leaf} style={tr} />
        <path d={`M${x} ${136 - h} q16 -10 22 2 q-10 8 -22 -2`} fill={leaf} style={tr} />
      </g>
    </g>
  )
}

/** p2: three seedlings: no water wilts, no light (under a box) grows pale, water and light grows well. */
export function PlantNeeds({ s, L, N }: SceneProps) {
  const day = n(s, 'day')
  const box = on(s, 'box')
  const labels = on(s, 'labels')
  return (
    <g>
      <Bench />
      <Shift x={18} y={18}>
        <Sun r={8} />
      </Shift>
      <Seedling x={60} day={day} kind="good" />
      <Seedling x={160} day={day} kind="dry" />
      <Seedling x={260} day={day} kind="dark" />
      <Fade show={box ? 0.85 : 0}>
        <rect x={222} y={40} width={76} height={132} rx={4} fill="#c08a52" stroke="#8a5a2b" strokeWidth={2} />
      </Fade>
      <Label x={60} y={192}>
        {L('পানি + আলো', 'Water + light')}
      </Label>
      <Label x={160} y={192}>
        {L('পানি নেই', 'No water')}
      </Label>
      <Label x={260} y={192}>
        {L('আলো নেই', 'No light')}
      </Label>
      <Fade show={labels}>
        <Label x={60} y={44} color={C.leaf}>
          {L('সতেজ', 'Healthy')}
        </Label>
        <Label x={160} y={44} color={C.berry}>
          {L('নেতিয়ে পড়েছে', 'Wilted')}
        </Label>
        <Label x={238} y={30} color="#a39a3a">
          {L('ফ্যাকাশে, দুর্বল', 'Pale and weak')}
        </Label>
      </Fade>
      <Fade show={day > 0}>
        <Tag text={L(`${N(day)} দিন পর`, `After ${day} days`)} x={210} />
      </Fade>
    </g>
  )
}

/** p4: the parts of a flower (part 1 petals, 2 sepals, 3 stamens, 4 pistil). */
export function Flower({ s, L }: SceneProps) {
  const part = n(s, 'part')
  const cut = on(s, 'cut')
  const show = (k: number) => part === 0 || part === k || part === 5
  return (
    <g>
      <Bench />
      <path d="M160 172 V118" stroke={C.stem} strokeWidth={6} />
      {/* sepals */}
      <g fill={C.leaf} style={hi(show(2))}>
        <path d="M160 118 q-30 -4 -40 -22 q24 0 40 14" />
        <path d="M160 118 q30 -4 40 -22 q-24 0 -40 14" />
      </g>
      {/* petals: open apart when cut in half */}
      <g style={hi(show(1))}>
        <Shift x={cut ? -26 : 0}>
          <path d="M160 108 q-58 -20 -50 -74 q34 10 50 50" fill="#f28aa8" />
          <path d="M160 108 q-30 -40 -12 -86 q20 30 12 70" fill="#f6a5bd" />
        </Shift>
        <Shift x={cut ? 26 : 0}>
          <path d="M160 108 q58 -20 50 -74 q-34 10 -50 50" fill="#f28aa8" />
          <path d="M160 108 q30 -40 12 -86 q-20 30 -12 70" fill="#f6a5bd" />
        </Shift>
      </g>
      {/* stamens */}
      <g style={hi(show(3))}>
        {[-18, -10, 10, 18].map((dx) => (
          <g key={dx}>
            <path d={`M160 106 q${dx / 2} -24 ${dx} -44`} stroke="#c9a23a" strokeWidth={2} fill="none" />
            <ellipse cx={160 + dx} cy={60} rx={4} ry={3} fill={C.sun} stroke="#c9a23a" />
          </g>
        ))}
      </g>
      {/* pistil */}
      <g style={hi(show(4))}>
        <path d="M156 108 q-4 -10 0 -20 v-24 h8 v24 q4 10 0 20 Z" fill="#7ac47a" />
        <circle cx={160} cy={60} r={6} fill="#4fa34a" />
      </g>
      <Fade show={part === 1 || part === 5}>
        <Label x={64} y={60}>
          {L('পাপড়ি', 'Petals')}
        </Label>
      </Fade>
      <Fade show={part === 2 || part === 5}>
        <Label x={98} y={124}>
          {L('বৃত্তি', 'Sepals')}
        </Label>
      </Fade>
      <Fade show={part === 3 || part === 5}>
        <Label x={230} y={52}>
          {L('পুংকেশর', 'Stamens')}
        </Label>
      </Fade>
      <Fade show={part === 4 || part === 5}>
        <Label x={226} y={100}>
          {L('গর্ভকেশর', 'Pistil')}
        </Label>
      </Fade>
    </g>
  )
}

/** p6: fruits cut in half show their seeds (fruit 1 tomato, 2 papaya, 3 guava). */
export function FruitSeeds({ s, L }: SceneProps) {
  const fruit = n(s, 'fruit')
  const cut = n(s, 'cut')
  const half = (x: number, r: number, flesh: string, skin: string, seeds: ReactNode, opened: boolean) => (
    <g>
      <circle cx={x} cy={140} r={r} fill={skin} style={{ ...tr, opacity: opened ? 0 : 1 }} />
      <g style={{ ...tr, opacity: opened ? 1 : 0 }}>
        <circle cx={x} cy={140} r={r} fill={skin} />
        <circle cx={x} cy={140} r={r - 4} fill={flesh} />
        {seeds}
      </g>
    </g>
  )
  const ring = (x: number, k: number, rad: number, color: string, size: number) =>
    Array.from({ length: k }, (_, i) => {
      const a = (i / k) * Math.PI * 2
      return <ellipse key={i} cx={x + Math.cos(a) * rad} cy={140 + Math.sin(a) * rad} rx={size} ry={size * 0.7} fill={color} />
    })
  return (
    <g>
      <Bench />
      <g style={hi(fruit === 0 || fruit === 1 || fruit === 4)}>{half(60, 26, '#f7735f', '#e0412b', <g>{ring(60, 8, 12, '#fde68a', 2.5)}</g>, cut >= 1)}</g>
      <g style={hi(fruit === 0 || fruit === 2 || fruit === 4)}>
        {half(
          160,
          34,
          '#f9a03f',
          '#7ab648',
          <g>
            <ellipse cx={160} cy={140} rx={12} ry={18} fill="#e98c2a" />
            {ring(160, 14, 8, '#2b1a10', 2.5)}
          </g>,
          cut >= 2,
        )}
      </g>
      <g style={hi(fruit === 0 || fruit === 3 || fruit === 4)}>{half(260, 28, '#fff1f1', '#9ccf6b', <g>{ring(260, 16, 10, '#e9dcc4', 2)}</g>, cut >= 3)}</g>
      <Label x={60} y={192}>
        {L('টমেটো', 'Tomato')}
      </Label>
      <Label x={160} y={192}>
        {L('পেঁপে', 'Papaya')}
      </Label>
      <Label x={260} y={192}>
        {L('পেয়ারা', 'Guava')}
      </Label>
      <Fade show={fruit === 4}>
        <Label x={160} y={60}>
          {L('সব ফলেই বীজ; সংখ্যা আর আকার আলাদা', 'Every fruit has seeds; how many and how big differ')}
        </Label>
      </Fade>
      <Fade show={fruit >= 1 && fruit <= 3}>
        <Arrow x1={[0, 60, 160, 260][Math.min(3, fruit)]} y1={70} x2={[0, 60, 160, 260][Math.min(3, fruit)]} y2={100} color={C.grape} />
      </Fade>
    </g>
  )
}

/** p39: matter pushes back: pushing a wall, and a syringe of water that will not squeeze (step 1..3). */
export function PushBack({ s, L }: SceneProps) {
  const step = n(s, 'step')
  const press = on(s, 'press')
  return (
    <g>
      <Bench />
      {/* wall and a hand pushing it */}
      <g style={hi(step <= 1)}>
        <rect x={20} y={30} width={22} height={142} fill="#d6c3a5" />
        <path d="M30 40 h12 M20 60 h12 M30 80 h12 M20 100 h12 M30 120 h12 M20 140 h12" stroke="#b9a07a" strokeWidth={2} />
        <path d="M44 100 h40" stroke={C.skin} strokeWidth={14} strokeLinecap="round" />
        <Arrow x1={96} y1={78} x2={54} y2={78} color={C.berry} />
        <Fade show={step === 1}>
          <Arrow x1={50} y1={122} x2={92} y2={122} color={C.sky} />
          <Label x={74} y={144} color={C.sky}>
            {L('দেয়াল ঠেলে ফেরায়', 'The wall pushes back')}
          </Label>
        </Fade>
      </g>
      {/* syringe of water, finger on the tip */}
      <g style={hi(step >= 2)}>
        <rect x={140} y={90} width={130} height={30} rx={4} fill="#eaf6ff" stroke={C.glass} strokeWidth={2.5} />
        <rect x={144} y={94} width={122} height={22} fill={C.water} />
        <path d="M130 99 h10 v12 h-10 Z" fill={C.glass} />
        <circle cx={126} cy={105} r={8} fill={C.skin} />
        <Shift x={press ? -4 : 0}>
          <path d="M270 105 h34 M304 90 v30" stroke={C.metal} strokeWidth={6} strokeLinecap="round" />
        </Shift>
        <Fade show={press}>
          <Arrow x1={316} y1={70} x2={296} y2={70} color={C.berry} />
          <Label x={205} y={146}>
            {L('পানি প্রায় একটুও চাপা যায় না', 'The water hardly squeezes at all')}
          </Label>
        </Fade>
      </g>
      <Fade show={step === 3}>
        <Label x={160} y={24} color={C.grape}>
          {L('কঠিন ও তরল পদার্থ চাপ দিলে বাধা দেয়', 'Solids and liquids resist being pressed')}
        </Label>
      </Fade>
    </g>
  )
}

/** p46: looking for rust at home (found 1 gate, 2 bicycle chain, 3 nail, 4 pan). */
export function RustHunt({ s, L }: SceneProps) {
  const found = n(s, 'found')
  const spot = (x: number, y: number, k: number) => (
    <g style={{ ...tr, opacity: found >= k ? 1 : 0 }}>
      <circle cx={x} cy={y} r={7} fill="#b4532a" opacity={0.85} />
      <circle cx={x + 6} cy={y + 4} r={4} fill="#c8693a" opacity={0.85} />
    </g>
  )
  return (
    <g>
      <rect width={320} height={200} fill="#f3efe7" />
      <rect x={0} y={170} width={320} height={30} fill="#d6c3a5" />
      {/* gate */}
      <g stroke="#4b5563" strokeWidth={4}>
        <path d="M20 50 V170 M90 50 V170 M20 50 H90 M20 110 H90 M38 50 V170 M55 50 V170 M72 50 V170" />
      </g>
      {spot(40, 110, 1)}
      {/* bicycle wheel and chain */}
      <circle cx={150} cy={140} r={28} fill="none" stroke="#4b5563" strokeWidth={4} />
      <circle cx={150} cy={140} r={4} fill="#4b5563" />
      <path d="M150 140 L196 132 M150 120 L196 124" stroke="#6b7280" strokeWidth={3} strokeDasharray="3 2" />
      {spot(176, 130, 2)}
      {/* nail */}
      <path d="M226 160 l40 -8" stroke="#6b7280" strokeWidth={4} strokeLinecap="round" />
      {spot(250, 156, 3)}
      {/* pan */}
      <ellipse cx={276} cy={82} rx={30} ry={10} fill="#6b7280" />
      <path d="M246 82 v14 q30 12 60 0 v-14" fill="#4b5563" />
      {spot(286, 92, 4)}
      <Fade show={found >= 4}>
        <Label x={160} y={30} color="#b4532a">
          {L('লোহার জিনিসে লালচে-খয়েরি দাগ: মরিচা', 'Red-brown patches on iron things: rust')}
        </Label>
      </Fade>
      <Fade show={found > 0 && found < 4}>
        <Tag text={L(`${['', '১', '২', '৩'][found]}টি পেলাম`, `${found} found`)} />
      </Fade>
    </g>
  )
}

/** p68: a force starts, stops or turns a moving ball (step 1 kick, 2 catch, 3 turn). */
export function Motion({ s, L }: SceneProps) {
  const step = n(s, 'step')
  const ball = [
    [60, 150],
    [150, 140],
    [250, 120],
    [200, 60],
  ][Math.min(3, step)]
  return (
    <g>
      <rect width={320} height={200} fill="#e6f5ff" />
      <rect x={0} y={160} width={320} height={40} fill="#9ccf6b" />
      <rect x={278} y={80} width={36} height={80} fill="none" stroke="#fff" strokeWidth={4} />
      {/* kicker */}
      <g style={hi(step === 1 || step === 0)}>
        <circle cx={36} cy={100} r={10} fill={C.skin} />
        <rect x={28} y={110} width={16} height={30} rx={6} fill={C.berry} />
        <path d="M36 140 l-8 20 M40 140 l18 12" stroke="#3a3a48" strokeWidth={5} strokeLinecap="round" />
      </g>
      {/* keeper */}
      <g style={hi(step === 2)}>
        <circle cx={262} cy={92} r={10} fill={C.skin} />
        <rect x={254} y={102} width={16} height={34} rx={6} fill={C.sky} />
        <path d="M254 110 l-12 6 M270 110 l-10 6" stroke={C.skin} strokeWidth={5} strokeLinecap="round" />
        <path d="M258 136 l-4 24 M266 136 l4 24" stroke="#3a3a48" strokeWidth={5} strokeLinecap="round" />
      </g>
      <Shift x={ball[0] - 60} y={ball[1] - 150}>
        <g transform="translate(60 150)">
          <circle r={9} fill="#fff" stroke={C.ink} strokeWidth={1.5} />
          <circle r={3} fill={C.ink} />
        </g>
      </Shift>
      <Label x={160} y={28}>
        {
          [
            L('বল স্থির', 'The ball is still'),
            L('লাথি দিলে চলতে শুরু করে', 'A kick starts it moving'),
            L('গোলকিপার ধরলে থেমে যায়', 'The keeper’s catch stops it'),
            L('হেড দিলে দিক বদলায়', 'A header changes its direction'),
          ][Math.min(3, step)]
        }
      </Label>
      <Fade show={step === 3}>
        <Arrow x1={240} y1={110} x2={208} y2={70} color={C.grape} />
      </Fade>
    </g>
  )
}

/** p94: the Moon's shape on different nights (night 0 new ... 4 full ... 7 last quarter). */
export function MoonWatch({ s, L }: SceneProps) {
  const nights = n(s, 'nights')
  const phases = [0.05, 0.25, 0.5, 0.75, 1, 0.75, 0.5, 0.25]
  const lit = phases[Math.min(7, nights)]
  const waning = nights > 4
  // A lit part of a disc: the right side grows first (in the evening sky), the left side shrinks last.
  const r = 34
  const k = Math.abs(1 - 2 * lit) * r
  const sweep = lit > 0.5 ? 1 : 0
  const d = waning
    ? `M150 ${80 - r} A${r} ${r} 0 0 0 150 ${80 + r} A${k} ${r} 0 0 ${sweep} 150 ${80 - r} Z`
    : `M150 ${80 - r} A${r} ${r} 0 0 1 150 ${80 + r} A${k} ${r} 0 0 ${1 - sweep} 150 ${80 - r} Z`
  return (
    <g>
      <rect width={320} height={200} fill="#1e2440" />
      {[
        [30, 30],
        [80, 60],
        [260, 40],
        [290, 90],
        [220, 20],
        [40, 120],
        [270, 140],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.6} fill="#fff" />
      ))}
      <circle cx={150} cy={80} r={r} fill="#3a4060" />
      <path d={d} fill="#f4f1d0" style={{ transition: 'd 900ms ease' }} />
      <rect x={0} y={160} width={320} height={40} fill="#22304a" />
      <path d="M0 160 q40 -18 80 -4 q40 -16 80 -2 q50 -18 90 0 q40 -12 70 2 V200 H0 Z" fill="#2c3b57" />
      <Label x={150} y={146} color="#fff" halo={false}>
        {
          [
            L('অমাবস্যা', 'New moon'),
            L('বাঁকা চাঁদ', 'Crescent'),
            L('অর্ধেক চাঁদ', 'Half moon'),
            L('প্রায় পূর্ণ', 'Nearly full'),
            L('পূর্ণিমা', 'Full moon'),
            L('কমছে', 'Shrinking'),
            L('অর্ধেক চাঁদ', 'Half moon'),
            L('বাঁকা চাঁদ', 'Crescent'),
          ][Math.min(7, nights)]
        }
      </Label>
      <Tag text={L(`রাত ${['১', '৪', '৮', '১১', '১৫', '১৯', '২২', '২৬'][Math.min(7, nights)]}`, `Night ${[1, 4, 8, 11, 15, 19, 22, 26][Math.min(7, nights)]}`)} />
    </g>
  )
}

/** p98: things that make their own light, and things that only reflect it (item 1 Sun, 2 bulb, 3 Moon, 4 mirror). */
export function LightSources({ s, L }: SceneProps) {
  const item = n(s, 'item')
  const rays = (x: number, y: number) => (
    <g stroke={C.sun} strokeWidth={2.5} strokeLinecap="round">
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4
        return <line key={i} x1={x + Math.cos(a) * 26} y1={y + Math.sin(a) * 26} x2={x + Math.cos(a) * 34} y2={y + Math.sin(a) * 34} />
      })}
    </g>
  )
  return (
    <g>
      <rect width={320} height={200} fill="#f7f5ff" />
      <g style={hi(item === 1 || item === 0 || item === 5)}>
        <circle cx={50} cy={60} r={20} fill={C.sun} />
        {rays(50, 60)}
        <Label x={50} y={110}>
          {L('সূর্য', 'Sun')}
        </Label>
      </g>
      <g style={hi(item === 2 || item === 0 || item === 5)}>
        <circle cx={130} cy={60} r={16} fill="#fff3b0" stroke={C.glass} strokeWidth={2} />
        <rect x={122} y={74} width={16} height={12} fill={C.metal} />
        {rays(130, 60)}
        <Label x={130} y={110}>
          {L('বাল্ব', 'Bulb')}
        </Label>
      </g>
      <g style={hi(item === 3 || item === 0 || item === 5)}>
        <circle cx={210} cy={60} r={18} fill="#e8e4c4" />
        <Fade show={item === 3}>
          <Arrow x1={70} y1={150} x2={196} y2={76} color={C.sun} width={2} />
        </Fade>
        <Label x={210} y={110}>
          {L('চাঁদ', 'Moon')}
        </Label>
      </g>
      <g style={hi(item === 4 || item === 0 || item === 5)}>
        <rect x={272} y={40} width={22} height={40} rx={3} fill="#cfe6f5" stroke={C.glass} strokeWidth={2} />
        <Fade show={item === 4}>
          <Arrow x1={240} y1={150} x2={276} y2={74} color={C.sun} width={2} />
          <Arrow x1={276} y1={74} x2={306} y2={140} color={C.sun} width={2} />
        </Fade>
        <Label x={283} y={110}>
          {L('আয়না', 'Mirror')}
        </Label>
      </g>
      <Fade show={item === 5}>
        <Label x={90} y={170} color={C.leaf}>
          {L('নিজের আলো আছে', 'Make their own light')}
        </Label>
        <Label x={246} y={170} color={C.grape}>
          {L('শুধু আলো ফেরায়', 'Only reflect light')}
        </Label>
      </Fade>
    </g>
  )
}

/** p117: temperature through a day as a line graph (hour index 0..8 for 6 am to 10 pm). */
export function TempGraph({ s, L, N }: SceneProps) {
  const upto = n(s, 'upto')
  const peak = on(s, 'peak')
  const temps = [22, 25, 29, 32, 33, 31, 28, 25, 23]
  const hours = [6, 8, 10, 12, 14, 16, 18, 20, 22]
  const x = (i: number) => 50 + i * 32
  const y = (t: number) => 164 - (t - 20) * 8
  const pts = temps.slice(0, upto + 1).map((t, i) => `${x(i)},${y(t)}`)
  return (
    <g>
      <rect width={320} height={200} fill="#fff" />
      <path d="M44 36 V164 H310" stroke={C.ink} strokeWidth={2} fill="none" />
      {[20, 25, 30, 35].map((t) => (
        <g key={t}>
          <path d={`M44 ${y(t)} H310`} stroke="#e2e8f0" />
          <text x={38} y={y(t) + 4} fontSize={10} textAnchor="end" fill="#6b7280">
            {N(t)}°
          </text>
        </g>
      ))}
      {hours.map((h, i) => (
        <text key={h} x={x(i)} y={178} fontSize={9} textAnchor="middle" fill="#6b7280">
          {N(h > 12 ? h - 12 : h)}
          {h >= 12 ? L('টা', 'pm') : L('টা', 'am')}
        </text>
      ))}
      <polyline points={pts.join(' ')} fill="none" stroke={C.berry} strokeWidth={3} strokeLinejoin="round" />
      {temps.slice(0, upto + 1).map((t, i) => (
        <circle key={i} cx={x(i)} cy={y(t)} r={4} fill={C.berry} />
      ))}
      <Fade show={peak}>
        <Arrow x1={x(4)} y1={y(33) + 34} x2={x(4)} y2={y(33) + 8} color={C.grape} />
        <Label x={x(4)} y={y(33) + 48}>
          {L('দুপুরের পরে সবচেয়ে গরম', 'Hottest after midday')}
        </Label>
      </Fade>
      <Label x={176} y={194} size={10}>
        {L('সময়', 'Time of day')}
      </Label>
      <Label x={22} y={22} size={10} anchor="start">
        {L('তাপমাত্রা (°সে)', 'Temperature (°C)')}
      </Label>
    </g>
  )
}
