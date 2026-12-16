/**
 * Chess, step by step. Pre-school and Class 1 learn how each piece moves by collecting stars;
 * Class 2 captures pieces; Class 3 collects stars without landing where a guard attacks; Classes 4
 * and 5 solve checkmate-in-one puzzles made fresh each time. Rows count from the top (black's side).
 */
import type { Bi } from '../../lib/types'
import { LEVELS, place, step } from '../bands'
import type { Rng } from '../rng'

export type PieceType = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P'
export type Piece = { t: PieceType; w: boolean }
export type Cell = Piece | 'rock' | null

const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
const LINE = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]

/** Squares a piece can move to (captures of the other side included), ignoring checks. */
export function movesFrom(board: Cell[], n: number, from: number, piece: Piece): number[] {
  const r = Math.floor(from / n)
  const c = from % n
  const out: number[] = []
  const inside = (y: number, x: number) => y >= 0 && y < n && x >= 0 && x < n
  const canLand = (cell: Cell) => cell === null || (cell !== 'rock' && cell.w !== piece.w)
  const slide = (dirs: number[][], far: boolean) => {
    for (const [dy, dx] of dirs) {
      let y = r + dy
      let x = c + dx
      while (inside(y, x)) {
        const cell = board[y * n + x]
        if (canLand(cell)) out.push(y * n + x)
        if (cell !== null || !far) break
        y += dy
        x += dx
      }
    }
  }
  switch (piece.t) {
    case 'R':
      slide(LINE, true)
      break
    case 'B':
      slide(DIAG, true)
      break
    case 'Q':
      slide([...LINE, ...DIAG], true)
      break
    case 'K':
      slide([...LINE, ...DIAG], false)
      break
    case 'N':
      for (const [dy, dx] of KNIGHT) if (inside(r + dy, c + dx) && canLand(board[(r + dy) * n + c + dx])) out.push((r + dy) * n + c + dx)
      break
    case 'P': {
      const d = piece.w ? -1 : 1
      if (inside(r + d, c) && board[(r + d) * n + c] === null) {
        out.push((r + d) * n + c)
        const start = piece.w ? n - 2 : 1
        if (r === start && inside(r + 2 * d, c) && board[(r + 2 * d) * n + c] === null) out.push((r + 2 * d) * n + c)
      }
      for (const dx of [-1, 1]) {
        if (!inside(r + d, c + dx)) continue
        const cell = board[(r + d) * n + c + dx]
        if (cell && cell !== 'rock' && cell.w !== piece.w) out.push((r + d) * n + c + dx)
      }
    }
  }
  return out
}

/** Squares a piece attacks (pawns attack diagonally only). */
export function attacksFrom(board: Cell[], n: number, from: number, piece: Piece): number[] {
  if (piece.t !== 'P') {
    // Attacks include squares with own pieces (they are defended); use an empty-of-own view.
    const view = board.map((cell, i) => (i !== from && cell && cell !== 'rock' && cell.w === piece.w ? { t: 'P' as const, w: !piece.w } : cell))
    return movesFrom(view, n, from, piece)
  }
  const r = Math.floor(from / n)
  const c = from % n
  const d = piece.w ? -1 : 1
  return [-1, 1].filter((dx) => r + d >= 0 && r + d < n && c + dx >= 0 && c + dx < n).map((dx) => (r + d) * n + c + dx)
}

export function attacked(board: Cell[], n: number, sq: number, byWhite: boolean) {
  return board.some((cell, i) => cell && cell !== 'rock' && cell.w === byWhite && attacksFrom(board, n, i, cell).includes(sq))
}

export type Move = { from: number; to: number }

export function applyMove(board: Cell[], n: number, m: Move): Cell[] {
  const next = [...board]
  const p = next[m.from] as Piece
  next[m.to] = p.t === 'P' && (Math.floor(m.to / n) === 0 || Math.floor(m.to / n) === n - 1) ? { t: 'Q', w: p.w } : p
  next[m.from] = null
  return next
}

const kingOf = (board: Cell[], white: boolean) => board.findIndex((c) => c && c !== 'rock' && c.t === 'K' && c.w === white)

export const inCheck = (board: Cell[], n: number, white: boolean) => attacked(board, n, kingOf(board, white), !white)

