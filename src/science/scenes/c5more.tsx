import { Arrow, Bench, Fade, Label, Shift, Sun, Tag, type SceneProps } from './kit'
import { C, n, on, scatter, tr } from './draw'

/** Class 5 drawings added in phase 6 (the rest of the inventory). */

/** p40: chalk broken smaller and smaller (level 0 whole ... 4 dust). */
export function Chalk({ s, L }: SceneProps) {
  const level = n(s, 'level')
  const pieces = [1, 2, 6, 18, 60][Math.min(4, level)]
  const size = [80, 36, 16, 7, 2.4][Math.min(4, level)]
  const pts = scatter(pieces, 5, 70, 120, 180, 36)
  return (
    <g>
      <Bench />
      <rect x={40} y={110} width={240} height={62} rx={6} fill="#2f4f3f" />
      {level === 0 ? (
        <rect x={120} y={136} width={80} height={14} rx={7} fill="#f7f7f2" />
      ) : (
        pts.map(([x, y], i) => <rect key={i} x={x} y={y} width={size} height={Math.min(14, size)} rx={Math.min(5, size / 2)} fill="#f7f7f2" style={tr} />)
      )}
      <Fade show={level >= 1 && level <= 3}>
        <g transform="translate(250 70) rotate(30)">
          <rect x={-6} y={0} width={12} height={46} rx={3} fill="#8a5a2b" />
          <rect x={-18} y={-14} width={36} height={16} rx={3} fill="#4b5563" />
        </g>
      </Fade>
      <Fade show={level === 4}>
        <circle cx={160} cy={60} r={36} fill="#fff" stroke={C.ink} strokeWidth={3} />
        {scatter(26, 9, 132, 32, 56, 56).map(([x, y], i) => (Math.hypot(x - 160, y - 60) < 32 ? <circle key={i} cx={x} cy={y} r={2} fill="#d4d4cf" /> : null))}
        <Label x={160} y={166} color="#fff" halo={false}>
          {L('আরও ছোটো কণা, চোখে দেখা যায় না', 'Even smaller particles, too small to see')}
        </Label>
      </Fade>
      <Tag text={[L('আস্ত চক', 'Whole chalk'), L('২ টুকরা', '2 pieces'), L('আরও ছোটো', 'Smaller'), L('গুঁড়ো', 'Crumbs'), L('ধুলোর মতো', 'Like dust')][Math.min(4, level)]} />
    </g>
  )
}

/** p43: a mixture of rice, lentils and small stones, then its parts sorted (sep 0 mixed, 1 sorted). */
export function Mixture({ s, L }: SceneProps) {
  const sep = on(s, 'sep')
  const kinds = [
    { color: '#f4f1e6', w: 7, h: 3, n: 26, to: 70 },
    { color: '#e8a33a', w: 5, h: 5, n: 18, to: 160 },
    { color: '#8a8f96', w: 6, h: 5, n: 8, to: 250 },
  ]
  return (
    <g>
      <Bench />
      <ellipse cx={160} cy={150} rx={70} ry={18} fill="#d6c3a5" style={{ ...tr, opacity: sep ? 0 : 1 }} />
      {[70, 160, 250].map((x) => (
        <ellipse key={x} cx={x} cy={158} rx={36} ry={10} fill="#efe6d6" style={{ ...tr, opacity: sep ? 1 : 0 }} />
      ))}
      {kinds.map((k, ki) =>
        scatter(k.n, ki + 3, 110, 138, 100, 20).map(([x, y], i) => {
          const tx = sep ? k.to - 22 + ((i * 7) % 44) - x : 0
          const ty = sep ? 150 + ((i * 3) % 10) - y : 0
          return (
            <rect
              key={`${ki}-${i}`}
              x={x}
              y={y}
              width={k.w}
              height={k.h}
              rx={k.h / 2}
              fill={k.color}
              stroke="rgba(0,0,0,0.15)"
              strokeWidth={0.5}
              style={{ ...tr, transform: `translate(${tx}px, ${ty}px)` }}
            />
          )
        }),
      )}
      <Fade show={sep}>
        <Label x={70} y={190}>
          {L('চাল', 'Rice')}
        </Label>
        <Label x={160} y={190}>
          {L('ডাল', 'Lentils')}
        </Label>
        <Label x={250} y={190}>
          {L('কাঁকর', 'Grit')}
        </Label>
      </Fade>
      <Label x={160} y={40}>
        {sep ? L('প্রতিটি উপাদান নিজের গুণ রেখেছে', 'Each part kept its own properties') : L('মিশ্রণ: কয়েকটি জিনিস একসাথে', 'A mixture: several things together')}
      </Label>
    </g>
  )
}

