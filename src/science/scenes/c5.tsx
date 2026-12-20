import { Arrow, Bench, Fade, Label, Shift, Sun, Wisps, type SceneProps } from './kit'
import { BENCH, C, n, on, scatter, tr } from './draw'

const SAND = scatter(70, 7, 28, 150, 114, 14)
const IRON = scatter(36, 19, 30, 150, 110, 14)
const BEARD = scatter(22, 31, -22, 16, 44, 14)
const DROPPED = scatter(36, 43, 196, 150, 96, 14)

/** Class 5, p44: a magnet pulls the iron filings out of sand. */
export function MagnetSeparate({ s, L }: SceneProps) {
  const at = n(s, 'magnet')
  const pos = [
    [85, 50],
    [85, 120],
    [85, 62],
    [244, 74],
  ][at] ?? [85, 50]
  const pulled = n(s, 'pulled')
  return (
    <g>
      <Bench />
      <rect x={20} y={146} width={130} height={24} rx={2} fill="#fff" stroke="#e2d9cc" />
      <rect x={186} y={146} width={116} height={24} rx={2} fill="#fff" stroke="#e2d9cc" />
      {SAND.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.8} fill="#d9b86a" />
      ))}
      <g style={{ ...tr, opacity: 1 - pulled }}>
        {IRON.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={1.8} fill="#2f3439" />
        ))}
      </g>
      <g style={{ ...tr, opacity: n(s, 'dropped') }}>
        {DROPPED.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={1.8} fill="#2f3439" />
        ))}
      </g>
      <Shift x={pos[0]} y={pos[1]}>
        <rect x={-28} y={-30} width={56} height={46} rx={10} fill="#fff" fillOpacity={0.35} stroke="#b9c4ce" strokeDasharray="3 3" />
        <rect x={-22} y={-26} width={22} height={36} fill={C.berry} />
        <rect x={0} y={-26} width={22} height={36} fill={C.sky} />
        <Fade show={at === 2}>
          {BEARD.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.8} fill="#2f3439" />
          ))}
        </Fade>
      </Shift>
      <Label x={85} y={192}>
        {L('বালু + লোহা', 'Sand + iron')}
      </Label>
      <Label x={244} y={192}>
        {L('লোহার গুঁড়া', 'Iron filings')}
      </Label>
    </g>
  )
}

/** Class 5, p51: a torch cell lights a bulb only through a complete path. */
export function Bulb({ s, L }: SceneProps) {
  const lit = on(s, 'lit')
  const wire = (show: boolean, d: string, color: string) => <path d={d} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" style={{ ...tr, opacity: show ? 1 : 0 }} />
  return (
    <g>
      <Bench />
      {/* Cell: minus end left, plus end right. */}
      <rect x={44} y={128} width={96} height={34} rx={6} fill={C.leaf} />
      <rect x={120} y={128} width={20} height={34} rx={4} fill="#c98a2e" />
      <rect x={140} y={138} width={6} height={14} rx={2} fill="#9aa4ad" />
      <Label x={84} y={150} color="#fff" halo={false}>
        {L('ব্যাটারি', 'Cell')}
      </Label>
      {/* Bulb. */}
      <circle cx={232} cy={64} r={40} fill={C.sun} style={{ ...tr, opacity: lit ? 0.35 : 0 }} />
      <circle cx={232} cy={64} r={22} fill={lit ? '#fff3b0' : '#f4f8fb'} stroke={C.glass} strokeWidth={2.5} style={tr} />
      <path d="M224 76 L228 60 L232 70 L236 60 L240 76" fill="none" stroke={lit ? '#ff8a3d' : '#9aa4ad'} strokeWidth={2} style={tr} />
      <rect x={222} y={86} width={20} height={18} fill="#b9c4ce" />
      {[90, 96, 102].map((y) => (
        <line key={y} x1={222} y1={y} x2={242} y2={y} stroke="#8b97a3" />
      ))}
      <circle cx={232} cy={108} r={4} fill="#5c6670" />
      {/* Wires: loose ends, or joined to the bulb's tip and side. */}
      {wire(on(s, 'w1') && !on(s, 'b1'), 'M146 145 C 180 150, 190 140, 196 128', C.berry)}
      {wire(on(s, 'b1'), 'M146 145 C 200 150, 232 140, 232 112', C.berry)}
      {wire(on(s, 'w2') && !on(s, 'b2'), 'M44 145 C 20 145, 20 60, 140 40', C.ink)}
      {wire(on(s, 'b2'), 'M44 145 C 18 145, 18 22, 160 22 C 258 22, 272 78, 242 96', C.ink)}
      <Fade show={lit}>
        <path className="sci-flow" d="M146 145 C 200 150, 232 140, 232 112" fill="none" stroke="#fff" strokeWidth={1.5} strokeDasharray="4 8" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = -Math.PI / 2 + (i - 2.5) * 0.5
          return <line key={i} x1={232 + Math.cos(a) * 28} y1={64 + Math.sin(a) * 28} x2={232 + Math.cos(a) * 38} y2={64 + Math.sin(a) * 38} stroke="#f5a623" strokeWidth={3} strokeLinecap="round" />
        })}
      </Fade>
      <Fade show={on(s, 'warm')}>
        <Wisps x={232} y={36} color={C.berry} n={3} spread={10} />
        <Label x={280} y={40}>
          {L('গরম', 'Warm')}
        </Label>
      </Fade>
      <Fade show={on(s, 'chain')}>
        <Label x={160} y={192} color={C.grape}>
          {L('রাসায়নিক → বিদ্যুৎ → আলো ও তাপ', 'Chemical → electrical → light and heat')}
        </Label>
      </Fade>
    </g>
  )
}

