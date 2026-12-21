import type { ReactNode } from 'react'
import { Arrow, Bench, Fade, Glass, Label, Shift, Tag, Wisps, type SceneProps } from './kit'
import { C, n, on, scatter, tr } from './draw'

/** Class 3 drawings added in phase 6 (the rest of the inventory). Same 320 by 200 box as the others. */

const hi = (active: boolean) => ({ ...tr, opacity: active ? 1 : 0.35 })

/** p1: the parts of a plant, named one by one (part 1 root ... 5 fruit). */
export function PlantParts({ s, L }: SceneProps) {
  const part = n(s, 'part')
  const all = on(s, 'all')
  const show = (k: number) => all || part === k
  return (
    <g>
      <rect x={0} y={128} width={320} height={72} fill="#a0703f" />
      {/* roots */}
      <g style={hi(show(1) || part === 0)} stroke="#e9dcc4" strokeWidth={3} fill="none" strokeLinecap="round">
        <path d="M160 130 q-4 20 -22 34 M160 130 q2 24 -2 44 M160 130 q6 18 24 30 M150 150 q-14 4 -22 14 M172 152 q12 2 18 12" />
      </g>
      {/* stem */}
      <path d="M160 130 V46" stroke={C.stem} strokeWidth={7} strokeLinecap="round" style={hi(show(2) || part === 0)} />
      {/* leaves */}
      <g fill={C.leaf} style={hi(show(3) || part === 0)}>
        <path d="M160 104 q-36 -18 -52 2 q24 18 52 -2" />
        <path d="M160 86 q36 -18 52 2 q-24 18 -52 -2" />
        <path d="M160 70 q-26 -16 -40 0 q18 14 40 0" />
      </g>
      {/* flower */}
      <g style={hi(show(4) || part === 0)}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx={160} cy={30} rx={7} ry={14} fill="#f28aa8" transform={`rotate(${a} 160 42)`} />
        ))}
        <circle cx={160} cy={42} r={7} fill={C.sun} />
      </g>
      {/* fruit */}
      <g style={hi(show(5) || part === 0)}>
        <path d="M160 96 q18 4 20 10" stroke={C.stem} strokeWidth={3} fill="none" />
        <circle cx={186} cy={114} r={10} fill={C.berry} />
      </g>
      <Fade show={show(1)}>
        <Label x={232} y={160}>
          {L('মূল', 'Root')}
        </Label>
      </Fade>
      <Fade show={show(2)}>
        <Label x={118} y={124}>
          {L('কাণ্ড', 'Stem')}
        </Label>
      </Fade>
      <Fade show={show(3)}>
        <Label x={86} y={90}>
          {L('পাতা', 'Leaf')}
        </Label>
      </Fade>
      <Fade show={show(4)}>
        <Label x={206} y={30}>
          {L('ফুল', 'Flower')}
        </Label>
      </Fade>
      <Fade show={show(5)}>
        <Label x={226} y={120}>
          {L('ফল', 'Fruit')}
        </Label>
      </Fade>
    </g>
  )
}