export function legalMoves(board: Cell[], n: number, white: boolean): Move[] {
  const out: Move[] = []
  board.forEach((cell, from) => {
    if (!cell || cell === 'rock' || cell.w !== white) return
    for (const to of movesFrom(board, n, from, cell)) {
      const target = board[to]
      if (target && target !== 'rock' && target.t === 'K') continue
      if (!inCheck(applyMove(board, n, { from, to }), n, white)) out.push({ from, to })
    }
  })
  return out
}

export const isMate = (board: Cell[], n: number, white: boolean) => inCheck(board, n, white) && legalMoves(board, n, white).length === 0

// ---------- puzzles ----------

export type Mode = 'stars' | 'capture' | 'safe' | 'mate'

export type ChessSpec = {
  mode: Mode
  n: number
  /** Pieces the child may get (path puzzles), or white's extra pieces (mate puzzles). */
  pieces: PieceType[]
  goals: number
  rocks: number
  guards: number
  /** Black pawns in mate puzzles. */
  pawns: number
  showMoves: boolean
  showDanger: boolean
  topic: Bi
}

export type ChessPuzzle = {
  spec: ChessSpec
  board: Cell[]
  /** Path puzzles: the child's piece and where it starts. */
  start: number
  /** Stars to collect (path and safe puzzles). */
  stars: number[]
  /** Fewest moves to finish (path puzzles), for stars. */
  best: number
}

const NAMES: Record<PieceType, Bi> = {
  K: { bn: 'রাজা', en: 'King' },
  Q: { bn: 'মন্ত্রী', en: 'Queen' },
  R: { bn: 'নৌকা', en: 'Rook' },
  B: { bn: 'হাতি', en: 'Bishop' },
  N: { bn: 'ঘোড়া', en: 'Knight' },
  P: { bn: 'সৈন্য', en: 'Pawn' },
}
export const pieceName = (t: PieceType) => NAMES[t]

const sp = (o: Partial<ChessSpec> & Pick<ChessSpec, 'mode' | 'n' | 'pieces' | 'topic'>): ChessSpec => ({ goals: 1, rocks: 0, guards: 0, pawns: 0, showMoves: true, showDanger: false, ...o })
const name = (t: PieceType, bn: string, en: string): Bi => ({ bn: `${NAMES[t].bn}: ${bn}`, en: `${NAMES[t].en}: ${en}` })

export function chessLevel(level: number): ChessSpec {
  const { band, j, t, champion } = place(level)
  switch (band) {
    case 0: {
      const piece: PieceType = champion ? 'Q' : j < 6 ? 'R' : j < 12 ? 'B' : 'Q'
      return sp({ mode: 'stars', n: 5, pieces: [piece], goals: step(1, 3, t), rocks: step(0, 2, t), topic: name(piece, 'চলা শিখি', 'how it moves') })
    }
    case 1: {
      const piece: PieceType = j < 5 ? 'K' : j < 13 ? 'N' : 'Q'
      const pieces: PieceType[] = j < 13 ? [piece] : ['R', 'B', 'Q', 'N']
      return sp({ mode: 'stars', n: 6, pieces, goals: j < 13 ? step(2, 3, t) : 4, rocks: step(0, 4, t), topic: j < 13 ? name(piece, 'চলা শিখি', 'how it moves') : { bn: 'সব ঘুঁটি', en: 'All the pieces' } })
    }
    case 2:
      return j < 4
        ? sp({ mode: 'capture', n: 8, pieces: ['P'], goals: step(2, 3, j / 3), topic: name('P', 'কোনাকুনি ধরি', 'captures diagonally') })
        : sp({ mode: 'capture', n: 8, pieces: champion ? ['N'] : ['N', 'B', 'R', 'Q'], goals: champion ? 5 : step(2, 4, t), rocks: step(2, 5, t), showMoves: j < 12, topic: { bn: 'ঘুঁটি ধরি', en: 'Capture the pieces' } })
    case 3:
      return sp({ mode: 'safe', n: 8, pieces: ['R', 'B', 'Q', 'N', 'K'], goals: step(2, 4, t), guards: step(1, 3, t), rocks: step(0, 3, t), showDanger: j < 10, topic: { bn: 'নিরাপদ ঘর', en: 'Safe squares' } })
    case 4:
      return sp({ mode: 'mate', n: 8, pieces: [j < 10 ? 'Q' : 'R'], pawns: step(0, 1, t), showMoves: true, topic: j < 10 ? { bn: 'মন্ত্রী দিয়ে কিস্তিমাত', en: 'Checkmate with the queen' } : { bn: 'নৌকা দিয়ে কিস্তিমাত', en: 'Checkmate with the rook' } })
    default:
      return sp({ mode: 'mate', n: 8, pieces: j < 10 ? ['R', 'B'] : champion ? ['Q', 'R', 'N'] : j % 2 ? ['Q', 'N'] : ['R', 'R'], pawns: step(1, 3, t), showMoves: j < 10, topic: { bn: 'এক চালে কিস্তিমাত', en: 'Checkmate in one' } })
  }
}

