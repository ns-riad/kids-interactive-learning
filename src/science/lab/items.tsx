/**
 * The things on the Build it bench, each a small drawing centred on 0, 0 inside a 48 x 48 box, in the site palette.
 */
import type { ReactNode } from 'react'
import { C } from '../scenes/draw'
import type { Bi } from '../../lib/types'

export type LabItem = { name: Bi; draw: ReactNode }

const b = (bn: string, en: string): Bi => ({ bn, en })

export const ITEMS: Record<string, LabItem> = {
  beaker: {
    name: b('পানির বিকার', 'Beaker of water'),
    draw: (
      <g>
        <path d="M-16 -18 V16 Q-16 20 -12 20 H12 Q16 20 16 16 V-18" fill="#eaf6ff" stroke={C.glass} strokeWidth={2.5} />
        <rect x={-14} y={-4} width={28} height={22} rx={3} fill={C.water} />
      </g>
    ),
  },
  egg: { name: b('ডিম', 'Egg'), draw: <ellipse rx={12} ry={16} fill="#fbf3e4" stroke="#d9c7a8" strokeWidth={2} /> },
  salt: {
    name: b('এক চামচ লবণ', 'A spoon of salt'),
    draw: (
      <g>
        <path d="M-20 10 L6 -2" stroke={C.metal} strokeWidth={4} strokeLinecap="round" />
        <ellipse cx={12} cy={-6} rx={10} ry={6} fill={C.metal} />
        <ellipse cx={12} cy={-8} rx={8} ry={4} fill="#fff" />
      </g>
    ),
  },
  torch: {
    name: b('টর্চ', 'Torch'),
    draw: (
      <g>
        <rect x={-20} y={-6} width={26} height={12} rx={3} fill="#4b5563" />
        <path d="M6 -10 L18 -14 V14 L6 10 Z" fill={C.sun} stroke="#f5a623" strokeWidth={1.5} />
      </g>
    ),
  },
  magnet: {
    name: b('চুম্বক', 'Magnet'),
    draw: (
      <g>
        <path d="M-14 16 V-4 A14 14 0 0 1 14 -4 V16 H6 V-4 A6 6 0 0 0 -6 -4 V16 Z" fill={C.red} />
        <rect x={-14} y={10} width={8} height={6} fill="#e5e7eb" />
        <rect x={6} y={10} width={8} height={6} fill="#e5e7eb" />
      </g>
    ),
  },
  battery: {
    name: b('ব্যাটারি', 'Battery'),
    draw: (
      <g>
        <rect x={-18} y={-9} width={32} height={18} rx={3} fill={C.leaf} />
        <rect x={14} y={-4} width={4} height={8} fill={C.metal} />
        <text x={-2} y={4} textAnchor="middle" fontSize={11} fontWeight={800} fill="#fff">
          +
        </text>
      </g>
    ),
  },
  switch: {
    name: b('সুইচ', 'Switch'),
    draw: (
      <g>
        <rect x={-18} y={4} width={36} height={8} rx={2} fill="#8a5a2b" />
        <circle cx={-12} cy={4} r={3} fill={C.metal} />
        <circle cx={12} cy={4} r={3} fill={C.metal} />
        <path d="M-12 4 L10 -8" stroke={C.metal} strokeWidth={3} strokeLinecap="round" />
      </g>
    ),
  },
  bulb: {
    name: b('বাতি', 'Bulb'),
    draw: (
      <g>
        <circle cy={-4} r={12} fill="#fff8d6" stroke={C.glass} strokeWidth={2} />
        <path d="M-4 0 L-2 -8 L2 0 L4 -8" stroke="#d59a00" strokeWidth={1.5} fill="none" />
        <rect x={-7} y={8} width={14} height={10} rx={2} fill={C.metal} />
      </g>
    ),
  },
  eraser: {
    name: b('রাবার', 'Eraser'),
    draw: (
      <g transform="rotate(-12)">
        <rect x={-16} y={-8} width={32} height={16} rx={3} fill="#f7a8b8" />
        <rect x={-16} y={-8} width={12} height={16} rx={3} fill={C.sky} />
      </g>
    ),
  },
  feather: {
    name: b('পালক', 'Feather'),
    draw: (
      <g transform="rotate(-30)">
        <path d="M0 -20 Q12 -4 0 18 Q-12 -4 0 -20 Z" fill="#e5e7eb" stroke="#9aa4ad" />
        <path d="M0 -18 V22" stroke="#9aa4ad" strokeWidth={1.5} />
      </g>
    ),
  },
  cat: {
    name: b('কাগজের বিড়াল', 'Cut-out cat'),
    draw: <path d="M-12 18 V-4 L-15 -18 L-6 -10 H6 L15 -18 L12 -4 V18 Z" fill="#8b5e34" />,
  },
  screen: {
    name: b('সাদা পর্দা', 'White screen'),
    draw: (
      <g>
        <rect x={-10} y={-20} width={20} height={34} fill="#f1ede4" stroke="#cfc8b8" strokeWidth={2} />
        <path d="M-10 14 L-14 20 M10 14 L14 20" stroke="#8a5a2b" strokeWidth={3} strokeLinecap="round" />
      </g>
    ),
  },
  nails: {
    name: b('লোহার পেরেক', 'Iron nails'),
    draw: (
      <g stroke="#6b7280" strokeWidth={3} strokeLinecap="round">
        <path d="M-14 12 L-4 -14 M-2 14 L8 -12 M8 16 L18 -8" />
        <path d="M-8 -14 H0 M4 -12 H12 M14 -8 H22" strokeWidth={4} />
      </g>
    ),
  },
  clip: {
    name: b('কাগজের ক্লিপ', 'Paper clip'),
    draw: <path d="M-6 -16 V12 A6 6 0 0 0 6 12 V-12 A4 4 0 0 0 -2 -12 V8" fill="none" stroke={C.metal} strokeWidth={3} strokeLinecap="round" />,
  },
  thermometer: {
    name: b('থার্মোমিটার', 'Thermometer'),
    draw: (
      <g>
        <rect x={-4} y={-20} width={8} height={32} rx={4} fill="#fff" stroke={C.metal} strokeWidth={2} />
        <circle cy={15} r={6} fill={C.berry} />
        <rect x={-1.5} y={-4} width={3} height={16} fill={C.berry} />
      </g>
    ),
  },
  seeds: {
    name: b('ছোলার বীজ', 'Seeds'),
    draw: (
      <g fill="#d8b16a" stroke="#a8823e" strokeWidth={1}>
        <ellipse cx={-8} cy={-4} rx={6} ry={5} />
        <ellipse cx={6} cy={-6} rx={6} ry={5} />
        <ellipse cx={0} cy={6} rx={6} ry={5} />
        <ellipse cx={12} cy={6} rx={5} ry={4} />
      </g>
    ),
  },
  ice: {
    name: b('বরফের বিকার', 'Beaker of ice'),
    draw: (
      <g>
        <path d="M-16 -18 V16 Q-16 20 -12 20 H12 Q16 20 16 16 V-18" fill="#eaf6ff" stroke={C.glass} strokeWidth={2.5} />
        <rect x={-12} y={4} width={11} height={11} rx={2} fill="#dff3ff" stroke="#9fd3f5" />
        <rect x={2} y={2} width={11} height={11} rx={2} fill="#dff3ff" stroke="#9fd3f5" />
        <rect x={-5} y={-8} width={11} height={11} rx={2} fill="#dff3ff" stroke="#9fd3f5" />
      </g>
    ),
  },
  burner: {
    name: b('স্পিরিট ল্যাম্প', 'Spirit lamp'),
    draw: (
      <g>
        <path d="M-14 18 Q-16 2 0 2 Q16 2 14 18 Z" fill="#cfe8f5" stroke={C.glass} strokeWidth={2} />
        <rect x={-3} y={-4} width={6} height={7} fill={C.metal} />
        <path d="M0 -20 Q-7 -10 0 -4 Q7 -10 0 -20 Z" fill="#ff8a3d" />
      </g>
    ),
  },
  ball: { name: b('বল', 'Ball'), draw: <circle r={14} fill={C.berry} stroke="#fff" strokeWidth={2} /> },
  cotton: {
    name: b('ভেজানোর তুলা', 'Cotton wool'),
    draw: (
      <g fill="#fff" stroke="#d1d5db" strokeWidth={1.5}>
        <circle cx={-8} cy={2} r={9} />
        <circle cx={6} cy={-2} r={10} />
        <circle cx={10} cy={8} r={8} />
        <circle cx={-2} cy={9} r={8} />
      </g>
    ),
  },
  jug: {
    name: b('পানির জগ', 'Water jug'),
    draw: (
      <g>
        <path d="M-12 -16 H10 L12 18 H-14 Z" fill="#eaf6ff" stroke={C.glass} strokeWidth={2} />
        <path d="M-12 -16 L-18 -20" stroke={C.glass} strokeWidth={2} />
        <path d="M10 -8 Q20 -4 11 8" fill="none" stroke={C.glass} strokeWidth={2.5} />
        <rect x={-12} y={0} width={23} height={17} fill={C.water} />
      </g>
    ),
  },
  funnel: {
    name: b('মাটিভরা ফানেল', 'Funnel of soil'),
    draw: (
      <g>
        <path d="M-20 -16 H20 L4 8 V20 H-4 V8 Z" fill="#eaf6ff" stroke={C.glass} strokeWidth={2} />
        <path d="M-14 -10 H14 L3 5 H-3 Z" fill="#8a5a33" />
      </g>
    ),
  },
  glass: {
    name: b('খালি গ্লাস', 'Empty glass'),
    draw: <path d="M-13 -16 L-10 18 H10 L13 -16" fill="#fff" stroke={C.glass} strokeWidth={2.5} />,
  },
  ruler: {
    name: b('মাপার ফিতা', 'Measuring tape'),
    draw: (
      <g>
        <rect x={-22} y={-6} width={44} height={12} rx={2} fill={C.sun} />
        {[-16, -8, 0, 8, 16].map((x) => (
          <path key={x} d={`M${x} -6 v6`} stroke="#8a5a2b" strokeWidth={1.5} />
        ))}
      </g>
    ),
  },
  flag: {
    name: b('লক্ষ্যের পতাকা', 'Target flag'),
    draw: (
      <g>
        <path d="M-8 20 V-18" stroke="#4b5563" strokeWidth={3} strokeLinecap="round" />
        <path d="M-8 -18 L14 -10 L-8 -2 Z" fill={C.grape} />
      </g>
    ),
  },
  wedge: { name: b('ঠেকনা', 'Pivot block'), draw: <path d="M0 -14 L18 16 H-18 Z" fill="#6b7280" /> },
  plank: {
    name: b('লম্বা তক্তা', 'Long plank'),
    draw: (
      <g transform="rotate(-10)">
        <rect x={-23} y={-5} width={46} height={10} rx={2} fill="#a0703f" />
        <path d="M-16 0 H-4 M4 -1 H16" stroke="#7a5230" strokeWidth={1} />
      </g>
    ),
  },
  stone: { name: b('ভারী পাথর', 'Heavy stone'), draw: <path d="M-16 12 Q-20 -6 -4 -14 Q14 -16 18 2 Q18 16 0 16 Z" fill="#8a8f96" stroke="#5b6168" strokeWidth={2} /> },
}
