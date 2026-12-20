import { Bench, Fade, Glass, Label, Shift, Sun, Tag, Wisps, type SceneProps } from './kit'
import { C, n, on, tr } from './draw'

/** Class 4, p1: three seeds; only the one with water and air sprouts. */
export function Germination({ s, L, N }: SceneProps) {
  const sprout = n(s, 'sprout')
  const root = Math.min(1, sprout * 2.5)
  const shoot = Math.max(0, (sprout - 0.4) / 0.6)
  const day = n(s, 'day')
  const water = on(s, 'water')
  const seed = (cy: number, swell = 1) => (
    <ellipse cx={168} cy={cy} rx={9} ry={7} fill="#e6c27a" stroke="#b8924a" strokeWidth={1.5} style={{ ...tr, transform: `scale(${swell})`, transformBox: 'fill-box', transformOrigin: '50% 50%' }} />
  )
  return (
    <g>
      <Bench />
      <Fade show={day > 0}>
        <Shift x={36} y={34}>
          <Sun r={12} />
        </Shift>
        <Tag text={L(`দিন ${N(day)}`, `Day ${day}`)} />
      </Fade>
      <Glass x={110} y={58} w={100} h={114} level={water ? 0.48 : 0} />
      <rect x={157} y={40} width={5} height={128} rx={2} fill="#a87b4f" />
      {seed(84)}
      <g style={{ ...tr, transform: `scaleY(${root})`, transformBox: 'view-box', transformOrigin: '170px 126px' }}>
        <path d="M170 126 q4 14 0 30 M170 140 q8 4 10 10" stroke="#e8dcc0" strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>
      <g style={{ ...tr, transform: `scaleY(${shoot})`, transformBox: 'view-box', transformOrigin: '168px 114px' }}>
        <path d="M168 114 L168 88" stroke={C.stem} strokeWidth={3.5} strokeLinecap="round" />
        <ellipse cx={176} cy={90} rx={8} ry={4} fill={C.leaf} />
        <ellipse cx={160} cy={92} rx={8} ry={4} fill={C.leaf} />
      </g>
      {seed(120, 1 + sprout * 0.25)}
      {seed(156)}
      <Fade show={water}>
        <Label x={104} y={88} anchor="end">
          {L('শুকনো', 'Dry')}
        </Label>
        <Label x={104} y={124} anchor="end">
          {L('পানি ও বাতাস', 'Water + air')}
        </Label>
        <Label x={104} y={160} anchor="end">
          {L('পানির নিচে', 'Under water')}
        </Label>
      </Fade>
    </g>
  )
}

/** Class 4, p39: a ruler balance tips towards the balloon full of air. */
export function AirWeight({ s, L }: SceneProps) {
  const a = n(s, 'a')
  const balloon = (x: number, size: number, fill: string) => (
    <g>
      <line x1={x} y1={62} x2={x} y2={92} stroke={C.ink} strokeWidth={1.2} />
      <g style={{ ...tr, transform: `scale(${0.28 + size * 0.72})`, transformBox: 'view-box', transformOrigin: `${x}px 92px` }}>
        <ellipse cx={x} cy={122} rx={22} ry={28} fill={fill} />
        <polygon points={`${x - 4},94 ${x + 4},94 ${x},90`} fill={fill} />
        <ellipse cx={x - 8} cy={112} rx={4} ry={8} fill="#fff" fillOpacity={0.45} />
      </g>
    </g>
  )
  return (
    <g>
      <Bench />
      <rect x={278} y={26} width={8} height={146} fill="#a87b4f" />
      <rect x={160} y={22} width={126} height={8} rx={3} fill="#a87b4f" />
      <line x1={164} y1={30} x2={164} y2={58} stroke={C.ink} strokeWidth={1.5} />
      <Shift rot={-11 * n(s, 'tilt')} ox={164} oy={61}>
        <rect x={54} y={57} width={220} height={8} rx={2} fill={C.sun} stroke="#d9a400" />
        {Array.from({ length: 21 }, (_, i) => (
          <line key={i} x1={58 + i * 10.5} y1={57} x2={58 + i * 10.5} y2={i % 5 ? 60 : 62} stroke="#9c7a00" strokeWidth={1} />
        ))}
        <Fade show={on(s, 'balloons')}>
          {balloon(66, a, C.berry)}
          {balloon(262, n(s, 'b'), C.sky)}
        </Fade>
      </Shift>
      <Fade show={a > 0}>
        <Label x={100} y={150} anchor="start">
          {L('বাতাসভরা', 'Full of air')}
        </Label>
      </Fade>
    </g>
  )
}

