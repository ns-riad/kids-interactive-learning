import { useId } from 'react'
import type { PieceType } from './chess'

const colors: Record<PieceType, [string, string]> = {
  R: ['#6eb5ff', '#2152a0'], B: ['#a78bfa', '#6241a0'], K: ['#ffd975', '#b47714'],
  N: ['#68d5bb', '#18745b'], Q: ['#fca6c2', '#a73564'], P: ['#ffb777', '#aa5323'],
}
const outlines: Record<PieceType, string> = {
  R: 'M17 14h8v7h7v-7h8v7h7v-7h8v16l-8 6v19H25V36l-8-6Z',
  B: 'M36 9C27 19 21 24 24 32c2 5 6 7 12 7s10-2 12-7c3-8-3-13-12-23ZM28 40h16l4 15H24Z',
  K: 'M32 8h8v8h8v7h-8v9h-8v-9h-8v-7h8ZM23 34q13-8 26 0l-6 21H29Z',
  N: 'M23 54l4-17-8 3-6-7 13-19 15-5-2 8q18 6 17 24l-2 13ZM26 15l-2-7 10 5Z',
  Q: 'M19 24l10 7 7-14 7 14 10-7-8 30H27ZM16 17a4 4 0 1 0 0 .1ZM36 9a4 4 0 1 0 0 .1ZM56 17a4 4 0 1 0 0 .1Z',
  P: 'M46 21a10 10 0 1 0-20 0 10 10 0 0 0 20 0ZM29 34h14l5 20H24Z',
}
/** Original vector pieces, with a consistent bevel and a distinct colour for each piece. */
export function ChessPiece({ type, white = true }: { type: PieceType; white?: boolean }) {
  const id = useId()
  const [light, dark] = white ? colors[type] : ['#718096', '#172234']
  return <svg viewBox="0 0 72 72" className="h-full w-full drop-shadow-md" aria-hidden="true">
    <defs><linearGradient id={id} x1="0" x2="1" y1="0" y2="1"><stop stopColor={light}/><stop offset="1" stopColor={dark}/></linearGradient></defs>
    <ellipse cx="36" cy="64" rx="25" ry="5" fill="#0f172a" opacity=".17"/>
    <g fill={`url(#${id})`} stroke={white ? dark : '#152133'} strokeWidth="1.6" strokeLinejoin="round">
      <path d={outlines[type]}/>
      <path d="M23 52h26l4 7H19ZM18 59h36l3 6H15Z"/>
    </g>
    <path d="M24 56h23M21 62h29" stroke="white" strokeWidth="1.7" opacity=".5" strokeLinecap="round"/>
    {type==='N' && <circle cx="35" cy="25" r="2" fill="#112b35"/>}
    {type==='B' && <path d="m38 19-8 10" stroke="#fff" strokeWidth="2.5" opacity=".8"/>}
  </svg>
}
