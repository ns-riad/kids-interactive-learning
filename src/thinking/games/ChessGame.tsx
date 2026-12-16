import { useState } from 'react'
import { Star, RotateCcw } from 'lucide-react'
import { useT } from '../../i18n/useT'
import { freshPuzzle } from '../fresh'
import { applyMove, attacked, chessLevel, chessSig, chessStars, isMate, legalMoves, makeChess, movesFrom, pieceName } from './chess'
import { ChessPiece } from './ChessPiece'
import { place } from '../bands'
import type { PieceType } from './chess'
import type { GameProps } from './types'

export function ChessGame(props: GameProps) {
  const { L, pick } = useT()
  const band = place(props.level).band
  const choices: PieceType[] = band === 0 ? ['R', 'B', 'K'] : band === 1 ? ['R', 'B', 'K', 'N'] : ['R', 'B', 'K', 'N', 'Q', 'P']
  const [type, setType] = useState<PieceType>(choices[0])
  return <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-[8rem_minmax(0,1fr)]">
    <aside className="rounded-3xl bg-white p-3 shadow">
      <h2 className="mb-2 text-center font-bold">{L('ঘুঁটি বাছো', 'Choose a piece')}</h2>
      <p className="mb-3 text-center text-sm text-ink/60">{L('বদলালে নতুন ধাঁধা শুরু হবে।', 'Changing piece starts a new puzzle.')}</p>
      <div className="flex flex-wrap justify-center gap-2 md:flex-col">
        {choices.map(t => <button key={t} aria-pressed={type===t} onClick={() => setType(t)} className={`flex w-20 flex-col items-center rounded-2xl p-2 md:w-full ${type===t ? 'bg-sky/15 ring-2 ring-sky' : 'bg-cream hover:bg-sky/10'}`}>
          <span className="block size-14"><ChessPiece type={t}/></span><span className="text-sm font-bold">{pick(pieceName(t))}</span>
        </button>)}
      </div>
    </aside>
    <ChessRound key={type} {...props} type={type}/>
  </div>
}

function ChessRound({ level, kidId, onFinish, type }: GameProps & { type: PieceType }) {
  const { L, N, pick } = useT()
  const [p] = useState(() => freshPuzzle(kidId, `chess-${level}-${type}`, r => makeChess({ ...chessLevel(level), pieces: [type] }, r), chessSig))
  const [board, setBoard] = useState(p.board)
  const [selected, select] = useState(p.start)
  const [stars, setStars] = useState(p.stars)
  const [moves, setMoves] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [message, setMessage] = useState(false)
  const { n, mode } = p.spec
  const piece = board[selected]
  const allowed = piece && piece !== 'rock' && piece.w
    ? mode === 'mate' ? legalMoves(board, n, true).filter(m => m.from === selected).map(m => m.to) : movesFrom(board, n, selected, piece)
    : []
  const play = (to: number) => {
    const cell = board[to]
    if (cell && cell !== 'rock' && cell.w) { select(to); return }
    if (!allowed.includes(to)) { setMessage(true); setMistakes(m => m + 1); return }
    const next = applyMove(board, n, { from: selected, to })
    if ((mode === 'safe' && (cell !== null || attacked(next, n, to, false))) || (mode === 'mate' && !isMate(next, n, false))) {
      setMessage(true); setMistakes(m => m + 1); return
    }
    const remaining = stars.filter(s => s !== to)
    setBoard(next); select(to); setStars(remaining); setMoves(moves + 1); setMessage(false)
    const done = mode === 'mate' || (mode === 'capture' ? !next.some(c => c && c !== 'rock' && !c.w) : remaining.length === 0)
    if (done) onFinish(chessStars(p.spec, moves + 1, p.best, mistakes), L(`${N(moves + 1)} চালে শেষ!`, `Finished in ${moves + 1} moves!`))
  }
  return <div className="mx-auto w-full max-w-xl space-y-3">
    <p className="text-center text-lg font-bold">{pick(pieceName(type))} · {L('চাল', 'Moves')} {N(moves)}</p>
    <p className="text-center">{mode === 'mate' ? L('সাদা ঘুঁটি বেছে এক চালে কিস্তিমাত করো।', 'Select a white piece and checkmate in one move.') : mode === 'capture' ? L('কালো ঘুঁটিগুলো ধরো।', 'Capture the black pieces.') : L('তারা থাকা ঘরে ঘুঁটি নিয়ে যাও।', 'Move your piece onto every star.')}</p>
    <div className="grid overflow-hidden rounded-2xl border-4 border-white shadow" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
      {board.map((c, i) => <button key={i} onClick={() => play(i)} aria-label={`${String.fromCharCode(97 + i % n)}${n - Math.floor(i / n)} ${c && c !== 'rock' ? pick(pieceName(c.t)) : stars.includes(i) ? L('তারা', 'Star') : L('খালি', 'Empty')}`} aria-pressed={selected === i}
        className={`relative flex aspect-square items-center justify-center text-3xl sm:text-5xl ${(Math.floor(i / n) + i % n) % 2 ? 'bg-leaf/30' : 'bg-white'} ${selected === i ? 'ring-4 ring-inset ring-tiger' : ''}`}>
        {c === 'rock' ? '●' : c ? <span className="pointer-events-none block h-[85%] w-[85%]"><ChessPiece type={c.t} white={c.w}/></span> : stars.includes(i) ? <Star className="text-tiger" fill="currentColor" /> : null}
        {p.spec.showMoves && allowed.includes(i) && <span className="pointer-events-none absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky/75 ring-2 ring-white/80" />}
      </button>)}
    </div>
    {message && <p role="status" className="text-center text-berry">{L('অন্য চাল চেষ্টা করো।', 'Try another move.')}</p>}
    <button className="lift mx-auto flex items-center gap-2 rounded-full bg-white px-5 py-3 shadow" onClick={() => { setBoard(p.board); setStars(p.stars); select(p.start); setMoves(0); setMistakes(m => m + 1); setMessage(false) }}><RotateCcw size={20} />{L('আবার শুরু', 'Restart')}</button>
  </div>
}