/** Class 4, p47: the nail in wet tissue rusts; the oiled one does not. */
export function Rust({ s, L, N }: SceneProps) {
  const day = n(s, 'day')
  const nail = (y: number) => (
    <g>
      <rect x={70} y={y - 10} width={8} height={20} rx={2} fill={C.metal} />
      <rect x={78} y={y - 4} width={150} height={8} fill={C.metal} />
      <polygon points={`228,${y - 4} 250,${y} 228,${y + 4}`} fill={C.metal} />
      <line x1={80} y1={y - 2} x2={226} y2={y - 2} stroke="#fff" strokeOpacity={0.6} strokeWidth={1.5} />
    </g>
  )
  return (
    <g>
      <Bench />
      {nail(80)}
      <g style={{ ...tr, opacity: n(s, 'rust') }}>
        <rect x={70} y={70} width={8} height={20} rx={2} fill="#a0522d" />
        <rect x={78} y={76} width={150} height={8} fill="#a0522d" />
        <polygon points="228,76 250,80 228,84" fill="#a0522d" />
        {[92, 118, 140, 166, 190, 210].map((x) => (
          <circle key={x} cx={x} cy={80 + ((x / 7) % 3) - 1} r={2.4} fill="#7a3416" />
        ))}
      </g>
      <Fade show={on(s, 'wrap')}>
        <rect x={62} y={64} width={196} height={32} rx={14} fill="#fff" stroke="#cfe2f3" strokeWidth={2} />
        {[86, 120, 154, 188, 222].map((x) => (
          <circle key={x} cx={x} cy={80} r={3} fill={C.sky} fillOpacity={0.6} />
        ))}
      </Fade>
      {nail(140)}
      <Fade show={on(s, 'oil')}>
        <rect x={68} y={128} width={186} height={24} rx={11} fill="#ffd96b" fillOpacity={0.35} stroke="#e8b923" strokeWidth={1.5} />
      </Fade>
      <Label x={160} y={52}>
        {L('ভেজা টিস্যুতে', 'In wet tissue')}
      </Label>
      <Label x={160} y={116}>
        {L('তেল মাখানো', 'Coated in oil')}
      </Label>
      <Fade show={n(s, 'rust') > 0.5}>
        <Label x={258} y={84} anchor="start" color="#a0522d">
          {L('মরিচা', 'Rust')}
        </Label>
      </Fade>
      <Fade show={day > 0}>
        <Tag text={L(`দিন ${N(day)}`, `Day ${day}`)} />
      </Fade>
    </g>
  )
}

