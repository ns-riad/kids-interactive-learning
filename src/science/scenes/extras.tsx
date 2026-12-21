import { Arrow, Bench, Fade, Glass, Label, Shift, Sun, Tag, Wisps, type SceneProps } from './kit'
import { BENCH, C, n, on, scatter, tr } from './draw'

/** Drawings for the extra experiments (phase 4). Same 320 by 200 box and kit as the book experiments. */

/** Class 3 extra: things dropped one by one into a bucket float or sink. */
export function XFloat({ s, L }: SceneProps) {
  const drop = n(s, 'drop')
  const surface = 92
  const bottom = 164
  // x, top when floating, top when sunk, sinks?
  const things = [
    { x: 92, floats: true, h: 18, draw: <ellipse cx={0} cy={9} rx={12} ry={9} fill="#f2d33b" stroke="#c9a91f" strokeWidth={1.5} />, name: L('লেবু', 'Lemon') },
    { x: 124, floats: false, h: 20, draw: <ellipse cx={0} cy={10} rx={14} ry={10} fill="#c8955a" stroke="#9c6c37" strokeWidth={1.5} />, name: L('আলু', 'Potato') },
    { x: 152, floats: false, h: 5, draw: <ellipse cx={0} cy={3} rx={7} ry={2.5} fill="#e0a83a" stroke="#b07d1c" />, name: L('পয়সা', 'Coin') },
    { x: 176, floats: false, h: 6, draw: <path d="M-16 3 h22 a6 4 0 1 1 0 .1" fill="#b9c4ce" stroke="#7f8d9b" strokeWidth={1.5} />, name: L('স্টিল', 'Steel') },
    { x: 206, floats: true, h: 6, draw: <path d="M-16 3 h22 a6 4 0 1 1 0 .1" fill={C.sky} stroke="#2f7fd0" strokeWidth={1.5} />, name: L('প্লাস্টিক', 'Plastic') },
    { x: 234, floats: true, h: 6, draw: <path d="M-14 3 C-6 -5 8 -5 14 3 C8 9 -6 9 -14 3 Z" fill={C.leaf} stroke="#317b2d" strokeWidth={1.2} />, name: L('পাতা', 'Leaf') },
  ]
  return (
    <g>
      <Bench />
      {things.map((t, i) => {
        const inWater = drop > i
        const y = !inWater ? 30 + (i % 2) * 14 : t.floats ? surface - t.h * 0.45 : bottom - t.h
        return (
          <Shift key={i} x={t.x} y={y}>
            {t.draw}
          </Shift>
        )
      })}
      {/* bucket with water drawn over the things, so what is under the surface looks under water */}
      <path d="M70 80 L82 170 H250 L262 80 Z" fill="none" />
      <path d={`M72 ${surface} L82 168 H250 L260 ${surface} Z`} fill={C.water} fillOpacity={0.55} />
      <path d="M68 78 L80 170 H252 L264 78" fill="none" stroke="#7aa7c7" strokeWidth={4} strokeLinejoin="round" />
      <path d="M68 78 Q166 60 264 78" fill="none" stroke="#9aa4ad" strokeWidth={2} />
      <Fade show={on(s, 'sort')}>
        <Label x={290} y={88} anchor="end" color={C.sky}>
          {L('ভাসে', 'Float')}
        </Label>
        <Label x={290} y={160} anchor="end" color={C.grape}>
          {L('ডোবে', 'Sink')}
        </Label>
      </Fade>
      <Fade show={drop > 0 && drop < 6}>
        <Label x={160} y={18}>
          {things[Math.max(0, Math.min(5, drop - 1))].name}
        </Label>
      </Fade>
    </g>
  )
}