/** p53: water heated from below rises, moves across and sinks: a convection current (t 0..1, heat). */
export function Convection({ s, L }: SceneProps) {
  const heat = on(s, 'heat')
  const t = n(s, 't')
  const arrows = on(s, 'arrows')
  return (
    <g>
      <Bench />
      <rect x={96} y={154} width={128} height={18} rx={3} fill="#4b5563" />
      <Fade show={heat}>
        <path className="sci-flicker" d="M150 154 q-8 -12 0 -22 q8 10 0 22 Z M168 154 q-6 -10 0 -18 q6 8 0 18 Z" fill="#ff8a3d" />
      </Fade>
      <g transform="translate(0 -20)">
        <rect x={100} y={40} width={120} height={110} rx={6} fill="#eaf6ff" stroke={C.glass} strokeWidth={3} />
        <rect x={104} y={56} width={112} height={90} fill={C.water} fillOpacity={0.6} />
        {/* coloured grains following the current */}
        <g style={{ ...tr, opacity: t > 0 ? 1 : 0 }}>
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2 + t * 3
            const loop = i % 2 ? 1 : -1
            const cx = 160 + loop * (24 + Math.cos(a) * 20)
            const cy = 100 + Math.sin(a) * 34
            return <circle key={i} cx={cx} cy={cy} r={3} fill="#c0223e" style={tr} />
          })}
        </g>
        <Fade show={t === 0}>
          <circle cx={160} cy={140} r={5} fill="#c0223e" />
        </Fade>
        <Fade show={arrows}>
          <Arrow x1={160} y1={136} x2={160} y2={66} color={C.berry} />
          <Arrow x1={170} y1={62} x2={206} y2={80} color={C.sky} />
          <Arrow x1={208} y1={92} x2={194} y2={136} color={C.sky} />
          <Arrow x1={150} y1={62} x2={114} y2={80} color={C.sky} />
          <Arrow x1={112} y1={92} x2={126} y2={136} color={C.sky} />
        </Fade>
      </g>
      <Fade show={arrows}>
        <Label x={160} y={14}>
          {L('গরম পানি ওঠে, ঠান্ডা পানি নামে', 'Warm water rises, cool water sinks')}
        </Label>
      </Fade>
      <Label x={160} y={192}>
        {L('আগুন শুধু শিক্ষক জ্বালাবেন', 'Only the teacher lights the flame')}
      </Label>
    </g>
  )
}

/** p54: a lamp warms a bowl of water with nothing in between: radiation (t 0..1). */
export function Radiation({ s, L, N }: SceneProps) {
  const lit = on(s, 'lit')
  const t = n(s, 't')
  const temp = Math.round(25 + t * 9)
  return (
    <g>
      <Bench />
      {/* lamp */}
      <path d="M60 30 H200" stroke={C.metal} strokeWidth={4} />
      <path d="M130 30 V46" stroke={C.metal} strokeWidth={3} />
      <path d="M108 46 h44 l12 20 h-68 Z" fill="#4b5563" />
      <circle cx={130} cy={70} r={10} fill={lit ? '#fff3b0' : '#e5e7eb'} stroke={C.glass} strokeWidth={2} style={tr} />
      <Fade show={lit}>
        <path d="M120 78 L92 136 M130 80 V136 M140 78 L168 136" stroke={C.sun} strokeWidth={3} strokeDasharray="6 6" className="sci-flow" />
      </Fade>
      <path d="M80 140 h100 l-10 30 h-80 Z" fill="#fff" stroke={C.glass} strokeWidth={3} />
      <rect x={86} y={144} width={88} height={14} fill={C.water} />
      {/* thermometer */}
      <rect x={210} y={70} width={12} height={92} rx={6} fill="#fff" stroke={C.metal} strokeWidth={2} />
      <circle cx={216} cy={164} r={9} fill={C.berry} />
      <rect x={213} y={160 - 20 - t * 50} width={6} height={20 + t * 50} fill={C.berry} style={tr} />
      <Label x={252} y={100} anchor="start">
        {L(`${N(temp)}° সে`, `${temp} °C`)}
      </Label>
      <Fade show={t >= 1}>
        <Label x={160} y={20}>
          {L('মাঝে কিছু না থাকলেও তাপ পৌঁছায়: বিকিরণ', 'Heat arrives with nothing in between: radiation')}
        </Label>
      </Fade>
    </g>
  )
}