/** p11: animals around us, where each lives (show 1 bird ... 4 earthworm). */
export function Animals({ s, L }: SceneProps) {
  const show = n(s, 'show')
  const labels = on(s, 'labels')
  return (
    <g>
      <rect width={320} height={200} fill="#e6f5ff" />
      <rect x={0} y={130} width={320} height={70} fill="#9ccf6b" />
      <rect x={0} y={170} width={320} height={30} fill="#a0703f" />
      <ellipse cx={248} cy={150} rx={56} ry={14} fill={C.water} />
      {/* tree */}
      <rect x={52} y={70} width={12} height={64} fill="#8a5a2b" />
      <circle cx={58} cy={60} r={34} fill={C.leaf} />
      <Fade show={show >= 1}>
        <g>
          <path d="M66 36 q8 -8 16 0 q-8 -2 -16 0" fill="#3a3a48" />
          <circle cx={80} cy={40} r={6} fill="#6b7280" />
          <path d="M86 40 l6 1 l-6 2 Z" fill={C.sun} />
        </g>
      </Fade>
      <Fade show={show >= 2}>
        <g transform="translate(150 106)">
          <ellipse cx={0} cy={14} rx={26} ry={14} fill="#f1ede4" stroke="#8a7a66" strokeWidth={1.5} />
          <circle cx={22} cy={4} r={9} fill="#f1ede4" stroke="#8a7a66" strokeWidth={1.5} />
          <rect x={-18} y={24} width={5} height={14} fill="#8a7a66" />
          <rect x={12} y={24} width={5} height={14} fill="#8a7a66" />
          <circle cx={-6} cy={12} r={5} fill="#3a3a48" />
        </g>
      </Fade>
      <Fade show={show >= 3}>
        <g transform="translate(250 150)">
          <path d="M-14 0 q14 -10 26 0 q-12 10 -26 0 Z" fill={C.sky} />
          <path d="M12 0 l8 -6 v12 Z" fill={C.sky} />
          <circle cx={-6} cy={-1} r={1.6} fill="#fff" />
        </g>
      </Fade>
      <Fade show={show >= 4}>
        <path d="M120 186 q8 -8 16 0 q8 8 16 0 q8 -8 16 0" fill="none" stroke="#e7a0a8" strokeWidth={5} strokeLinecap="round" />
      </Fade>
      <Fade show={labels}>
        <Label x={96} y={26}>
          {L('গাছে: পাখি', 'In a tree: bird')}
        </Label>
        <Label x={150} y={98}>
          {L('মাঠে: গরু', 'On land: cow')}
        </Label>
        <Label x={250} y={132}>
          {L('পানিতে: মাছ', 'In water: fish')}
        </Label>
        <Label x={144} y={168}>
          {L('মাটিতে: কেঁচো', 'In soil: earthworm')}
        </Label>
      </Fade>
    </g>
  )
}

/** p19: the parts of an insect (part 1 head, 2 thorax, 3 abdomen, 4 six legs). */
export function Insect({ s, L, N }: SceneProps) {
  const part = n(s, 'part')
  const jar = on(s, 'jar')
  const glow = (k: number) => (part === k || part === 5 ? C.sun : 'none')
  return (
    <g>
      <Bench />
      <g transform="translate(160 100)">
        {/* legs, 3 pairs from the thorax */}
        <g stroke="#3a3a48" strokeWidth={3} strokeLinecap="round" fill="none" style={hi(part === 4 || part === 5 || part === 0)}>
          {[-12, 0, 12].map((x) => (
            <g key={x}>
              <path d={`M${x} 6 l-8 22 l-8 6`} />
              <path d={`M${x} -6 l-8 -22 l-8 -6`} />
            </g>
          ))}
        </g>
        <ellipse cx={-38} cy={0} rx={14} ry={12} fill="#6b4f33" stroke={glow(1)} strokeWidth={4} style={tr} />
        <path d="M-46 -8 q-14 -18 -24 -16 M-44 -10 q-6 -20 -16 -24" stroke="#3a3a48" strokeWidth={2} fill="none" />
        <ellipse cx={0} cy={0} rx={20} ry={14} fill="#7c5b3c" stroke={glow(2)} strokeWidth={4} style={tr} />
        <ellipse cx={50} cy={0} rx={32} ry={18} fill="#8a6847" stroke={glow(3)} strokeWidth={4} style={tr} />
        <path d="M30 -16 v32 M44 -18 v36 M58 -17 v34" stroke="#6b4f33" strokeWidth={1.5} />
      </g>
      <Fade show={jar}>
        <rect x={60} y={40} width={200} height={130} rx={18} fill="#dff3ff" fillOpacity={0.25} stroke={C.glass} strokeWidth={3} />
      </Fade>
      <Fade show={part === 1 || part === 5}>
        <Label x={122} y={74}>
          {L('মাথা', 'Head')}
        </Label>
      </Fade>
      <Fade show={part === 2 || part === 5}>
        <Label x={160} y={148}>
          {L('বক্ষ', 'Thorax')}
        </Label>
      </Fade>
      <Fade show={part === 3 || part === 5}>
        <Label x={212} y={74}>
          {L('উদর', 'Abdomen')}
        </Label>
      </Fade>
      <Fade show={part === 4}>
        <Tag text={L(`${N(6)}টি পা`, `${6} legs`)} />
      </Fade>
    </g>
  )
}