/** Class 3 and 5 extras: things dissolving in glasses (mode 0: sugar, salt, sand; mode 1: cold and warm water). */
export function Dissolve({ s, L }: SceneProps) {
  const mode = n(s, 'mode')
  const added = on(s, 'added')
  const t = n(s, 't')
  const glasses =
    mode === 0
      ? [
          { x: 50, label: L('চিনি', 'Sugar'), fill: '#ffffff', left: 1 - t, sand: false, warm: false },
          { x: 135, label: L('লবণ', 'Salt'), fill: '#f4f4f4', left: 1 - t, sand: false, warm: false },
          { x: 220, label: L('বালু', 'Sand'), fill: '#d9b27c', left: 1, sand: true, warm: false },
        ]
      : [
          { x: 70, label: L('ঠান্ডা পানি', 'Cold water'), fill: '#ffffff', left: 1 - t * 0.6, sand: false, warm: false },
          { x: 200, label: L('গরম পানি', 'Warm water'), fill: '#ffffff', left: Math.max(0, 1 - t * 2.2), sand: false, warm: true },
        ]
  return (
    <g>
      <Bench />
      {glasses.map((g, gi) => (
        <g key={gi}>
          <Glass x={g.x} y={92} w={52} h={80} level={0.85} fill={g.warm ? '#ffd9c2' : C.water} />
          {g.warm && <Wisps x={g.x + 26} y={96} color="#e6b9a6" n={2} spread={12} />}
          <g style={{ ...tr, opacity: added ? g.left : 0 }}>
            {scatter(g.sand ? 22 : 16, 7 + gi, g.x + 8, 160, 36, 8).map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={g.sand ? 2 : 1.6} fill={g.fill} stroke={g.sand ? '#a9824f' : '#c7d2db'} strokeWidth={0.8} />
            ))}
          </g>
          <Fade show={on(s, 'stir')}>
            <line x1={g.x + 40} y1={70} x2={g.x + 20} y2={150} stroke="#9aa4ad" strokeWidth={4} strokeLinecap="round" />
          </Fade>
          <Label x={g.x + 26} y={190}>
            {g.label}
          </Label>
          <Fade show={on(s, 'labels')}>
            <Label x={g.x + 26} y={84} size={10} color={g.left > 0.2 ? C.berry : C.leaf}>
              {g.left > 0.2 ? (g.sand ? L('মেশে না', 'Does not dissolve') : L('এখনো দানা', 'Grains left')) : L('দ্রবীভূত', 'Dissolved')}
            </Label>
          </Fade>
        </g>
      ))}
      <Fade show={mode === 1 && t > 0}>
        <Tag text={t >= 1 ? L('৩ মিনিট', '3 minutes') : L('১ মিনিট', '1 minute')} />
      </Fade>
    </g>
  )
}

/** Class 3 extra: a hand between a torch and a wall; the shadow grows as the hand nears the torch. */
export function Puppets({ s, L }: SceneProps) {
  const lit = on(s, 'torch')
  const hand = n(s, 'hand', 0.5)
  const torchX = 40
  const wallX = 280
  const handX = torchX + 30 + hand * (wallX - torchX - 60)
  const size = 22
  const scale = (wallX - torchX) / (handX - torchX)
  const shadow = size * scale
  const bird = on(s, 'bird')
  return (
    <g>
      <rect x={0} y={0} width={320} height={200} fill="#2b2f45" />
      <rect x={wallX} y={10} width={30} height={170} fill="#f1ede4" />
      {/* light beam */}
      <path d={`M${torchX + 18} 96 L${wallX} ${96 - 80} L${wallX} ${96 + 80} Z`} fill="#fff3b0" style={{ ...tr, opacity: lit ? 0.35 : 0 }} />
      {/* shadow on the wall */}
      <g style={{ ...tr, opacity: lit ? 1 : 0 }}>
        {bird ? (
          <path d={`M${wallX + 2} ${96} l12 ${-shadow * 0.6} l-2 ${shadow * 0.5} l14 ${-shadow * 0.2} l-12 ${shadow * 0.5} l0 ${shadow * 0.4} Z`} fill="#3a3a48" style={tr} />
        ) : (
          <rect x={wallX + 2} y={96 - shadow / 2} width={24} height={shadow} rx={10} fill="#3a3a48" style={tr} />
        )}
      </g>
      {/* torch */}
      <rect x={torchX - 22} y={88} width={40} height={16} rx={4} fill="#4b5563" />
      <path d={`M${torchX + 18} 84 L${torchX + 26} 80 V112 L${torchX + 18} 108 Z`} fill={lit ? C.sun : '#9aa4ad'} style={tr} />
      {/* hand (or two hands as a bird) */}
      <Shift x={handX} y={96}>
        {bird ? (
          <path d="M-6 0 l6 -12 l2 10 l8 -6 l-4 10 l0 8 Z" fill={C.skin} stroke="#c48b62" strokeWidth={1.5} />
        ) : (
          <g>
            <rect x={-5} y={-11} width={10} height={22} rx={5} fill={C.skin} stroke="#c48b62" strokeWidth={1.5} />
            <rect x={-3} y={11} width={6} height={60} fill={C.skin} />
          </g>
        )}
      </Shift>
      <Label x={torchX} y={130} color="#fff" halo={false}>
        {L('টর্চ', 'Torch')}
      </Label>
      <Label x={wallX + 15} y={194} color="#fff" halo={false}>
        {L('দেয়াল', 'Wall')}
      </Label>
      <Fade show={lit}>
        <Label x={handX} y={190} color={C.sun} halo={false}>
          {hand < 0.3 ? L('বড় ছায়া', 'Big shadow') : hand > 0.7 ? L('ছোটো ছায়া', 'Small shadow') : L('হাত', 'Hand')}
        </Label>
      </Fade>
    </g>
  )
}

