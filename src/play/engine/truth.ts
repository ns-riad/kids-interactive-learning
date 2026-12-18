/**
 * Truth table questions for digital logic. The teacher writes one Boolean expression; the table's inputs are
 * its variables (in alphabetical order, rows counting up from all 0) and the output column comes from it.
 *   fill:  players see the expression (unless hidden, e.g. when a circuit picture is shown) and fill in the outputs.
 *   write: players see the whole table and write an expression for it; any expression with the same table is right.
 * A filled-in output column travels as a string of 0s and 1s, one per row, so no rules change is needed.
 */
import { parseExpr, truthTable } from './expr'

export type TruthMode = 'fill' | 'write'

/** At most 4 inputs (16 rows), so a table still fits on a phone. */
export const TRUTH_MAX_VARS = 4

export type TruthSpec = { ok: true; vars: string[]; table: string } | { ok: false; error: string }

/** The inputs and the output column (as "0110...") of a Boolean expression. */
export function truthSpec(expr: string): TruthSpec {
  const p = parseExpr(expr, 'boolean')
  if (!p.ok) return p
  if (!p.vars.length) return { ok: false, error: 'Use at least one variable, e.g. A.' }
  if (p.vars.length > TRUTH_MAX_VARS) return { ok: false, error: `At most ${TRUTH_MAX_VARS} variables in a truth table.` }
  return { ok: true, vars: p.vars, table: bits(truthTable(p.node, p.vars)) }
}

const bits = (rows: boolean[]) => rows.map((b) => (b ? '1' : '0')).join('')

/** A name for the output column that is not one of the inputs. */
export const outName = (vars: string[]) => ['Y', 'F', 'Z', 'Q', 'X'].find((n) => !vars.includes(n)) ?? 'Out'

/** The input values of row r (0 or 1 per variable), with the first variable as the most significant bit. */
export const rowInputs = (r: number, n: number) => Array.from({ length: n }, (_, i) => (r >> (n - 1 - i)) & 1)

/** Is this a filled-in output column for a table with n inputs? */
export const isTableAnswer = (v: unknown, n: number): v is string => typeof v === 'string' && v.length === 1 << n && /^[01]+$/.test(v)

/** The output column an expression gives over the table's inputs, or null when it uses other letters or cannot be read. */
export function tableOf(expr: string, vars: string[]): string | null {
  const p = parseExpr(expr, 'boolean')
  if (!p.ok || p.vars.some((v) => !vars.includes(v))) return null
  return bits(truthTable(p.node, vars))
}