/** Class 4, p96: Sun, Earth and Moon, with the Moon as seen from Earth. */
export function MoonPhases({ s, L }: SceneProps) {
  const pos = n(s, 'pos')
  const lit = on(s, 'lit')
  const angle = pos * 90
  const ex = 176
  const ey = 104
  const er = 22
  // The lit half of the Moon, as seen from Earth, aligned to the preview circle (cx=290, cy=32, r=16).
  const views = [
    '',
    'M290 16 A16 16 0 0 1 290 48 Z',
    'M290 16 A16 16 0 0 1 290 48 A16 16 0 0 1 290 16 Z',
    'M290 16 A16 16 0 0 0 290 48 Z',
  ]
  return (
    <g>
      <defs>
        <radialGradient id="sci-sun-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff4b8" />
          <stop offset="65%" stopColor="#ffcf4a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </radialGradient>
        <radialGradient id="sci-earth-ocean" cx="30%" cy="35%" r="72%">
          <stop offset="0%" stopColor="#66c7ff" />
          <stop offset="52%" stopColor="#1e74c4" />
          <stop offset="100%" stopColor="#0a2952" />
        </radialGradient>
        <linearGradient id="sci-earth-night" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#061229" stopOpacity={0} />
          <stop offset="48%" stopColor="#061229" stopOpacity={0.08} />
          <stop offset="68%" stopColor="#061229" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#040b1a" stopOpacity={0.85} />
        </linearGradient>
        <clipPath id="sci-earth-clip">
          <circle cx={ex} cy={ey} r={er} />
        </clipPath>
      </defs>
      <rect x={0} y={0} width={320} height={200} fill="#181f3d" />
      {[
        [68, 22],
        [102, 40],
        [136, 18],
        [232, 24],
        [258, 174],
        [92, 168],
        [224, 158],
        [142, 182],
      ].map(([sx, sy], i) => (
        <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 1.2 : 0.9} fill="#dce6ff" opacity={0.65} />
      ))}
      <circle cx={-8} cy={104} r={44} fill="url(#sci-sun-glow)" />
      {[70, 104, 138].map((y) => (
        <line key={y} x1={40} y1={y} x2={70} y2={y} stroke={C.sun} strokeWidth={2} strokeDasharray="4 4" />
      ))}
      <Label x={22} y={176} color="#ffe599" halo={false}>
        {L('সূর্য', 'Sun')}
      </Label>
      <circle cx={ex} cy={ey} r={70} fill="none" stroke="#8790c0" strokeOpacity={0.7} strokeDasharray="3 5" />
      {/* 3D shaded Earth with continents, clouds, atmosphere rim, and day/night terminator */}
      <circle cx={ex} cy={ey} r={er + 2.5} fill="#70c4ff" fillOpacity={0.18} />
      <circle cx={ex} cy={ey} r={er} fill="url(#sci-earth-ocean)" />
      <g clipPath="url(#sci-earth-clip)">
        <path
          d={`M${ex - 16} ${ey - 15} q10 -2 12 7 q3 8 -4 12 q-8 3 -11 -4 q-3 -8 3 -15 Z M${ex + 2} ${ey - 12} q11 1 14 9 q2 6 -6 9 q-7 2 -10 -5 q-2 -8 2 -13 Z M${ex + 4} ${ey + 6} q9 -2 11 7 q-3 9 -10 8 q-5 -4 -1 -15 Z`}
          fill="#49ad68"
        />
        <path d={`M${ex - 12} ${ey - 7} q12 -3 20 1 M${ex - 6} ${ey + 9} q14 -2 22 2`} stroke="#ffffff" strokeWidth={2.5} strokeOpacity={0.45} strokeLinecap="round" fill="none" />
        <circle cx={ex} cy={ey} r={er} fill="url(#sci-earth-night)" />
      </g>
      <circle cx={ex} cy={ey} r={er} fill="none" stroke="#8cd4ff" strokeOpacity={0.45} strokeWidth={1} />
      <Label x={ex} y={ey + 36} color="#dbeafe" halo={false}>
        {L('পৃথিবী', 'Earth')}
      </Label>
      <Shift rot={angle} ox={ex} oy={ey}>
        <Shift rot={-angle} ox={ex - 70} oy={ey}>
          <circle cx={ex - 70} cy={ey} r={10} fill="#5b6078" stroke="#9aa3c7" strokeWidth={0.8} />
          <path d={`M${ex - 70} ${ey - 10} A10 10 0 0 0 ${ex - 70} ${ey + 10} Z`} fill="#f4f1de" style={{ ...tr, opacity: lit ? 1 : 0 }} />
          <circle cx={ex - 73} cy={ey - 3} r={1.6} fill="#b8b5a4" opacity={lit ? 0.55 : 0} />
          <circle cx={ex - 67} cy={ey + 4} r={1.3} fill="#464b61" opacity={0.45} />
        </Shift>
      </Shift>
      <Fade show={on(s, 'view')}>
        <rect x={256} y={8} width={60} height={80} rx={10} fill="#252d57" stroke="#8790c0" strokeOpacity={0.5} />
        <circle cx={290} cy={32} r={16} fill="#4a5068" stroke="#8790c0" />
        {views.map((d, i) => (d ? <path key={i} d={d} fill="#f4f1de" style={{ ...tr, opacity: pos === i ? 1 : 0 }} /> : null))}
        <Label x={286} y={64} color="#e2e8f0" halo={false}>
          {L('পৃথিবী থেকে', 'From Earth')}
        </Label>
        <Label x={286} y={80} color="#c4b5fd" halo={false}>
          {[L('অমাবস্যা', 'New moon'), L('প্রথম চতুর্থাংশ', 'First quarter'), L('পূর্ণিমা', 'Full moon'), L('শেষ চতুর্থাংশ', 'Last quarter')][pos]}
        </Label>
      </Fade>
    </g>
  )
}