/** Class 4 extra: an egg sinks in plain water and floats once enough salt is stirred in. */
export function Egg({ s, L }: SceneProps) {
  const salt = n(s, 'salt')
  const floats = on(s, 'float')
  const out = on(s, 'out')
  const y = out ? 34 : floats ? 98 : 140
  return (
    <g>
      <Bench />
      <Glass x={118} y={80} w={84} h={92} level={0.85} fill={salt > 0 ? '#a9d7f5' : C.water} />
      <Shift x={160} y={y}>
        <path d="M0 0 C12 0 16 18 14 24 C12 30 7 32 0 32 C-7 32 -12 30 -14 24 C-16 18 -12 0 0 0 Z" fill="#f6e7cf" stroke="#c9b28c" strokeWidth={1.5} />
      </Shift>
      {/* salt bowl and spoon count */}
      <rect x={232} y={150} width={50} height={20} rx={10} fill="#fff" stroke="#c7d2db" strokeWidth={2} />
      {scatter(12, 3, 238, 150, 38, 6).map(([x, yy], i) => (
        <circle key={i} cx={x} cy={yy} r={1.6} fill="#dfe6ee" />
      ))}
      <Label x={257} y={142}>
        {L(`লবণ: ${salt === 0 ? '০' : salt === 1 ? '১' : '৩'} চামচ`, `Salt: ${salt} spoon${salt === 1 ? '' : 's'}`)}
      </Label>
      <Fade show={on(s, 'labels')}>
        <Arrow x1={104} y1={160} x2={104} y2={112} color={C.sky} />
        <Label x={90} y={100} anchor="middle" color={C.sky}>
          {L('ঠেলা', 'Push up')}
        </Label>
      </Fade>
    </g>
  )
}

/** Class 4 extra: two wet handkerchiefs, one in the sun and one in the shade, drying over the hours. */
export function Drying({ s, L, N }: SceneProps) {
  const h = n(s, 'h')
  const sunWet = Math.max(0, 1 - h / 2)
  const shadeWet = Math.max(0, 1 - h / 4)
  const cloth = (x: number, wet: number) => (
    <g>
      <rect x={x} y={52} width={60} height={56} rx={3} style={{ ...tr, fill: wet > 0.05 ? '#7fb2d9' : '#eaf2f8', opacity: 0.5 + wet * 0.5 }} />
      <rect x={x} y={52} width={60} height={56} rx={3} fill="none" stroke="#5b8db5" strokeWidth={1.5} />
      <g style={{ ...tr, opacity: wet > 0.4 ? 1 : 0 }}>
        {[12, 30, 48].map((dx) => (
          <path key={dx} className="sci-drip" d={`M${x + dx} 112 q-3 6 0 8 q3 -2 0 -8`} fill={C.water} />
        ))}
      </g>
    </g>
  )
  return (
    <g>
      <rect x={0} y={0} width={160} height={BENCH} fill="#fff6d6" />
      <rect x={160} y={0} width={160} height={BENCH} fill="#dfe5ea" />
      <Bench />
      <Shift x={30} y={26}>
        <Sun r={12} />
      </Shift>
      <path d="M10 50 H310" stroke="#8b6b4a" strokeWidth={2} />
      {cloth(50, sunWet)}
      {cloth(210, shadeWet)}
      <Fade show={h > 0 && sunWet > 0}>
        <Wisps x={80} y={48} color="#bcd7ec" n={3} spread={14} />
      </Fade>
      <Label x={80} y={150}>
        {sunWet > 0.05 ? L('ভেজা', 'Wet') : L('শুকনো', 'Dry')}
      </Label>
      <Label x={240} y={150}>
        {shadeWet > 0.05 ? (shadeWet > 0.4 ? L('ভেজা', 'Wet') : L('স্যাঁতসেঁতে', 'Damp')) : L('শুকনো', 'Dry')}
      </Label>
      <Label x={80} y={190}>
        {L('রোদ', 'Sun')}
      </Label>
      <Label x={240} y={190}>
        {L('ছায়া', 'Shade')}
      </Label>
      <Fade show={h > 0}>
        <Tag text={L(`${N(h)} ঘণ্টা পর`, `After ${h} hour${h === 1 ? '' : 's'}`)} />
      </Fade>
    </g>
  )
}