/** p39: a football and an orange: both have weight, take up space and have a shape (step 1 weigh, 2 space, 3 shape). */
export function BallOrange({ s, L }: SceneProps) {
  const step = n(s, 'step')
  return (
    <g>
      <Bench />
      {/* a balance */}
      <Fade show={step === 1}>
        <g>
          <path d="M160 168 V96" stroke={C.metal} strokeWidth={5} />
          <g style={{ ...tr, transform: 'rotate(-6deg)', transformOrigin: '160px 96px' }}>
            <path d="M70 96 H250" stroke={C.metal} strokeWidth={5} />
            <path d="M70 96 v14 M250 96 v14" stroke={C.metal} strokeWidth={2} />
            <path d="M50 110 h40 l-6 8 h-28 Z M230 110 h40 l-6 8 h-28 Z" fill={C.metal} />
          </g>
        </g>
      </Fade>
      <Shift x={step === 1 ? -90 : step === 2 ? -60 : -50} y={step === 1 ? -72 : 0}>
        <g transform="translate(160 146)">
          <circle r={24} fill="#fff" stroke={C.ink} strokeWidth={2} />
          <path d="M0 -8 l8 6 l-3 9 h-10 l-3 -9 Z" fill={C.ink} />
          <path d="M0 -8 v-15 M8 -2 l14 -5 M5 7 l9 12 M-5 7 l-9 12 M-8 -2 l-14 -5" stroke={C.ink} strokeWidth={1.5} />
        </g>
      </Shift>
      <Shift x={step === 1 ? 82 : step === 2 ? 60 : 50} y={step === 1 ? -62 : 0}>
        <g transform="translate(160 154)">
          <circle r={16} fill="#f39a2b" />
          <path d="M0 -16 q4 -8 10 -8" stroke={C.leaf} strokeWidth={2.5} fill="none" />
        </g>
      </Shift>
      <Fade show={step === 1}>
        <Label x={160} y={24}>
          {L('দুটোরই ওজন আছে; ফুটবল বেশি ভারী', 'Both have weight; the football is heavier')}
        </Label>
      </Fade>
      <Fade show={step === 2}>
        <path d="M78 116 h48 v56 h-48 Z M194 132 h32 v40 h-32 Z" fill="none" stroke={C.grape} strokeWidth={2} strokeDasharray="4 4" />
        <Label x={160} y={24}>
          {L('দুটোই জায়গা দখল করে: আয়তন', 'Both take up space: volume')}
        </Label>
      </Fade>
      <Fade show={step === 3}>
        <Label x={160} y={24}>
          {L('দুটোরই নিজের আকার আছে: গোল', 'Both have their own shape: round')}
        </Label>
      </Fade>
    </g>
  )
}

/** p40: two same glasses; a small and a big stone push the water up by different amounts. */
export function StoneVolume({ s, L }: SceneProps) {
  const small = on(s, 'small')
  const big = on(s, 'big')
  const marks = on(s, 'marks')
  const base = 0.55
  return (
    <g>
      <Bench />
      <Glass x={60} y={70} w={70} h={102} level={base + (small ? 0.08 : 0)} />
      <Glass x={190} y={70} w={70} h={102} level={base + (big ? 0.22 : 0)} />
      <Shift y={small ? 0 : -110}>
        <path d="M84 160 q2 -10 14 -10 q12 0 12 10 q-2 6 -14 6 q-12 0 -12 -6 Z" fill="#9aa4ad" />
      </Shift>
      <Shift y={big ? 0 : -120}>
        <path d="M204 162 q0 -22 22 -24 q22 2 22 22 q-4 10 -22 10 q-20 0 -22 -8 Z" fill="#7f8b96" />
      </Shift>
      {/* rubber bands: where the water was, and where it is now */}
      <Fade show={marks}>
        <g stroke={C.berry} strokeWidth={3}>
          <path d="M58 117 h74 M188 117 h74" />
        </g>
        <g stroke={C.grape} strokeWidth={3}>
          <path d="M58 109 h74 M188 95 h74" />
        </g>
        <Label x={95} y={60}>
          {L('একটু উঠল', 'Up a little')}
        </Label>
        <Label x={225} y={60}>
          {L('অনেক উঠল', 'Up a lot')}
        </Label>
      </Fade>
      <Label x={95} y={192}>
        {L('ছোটো পাথর', 'Small stone')}
      </Label>
      <Label x={225} y={192}>
        {L('বড় পাথর', 'Big stone')}
      </Label>
    </g>
  )
}

