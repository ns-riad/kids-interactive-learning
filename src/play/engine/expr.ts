/**
 * Typed maths answers ("expr" questions): a player types an expression and it is marked right when it is
 * EQUIVALENT to the teacher's answer, not when the text is the same.
 *
 * Two modes:
 *  - boolean (digital logic): variables are single letters (case does not matter); NOT is A' or ~A or !A or
 *    NOT A; AND is AB, A·B, A*B, A&B or A AND B; OR is A+B, A|B or A OR B; XOR is A^B, A⊕B or A XOR B;
 *    constants 0 and 1. Equivalent = the same truth table over every variable used (up to 12 variables).
 *  - algebra: numbers, single-letter variables, + - * / ^, brackets, implicit multiplication (2x, 3(x+1),
 *    xy = x·y), sqrt, sin, cos, tan, ln, log, exp, abs, pi. Equivalent = the same value at many seeded
 *    random points, with a small relative tolerance.
 * Bangla digits, × ÷ − · and ² ³ are read as well.
 */

export type ExprMode = 'boolean' | 'algebra'

export type Node =
  | { k: 'num'; v: number }
  | { k: 'var'; n: string }
  | { k: 'not'; a: Node }
  | { k: 'and' | 'or' | 'xor' | 'add' | 'sub' | 'mul' | 'div' | 'pow'; a: Node; b: Node }
  | { k: 'neg'; a: Node }
  | { k: 'fn'; f: string; a: Node }

export type Parsed = { ok: true; node: Node; vars: string[] } | { ok: false; error: string }

/** Longest expression a player may type (the answer rules allow 60 letters). */
export const EXPR_LEN = 60
const MAX_BOOL_VARS = 12
const FUNCS = ['sqrt', 'sin', 'cos', 'tan', 'ln', 'log', 'exp', 'abs']
/** Names read as one word in algebra, longest first. */
const NAMES = ['sqrt', 'sin', 'cos', 'tan', 'log', 'exp', 'abs', 'ln', 'pi']

type Tok = { t: 'num'; v: number } | { t: 'id'; v: string } | { t: 'op'; v: string }