/** Class 5, p52: heat climbs a metal spoon and melts the wax at the top. */
export function Conduction({ s, L }: SceneProps) {
  const heat = n(s, 'heat')
  const melt = on(s, 'melt')
  const spoonHandle = 'M116 146 L254 58'
  return (
    <g>
      <Bench />
      <defs>
        <linearGradient id="sci-spoon-metal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e6edf4" />
          <stop offset="50%" stopColor="#b0becb" />
          <stop offset="100%" stopColor="#7f8d9b" />
        </linearGradient>
      </defs>
      <path d="M150 128 q22 4 18 22 q-4 14 -18 14" fill="none" stroke="#e7d7c4" strokeWidth={7} />
      <path d="M60 116 L150 116 L144 172 L66 172 Z" fill="#fff" stroke="#e7d7c4" strokeWidth={2.5} />
      <path d="M64 130 L146 130 L144 170 L66 170 Z" fill={C.water} style={{ ...tr, opacity: on(s, 'water') ? 0.72 : 0 }} />
      <Fade show={on(s, 'water')}>
        <Wisps x={104} y={112} color="#e7c3b3" />
        <Label x={104} y={192}>
          {L('গরম পানি', 'Hot water')}
        </Label>
      </Fade>
      <Shift x={on(s, 'spoonIn') ? 0 : 48} y={on(s, 'spoonIn') ? 0 : -28}>
        {/* Metal spoon bowl + tapered neck + widened handle */}
        <g transform="translate(100 156) rotate(-32)">
          <ellipse cx={-6} cy={0} rx={16} ry={9.5} fill="url(#sci-spoon-metal)" stroke="#6d7b88" strokeWidth={1.5} />
          <ellipse cx={-7} cy={-1} rx={11} ry={5.5} fill="#95a4b3" fillOpacity={0.55} />
          <path d="M9 -2.8 L142 -5.5 Q150 -5.5 150 0 Q150 5.5 142 5.5 L9 2.8 Z" fill="url(#sci-spoon-metal)" stroke="#6d7b88" strokeWidth={1.3} />
          <line x1={16} y1={-1.5} x2={140} y2={-2.5} stroke="#ffffff" strokeOpacity={0.65} strokeWidth={1.4} strokeLinecap="round" />
        </g>
        {/* Heat travelling along the spoon handle */}
        <path d={spoonHandle} pathLength={1} stroke="#ff6b2b" strokeWidth={6} strokeOpacity={0.75} strokeLinecap="round" style={{ ...tr, strokeDasharray: `${heat} 1` }} />
        {/* Wax / candle-wax piece on top of the spoon handle */}
        <Shift x={melt ? -8 : 0} y={melt ? 8 : 0}>
          <path
            d={melt ? 'M246 56 Q254 50 264 56 Q258 61 246 58 Z' : 'M247 55 L249 43 Q255 41 261 43 L263 55 Q255 58 247 55 Z'}
            fill="#fff5cc"
            stroke="#d8be6b"
            strokeWidth={1.4}
            style={tr}
          />
          {!melt && <ellipse cx={255} cy={43} rx={6} ry={2.2} fill="#fffbea" stroke="#d8be6b" strokeWidth={1} />}
        </Shift>
        <Fade show={melt}>
          <circle className="sci-drip" cx={244} cy={70} r={3} fill="#fff5cc" stroke="#d8be6b" />
        </Fade>
      </Shift>
      <Label x={274} y={42}>
        {L('মোম', 'Wax')}
      </Label>
      <Fade show={heat > 0.3}>
        <Arrow x1={160} y1={92} x2={214} y2={56} color="#ff7a3d" />
        <Label x={176} y={64}>
          {L('তাপ', 'Heat')}
        </Label>
      </Fade>
    </g>
  )
}