/** p47 (and Class 4 p41): ice in a pot on a stove melts, boils to steam, and steam turns back to drops on a lid. */
export function WaterStates({ s, L }: SceneProps) {
  const stage = n(s, 'stage')
  const lid = on(s, 'lid')
  const ice = stage <= 1
  const water = stage >= 1 && stage <= 3
  return (
    <g>
      <Bench />
      <rect x={90} y={158} width={140} height={14} rx={3} fill="#4b5563" />
      <Fade show={stage >= 1}>
        {[120, 150, 180, 205].map((x) => (
          <path key={x} className="sci-flicker" d={`M${x} 158 q-6 -10 0 -18 q6 8 0 18`} fill="#ff8a3d" />
        ))}
      </Fade>
      <path d="M100 100 V146 q0 10 10 10 H210 q10 0 10 -10 V100" fill="#eef2f5" stroke={C.metal} strokeWidth={4} />
      <Fade show={water}>
        <rect x={104} y={stage === 3 ? 128 : 118} width={112} height={stage === 3 ? 24 : 34} rx={4} fill={C.water} style={tr} />
      </Fade>
      <Fade show={ice ? (stage === 1 ? 0.5 : 1) : 0}>
        {[116, 146, 176].map((x) => (
          <rect key={x} x={x} y={stage === 1 ? 132 : 122} width={stage === 1 ? 18 : 26} height={stage === 1 ? 18 : 26} rx={4} fill="#e8f6ff" stroke="#9fd0ef" strokeWidth={1.5} style={tr} />
        ))}
      </Fade>
      <Fade show={stage >= 2 && !lid}>
        <Wisps x={160} y={92} n={3} spread={22} />
      </Fade>
      <Fade show={lid}>
        <path d="M94 98 Q160 76 226 98 Z" fill="#b9c4ce" stroke={C.metal} strokeWidth={2} />
        {[120, 140, 160, 180, 200].map((x, i) => (
          <path key={x} className="sci-drip" style={{ animationDelay: `${i * 0.25}s` }} d={`M${x} 98 q-3 6 0 8 q3 -2 0 -8`} fill={C.sky} />
        ))}
      </Fade>
      <Label x={160} y={30}>
        {
          [
            L('বরফ: কঠিন', 'Ice: a solid'),
            L('বরফ গলছে: তরল পানি', 'Ice melts: liquid water'),
            L('পানি ফুটছে: বাষ্প (বায়বীয়)', 'Water boils: steam (a gas)'),
            L('ঢাকনায় বাষ্প আবার পানি', 'On the lid, steam turns back to water'),
          ][Math.min(3, stage)]
        }
      </Label>
      <Fade show={stage >= 1}>
        <Label x={160} y={190}>
          {L('চুলার কাজ বড়রা করবেন', 'Only grown-ups use the stove')}
        </Label>
      </Fade>
    </g>
  )
}

