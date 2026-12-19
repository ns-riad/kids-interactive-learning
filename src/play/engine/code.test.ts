import { describe, expect, it } from 'vitest'
import { blankQuestion, correctText, evaluate, isValidAnswer, publish, validate } from './questions'
import { highlight, normalizeLine, normalizeOutput, publicCode, sameLine, sameOutput } from './code'
import { parseCsv, rowsToQuestions, templateCsv } from './importRows'
import type { Question } from './types'

const kinds = (src: string, lang: Parameters<typeof highlight>[1]) => highlight(src, lang).map((l) => l.map((t) => `${t.k}:${t.s}`))

describe('code highlighting', () => {
  it('colours keywords, strings, numbers, comments and calls', () => {
    expect(kinds('for i in range(3):  # loop\n    print("hi", i)', 'python')).toEqual([
      ['kw:for', 'plain: i ', 'kw:in', 'plain: ', 'kw:range', 'plain:(', 'num:3', 'plain:):  ', 'com:# loop'],
      ['plain:    ', 'kw:print', 'plain:(', 'str:"hi"', 'plain:, i)'],
    ])
    const c = kinds('int f(int x) { /* a\nb */ return x; }', 'c')
    expect(c[0]).toContain('fn:f')
    expect(c[0]).toContain('com:/* a')
    expect(c[1]).toContain('com:b */')
  })

  it('reads Verilog sized numbers and system tasks', () => {
    const v = kinds("assign y = 4'b1010; $display(y);", 'verilog')[0]
    expect(v).toContain("num:4'b1010")
    expect(v).toContain('sys:$display')
    expect(v).toContain('kw:assign')
  })

  it('keeps every character, line by line', () => {
    const src = 'x = "a\\"b"\n\n  y = 3.5e2 // z'
    for (const lang of ['python', 'c', 'java', 'javascript', 'verilog', 'text'] as const)
      expect(
        highlight(src, lang)
          .map((l) => l.map((t) => t.s).join(''))
          .join('\n'),
      ).toBe(src)
  })
})

describe('code answers', () => {
  it('compares outputs exactly, apart from line ends, trailing spaces and curly quotes', () => {
    expect(normalizeOutput('\n1 2\r\n3  \n\n')).toBe('1 2\n3')
    expect(sameOutput('Hello', 'hello')).toBe(false)
    expect(sameOutput('it’s', "it's")).toBe(true)
    expect(sameOutput(' 6', '6')).toBe(false)
  })

  it('compares a line of code apart from spacing', () => {
    expect(normalizeLine('  x  =  x + 1 ;')).toBe('x=x+1;')
    expect(sameLine('int x=5;', 'int  x = 5 ;')).toBe(true)
    expect(sameLine('intx=5;', 'int x = 5;')).toBe(false)
    expect(sameLine('print(“a”)', 'print("a")')).toBe(true)
  })

  it('leaves the missing line empty but keeps its indentation', () => {
    expect(publicCode('if a:\n    b = 1\nc', 'line', 1)).toBe('if a:\n    \nc')
    expect(publicCode('a\r\nb', 'output')).toBe('a\nb')
  })
})

const program = (patch: Partial<Question> = {}): Question => ({
  ...blankQuestion('code'),
  prompt: 'What does it print?',
  code: { lang: 'python', src: 'for i in range(3):\n    print(i)', mode: 'output' },
  accepted: ['0\n1\n2'],
  ...patch,
})

describe('code questions', () => {
  it('output mode: marks what players type against the output', () => {
    const q = program()
    expect(validate(q)).toEqual([])
    expect(q.time).toBeGreaterThanOrEqual(60)
    const { pub, key } = publish(q, false, 1)
    expect(pub.code).toEqual({ lang: 'python', src: 'for i in range(3):\n    print(i)', mode: 'output' })
    expect(key.accepted).toEqual(['0\n1\n2'])
    expect(evaluate(pub, key, '0\n1\n2\n', true).correct).toBe(true)
    expect(evaluate(pub, key, '0 1 2', true).correct).toBe(false)
    expect(isValidAnswer(pub, '0\n1\n2')).toBe(true)
    expect(isValidAnswer(pub, '  ')).toBe(false)
    expect(isValidAnswer(pub, 'x'.repeat(61))).toBe(false)
  })

  it('line mode: hides the line, accepts it with other spacing and the other accepted lines', () => {
    const q = program({ code: { lang: 'c', src: 'int s = 0;\nfor (int i = 0; i < 3; i++)\n    s += i;', mode: 'line', line: 2 }, accepted: ['s = s + i;'] })
    expect(validate(q)).toEqual([])
    const { pub, key } = publish(q, false, 1)
    expect(pub.code?.src).toBe('int s = 0;\nfor (int i = 0; i < 3; i++)\n    ')
    expect(pub.code?.line).toBe(2)
    expect(JSON.stringify(pub)).not.toContain('s += i')
    expect(key.accepted).toEqual(['s += i;', 's = s + i;'])
    expect(evaluate(pub, key, 's+=i;', false).correct).toBe(true)
    expect(evaluate(pub, key, 's = s+i;', false).correct).toBe(true)
    expect(evaluate(pub, key, 's -= i;', false).correct).toBe(false)
    expect(correctText(pub, key)).toBe('s += i; / s = s + i;')
  })

  it('refuses programs that cannot be played', () => {
    expect(validate(program({ code: { lang: 'python', src: '', mode: 'output' } }))).toContain('Write the program.')
    expect(validate(program({ accepted: [''] }))).toContain('What the program prints.'.replace('What', 'Write what'))
    expect(validate(program({ accepted: ['x'.repeat(61)] }))[0]).toMatch(/at most 60/)
    expect(validate(program({ code: { lang: 'python', src: 'a\n\nb', mode: 'line', line: 1 } }))[0]).toMatch(/Choose the line/)
    expect(validate(program({ code: { lang: 'python', src: 'a\n'.repeat(31), mode: 'output' } }))[0]).toMatch(/30 lines/)
  })

  it('imports from a spreadsheet: output in Accepted, or a line number in Answer', () => {
    const { questions, problems } = rowsToQuestions(parseCsv(templateCsv()), 20)
    expect(problems).toEqual([])
    const codes = questions.filter((x) => x.type === 'code')
    expect(codes.map((x) => x.code)).toEqual([
      { lang: 'python', src: 'x = 2\nprint(x * 3)', mode: 'output' },
      { lang: 'verilog', src: 'module and2(input a, b, output y);\n  assign y = a & b;\nendmodule', mode: 'line', line: 1 },
    ])
    expect(codes[0].accepted).toEqual(['6'])
    expect(codes[1].accepted).toEqual(['assign y = b & a;'])
  })
})