/** Class 4 extra: a string telephone; sound travels only along a tight string. */
export function StringPhone({ s, L }: SceneProps) {
  const thread = on(s, 'thread')
  const tight = on(s, 'tight')
  const talk = on(s, 'talk')
  const pinch = on(s, 'pinch')
  const kid = (x: number, color: string, flip: number) => (
    <g transform={`translate(${x} 0) scale(${flip} 1)`}>
      <circle cx={0} cy={86} r={16} fill={C.skin} />
      <path d="M-16 82 Q0 62 16 82 Z" fill="#3a2a1a" />
      <rect x={-14} y={104} width={28} height={48} rx={10} fill={color} />
      <path d="M14 112 L28 100" stroke={C.skin} strokeWidth={6} strokeLinecap="round" />
      <path d="M28 92 L42 88 L42 108 L28 104 Z" fill="#fff" stroke="#c7d2db" strokeWidth={1.5} />
    </g>
  )
  const string = tight ? 'M82 98 L238 98' : 'M82 98 Q160 150 238 98'
  return (
    <g>
      <Bench />
      {kid(40, C.grape, 1)}
      {kid(280, C.red, -1)}
      <path d={string} fill="none" stroke="#8b6b4a" strokeWidth={2} style={{ ...tr, opacity: thread ? 1 : 0 }} />
      <Fade show={thread && talk && tight && !pinch}>
        <path className="sci-flow" d="M82 98 L238 98" fill="none" stroke={C.berry} strokeWidth={3} strokeDasharray="3 9" />
        <Label x={160} y={86} color={C.berry}>
          {L('কম্পন', 'Vibrations')}
        </Label>
      </Fade>
      <Fade show={talk}>
        <path d="M86 70 q6 -6 12 0 M90 62 q10 -10 20 0" fill="none" stroke={C.grape} strokeWidth={2} strokeLinecap="round" />
      </Fade>
      <Fade show={pinch}>
        <circle cx={160} cy={98} r={7} fill={C.skin} stroke="#c48b62" strokeWidth={1.5} />
        <Label x={160} y={126}>
          {L('চেপে ধরা', 'Pinched')}
        </Label>
      </Fade>
      <Fade show={thread && talk}>
        <Label x={280} y={62}>
          {tight && !pinch ? L('শুনতে পাই!', 'I hear you!') : L('শুনি না', 'Can’t hear')}
        </Label>
      </Fade>
    </g>
  )
}