/** Class 4, p120: water, smoke and a squeeze make a cloud in a bottle. */
export function CloudBottle({ s, L }: SceneProps) {
  const squeeze = on(s, 'squeeze')
  const cloud = on(s, 'cloud')
  const items = [
    { k: 'wet', t: L('১. পানি', '1. Water') },
    { k: 'smoke', t: L('২. ধোঁয়ার কণা', '2. Smoke particles') },
    { k: 'squeeze', t: L('৩. চাপের পরিবর্তন', '3. A change in pressure') },
  ]
  return (
    <g>
      <Bench />
      <g style={{ ...tr, transform: `scaleX(${squeeze ? 0.84 : 1})`, transformBox: 'view-box', transformOrigin: '110px 120px' }}>
        <path
          d="M80 172 L80 78 Q80 62 98 56 L98 40 L122 40 L122 56 Q140 62 140 78 L140 172 Z"
          fill={cloud ? '#b8d7eb' : '#d8eefc'}
          fillOpacity={cloud ? 0.72 : 0.55}
          stroke="#6b96b8"
          strokeWidth={2.5}
        />
        <Fade show={on(s, 'wet')}>
          {[
            [88, 100],
            [132, 92],
            [90, 140],
            [130, 150],
            [110, 120],
            [96, 160],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={2.2} fill={C.sky} />
          ))}
        </Fade>
        <Fade show={on(s, 'smoke') && !cloud}>
          <Wisps x={110} y={150} color="#9aa4ad" n={3} spread={12} />
          <path d="M100 168 L120 162" stroke="#7a5a3a" strokeWidth={2} />
          <circle cx={121} cy={162} r={2.5} fill="#333" />
        </Fade>
        <Fade show={cloud}>
          {/* Dense fluffy cloud puffs + subtle shading inside the bottle */}
          <path
            d="M86 154 Q82 142 90 135 Q85 120 96 112 Q94 96 110 92 Q126 96 124 112 Q135 120 130 135 Q138 142 134 154 Q122 162 110 160 Q98 162 86 154 Z"
            fill="#d9e6f0"
            stroke="#789cb5"
            strokeWidth={1.4}
          />
          <circle cx={102} cy={112} r={14} fill="#ffffff" />
          <circle cx={118} cy={116} r={13} fill="#ffffff" />
          <circle cx={96} cy={132} r={14} fill="#ffffff" />
          <circle cx={112} cy={136} r={16} fill="#ffffff" />
          <circle cx={124} cy={132} r={12} fill="#f4f8fb" />
          <circle cx={110} cy={98} r={11} fill="#ffffff" />
          <path d="M98 84 Q110 78 122 84" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.85} />
          <Label x={110} y={128}>
            {L('মেঘ', 'Cloud')}
          </Label>
        </Fade>
      </g>
      <rect x={96} y={30} width={28} height={10} rx={3} fill={C.sky} />
      <Fade show={squeeze}>
        <rect x={60} y={100} width={22} height={40} rx={10} fill={C.skin} />
        <rect x={138} y={100} width={22} height={40} rx={10} fill={C.skin} />
      </Fade>
      {items.map(({ k, t }, i) => (
        <Fade key={k} show={on(s, k) || on(s, 'cloud')}>
          <Label x={172} y={70 + i * 24} anchor="start">
            {t}
          </Label>
        </Fade>
      ))}
    </g>
  )
}

/** Class 4, p120: vapour from hot water forms drops under a cold plate. */
export function Condensation({ s, L }: SceneProps) {
  const drops = n(s, 'drops')
  const plate = on(s, 'plate')
  return (
    <g>
      <Bench />
      <Glass x={120} y={88} w={80} h={84} level={0.55} />
      <Fade show={on(s, 'hot') && !plate}>
        <Wisps x={160} y={120} />
      </Fade>
      <Fade show={on(s, 'hot') && plate}>
        <Wisps x={160} y={124} n={2} spread={20} />
      </Fade>
      <Fade show={plate}>
        <rect x={102} y={80} width={116} height={8} rx={4} fill="#c7ced6" stroke="#8b97a3" />
        <Label x={250} y={86} anchor="start">
          {L('প্লেট', 'Plate')}
        </Label>
      </Fade>
      <Fade show={on(s, 'ice')}>
        {[128, 152, 176].map((x) => (
          <rect key={x} x={x} y={60} width={18} height={18} rx={4} fill="#d8f0ff" stroke="#9fd3ff" />
        ))}
        <Label x={160} y={52}>
          {L('বরফ', 'Ice')}
        </Label>
      </Fade>
      <Fade show={drops > 0}>
        {[130, 146, 162, 178, 192].map((x, i) => (
          <circle key={x} cx={x} cy={92} r={drops > 1 && i % 2 === 0 ? 3.6 : 2.2} fill={C.sky} style={tr} />
        ))}
        <Label x={80} y={100} anchor="end">
          {L('পানির ফোঁটা', 'Drops')}
        </Label>
      </Fade>
      <Fade show={drops > 1}>
        {[130, 162, 192].map((x, i) => (
          <circle key={x} className="sci-drip" style={{ animationDelay: `${i * 0.4}s` }} cx={x} cy={96} r={3} fill={C.sky} />
        ))}
      </Fade>
      <Fade show={on(s, 'hot')}>
        <Label x={60} y={150}>
          {L('গরম পানি', 'Hot water')}
        </Label>
      </Fade>
    </g>
  )
}