/** p61: one person cannot move a van; three people can (people 1 or 3). */
export function PushVan({ s, L }: SceneProps) {
  const people = n(s, 'people', 1)
  const moved = on(s, 'moved')
  return (
    <g>
      <rect width={320} height={200} fill="#e6f5ff" />
      <rect x={0} y={160} width={320} height={40} fill="#9aa4ad" />
      <Shift x={moved ? 34 : 0}>
        <g>
          <rect x={150} y={96} width={120} height={56} rx={8} fill={C.sky} />
          <rect x={232} y={104} width={30} height={22} rx={3} fill="#dbeafe" />
          <circle cx={176} cy={156} r={12} fill="#3a3a48" />
          <circle cx={244} cy={156} r={12} fill="#3a3a48" />
          {Array.from({ length: people }, (_, i) => (
            <g key={i} transform={`translate(${136 - i * 24} 0)`}>
              <circle cx={0} cy={108} r={8} fill={C.skin} />
              <path d="M0 116 l-6 22 M-6 138 l-6 20 M-6 138 l4 20" stroke={[C.berry, C.grape, C.leaf][i]} strokeWidth={6} strokeLinecap="round" />
              <path d="M0 122 l14 -2" stroke={C.skin} strokeWidth={4} strokeLinecap="round" />
            </g>
          ))}
        </g>
      </Shift>
      <Arrow x1={60} y1={70} x2={60 + people * 30} y2={70} color={C.berry} width={2 + people * 1.5} />
      <Label x={160} y={30}>
        {people === 1
          ? L('একজনের বল: ভ্যান নড়ে না', 'One person’s force: the van does not move')
          : moved
            ? L('তিনজনের বড় বল: ভ্যান চলে', 'Three people’s bigger force: the van moves')
            : L('তিনজন একসাথে ঠেলে', 'Three people push together')}
      </Label>
    </g>
  )
}

/** p63: a ball rolled with the same push goes further on a smooth floor than on grass (rolled). */
export function RollBall({ s, L }: SceneProps) {
  const rolled = on(s, 'rolled')
  const labels = on(s, 'labels')
  return (
    <g>
      <rect width={320} height={200} fill="#fbfdff" />
      {/* smooth floor lane */}
      <rect x={20} y={58} width={290} height={34} fill="#e9d8bf" />
      <path d="M20 58 H310 M20 92 H310" stroke="#c9b28c" />
      {/* grass lane */}
      <rect x={20} y={128} width={290} height={34} fill="#9ccf6b" />
      {Array.from({ length: 30 }, (_, i) => (
        <path key={i} d={`M${26 + i * 9.6} 162 l-2 -8 M${26 + i * 9.6} 162 l3 -9`} stroke="#5f9a3a" strokeWidth={1.5} />
      ))}
      <Shift x={rolled ? 230 : 0}>
        <circle cx={40} cy={75} r={10} fill={C.berry} />
      </Shift>
      <Shift x={rolled ? 90 : 0}>
        <circle cx={40} cy={145} r={10} fill={C.berry} />
      </Shift>
      <Label x={24} y={50} anchor="start">
        {L('মসৃণ মেঝে', 'Smooth floor')}
      </Label>
      <Label x={24} y={122} anchor="start">
        {L('ঘাস', 'Grass')}
      </Label>
      <Fade show={labels}>
        <Label x={250} y={112} color={C.leaf}>
          {L('অনেক দূরে গেছে', 'Went a long way')}
        </Label>
        <Label x={170} y={184} color={C.berry}>
          {L('ঘর্ষণ বেশি, তাই আগে থামে', 'More friction, so it stops sooner')}
        </Label>
      </Fade>
    </g>
  )
}

/** p65: things fall to the ground; a crumpled paper falls faster than a flat sheet (t 0..1, crumple). */
export function Falling({ s, L }: SceneProps) {
  const t = n(s, 't')
  const crumple = on(s, 'crumple')
  const y = (fast: number) => 30 + Math.min(1, t * fast) * 126
  return (
    <g>
      <Bench />
      <Arrow x1={304} y1={40} x2={304} y2={150} color={C.grape} />
      <Label x={310} y={18} anchor="end">
        {L('পৃথিবীর টান', 'Earth’s pull')}
      </Label>
      <Shift y={y(1) - 30}>
        <circle cx={40} cy={30} r={12} fill={C.berry} />
      </Shift>
      <Shift y={y(1) - 30}>
        <rect x={86} y={26} width={40} height={6} rx={2} fill={C.sun} />
      </Shift>
      <Shift y={y(crumple ? 1 : 0.45) - 30}>
        {crumple ? <circle cx={176} cy={30} r={10} fill="#fff" stroke="#9aa4ad" strokeWidth={1.5} /> : <rect x={158} y={28} width={36} height={4} fill="#fff" stroke="#9aa4ad" />}
      </Shift>
      <Shift y={y(0.25) - 30} rot={t * 40} ox={250} oy={44}>
        <path d="M240 44 q10 -10 20 0 q-10 4 -20 0 Z" fill="#cbd5e1" />
      </Shift>
      <Label x={40} y={192}>
        {L('বল', 'Ball')}
      </Label>
      <Label x={106} y={192}>
        {L('পেনসিল', 'Pencil')}
      </Label>
      <Label x={176} y={192}>
        {crumple ? L('দলা কাগজ', 'Crumpled paper') : L('কাগজ', 'Paper')}
      </Label>
      <Label x={258} y={192}>
        {L('পালক', 'Feather')}
      </Label>
    </g>
  )
}