export const CHESS_LEVELS: ChessSpec[] = Array.from({ length: LEVELS }, (_, i) => chessLevel(i))

/** Squares black guards attack (your own piece does not block them). */
export function dangerSquares(board: Cell[], n: number) {
  const out = new Set<number>()
  board.forEach((cell, i) => {
    if (cell && cell !== 'rock' && !cell.w) attacksFrom(board, n, i, cell).forEach((s) => out.add(s))
  })
  return out
}

/** Fewest moves for the piece to land on every goal (stars, or black pieces to capture). */
export function fewestMoves(p: Pick<ChessPuzzle, 'board' | 'start' | 'stars' | 'spec'>): number {
  const { n, mode } = p.spec
  const piece = p.board[p.start] as Piece
  const goals = mode === 'capture' ? p.board.flatMap((c, i) => (c && c !== 'rock' && !c.w ? [i] : [])) : p.stars
  const danger = mode === 'safe' ? dangerSquares(p.board, n) : new Set<number>()
  const full = (1 << goals.length) - 1
  const seen = new Set<string>()
  let frontier: { pos: number; mask: number }[] = [{ pos: p.start, mask: 0 }]
  for (let d = 0; frontier.length && d < 40; d++) {
    const next: typeof frontier = []
    for (const s of frontier) {
      if (s.mask === full) return d
      // The board as it is now: captured goals are gone, the piece is where it stands.
      const board = p.board.map((cell, i) => {
        if (i === p.start) return null
        const g = goals.indexOf(i)
        if (mode === 'capture' && g >= 0 && s.mask & (1 << g)) return null
        return cell
      })
      board[s.pos] = piece
      for (const to of movesFrom(board, n, s.pos, piece)) {
        if (danger.has(to)) continue
        const g = goals.indexOf(to)
        const mask = g >= 0 ? s.mask | (1 << g) : s.mask
        const key = `${to}:${mask}`
        if (seen.has(key)) continue
        seen.add(key)
        next.push({ pos: to, mask })
      }
    }
    frontier = next
  }
  return -1
}

function emptySquares(board: Cell[], avoid: Set<number>) {
  return board.flatMap((c, i) => (c === null && !avoid.has(i) ? [i] : []))
}

function pathPuzzle(spec: ChessSpec, rng: Rng): ChessPuzzle {
  const { n } = spec
  for (;;) {
    const board: Cell[] = new Array(n * n).fill(null)
    const type = rng.pick(spec.pieces)
    const start = rng.int(0, n * n - 1)
    board[start] = { t: type, w: true }
    const used = new Set([start])
    for (let k = 0; k < spec.rocks; k++) {
      const sq = rng.pick(emptySquares(board, used))
      board[sq] = 'rock'
    }
    const guardTypes: PieceType[] = ['R', 'B', 'N', 'Q']
    for (let k = 0; k < spec.guards; k++) board[rng.pick(emptySquares(board, used))] = { t: rng.pick(guardTypes), w: false }
    const danger = spec.mode === 'safe' ? dangerSquares(board, n) : new Set<number>()
    if (danger.has(start)) continue
    const stars: number[] = []
    if (spec.mode === 'capture') {
      for (let k = 0; k < spec.goals; k++) board[rng.pick(emptySquares(board, used))] = { t: rng.pick(['P', 'N', 'B', 'R'] as PieceType[]), w: false }
    } else {
      for (let k = 0; k < spec.goals; k++) {
        const free = emptySquares(board, new Set([...used, ...stars, ...danger]))
        if (!free.length) break
        stars.push(rng.pick(free))
      }
    }
    const puzzle = { spec, board, start, stars, best: 0 }
    const best = fewestMoves(puzzle)
    // Solvable, and not every goal one hop away from the start.
    if (best >= Math.max(2, spec.goals)) return { ...puzzle, best }
  }
}