/** p50: feel different solids (item 1 wood ... 4 plastic): hard or soft, rough or smooth. */
export function Solids({ s, L }: SceneProps) {
  const item = n(s, 'item')
  const all = on(s, 'all')
  const things = [
    { x: 50, draw: <rect x={-26} y={-16} width={52} height={32} rx={4} fill="#c08a52" />, label: L('কাঠ: শক্ত, অমসৃণ', 'Wood: hard, rough') },
    { x: 125, draw: <path d="M-26 -14 q13 -6 26 0 q13 6 26 0 v28 q-13 6 -26 0 q-13 -6 -26 0 Z" fill="#8e6cf0" />, label: L('কাপড়: নরম', 'Cloth: soft') },
    { x: 200, draw: <path d="M-24 6 q-2 -18 18 -20 q22 0 26 14 q2 14 -18 16 q-22 2 -26 -10 Z" fill="#9aa4ad" />, label: L('পাথর: শক্ত, ভারী', 'Stone: hard, heavy') },
    { x: 272, draw: <rect x={-22} y={-18} width={44} height={36} rx={10} fill="#7ecbd9" />, label: L('প্লাস্টিক: মসৃণ', 'Plastic: smooth') },
  ]
  return (
    <g>
      <Bench />
      {things.map((t, i) => (
        <g key={i} transform={`translate(${t.x} 150)`} style={hi(all || item === i + 1 || item === 0)}>
          {t.draw}
        </g>
      ))}
      <Shift x={item ? things[Math.min(3, item - 1)].x - 160 : 0} y={item ? 0 : -40}>
        <g transform="translate(160 112)" style={{ ...tr, opacity: item ? 1 : 0 }}>
          <path d="M-10 0 v-22 a5 5 0 0 1 10 0 v-6 a5 5 0 0 1 10 0 v8 a5 5 0 0 1 10 0 v18 q0 16 -16 16 q-14 0 -14 -14 Z" fill={C.skin} stroke="#c48b62" strokeWidth={1.5} />
        </g>
      </Shift>
      {things.map((t, i) => (
        <Fade key={i} show={all || item === i + 1}>
          <Label x={t.x} y={all ? (i % 2 ? 60 : 44) : 44} size={all ? 10 : 12}>
            {t.label}
          </Label>
        </Fade>
      ))}
    </g>
  )
}

/** p70: a force changes shape: clay pressed, a rubber band pulled, a ruler bent, paper folded (item 1..4). */
export function ForceShape({ s, L }: SceneProps) {
  const item = n(s, 'item')
  const done = on(s, 'done')
  const pressed = done || item > 1
  return (
    <g>
      <Bench />
      {/* clay */}
      <g transform="translate(50 150)" style={hi(item === 1 || done)}>
        <ellipse cx={0} cy={pressed ? 14 : 0} rx={pressed ? 30 : 18} ry={pressed ? 8 : 18} fill="#e8846b" style={tr} />
      </g>
      {/* rubber band between two fingers */}
      <g transform="translate(125 140)" style={hi(item === 2 || done)}>
        <ellipse cx={0} cy={0} rx={item >= 2 || done ? 30 : 14} ry={8} fill="none" stroke="#c45a7a" strokeWidth={3} style={tr} />
      </g>
      {/* ruler */}
      <g style={hi(item === 3 || done)}>
        <path
          d={item >= 3 || done ? 'M175 150 Q205 116 235 150' : 'M175 150 Q205 150 235 150'}
          stroke="#7ecbd9"
          strokeWidth={8}
          fill="none"
          strokeLinecap="round"
          style={{ transition: 'd 900ms ease' }}
        />
      </g>
      {/* paper */}
      <g transform="translate(278 140)" style={hi(item === 4 || done)}>
        <path d={item >= 4 || done ? 'M-16 -10 L0 10 L16 -10 L16 22 L-16 22 Z' : 'M-16 -22 H16 V22 H-16 Z'} fill="#fff" stroke="#9aa4ad" strokeWidth={1.5} style={{ transition: 'd 900ms ease' }} />
      </g>
      <Fade show={item > 0 && item <= 4}>
        <Label x={160} y={34}>
          {
            [
              L('চাপ দিলে কাদামাটি চ্যাপ্টা হয়', 'Pressing flattens the clay'),
              L('টানলে রাবার ব্যান্ড লম্বা হয়', 'Pulling stretches the band'),
              L('বাঁকালে স্কেল বেঁকে যায়', 'Bending curves the ruler'),
              L('ভাঁজ করলে কাগজের আকার বদলায়', 'Folding changes the paper'),
            ][Math.max(0, item - 1)]
          }
        </Label>
      </Fade>
      <Fade show={done}>
        <Label x={160} y={56} color={C.grape}>
          {L('বল প্রয়োগে আকার বদলায়', 'A force can change shape')}
        </Label>
      </Fade>
      <Label x={50} y={192}>
        {L('কাদামাটি', 'Clay')}
      </Label>
      <Label x={125} y={192}>
        {L('রাবার ব্যান্ড', 'Band')}
      </Label>
      <Label x={205} y={192}>
        {L('স্কেল', 'Ruler')}
      </Label>
      <Label x={278} y={192}>
        {L('কাগজ', 'Paper')}
      </Label>
    </g>
  )
}