/** p80: moving water and wind wear and move land (step 1 river bank, 2 wind and sand). */
export function LandChange({ s, L }: SceneProps) {
  const step = n(s, 'step')
  const worn = on(s, 'worn')
  return (
    <g>
      <rect width={320} height={200} fill="#e6f5ff" />
      <g style={{ ...tr, opacity: step <= 1 ? 1 : 0.45 }}>
        <path d={worn ? 'M0 110 Q60 104 90 132 L90 200 H0 Z' : 'M0 110 Q70 100 110 112 L110 200 H0 Z'} fill="#a0703f" style={{ transition: 'd 900ms ease' }} />
        <rect x={90} y={128} width={120} height={72} fill={C.water} />
        <path className="sci-flow" d="M100 150 H200 M100 170 H200" stroke="#fff" strokeWidth={2} strokeDasharray="4 8" />
        <Fade show={worn}>
          {scatter(10, 4, 96, 150, 60, 40).map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={2.5} fill="#8a6847" />
          ))}
        </Fade>
      </g>
      <g style={{ ...tr, opacity: step >= 2 ? 1 : 0.45 }}>
        <path d={step >= 3 ? 'M210 200 Q260 120 320 150 V200 Z' : 'M210 200 Q240 150 300 170 L320 200 Z'} fill="#e0c28a" style={{ transition: 'd 900ms ease' }} />
        <Fade show={step >= 2}>
          <path d="M220 90 q20 -8 40 0 M230 106 q20 -8 40 0 M216 122 q20 -8 40 0" stroke="#9aa4ad" strokeWidth={3} fill="none" strokeLinecap="round" />
        </Fade>
      </g>
      <Label x={160} y={28}>
        {
          [
            L('নদী, বাতাস আর ভূমি', 'A river, the wind and the land'),
            L('স্রোত নদীর পাড় ক্ষয় করে মাটি নিয়ে যায়', 'The current wears the bank away and carries soil off'),
            L('বাতাস বালু উড়িয়ে নেয়', 'The wind blows sand along'),
            L('বালু জমে নতুন ঢিবি হয়', 'The sand piles up into new dunes'),
          ][Math.min(3, step)]
        }
      </Label>
    </g>
  )
}

/** p94: a tilted Earth around a lamp: the half leaning towards the Sun has summer (pos 0 or 1). */
export function Seasons({ s, L }: SceneProps) {
  const pos = n(s, 'pos')
  const labels = on(s, 'labels')
  const ex = pos === 0 ? 60 : 260
  return (
    <g>
      <rect width={320} height={200} fill="#1e2440" />
      <ellipse cx={160} cy={110} rx={110} ry={40} fill="none" stroke="#3d4a75" strokeWidth={2} strokeDasharray="5 6" />
      <Shift x={160} y={110}>
        <Sun r={20} />
      </Shift>
      <Shift x={ex - 60}>
        <g transform="translate(60 110)">
          <circle r={22} fill={C.sky} />
          <path d="M-10 -10 q8 -6 14 4 q-6 10 -14 6 Z M4 6 q8 -2 10 6 q-6 6 -12 0 Z" fill={C.leaf} />
          <g transform="rotate(23)">
            <path d="M0 -34 V34" stroke="#fff" strokeWidth={2} />
            <path d="M-22 0 H22" stroke="#fff" strokeWidth={1} strokeDasharray="3 3" opacity={0.7} />
          </g>
        </g>
      </Shift>
      <Fade show={labels}>
        <Label x={pos === 0 ? 92 : 228} y={66} color={C.sun} halo={false}>
          {pos === 0 ? L('উত্তর গোলার্ধে শীত', 'Winter in the north') : L('উত্তর গোলার্ধে গ্রীষ্ম', 'Summer in the north')}
        </Label>
        <Label x={160} y={186} color="#fff" halo={false}>
          {L('অক্ষ সবসময় একই দিকে হেলে থাকে', 'The axis always leans the same way')}
        </Label>
      </Fade>
    </g>
  )
}