function normalise(s: string): string {
  return s
    .normalize('NFC')
    .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
    .replace(/[×∙⋅·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/[−–]/g, '-')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/[’′‘`]/g, "'")
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt')
}

function tokenize(src: string, mode: ExprMode): Tok[] | string {
  const s = normalise(src)
  const out: Tok[] = []
  let i = 0
  while (i < s.length) {
    const c = s[i]
    if (/\s/.test(c)) {
      i++
      continue
    }
    // In logic a dot is AND (A.B).
    if (mode === 'boolean' && c === '.') {
      out.push({ t: 'op', v: '*' })
      i++
      continue
    }
    if (/[0-9.]/.test(c)) {
      let j = i
      while (j < s.length && /[0-9.]/.test(s[j])) j++
      const v = Number(s.slice(i, j))
      if (!Number.isFinite(v)) return `"${s.slice(i, j)}" is not a number`
      out.push({ t: 'num', v })
      i = j
      continue
    }
    if (/[A-Za-z]/.test(c)) {
      let j = i
      while (j < s.length && /[A-Za-z]/.test(s[j])) j++
      const word = s.slice(i, j)
      const low = word.toLowerCase()
      if (mode === 'boolean' && ['and', 'or', 'not', 'xor'].includes(low)) out.push({ t: 'op', v: low })
      else if (mode === 'boolean') for (const ch of word) out.push({ t: 'id', v: ch.toUpperCase() })
      else {
        // Several letters together are single-letter variables multiplied (xy = x·y); a function name or pi
        // at the start is read as such (sinx = sin x, 2pir = 2·pi·r).
        let k = 0
        while (k < word.length) {
          const f = NAMES.find((n) => word.toLowerCase().startsWith(n, k))
          if (f) {
            out.push({ t: 'id', v: f })
            k += f.length
          } else out.push({ t: 'id', v: word[k++] })
        }
      }
      i = j
      continue
    }
    if ("+-*/^()'~!&|⊕¬∧∨".includes(c)) {
      out.push({ t: 'op', v: c })
      i++
      continue
    }
    return `"${c}" cannot be used here`
  }
  return out
}

class Parser {
  i = 0
  toks: Tok[]
  mode: ExprMode
  constructor(toks: Tok[], mode: ExprMode) {
    this.toks = toks
    this.mode = mode
  }
  peek = () => this.toks[this.i]
  isOp = (...v: string[]) => {
    const t = this.peek()
    return t?.t === 'op' && v.includes(t.v)
  }
  take = () => this.toks[this.i++]
  expect(v: string) {
    if (!this.isOp(v)) throw new Error(`missing "${v}"`)
    this.i++
  }
  /** Can the next token start a factor (for multiplication without a sign)? */
  startsFactor() {
    const t = this.peek()
    if (!t) return false
    if (t.t !== 'op') return true
    return t.v === '(' || (this.mode === 'boolean' && ['~', '!', '¬', 'not'].includes(t.v))
  }

  // ----- boolean: or > xor > and > not > postfix ' > atom -----
  bOr(): Node {
    let a = this.bXor()
    while (this.isOp('+', '|', '∨', 'or')) {
      this.take()
      a = { k: 'or', a, b: this.bXor() }
    }
    return a
  }
  bXor(): Node {
    let a = this.bAnd()
    while (this.isOp('^', '⊕', 'xor')) {
      this.take()
      a = { k: 'xor', a, b: this.bAnd() }
    }
    return a
  }
  bAnd(): Node {
    let a = this.bNot()
    for (;;) {
      if (this.isOp('*', '&', '∧', 'and')) this.take()
      else if (!this.startsFactor()) break
      a = { k: 'and', a, b: this.bNot() }
    }
    return a
  }
  bNot(): Node {
    if (this.isOp('~', '!', '¬', 'not')) {
      this.take()
      return { k: 'not', a: this.bNot() }
    }
    let a = this.bAtom()
    while (this.isOp("'")) {
      this.take()
      a = { k: 'not', a }
    }
    return a
  }
  bAtom(): Node {
    const t = this.take()
    if (!t) throw new Error('the expression ends too early')
    if (t.t === 'num') {
      if (t.v !== 0 && t.v !== 1) throw new Error('only 0 and 1 can be used as values')
      return { k: 'num', v: t.v }
    }
    if (t.t === 'id') return { k: 'var', n: t.v }
    if (t.v === '(') {
      const e = this.bOr()
      this.expect(')')
      return e
    }
    throw new Error(`"${t.v}" is in the wrong place`)
  }

  // ----- algebra: sum > product > unary minus > power > atom -----
  aSum(): Node {
    let a = this.aProd()
    while (this.isOp('+', '-')) {
      const op = this.take().v
      a = { k: op === '+' ? 'add' : 'sub', a, b: this.aProd() }
    }
    return a
  }
  aProd(): Node {
    let a = this.aUnary()
    for (;;) {
      let k: 'mul' | 'div' = 'mul'
      if (this.isOp('*', '/')) k = this.take().v === '*' ? 'mul' : 'div'
      else if (!this.startsFactor()) break
      a = { k, a, b: this.aUnary() }
    }
    return a
  }
  aUnary(): Node {
    if (this.isOp('-')) {
      this.take()
      return { k: 'neg', a: this.aUnary() }
    }
    if (this.isOp('+')) {
      this.take()
      return this.aUnary()
    }
    return this.aPow()
  }
  aPow(): Node {
    const a = this.aAtom()
    if (this.isOp('^')) {
      this.take()
      return { k: 'pow', a, b: this.aUnary() }
    }
    return a
  }
  aAtom(): Node {
    const t = this.take()
    if (!t) throw new Error('the expression ends too early')
    if (t.t === 'num') return { k: 'num', v: t.v }
    if (t.t === 'id') {
      if (t.v === 'pi') return { k: 'num', v: Math.PI }
      if (FUNCS.includes(t.v)) {
        // sqrt(x) or sqrt x (one factor)
        if (this.isOp('(')) {
          this.take()
          const e = this.aSum()
          this.expect(')')
          return { k: 'fn', f: t.v, a: e }
        }
        return { k: 'fn', f: t.v, a: this.aPow() }
      }
      return { k: 'var', n: t.v }
    }
    if (t.v === '(') {
      const e = this.aSum()
      this.expect(')')
      return e
    }
    throw new Error(`"${t.v}" is in the wrong place`)
  }
}

function varsOf(n: Node, set = new Set<string>()): Set<string> {
  if (n.k === 'var') set.add(n.n)
  else if ('a' in n) {
    varsOf(n.a, set)
    if ('b' in n) varsOf(n.b, set)
  }
  return set
}

export function parseExpr(src: string, mode: ExprMode): Parsed {
  if (!src.trim()) return { ok: false, error: 'Write an expression.' }
  if (src.length > EXPR_LEN) return { ok: false, error: `At most ${EXPR_LEN} characters.` }
  const toks = tokenize(src, mode)
  if (typeof toks === 'string') return { ok: false, error: toks.charAt(0).toUpperCase() + toks.slice(1) + '.' }
  const p = new Parser(toks, mode)
  try {
    const node = mode === 'boolean' ? p.bOr() : p.aSum()
    if (p.i < toks.length) {
      const t = toks[p.i]
      return { ok: false, error: `"${t.t === 'num' ? t.v : t.v}" is in the wrong place.` }
    }
    const vars = [...varsOf(node)].sort()
    if (mode === 'boolean' && vars.length > MAX_BOOL_VARS) return { ok: false, error: `At most ${MAX_BOOL_VARS} variables.` }
    return { ok: true, node, vars }
  } catch (e) {
    const m = (e as Error).message
    return { ok: false, error: m.charAt(0).toUpperCase() + m.slice(1) + '.' }
  }
}

function evalBool(n: Node, env: Record<string, boolean>): boolean {
  switch (n.k) {
    case 'num':
      return n.v === 1
    case 'var':
      return env[n.n] ?? false
    case 'not':
      return !evalBool(n.a, env)
    case 'and':
      return evalBool(n.a, env) && evalBool(n.b, env)
    case 'or':
      return evalBool(n.a, env) || evalBool(n.b, env)
    case 'xor':
      return evalBool(n.a, env) !== evalBool(n.b, env)
    default:
      return false
  }
}

function evalNum(n: Node, env: Record<string, number>): number {
  switch (n.k) {
    case 'num':
      return n.v
    case 'var':
      return env[n.n] ?? NaN
    case 'neg':
      return -evalNum(n.a, env)
    case 'add':
      return evalNum(n.a, env) + evalNum(n.b, env)
    case 'sub':
      return evalNum(n.a, env) - evalNum(n.b, env)
    case 'mul':
      return evalNum(n.a, env) * evalNum(n.b, env)
    case 'div':
      return evalNum(n.a, env) / evalNum(n.b, env)
    case 'pow':
      return Math.pow(evalNum(n.a, env), evalNum(n.b, env))
    case 'fn': {
      const x = evalNum(n.a, env)
      const f = { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, log: Math.log10, exp: Math.exp, abs: Math.abs }[n.f]
      return f ? f(x) : NaN
    }
    default:
      return NaN
  }
}

/** The truth table of a boolean expression over `vars` (row r sets vars[0] as its highest bit). */
export function truthTable(node: Node, vars: string[]): boolean[] {
  const rows: boolean[] = []
  for (let r = 0; r < 1 << vars.length; r++) {
    const env: Record<string, boolean> = {}
    vars.forEach((v, i) => (env[v] = ((r >> (vars.length - 1 - i)) & 1) === 1))
    rows.push(evalBool(node, env))
  }
  return rows
}

/** Are the two expressions equivalent? Unparsable input is never equivalent. */
export function equivalent(a: string, b: string, mode: ExprMode): boolean {
  const pa = parseExpr(a, mode)
  const pb = parseExpr(b, mode)
  if (!pa.ok || !pb.ok) return false
  const vars = [...new Set([...pa.vars, ...pb.vars])].sort()
  if (mode === 'boolean') {
    if (vars.length > MAX_BOOL_VARS) return false
    const ta = truthTable(pa.node, vars)
    const tb = truthTable(pb.node, vars)
    return ta.every((v, i) => v === tb[i])
  }
  // Algebra: compare at seeded random points; points where either side is undefined must agree too.
  let s = 12345
  const rnd = () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5) >>> 0
    return s / 2 ** 32
  }
  let compared = 0
  for (let t = 0; t < 40; t++) {
    const env: Record<string, number> = {}
    for (const v of vars) env[v] = Math.round((rnd() * 6 - 3) * 1000) / 1000 || 0.5
    const x = evalNum(pa.node, env)
    const y = evalNum(pb.node, env)
    const fx = Number.isFinite(x)
    const fy = Number.isFinite(y)
    if (fx !== fy) return false
    if (!fx) continue
    if (Math.abs(x - y) > 1e-9 + 1e-7 * Math.max(Math.abs(x), Math.abs(y))) return false
    compared++
  }
  return compared >= 10
}

/** LaTeX for an expression, so answers show as formulas (A' becomes an overline). */
export function exprTex(src: string, mode: ExprMode): string | null {
  const p = parseExpr(src, mode)
  return p.ok ? tex(p.node, mode, 0) : null
}

function tex(n: Node, mode: ExprMode, parent: number): string {
  const wrap = (s: string, p: number) => (p < parent ? `\\left(${s}\\right)` : s)
  switch (n.k) {
    case 'num':
      return n.v === Math.PI ? '\\pi' : String(n.v)
    case 'var':
      return n.n
    case 'not':
      return `\\overline{${tex(n.a, mode, 0)}}`
    case 'and':
      return wrap(`${tex(n.a, mode, 3)}${needsDot(n.b) ? ' \\cdot ' : ''}${tex(n.b, mode, 3.5)}`, 3)
    case 'or':
      return wrap(`${tex(n.a, mode, 1)} + ${tex(n.b, mode, 1.5)}`, 1)
    case 'xor':
      return wrap(`${tex(n.a, mode, 2)} \\oplus ${tex(n.b, mode, 2.5)}`, 2)
    case 'add':
      return wrap(`${tex(n.a, mode, 1)} + ${tex(n.b, mode, 1.5)}`, 1)
    case 'sub':
      return wrap(`${tex(n.a, mode, 1)} - ${tex(n.b, mode, 1.5)}`, 1)
    case 'mul':
      return wrap(`${tex(n.a, mode, 2)}${n.b.k === 'num' ? ' \\cdot ' : ' '}${tex(n.b, mode, 2.5)}`, 2)
    case 'div':
      return `\\frac{${tex(n.a, mode, 0)}}{${tex(n.b, mode, 0)}}`
    case 'neg':
      return wrap(`-${tex(n.a, mode, 3)}`, 3)
    case 'pow':
      return wrap(`{${tex(n.a, mode, 5)}}^{${tex(n.b, mode, 0)}}`, 4)
    case 'fn':
      return n.f === 'sqrt' ? `\\sqrt{${tex(n.a, mode, 0)}}` : n.f === 'abs' ? `\\left|${tex(n.a, mode, 0)}\\right|` : `\\${n.f === 'log' ? 'log_{10}' : n.f}\\left(${tex(n.a, mode, 0)}\\right)`
  }
}

/** In logic, a constant next to something needs a visible dot (1·A, not 1A). */
const needsDot = (n: Node) => n.k === 'num'