/** Class 5, p56: light passes through three holes only when they are in one straight line. */
export function LightLine({ s, L }: SceneProps) {
  const shift = n(s, 'shift')
  const card = (x: number) => (
    <g>
      <rect x={x} y={64} width={8} height={38} fill="#f3e2c7" stroke="#c9b08a" />
      <rect x={x} y={114} width={8} height={46} fill="#f3e2c7" stroke="#c9b08a" />
    </g>
  )
  return (
    <g>
      <Bench />
      {/* Candle with wax drip and two-layer flame */}
      <rect x={27} y={120} width={16} height={52} rx={3} fill="#fff4db" stroke="#dfc696" strokeWidth={1.4} />
      <path d="M29 124 q3 7 6 2 q2 10 5 3" fill="#fff9ea" stroke="#dfc696" strokeWidth={0.9} />
      <line x1={35} y1={120} x2={35} y2={114} stroke={C.ink} strokeWidth={1.6} />
      <ellipse className="sci-flicker" cx={35} cy={105} rx={6.5} ry={11} fill="#ff9f2e" />
      <ellipse cx={35} cy={107} rx={3.2} ry={5.5} fill="#fff5b8" />
      <Fade show={on(s, 'ray')}>
        <line x1={42} y1={108} x2={170} y2={108} stroke={C.sun} strokeWidth={4} strokeLinecap="round" />
        <line x1={170} y1={108} x2={284} y2={108} stroke={C.sun} strokeWidth={4} strokeLinecap="round" style={{ ...tr, opacity: 1 - shift }} />
      </Fade>
      <Fade show={on(s, 'cards')}>
        {card(110)}
        <Shift y={shift * -24}>{card(170)}</Shift>
        {card(230)}
      </Fade>
      <Fade show={on(s, 'eye')}>
        {/* Side-view profile of a person looking left through the holes */}
        <g>
          {/* Face profile facing left */}
          <path
            d="M320 74 L302 74 Q292 78 291 92 L291 99 L280 112 Q278 115 283 116 L289 116 L287 123 Q289 126 286 129 L289 132 Q288 142 299 144 L308 144 L308 160 L320 160 Z"
            fill={C.skin}
            stroke="#c9936b"
            strokeWidth={1.4}
          />
          {/* Hair on top and back of head */}
          <path d="M320 70 Q302 68 293 78 Q296 86 306 86 Q310 96 312 114 L320 114 Z" fill="#3a251c" />
          {/* Side-view eye looking left at y=108 */}
          <path d="M291 102 L299 108 L291 114" fill="#ffffff" stroke={C.ink} strokeWidth={1.4} strokeLinejoin="round" />
          <line x1={291} y1={102} x2={291} y2={114} stroke={C.ink} strokeWidth={1.4} />
          <ellipse cx={292.5} cy={108} rx={2.2} ry={3.8} fill={C.ink} />
          <circle cx={291.8} cy={106.8} r={0.8} fill="#ffffff" />
        </g>
      </Fade>
      <Fade show={on(s, 'ray') && shift === 0}>
        <Label x={200} y={52}>
          {L('একই সরলরেখায়', 'In one straight line')}
        </Label>
      </Fade>
      <Fade show={shift > 0}>
        <Label x={250} y={52} color={C.berry}>
          {L('শিখা দেখা যায় না', 'No flame seen')}
        </Label>
      </Fade>
    </g>
  )
}

