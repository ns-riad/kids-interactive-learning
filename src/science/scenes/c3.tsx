import { Arrow, Bench, Fade, Glass, Label, Level, Shift, Sun, Tag, type SceneProps } from './kit'
import { BENCH, C, n, on } from './draw'

/** Class 3, p3: red water climbs the stem to the leaves. */
export function StemWater({ s, L }: SceneProps) {
  const red = on(s, 'red')
  const rise = n(s, 'rise')
  const leaves = n(s, 'leaves')
  const leaf = (x: number, y: number, flip: number, tilt = -12) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${flip} 1) rotate(${tilt})`}>
      {/* Petiole attaching to the stem */}
      <path d="M-2 1 Q4 0 9 0" stroke={C.stem} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      {/* Pointed botanical leaf blade */}
      <path d="M7 0 C15 -14 34 -13 48 0 C34 13 15 14 7 0 Z" fill={C.leaf} stroke="#317b2d" strokeWidth={1.2} />
      {/* Upper half subtle highlight */}
      <path d="M9 -1 C17 -11 33 -10 45 -1 C32 -3 18 -3 9 -1 Z" fill="#6fd665" fillOpacity={0.35} />
      {/* Midrib and curved lateral veins */}
      <path d="M7 0 Q26 -1 45 0 M17 0 Q22 -5 27 -7 M17 0 Q22 5 27 7 M28 0 Q33 -4 37 -5 M28 0 Q33 4 37 5" stroke="#2a6e27" strokeWidth={1.3} strokeLinecap="round" fill="none" />
      <path
        d="M7 0 Q26 -1 45 0 M17 0 Q22 -5 27 -7 M17 0 Q22 5 27 7 M28 0 Q33 -4 37 -5 M28 0 Q33 4 37 5"
        stroke="#d6455d"
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
        style={{ transition: 'opacity 1.2s ease', opacity: leaves }}
      />
    </g>
  )
  return (
    <g>
      <Bench />
      <Fade show={on(s, 'plant')}>
        <rect x={157} y={40} width={6} height={122} rx={3} fill={C.stem} />
        <Level x={158.5} y={42} w={3} h={118} level={rise} fill="#d6455d" rx={1.5} />
        {leaf(163, 52, 1)}
        {leaf(157, 72, -1)}
        {leaf(163, 92, 1)}
        <path d="M160 160 q-10 6 -16 12 M160 160 q2 8 0 14 M160 160 q10 5 16 10" stroke="#b08850" strokeWidth={2} fill="none" />
      </Fade>
      <Glass x={120} y={96} w={80} h={76} level={n(s, 'water') * 0.85} fill={red ? C.red : C.water} />
      <Fade show={red}>
        <Label x={250} y={150}>
          {L('লাল পানি', 'Red water')}
        </Label>
      </Fade>
      <Fade show={leaves > 0}>
        <Label x={238} y={56}>
          {L('লালচে শিরা', 'Reddish veins')}
        </Label>
      </Fade>
      <Fade show={on(s, 'clock')}>
        <Tag text={L('৬-৭ ঘণ্টা পর', '6 to 7 hours later')} />
      </Fade>
    </g>
  )
}

/** Class 3, p44: a solid keeps its shape; water takes the shape of its container. */
export function Shapes({ s, L }: SceneProps) {
  const at = n(s, 'eraser')
  const water = n(s, 'water')
  const pos = [
    [0, 0],
    [-82, -6],
    [62, -4],
  ][at] ?? [0, 0]
  return (
    <g>
      <Bench />
      {/* Bowl, with the water in its shape. */}
      <path d="M46 150 L134 150 Q128 170 90 171 Q52 170 46 150 Z" fill={C.water} style={{ transition: 'opacity 900ms ease', opacity: water === 2 ? 1 : 0 }} />
      <path d="M36 132 L144 132 Q140 172 90 172 Q40 172 36 132 Z" fill="#eaf6ff" fillOpacity={0.35} stroke={C.glass} strokeWidth={2.5} />
      <Label x={90} y={124}>
        {L('বাটি', 'Bowl')}
      </Label>
      <Glass x={210} y={70} w={50} h={102} level={water === 1 ? 0.42 : 0} />
      <Label x={235} y={62}>
        {L('গ্লাস', 'Glass')}
      </Label>
      <Shift x={pos[0]} y={pos[1]}>
        <rect x={150} y={154} width={34} height={18} rx={4} fill="#f4a7b9" />
        <rect x={165} y={154} width={19} height={18} rx={3} fill={C.sky} />
      </Shift>
      <Fade show={at === 0 && water === 0}>
        <Label x={167} y={146}>
          {L('ইরেজার', 'Eraser')}
        </Label>
      </Fade>
      <Fade show={water === 2}>
        <Label x={160} y={110} color={C.sky}>
          {L('একই পানি, নতুন আকৃতি', 'Same water, new shape')}
        </Label>
      </Fade>
    </g>
  )
}

/** Class 3, p51: a magnet picks up iron things only. */
export function Magnet({ s, L }: SceneProps) {
  const xs = [40, 100, 160, 220, 286]
  const at = n(s, 'at', -1)
  const mx = at < 0 ? 160 : xs[at]
  const my = at < 0 ? 34 : at === 4 ? 32 : 92
  const pin = on(s, 'pin')
  const nut = on(s, 'nut')
  const grill = on(s, 'grill')
  return (
    <g>
      <Bench />
      {/* Window grill. */}
      <g stroke="#6b7680" strokeWidth={4} strokeLinecap="round">
        <line x1={262} y1={60} x2={310} y2={60} />
        {[268, 280, 292, 304].map((x) => (
          <line key={x} x1={x} y1={60} x2={x} y2={BENCH} />
        ))}
      </g>
      <Fade show={!pin}>
        <path d="M24 164 L56 164 M24 160 L52 160 Q58 162 52 164" stroke="#8b97a3" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      </Fade>
      <rect x={84} y={150} width={32} height={22} fill="#fff" stroke="#c9c2b8" />
      <path d="M146 140 L174 140 L171 172 L149 172 Z M174 148 q12 2 0 16" fill="#7fc8a9" stroke="#5aa587" strokeWidth={2} />
      <Fade show={!nut}>
        <polygon points="210,160 215,152 225,152 230,160 225,168 215,168" fill="#8b97a3" />
        <circle cx={220} cy={160} r={3.5} fill="#f3dcc0" />
      </Fade>
      <Label x={40} y={192}>
        {L('পিন', 'Pin')}
      </Label>
      <Label x={100} y={192}>
        {L('কাগজ', 'Paper')}
      </Label>
      <Label x={160} y={192}>
        {L('প্লাস্টিক', 'Plastic')}
      </Label>
      <Label x={220} y={192}>
        {L('লোহার নাট', 'Iron nut')}
      </Label>
      <Label x={286} y={192}>
        {L('গ্রিল', 'Grill')}
      </Label>
      <Shift x={mx} y={my}>
        <path d="M-22 30 L-22 4 A22 22 0 0 1 22 4 L22 30 L10 30 L10 4 A10 10 0 0 0 -10 4 L-10 30 Z" fill={C.berry} />
        <rect x={-22} y={24} width={12} height={8} fill="#c7ced6" />
        <rect x={10} y={24} width={12} height={8} fill="#c7ced6" />
        <Fade show={pin}>
          <path d="M-20 34 L-20 58 M-16 34 L-16 54 Q-18 60 -20 58" stroke="#8b97a3" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </Fade>
        <Fade show={nut}>
          <polygon points="6,40 11,32 21,32 26,40 21,48 11,48" fill="#8b97a3" />
          <circle cx={16} cy={40} r={3.5} fill="#f3dcc0" />
        </Fade>
      </Shift>
      <Fade show={grill}>
        <g stroke={C.berry} strokeWidth={2} strokeLinecap="round">
          <line x1={264} y1={56} x2={256} y2={50} />
          <line x1={308} y1={56} x2={316} y2={50} />
        </g>
        <Label x={286} y={132} color={C.berry}>
          {L('গ্রিলে আটকে গেছে!', 'Sticks to grill!')}
        </Label>
      </Fade>
    </g>
  )
}

/** Class 3, p72: air in a closed syringe squeezes, then springs back. */
export function Syringe({ s, L }: SceneProps) {
  const push = n(s, 'push')
  const travel = 130
  const px = 210 - push * travel
  return (
    <g>
      <Bench />
      <rect x={60} y={88} width={160} height={34} rx={5} fill="#eaf6ff" fillOpacity={0.5} stroke={C.glass} strokeWidth={2.5} />
      <rect x={44} y={99} width={16} height={12} rx={2} fill="#eaf6ff" stroke={C.glass} strokeWidth={2} />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={76 + i * 16} y1={88} x2={76 + i * 16} y2={i % 2 ? 94 : 98} stroke={C.glass} strokeWidth={1.5} />
      ))}
      {/* Air: dots that squeeze with the piston. */}
      <g style={{ transition: 'transform 900ms ease', transform: `scaleX(${(px - 62) / (210 - 62)})`, transformBox: 'view-box', transformOrigin: '62px 105px' }}>
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={70 + (i % 7) * 20} cy={i < 7 ? 98 : 112} r={2.5} fill={C.sky} />
        ))}
      </g>
      <Label x={140} y={80} color={C.sky}>
        {L('বাতাস', 'Air')}
      </Label>
      <Shift x={-push * travel}>
        <rect x={208} y={90} width={8} height={30} rx={2} fill="#5c6670" />
        <rect x={216} y={101} width={84} height={8} fill="#9aa4ad" />
        <rect x={298} y={88} width={8} height={34} rx={3} fill="#5c6670" />
        <Fade show={on(s, 'force')}>
          <Arrow x1={318} y1={105} x2={300} y2={105} />
        </Fade>
      </Shift>
      <Fade show={on(s, 'finger')}>
        <rect x={24} y={92} width={28} height={26} rx={12} fill={C.skin} />
        <Label x={36} y={140}>
          {L('আঙুল', 'Finger')}
        </Label>
      </Fade>
      <Fade show={on(s, 'out')}>
        {[0, 1, 2].map((i) => (
          <circle key={i} className="sci-puff" style={{ animationDelay: `${i * 0.35}s` }} cx={36} cy={105} r={4} fill={C.sky} />
        ))}
      </Fade>
    </g>
  )
}

/** Class 3, p98: water runs through sandy soil fastest and stays in clay. */
export function SoilWater({ s, L }: SceneProps) {
  const soils = [
    { key: 'sand', x: 64, color: '#e8cf8a', name: L('বেলে', 'Sandy') },
    { key: 'loam', x: 160, color: '#9b6b3f', name: L('দোআঁশ', 'Loam') },
    { key: 'clay', x: 256, color: '#b5533c', name: L('এঁটেল', 'Clay') },
  ]
  return (
    <g>
      <Bench />
      {soils.map(({ key, x, color, name }) => {
        const level = n(s, key)
        return (
          <g key={key}>
            <Glass x={x - 26} y={118} w={52} h={54} level={level} />
            <path d={`M${x - 32} 42 L${x + 32} 42 L${x + 8} 104 L${x + 8} 116 L${x - 8} 116 L${x - 8} 104 Z`} fill="#eaf6ff" fillOpacity={0.4} stroke={C.glass} strokeWidth={2} />
            <rect x={x - 10} y={110} width={20} height={6} fill="#fff" stroke="#c9c2b8" />
            <Fade show={on(s, 'soil')}>
              <path d={`M${x - 24} 62 L${x + 24} 62 L${x + 8} 104 L${x - 8} 104 Z`} fill={color} />
            </Fade>
            <Fade show={on(s, 'pour') || on(s, 'wet') ? 1 : 0}>
              <path d={`M${x - 28} 52 L${x + 28} 52 L${x + 24} 62 L${x - 24} 62 Z`} fill={C.water} />
            </Fade>
            <Fade show={level > 0 && level < 0.8 ? 1 : 0}>
              <circle className="sci-drip" cx={x} cy={120} r={2.5} fill={C.sky} />
            </Fade>
            <Label x={x} y={194}>
              {name}
            </Label>
          </g>
        )
      })}
    </g>
  )
}

/** Class 3, p116: the shadow of a stick through the day. */
export function Shadow({ s, L }: SceneProps) {
  const sun = n(s, 'sun', -1)
  const pos = [
    [292, 118],
    [160, 28],
    [28, 118],
  ][sun] ?? [292, 118]
  const k = [-1.15, 0.12, 1.15][sun] ?? 0.001
  const time = [L('সকাল ৯টা', '9 am'), L('দুপুর ১২টা', '12 noon'), L('বিকেল ৩টা', '3 pm')][sun]
  return (
    <g>
      <rect x={0} y={0} width={320} height={160} fill="#eaf6ff" />
      <rect x={0} y={160} width={320} height={40} fill="#cfe8b5" />
      <g style={{ transition: 'transform 900ms ease', transform: `scaleX(${k})`, transformBox: 'view-box', transformOrigin: '160px 160px' }}>
        <path d="M160 157 L260 157 L260 163 L160 163 Z" fill="#45523a" fillOpacity={0.55} />
        <Fade show={on(s, 'tape')}>
          <rect x={160} y={166} width={100} height={6} fill={C.sun} />
        </Fade>
      </g>
      <rect x={157} y={88} width={6} height={74} rx={2} fill="#8a5a2b" />
      <Fade show={sun >= 0}>
        <Shift x={pos[0]} y={pos[1]}>
          <Sun r={14} />
        </Shift>
        <Tag text={time ?? ''} x={120} />
      </Fade>
      <Label x={24} y={192} anchor="start">
        {L('পশ্চিম', 'West')}
      </Label>
      <Label x={296} y={192} anchor="end">
        {L('পূর্ব', 'East')}
      </Label>
      <Fade show={sun === 1}>
        <Label x={196} y={150}>
          {L('সবচেয়ে ছোটো', 'Shortest')}
        </Label>
      </Fade>
      <Fade show={sun === 0 || sun === 2}>
        <Label x={sun === 2 ? 230 : 90} y={150}>
          {L('লম্বা ছায়া', 'Long shadow')}
        </Label>
      </Fade>
    </g>
  )
}
