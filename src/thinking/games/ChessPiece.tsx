import { useId } from 'react'
import type { PieceType } from './chess'

/** Scalable classic silhouettes with the soft two-tone shading of the reference. */
const outlines: Record<PieceType, string> = {
  R: 'M19 10l2 15q15 5 30 0l2-15-8-1-1 8h-5V8h-7v9h-5l-1-8Z M24 27l-3 29h30l-3-29Z',
  B: 'M36 5c-5-1-8 5-4 9-17 14-20 32-8 42h25c13-13 9-30-4-42l-5 25h-6c0-13 2-20 7-27 3-5-1-8-5-7Z',
  K: 'M33 5h7v7h7v7h-7v8c20-11 29 2 20 16L47 56H25L13 42C3 26 16 17 33 27V19h-8v-7h8Z M29 33c-13-7-15 3 0 12Z M43 33v12c15-9 13-19 0-12Z',
  N: 'M23 56c1-13 13-17 14-29-3 6-9 9-13 10l-4 6-8-2-2-4 14-21 2-9 4-3 6 6c19 3 28 24 19 46Z',
  Q: 'M19 56 10 27c-8-1-8-12-1-13 8-2 12 7 7 12l14 12-4-23c-8-3-6-14 2-14s11 10 4 14l5 21 6-21c-7-4-4-14 4-14s10 11 2 14l-3 23 13-12c-5-5-1-14 7-12 7 1 7 12-1 13L55 56Z',
  P: 'M36 10c-14 0-16 17-7 23l-5 4 1 5h7c-2 16-16 14-17 25h42c-1-11-15-9-17-25h7l1-5-5-4c9-6 7-23-7-23Z',
}
export function ChessPiece({ type, white = true }: { type: PieceType; white?: boolean }) {
  const id = useId()
  const base = white ? '#f9f9f7' : '#595957'
  const shadow = white ? '#c9c8c4' : '#424240'
  return <svg viewBox="0 0 76 76" className="h-full w-full" aria-hidden="true">
    <defs><clipPath id={id}><path d={outlines[type]}/></clipPath></defs>
    <g transform="translate(1 2)" stroke="#343532" strokeWidth="1.8" strokeLinejoin="round">
      <path d={outlines[type]} fill={base} fillRule="evenodd"/>
      <path d="M45 0C64 24 54 48 29 70h47V0Z" fill={shadow} stroke="none" clipPath={`url(#${id})`}/>
      <path d={outlines[type]} fill="none"/>
      {type !== 'P' && <path d="M15 68v-7q0-7 8-7h28q8 0 8 7v7Z" fill={base}/>}
      {type !== 'P' && <path d="M17 60q0-4 7-4h27q6 0 6 4" fill="none" stroke={white ? '#fff' : '#858580'} strokeWidth="1.4"/>}
      {type === 'N' && <path d="M26 20q2-6 6-3 1 4-6 3" fill="#343532" stroke="none"/>}
    </g>
  </svg>
}