/** Class 5, p67: a ruler on a pencil lifts a stone; moving the pencil changes the push needed. */
export function Lever({ s, L }: SceneProps) {
  const px = 40 + n(s, 'pivot', 0.5) * 240
  const press = on(s, 'press')
  const effort = n(s, 'effort')
  // The pushed end comes down until it rests on the bench.
  const tilt = (Math.asin(Math.min(1, (BENCH - 3 - 147) / (280 - px))) * 180) / Math.PI
  return (
    <g>
      <Bench />
      <Shift x={px - 160}>
        <polygon points="160,150 169,155 169,166 160,171 151,166 151,155" fill={C.sun} stroke="#d9a400" />
        <circle cx={160} cy={160.5} r={3} fill="#3a2a1a" />
        <Label x={160} y={192}>
          {L('ভিত্তি', 'Pivot')}
        </Label>
      </Shift>
      <Fade show={on(s, 'ruler')}>
        <g style={{ ...tr, transform: `rotate(${press ? tilt : 0}deg)`, transformBox: 'view-box', transformOrigin: `${px}px 147px` }}>
          <rect x={40} y={143} width={240} height={7} rx={2} fill="#bfe0ff" stroke="#7aa7c7" />
          <Fade show={on(s, 'stone')}>
            <path d="M44 143 q2 -16 16 -18 q14 0 16 18 Z" fill="#8b97a3" />
            <Label x={60} y={118}>
              {L('ভার', 'Load')}
            </Label>
          </Fade>
          <Fade show={press}>
            <g style={{ ...tr, transform: `scaleY(${0.5 + effort * 0.5})`, transformBox: 'view-box', transformOrigin: '268px 140px' }}>
              <Arrow x1={268} y1={96} x2={268} y2={140} color={C.berry} width={2 + effort * 1.5} />
            </g>
            <Label x={268} y={84}>
              {L('বল', 'Effort')}
            </Label>
          </Fade>
        </g>
      </Fade>
    </g>
  )
}

/** Class 5, p109: ice under a glass melts first in the sunshine. */
export function Greenhouse({ s, L }: SceneProps) {
  const cubes = (x: number, melt: number) => (
    <g>
      <ellipse cx={x} cy={164} rx={54} ry={8} fill="#fff" stroke="#e2d9cc" strokeWidth={2} />
      <ellipse cx={x} cy={162} rx={40} ry={5} fill={C.water} style={{ ...tr, transform: `scale(${Math.max(0.0001, melt)})`, transformBox: 'fill-box', transformOrigin: '50% 50%' }} />
      <g style={{ ...tr, transform: `scale(${Math.max(0.0001, 1 - melt)})`, transformBox: 'view-box', transformOrigin: `${x}px 160px` }}>
        {[-20, 0, 20].map((d) => (
          <rect key={d} x={x + d - 8} y={142} width={16} height={16} rx={3} fill="#d8f0ff" stroke="#9fd3ff" />
        ))}
      </g>
    </g>
  )
  return (
    <g>
      <Bench />
      <Fade show={on(s, 'sun')}>
        <Shift x={160} y={30}>
          <Sun r={14} />
        </Shift>
        {[80, 236].map((x) => (
          <line key={x} x1={160} y1={52} x2={x} y2={104} stroke={C.sun} strokeWidth={2} strokeDasharray="5 5" />
        ))}
      </Fade>
      {cubes(84, n(s, 'a'))}
      {cubes(236, n(s, 'b'))}
      <Fade show={on(s, 'glass')}>
        <path d="M44 160 L50 96 Q50 90 56 90 L112 90 Q118 90 118 96 L124 160" fill="#eaf6ff" fillOpacity={0.35} stroke={C.glass} strokeWidth={2.5} />
      </Fade>
      <Fade show={on(s, 'trap')}>
        <path d="M64 130 q6 -8 12 0 t12 0 t12 0" fill="none" stroke={C.berry} strokeWidth={2} />
        <path d="M64 114 q6 -8 12 0 t12 0 t12 0" fill="none" stroke={C.berry} strokeWidth={2} />
        <Label x={84} y={84} color={C.berry}>
          {L('তাপ আটকে আছে', 'Heat trapped')}
        </Label>
      </Fade>
      <Label x={84} y={192}>
        {L('কাচে ঢাকা', 'Under glass')}
      </Label>
      <Label x={236} y={192}>
        {L('খোলা', 'Open')}
      </Label>
    </g>
  )
}