/** A white pawn and black pieces it can take one after another, moving up the board. */
function pawnPuzzle(spec: ChessSpec, rng: Rng): ChessPuzzle {
  const n = spec.n
  for (;;) {
    const board: Cell[] = new Array(n * n).fill(null)
    let r = n - 2
    let c = rng.int(1, n - 2)
    const start = r * n + c
    board[start] = { t: 'P', w: true }
    let ok = true
    for (let k = 0; k < spec.goals; k++) {
      r -= rng.int(0, 1) // sometimes a step forward first
      const dc = c === 0 ? 1 : c === n - 1 ? -1 : rng.pick([-1, 1])
      r -= 1
      c += dc
      if (r < 1) {
        ok = false
        break
      }
      board[r * n + c] = { t: rng.pick(['P', 'N', 'B'] as PieceType[]), w: false }
    }
    if (!ok) continue
    const puzzle = { spec, board, start, stars: [], best: 0 }
    const best = fewestMoves(puzzle)
    if (best > 0) return { ...puzzle, best }
  }
}

/** A checkmate-in-one: white to move, one (or two) moves give mate. */
function matePuzzle(spec: ChessSpec, rng: Rng): ChessPuzzle {
  const n = 8
  for (let tries = 0; tries < 200000; tries++) {
    const board: Cell[] = new Array(64).fill(null)
    // The black king usually sits on an edge, where mates happen.
    const edge = rng.chance(0.8)
    const bk = edge ? (rng.chance(0.6) ? rng.int(0, 7) : rng.pick([0, 7]) + 8 * rng.int(0, 7)) : rng.int(0, 63)
    board[bk] = { t: 'K', w: false }
    const near = (a: number, b: number) => Math.abs(Math.floor(a / 8) - Math.floor(b / 8)) <= 1 && Math.abs((a % 8) - (b % 8)) <= 1
    const free = () => board.flatMap((c, i) => (c === null ? [i] : []))
    const wk = rng.pick(free().filter((i) => !near(i, bk)))
    board[wk] = { t: 'K', w: true }
    for (const t of spec.pieces) board[rng.pick(free())] = { t, w: true }
    for (let k = 0; k < spec.pawns; k++) {
      const sq = rng.pick(free().filter((i) => i >= 8 && i < 48))
      board[sq] = { t: 'P', w: false }
    }
    if (inCheck(board, n, false) || inCheck(board, n, true)) continue
    const mates = legalMoves(board, n, true).filter((m) => isMate(applyMove(board, n, m), n, false))
    if (mates.length >= 1 && mates.length <= (spec.pieces.length > 1 ? 1 : 2)) return { spec, board, start: -1, stars: [], best: 1 }
  }
  throw new Error('no mate found')
}

export function makeChess(spec: ChessSpec, rng: Rng): ChessPuzzle {
  if (spec.mode === 'mate') return matePuzzle(spec, rng)
  if (spec.mode === 'capture' && spec.pieces[0] === 'P' && spec.pieces.length === 1) return pawnPuzzle(spec, rng)
  return pathPuzzle(spec, rng)
}

export const chessSig = (p: ChessPuzzle) => p.board.map((c) => (c === null ? '.' : c === 'rock' ? '#' : c.w ? c.t : c.t.toLowerCase())).join('') + p.stars.join(',')

/** Path puzzles: 3 stars at the fewest moves, 2 within two more, else 1; each mistake costs one. */
export function chessStars(spec: ChessSpec, moves: number, best: number, mistakes: number) {
  const base = spec.mode === 'mate' ? 3 : moves <= best ? 3 : moves <= best + 2 ? 2 : 1
  return Math.max(1, base - mistakes)
}