/** p74: name the force in each picture: push, pull, twist, squeeze (item 1..4). */
export function Forces({ s, L }: SceneProps) {
  const item = n(s, 'item')
  const panel = (i: number, x: number, y: number, body: ReactNode, word: string) => (
    <g style={hi(item === i || item === 0 || item === 5)}>
      <rect x={x} y={y} width={146} height={78} rx={12} fill="#fff" stroke={item === i ? C.grape : '#e2e8f0'} strokeWidth={2.5} style={tr} />
      <g transform={`translate(${x} ${y})`}>{body}</g>
      <Fade show={item >= i}>
        <Label x={x + 112} y={y + 22} color={C.grape}>
          {word}
        </Label>
      </Fade>
    </g>
  )
  return (
    <g>
      <rect width={320} height={200} fill="#f7f5ff" />
      {panel(
        1,
        10,
        12,
        <g>
          <rect x={58} y={36} width={40} height={28} rx={4} fill="#ff8a3d" />
          <circle cx={66} cy={66} r={5} fill="#3a3a48" />
          <circle cx={90} cy={66} r={5} fill="#3a3a48" />
          <path d="M28 54 h26" stroke={C.skin} strokeWidth={6} strokeLinecap="round" />
          <Arrow x1={30} y1={30} x2={56} y2={30} color={C.berry} />
        </g>,
        L('ধাক্কা', 'Push'),
      )}
      {panel(
        2,
        164,
        12,
        <g>
          <path d="M20 54 H80" stroke="#8b6b4a" strokeWidth={3} />
          <rect x={80} y={40} width={30} height={28} rx={4} fill="#c08a52" />
          <path d="M14 54 h10" stroke={C.skin} strokeWidth={6} strokeLinecap="round" />
          <Arrow x1={60} y1={30} x2={24} y2={30} color={C.berry} />
        </g>,
        L('টান', 'Pull'),
      )}
      {panel(
        3,
        10,
        108,
        <g>
          <rect x={46} y={30} width={26} height={40} rx={4} fill="#7ecbd9" />
          <rect x={44} y={22} width={30} height={10} rx={3} fill="#2f7fd0" />
          <path d="M40 18 a20 8 0 1 0 40 0" fill="none" stroke={C.berry} strokeWidth={3} />
        </g>,
        L('মোচড়', 'Twist'),
      )}
      {panel(
        4,
        164,
        108,
        <g>
          <path d="M34 36 q20 -6 40 0 v20 q-20 8 -40 0 Z" fill="#ffcf4a" />
          <Arrow x1={14} y1={46} x2={30} y2={46} color={C.berry} />
          <Arrow x1={96} y1={46} x2={80} y2={46} color={C.berry} />
          <path className="sci-drip" d="M54 62 q-3 6 0 8 q3 -2 0 -8" fill={C.sky} />
        </g>,
        L('চাপ', 'Squeeze'),
      )}
    </g>
  )
}

