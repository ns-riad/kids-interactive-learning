/**
 * "Shadow maker": a torch, a cut-out cat and a wall (Class 3 light and shadow, Class 5 light travels in straight
 * lines). The geometry is in shadowModel.ts. Challenge: make the shadow exactly twice as tall as the cat.
 */
import { Ruler } from 'lucide-react'
import { useState } from 'react'
import { simKey } from '../../content/science/sims'
import { useT } from '../../i18n/useT'
import { useStore } from '../../lib/progress/ProgressContext'
import { MAX_D, MIN_D, OBJECT, WALL, darkness, shadowHeight, times, type Material } from './shadowModel'
import { Choice, Note, Panel, Pill, SimLayout, Slider } from './ui'

const TORCH_X = 34
const WALL_X = 300
const MID = 118
const PX = (WALL_X - TORCH_X) / WALL // pixels per unit along the bench
const PY = 1.5 // pixels per unit up the wall

/** A cut-out cat, height 1 and centred on 0, 0. */
const CAT = 'M-0.35 0.5 V-0.15 L-0.42 -0.5 L-0.18 -0.3 H0.18 L0.42 -0.5 L0.35 -0.15 V0.5 Z'

const LOOK: Record<Material, { fill: string; opacity: number }> = {
  opaque: { fill: '#8b5e34', opacity: 1 },
  translucent: { fill: '#f3e6c4', opacity: 0.75 },
  transparent: { fill: '#cfeaf7', opacity: 0.35 },
}

export function Shadows() {
  const { L, N } = useT()
  const store = useStore()
  const [d, setD] = useState(70)
  const [material, setMaterial] = useState<Material>('opaque')
  const [rays, setRays] = useState(true)
  const [won, setWon] = useState(false)

  const objX = TORCH_X + d * PX
  const objH = OBJECT * PY
  const shH = shadowHeight(d) * PY
  const k = times(d)
  const kText = N(k)

  const move = (next: number) => {
    setD(next)
    if (!won && material === 'opaque' && times(next) === 2) {
      setWon(true)
      store.markCompleted(simKey('shadows'))
    }
  }
  const changeMaterial = (m: Material) => {
    setMaterial(m)
    if (!won && m === 'opaque' && times(d) === 2) {
      setWon(true)
      store.markCompleted(simKey('shadows'))
    }
  }

  return (
    <SimLayout
      stage={
        <>
          <svg viewBox="0 0 360 240" className="w-full rounded-2xl" role="img" aria-label={L('টর্চ, বিড়াল আর দেয়াল', 'A torch, a cat and a wall')}>
            <rect width={360} height={240} fill="#2b2f45" />
            {/* the wall, seen a little from the side */}
            <path d={`M${WALL_X} 10 L${WALL_X + 46} 0 V240 L${WALL_X} 226 Z`} fill="#f1ede4" />
            {/* the light beam */}
            <path d={`M${TORCH_X + 16} ${MID} L${WALL_X} ${MID - 108} V${MID + 108} Z`} fill="#fff3b0" opacity={0.28} />
            {rays && (
              <g stroke="#ffcf4a" strokeWidth={1.2} strokeDasharray="4 4" opacity={0.9}>
                <path d={`M${TORCH_X + 16} ${MID} L${WALL_X} ${MID - shH / 2}`} />
                <path d={`M${TORCH_X + 16} ${MID} L${WALL_X} ${MID + shH / 2}`} />
              </g>
            )}
            {/* the shadow on the wall */}
            <path d={CAT} transform={`translate(${WALL_X + 23} ${MID}) scale(${shH * 0.3} ${shH})`} fill="#262635" style={{ opacity: darkness(material), transition: 'opacity 0.4s' }} />
            {/* torch */}
            <rect x={TORCH_X - 26} y={MID - 8} width={40} height={16} rx={4} fill="#4b5563" />
            <path d={`M${TORCH_X + 14} ${MID - 12} L${TORCH_X + 22} ${MID - 16} V${MID + 16} L${TORCH_X + 14} ${MID + 12} Z`} fill="#ffcf4a" />
            {/* the cat on its stand */}
            <rect x={objX - 2} y={MID + objH / 2} width={4} height={226 - MID - objH / 2} fill="#9aa4ad" />
            <path d={CAT} transform={`translate(${objX} ${MID}) scale(${objH * 0.9} ${objH})`} fill={LOOK[material].fill} opacity={LOOK[material].opacity} stroke="#fff" strokeWidth={1.2 / objH} />
            <rect x={0} y={226} width={WALL_X} height={14} fill="#3d4260" />
            <text x={TORCH_X} y={MID + 34} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff">
              {L('টর্চ', 'Torch')}
            </text>
            <text x={WALL_X + 23} y={232} textAnchor="middle" fontSize={11} fontWeight={700} fill="#2b2f45">
              {L('দেয়াল', 'Wall')}
            </text>
            <text x={170} y={22} textAnchor="middle" fontSize={13} fontWeight={700} fill="#ffcf4a">
              {material === 'transparent' ? L('প্রায় ছায়া নেই', 'Almost no shadow') : L(`ছায়া বিড়ালের ${kText} গুণ লম্বা`, `Shadow is ${k} times as tall`)}
            </text>
          </svg>
          {material === 'translucent' && <Note tone="info">{L('পাতলা কাগজ কিছু আলো যেতে দেয়, তাই ছায়া হালকা।', 'Thin paper lets some light through, so the shadow is faint.')}</Note>}
          {won && (
            <Note tone="win">
              {L('ঠিক দ্বিগুণ! বিড়ালকে টর্চ আর দেয়ালের ঠিক মাঝখানে রাখলে ছায়া দ্বিগুণ হয়।', 'Exactly twice! With the cat halfway between the torch and the wall, the shadow is twice as tall.')}
            </Note>
          )}
        </>
      }
      controls={
        <>
          <Panel title={L('বিড়াল সরাও', 'Move the cat')}>
            <Slider label={L('টর্চ থেকে দূরত্ব', 'Distance from the torch')} value={d} min={MIN_D} max={MAX_D} step={5} onChange={move} show={L(`${N(d)} সেমি`, `${d} cm`)} />
            <p className="mt-1 text-sm text-ink/60">{L(`দেয়াল টর্চ থেকে ${N(WALL)} সেমি দূরে।`, `The wall is ${WALL} cm from the torch.`)}</p>
          </Panel>
          <Panel title={L('বিড়াল কী দিয়ে বানানো?', 'What is the cat made of?')}>
            <Choice
              value={material}
              onChange={changeMaterial}
              options={[
                { value: 'opaque', label: L('মোটা কার্ড (অস্বচ্ছ)', 'Card (opaque)') },
                { value: 'translucent', label: L('পাতলা কাগজ (ঈষৎ স্বচ্ছ)', 'Thin paper (translucent)') },
                { value: 'transparent', label: L('স্বচ্ছ প্লাস্টিক', 'Clear plastic (transparent)') },
              ]}
            />
            <div className="mt-3">
              <Pill on={rays} onClick={() => setRays(!rays)}>
                <Ruler size={16} /> {L('আলোর রেখা দেখাও', 'Show light rays')}
              </Pill>
            </div>
          </Panel>
        </>
      }
    />
  )
}
