/**
 * Code questions: a short program shown with syntax colours, and one of two tasks.
 *   output: "what does this print?" Players type the output; it must match exactly, apart from spaces at line
 *           ends, blank lines around it, line endings and curly quotes.
 *   line:   one line of the program is left out and players write it. Any line that is the same code apart
 *           from spacing counts (`x=x+1` and `x = x + 1`), and the teacher may accept other lines too.
 * The highlighter is a small tokenizer (no library), enough for teaching snippets in a few languages.
 */

export type CodeLang = 'python' | 'c' | 'java' | 'javascript' | 'verilog' | 'text'
export type CodeMode = 'output' | 'line'

export const CODE_LANGS: CodeLang[] = ['python', 'c', 'java', 'javascript', 'verilog', 'text']
export const CODE_LANG_NAMES: Record<CodeLang, string> = { python: 'Python', c: 'C / C++', java: 'Java', javascript: 'JavaScript', verilog: 'Verilog', text: 'Plain text' }

/** Longest program, in characters and lines, so it stays readable on a phone. */
export const CODE_LEN = 1500
export const CODE_LINES = 30
/** Longest answer: the security rules accept typed answers of up to 60 characters. */
export const CODE_ANSWER_LEN = 60

const KEYWORDS: Record<CodeLang, string> = {
  python:
    'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield print range len int str float list dict set tuple input',
  c: 'auto break case char const continue default do double else enum extern float for goto if inline int long register return short signed sizeof static struct switch typedef union unsigned void volatile while bool true false class public private protected new delete namespace using std include define printf scanf cout cin endl',
  java: 'abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws try void while true false String System',
  javascript:
    'async await break case catch class const continue default delete do else export extends false finally for function if import in instanceof let new null of return switch this throw true try typeof undefined var void while yield console',
  verilog:
    'always and assign begin case casez default else end endcase endfunction endmodule endtask for function if initial inout input integer localparam module nand negedge nor not or output parameter posedge reg wire xor xnor logic always_ff always_comb',
  text: '',
}
const kw = Object.fromEntries(Object.entries(KEYWORDS).map(([l, s]) => [l, new Set(s.split(' ').filter(Boolean))])) as Record<CodeLang, Set<string>>

export type TokKind = 'kw' | 'str' | 'num' | 'com' | 'fn' | 'sys' | 'plain'
export type Tok = { k: TokKind; s: string }

/** Splits a program into coloured pieces, line by line (a comment or string over several lines is split too). */
export function highlight(src: string, lang: CodeLang): Tok[][] {
  const toks: Tok[] = []
  const push = (k: TokKind, s: string) => {
    const last = toks[toks.length - 1]
    if (last && last.k === k && k === 'plain') last.s += s
    else toks.push({ k, s })
  }
  const py = lang === 'python'
  let i = 0
  while (i < src.length && lang !== 'text') {
    const rest = src.slice(i)
    const [k, s] = nextToken(rest, lang, py)
    push(k, s)
    i += s.length
  }
  if (lang === 'text') push('plain', src)
  // Split into lines.
  const lines: Tok[][] = [[]]
  for (const t of toks) {
    const parts = t.s.split('\n')
    parts.forEach((p, j) => {
      if (j > 0) lines.push([])
      if (p) lines[lines.length - 1].push({ k: t.k, s: p })
    })
  }
  return lines
}

/** The next piece of a program: its colour and its text (at least one character). */
function nextToken(rest: string, lang: CodeLang, py: boolean): [TokKind, string] {
  let m: RegExpMatchArray | null
  if ((py && rest[0] === '#') || (!py && rest.startsWith('//'))) {
    const end = rest.indexOf('\n')
    return ['com', end < 0 ? rest : rest.slice(0, end)]
  }
  if (!py && rest.startsWith('/*')) {
    const end = rest.indexOf('*/', 2)
    return ['com', end < 0 ? rest : rest.slice(0, end + 2)]
  }
  if (py && (m = rest.match(/^("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$))/))) return ['str', m[0]]
  // In Verilog a quote starts a sized number (4'b1010), not a string.
  if (!(lang === 'verilog' && rest[0] === "'") && (m = rest.match(/^(["'`])(?:\\.|(?!\1)[^\\\n])*\1?/))) return ['str', m[0]]
  if (lang === 'verilog' && (m = rest.match(/^(\d*'[sS]?[bBoOdDhH][0-9a-fA-FxXzZ_?]+)/))) return ['num', m[0]]
  if ((m = rest.match(/^(0[xX][0-9a-fA-F]+|0[bB][01]+|\d+(\.\d+)?([eE][-+]?\d+)?)/))) return ['num', m[0]]
  if (lang === 'verilog' && (m = rest.match(/^[$`][A-Za-z_]\w*/))) return ['sys', m[0]]
  if (lang === 'c' && (m = rest.match(/^#\s*\w+/))) return ['kw', m[0]]
  if ((m = rest.match(/^[A-Za-z_]\w*/))) {
    const w = m[0]
    return [kw[lang].has(w) ? 'kw' : /^\s*\(/.test(rest.slice(w.length)) ? 'fn' : 'plain', w]
  }
  return ['plain', rest[0]]
}

/** Straight quotes for the curly ones a phone keyboard may type. */
const straight = (s: string) => s.replace(/[‘’‛′]/g, "'").replace(/[“”‟″]/g, '"')

/** An output as it is compared: line endings, spaces at line ends and blank lines around it do not count. */
export function normalizeOutput(s: string): string {
  return straight(s)
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/\s+$/, ''))
    .join('\n')
    .replace(/^\n+|\n+$/g, '')
}

/** A line of code as it is compared: spacing counts only between two words (`int x`), nowhere else. */
export function normalizeLine(s: string): string {
  return straight(s)
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/ ?([^\w ]) ?/g, '$1')
}

export const sameOutput = (a: string, b: string) => normalizeOutput(a) === normalizeOutput(b)
export const sameLine = (a: string, b: string) => normalizeLine(a) === normalizeLine(b)

export const codeLines = (src: string) => src.replace(/\r\n?/g, '\n').split('\n')

/** The program players see: in line mode the missing line keeps its indentation but nothing else. */
export function publicCode(src: string, mode: CodeMode, line?: number): string {
  const lines = codeLines(src)
  if (mode !== 'line' || line === undefined || !lines[line]) return lines.join('\n')
  return lines.map((l, i) => (i === line ? (l.match(/^\s*/)?.[0] ?? '') : l)).join('\n')
}

/** The left-out line (without its indentation), or '' when there is none. */
export const missingLine = (src: string, line?: number) => (line === undefined ? '' : (codeLines(src)[line] ?? '').trim())