/** p95: soil and water shaken in a bottle settle in layers. */
export function SoilLayers({ s, L }: SceneProps) {
  const water = on(s, 'water')
  const shake = on(s, 'shake')
  const settle = n(s, 'settle')
  const labels = on(s, 'labels')
  return (
    <g>
      <Bench />
      <Shift rot={shake ? 14 : 0} ox={160} oy={150}>
        <g>
          <rect x={126} y={40} width={68} height={132} rx={14} fill="#eaf6ff" fillOpacity={0.5} stroke={C.glass} strokeWidth={3} />
          <rect x={146} y={26} width={28} height={16} rx={3} fill="#4aa8ff" />
          {/* muddy water while mixed, clear on top once settled */}
          <Fade show={water}>
            <rect x={130} y={62} width={60} height={106} rx={10} fill={settle > 0 ? C.water : '#a8865c'} fillOpacity={settle > 0 ? 0.6 : 0.9} style={tr} />
          </Fade>
          {/* layers: stones at the bottom, then sand, then clay; bits of plants float */}
          <g style={{ ...tr, opacity: settle > 0 || !water ? 1 : 0 }}>
            <rect x={130} y={148} width={60} height={20} rx={8} fill="#7f8b96" />
            {scatter(8, 3, 134, 150, 52, 14).map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={4} fill="#5f6b76" />
            ))}
            <rect x={130} y={134} width={60} height={14} fill="#e0c28a" />
            <rect x={130} y={122} width={60} height={12} fill="#a0703f" />
          </g>
          <Fade show={water && settle > 0}>
            <path d="M138 66 l8 -2 M160 64 l10 2 M176 66 l6 -3" stroke="#6b8e3a" strokeWidth={3} strokeLinecap="round" />
          </Fade>
        </g>
      </Shift>
      <Fade show={labels}>
        <Label x={214} y={68} anchor="start">
          {L('গাছের টুকরো ভাসে', 'Plant bits float')}
        </Label>
        <Label x={214} y={130} anchor="start">
          {L('কাদা', 'Clay')}
        </Label>
        <Label x={214} y={144} anchor="start">
          {L('বালু', 'Sand')}
        </Label>
        <Label x={214} y={162} anchor="start">
          {L('নুড়ি পাথর', 'Small stones')}
        </Label>
      </Fade>
      <Fade show={settle > 0}>
        <Tag text={L('১ ঘণ্টা পর', '1 hour later')} />
      </Fade>
    </g>
  )
}

/** p97: three kinds of soil on white paper, looked at closely (item 1 sand, 2 loam, 3 clay). */
export function SoilKinds({ s, L }: SceneProps) {
  const item = n(s, 'item')
  const kinds = [
    { x: 60, fill: '#e0c28a', dot: '#c9a56b', r: 3, n: 30, name: L('বালু মাটি', 'Sandy soil'), feel: L('খসখসে, দানা বড়', 'Gritty, big grains') },
    { x: 160, fill: '#8a6847', dot: '#6b4f33', r: 2, n: 40, name: L('দোআঁশ মাটি', 'Loam'), feel: L('নরম, মাঝারি দানা', 'Soft, middle grains') },
    { x: 260, fill: '#b56a4a', dot: '#934f34', r: 1.2, n: 60, name: L('এঁটেল মাটি', 'Clay soil'), feel: L('আঠালো, দানা খুব ছোটো', 'Sticky, tiny grains') },
  ]
  return (
    <g>
      <Bench />
      {kinds.map((k, i) => (
        <g key={i} style={hi(item === 0 || item === i + 1 || item === 4)}>
          <rect x={k.x - 44} y={130} width={88} height={40} rx={3} fill="#fff" stroke="#e2e8f0" />
          <ellipse cx={k.x} cy={152} rx={30} ry={12} fill={k.fill} />
          <Label x={k.x} y={190}>
            {k.name}
          </Label>
        </g>
      ))}
      {kinds.map((k, i) => (
        <Fade key={i} show={item === i + 1}>
          <circle cx={k.x} cy={74} r={44} fill="#fff" stroke={C.ink} strokeWidth={4} />
          {scatter(k.n, i + 2, k.x - 30, 44, 60, 60).map(([x, y], j) => (Math.hypot(x - k.x, y - 74) < 40 ? <circle key={j} cx={x} cy={y} r={k.r * 2.2} fill={k.dot} /> : null))}
          <path d={`M${k.x + 30} ${108} l22 22`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <Label x={k.x} y={18}>
            {k.feel}
          </Label>
        </Fade>
      ))}
      <Fade show={item === 4}>
        <Label x={160} y={40}>
          {L('রং, স্পর্শ আর দানার আকার আলাদা', 'Colour, feel and grain size differ')}
        </Label>
      </Fade>
    </g>
  )
}