/** Class 5 extra: things in a gap in the circuit; conductors light the bulb, insulators do not. */
export function Conductors({ s, L }: SceneProps) {
  const item = n(s, 'item')
  const glow = [0, 1, 1, 0.45, 0, 0][item] ?? 0
  const names = [L('ফাঁক', 'Gap'), L('স্টিলের চামচ', 'Steel spoon'), L('পয়সা', 'Coin'), L('পেনসিলের সিস', 'Pencil lead'), L('রাবার', 'Eraser'), L('প্লাস্টিকের স্কেল', 'Plastic ruler')]
  const draws = [
    null,
    <path key={1} d="M-26 0 h34 a9 6 0 1 0 0 .1" fill="#c8d2da" stroke="#7f8d9b" strokeWidth={1.5} />,
    <circle key={2} r={9} fill="#e0a83a" stroke="#b07d1c" strokeWidth={1.5} />,
    <rect key={3} x={-24} y={-2} width={48} height={4} rx={2} fill="#3a3a3a" />,
    <rect key={4} x={-14} y={-8} width={28} height={16} rx={3} fill="#f28aa8" stroke="#c45a7a" strokeWidth={1.5} />,
    <rect key={5} x={-28} y={-5} width={56} height={10} rx={2} fill="#7ecbd9" stroke="#3b9fb3" strokeWidth={1.5} />,
  ]
  return (
    <g>
      <Bench />
      <rect x={40} y={128} width={90} height={32} rx={6} fill={C.leaf} />
      <rect x={112} y={128} width={18} height={32} rx={4} fill="#c98a2e" />
      <rect x={130} y={138} width={6} height={12} rx={2} fill="#9aa4ad" />
      <Label x={76} y={149} color="#fff" halo={false}>
        {L('ব্যাটারি', 'Cell')}
      </Label>
      {/* wires with a gap between 150 and 200 */}
      <path d="M136 144 H150 V100" fill="none" stroke={C.berry} strokeWidth={4} strokeLinecap="round" />
      <path d="M200 100 V94 H227" fill="none" stroke={C.berry} strokeWidth={4} strokeLinecap="round" />
      <path d="M40 144 C 14 144, 14 20, 140 20 C 250 20, 270 70, 245 90" fill="none" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
      {/* bulb */}
      <circle cx={236} cy={58} r={38} fill={C.sun} style={{ ...tr, opacity: glow * 0.4 }} />
      <circle cx={236} cy={58} r={20} style={{ ...tr, fill: glow > 0 ? '#fff3b0' : '#f4f8fb' }} stroke={C.glass} strokeWidth={2.5} />
      <rect x={227} y={78} width={18} height={16} fill="#b9c4ce" />
      <circle cx={150} cy={100} r={4} fill="#5c6670" />
      <circle cx={200} cy={100} r={4} fill="#5c6670" />
      <Shift x={175} y={100}>
        {draws[item]}
      </Shift>
      <Label x={175} y={124}>
        {names[item]}
      </Label>
      <Fade show={item > 0}>
        <Label x={236} y={122} color={glow > 0 ? C.leaf : C.berry}>
          {glow >= 1 ? L('জ্বলে', 'Lights') : glow > 0 ? L('কম জ্বলে', 'Dim') : L('জ্বলে না', 'Off')}
        </Label>
      </Fade>
    </g>
  )
}

/** Class 5 extra: rain on bare soil and on grass-covered soil. */
export function Erosion({ s, L }: SceneProps) {
  const rain = n(s, 'rain')
  const loss = Math.min(1, rain / 3)
  const tray = (x: number, grass: boolean) => {
    const top = grass ? 0 : loss * 16
    return (
      <g>
        <path d={`M${x} 150 L${x + 120} 150 L${x + 120} 130 L${x} ${90 + top} Z`} fill="#a0703f" style={tr} />
        {grass &&
          Array.from({ length: 12 }, (_, i) => {
            const gx = x + 6 + i * 9.5
            const gy = 90 + (i * 40) / 12
            return <path key={i} d={`M${gx} ${gy + 2} l-2 -8 M${gx} ${gy + 2} l2 -9 M${gx} ${gy + 2} l5 -6`} stroke={C.leaf} strokeWidth={2} strokeLinecap="round" />
          })}
        <path d={`M${x - 4} 152 H${x + 124} V170 H${x - 4} Z`} fill="none" stroke="#7f8d9b" strokeWidth={3} />
        <rect x={x + 100} y={154} width={22} height={14} style={{ ...tr, fill: grass ? '#9fd3f5' : '#9a7650', opacity: rain > 0 ? 0.4 + loss * 0.6 : 0 }} />
      </g>
    )
  }
  return (
    <g>
      <Bench />
      {tray(20, false)}
      {tray(180, true)}
      <Fade show={rain > 0}>
        {[40, 80, 120, 200, 240, 280].map((x) => (
          <g key={x}>
            <path className="sci-drip" d={`M${x} 30 v10`} stroke={C.sky} strokeWidth={2.5} strokeLinecap="round" />
            <path className="sci-drip" style={{ animationDelay: '0.4s' }} d={`M${x + 12} 50 v10`} stroke={C.sky} strokeWidth={2.5} strokeLinecap="round" />
          </g>
        ))}
      </Fade>
      <Label x={80} y={190}>
        {L('খোলা মাটি', 'Bare soil')}
      </Label>
      <Label x={240} y={190}>
        {L('ঘাসে ঢাকা', 'Grass cover')}
      </Label>
      <Fade show={on(s, 'labels')}>
        <Label x={80} y={74} color={C.berry}>
          {L('ঘোলা পানি গড়ায়', 'Muddy water runs off')}
        </Label>
        <Label x={240} y={74} color={C.sky}>
          {L('পানি পরিষ্কার থাকে', 'Water stays clear')}
        </Label>
      </Fade>
    </g>
  )
}
