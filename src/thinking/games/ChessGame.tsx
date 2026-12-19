import { useState } from 'react'
import { Star, RotateCcw, X } from 'lucide-react'
import { useT } from '../../i18n/useT'
import { freshPuzzle } from '../fresh'
import { applyMove, attacked, chessLevel, chessSig, chessStars, isMate, legalMoves, makeChess, movesFrom, pieceName } from './chess'
import './ChessGame.css'
import { ChessPiece } from './ChessPiece'
import { place } from '../bands'
import type { PieceType } from './chess'
import type { GameProps } from './types'

export function ChessGame(props: GameProps) {
  const { L, pick } = useT()
  const band = place(props.level).band
  const choices: PieceType[] =
    band === 0
      ? ['R', 'B', 'K']
      : band === 1
        ? ['R', 'B', 'K', 'N']
        : band === 2
          ? ['R', 'B', 'K', 'N', 'Q', 'P']
          : band === 3
            ? ['R', 'B', 'K', 'N', 'Q']
            : band === 4
              ? ['Q', 'R']
              : ['Q', 'R', 'B', 'N']
  const [type, setType] = useState<PieceType>(choices[0])
  return <div className="chess-layout">
    <aside className="chess-picker text-center">
      <h2 className="mb-2 text-center font-bold">{L('ঘুঁটি বাছো', 'Choose a piece')}</h2>
      <p className="mb-3 text-center text-sm text-ink/60">{L('বদলালে নতুন ধাঁধা শুরু হবে।', 'Changing piece starts a new puzzle.')}</p>
      <div className="chess-choices">
        {choices.map(t => <button key={t} aria-pressed={type===t} onClick={() => setType(t)} className="chess-choice">
          <span className="block size-14"><ChessPiece type={t}/></span><span className="text-sm font-bold">{pick(pieceName(t))}</span>
        </button>)}
      </div>
    </aside>
    <ChessRound key={type} {...props} type={type}/>
  </div>
}

function ChessRound({ level, kidId, onFinish, type }: GameProps & { type: PieceType }) {
  const { L, N, pick } = useT()
  const [p] = useState(() =>
    freshPuzzle(
      kidId,
      `chess-${level}-${type}`,
      (r) => {
        const spec = chessLevel(level)
        const pieces: PieceType[] = spec.mode === 'mate' && (type === 'B' || type === 'N') ? [type, 'R'] : [type]
        return makeChess({ ...spec, pieces }, r)
      },
      chessSig,
    ),
  )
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
  const restart = () => { setBoard(p.board); setStars(p.stars); select(p.start); setMoves(0); setMistakes(m => m + 1); setMessage(false) }
  return <div className="chess-round">
    <div className="chess-intro">
      <div className="min-w-0 flex-1">
        <p className="text-lg font-bold leading-snug">{pick(pieceName(type))} · {L('চাল', 'Moves')} {N(moves)}</p>
        <p className="leading-snug text-ink/75">{mode === 'mate' ? L('সাদা ঘুঁটি বেছে এক চালে কিস্তিমাত করো।', 'Select a white piece and checkmate in one move.') : mode === 'capture' ? L('কালো ঘুঁটিগুলো ধরো।', 'Capture the black pieces.') : L('তারা থাকা ঘরে ঘুঁটি নিয়ে যাও।', 'Move your piece onto every star.')}</p>
      </div>
      <button className="lift flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-2 font-bold shadow" onClick={restart}><RotateCcw size={18} />{L('আবার শুরু', 'Restart')}</button>
    </div>
    <div className="chess-stage">
    <div className="chess-board" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
      {board.map((c, i) => <button key={i} onClick={() => play(i)} aria-label={`${String.fromCharCode(97 + i % n)}${n - Math.floor(i / n)} ${c === 'rock' ? L('বাধা', 'Blocked square') : c ? pick(pieceName(c.t)) : stars.includes(i) ? L('তারা', 'Star') : L('খালি', 'Empty')}`} aria-pressed={selected === i}
        className={`chess-square ${(Math.floor(i / n) + i % n) % 2 ? 'dark' : ''}`}>
        {i % n === 0 && <span className="chess-coordinate left-1 top-1">{N(n-Math.floor(i/n))}</span>}
        {Math.floor(i/n) === n-1 && <span className="chess-coordinate bottom-1 right-1">{String.fromCharCode(97+i%n)}</span>}
        {c === 'rock' ? <span className="chess-obstacle" aria-hidden="true"><X/></span> : c ? <span className="pointer-events-none block h-[92%] w-[92%]"><ChessPiece type={c.t} white={c.w}/></span> : stars.includes(i) ? <Star className="text-amber-500" fill="currentColor" /> : null}
        {p.spec.showMoves && allowed.includes(i) && <span className="pointer-events-none absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky/75 ring-2 ring-white/80" />}
      </button>)}
    </div>
    </div>
    {(message || board.includes('rock')) && <div className="chess-footer">
    {message && <p role="status" className="text-center font-bold text-berry">{L('অন্য চাল চেষ্টা করো।', 'Try another move.')}</p>}
    {board.includes('rock') && <p className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-1.5 text-center text-xs leading-snug text-ink/70 sm:py-2 sm:text-sm"><X size={16} className="shrink-0"/>{L('চিহ্নিত ঘর বাধা। সেখানে যাওয়া বা তার উপর দিয়ে চলা যায় না। ঘোড়া লাফিয়ে যেতে পারে।', 'Marked squares are blocked. Pieces cannot land there or pass through. Knights can jump over them.')}</p>}
    </div>}
  </div>
}
