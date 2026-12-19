/**
 * The question drafting helper (Phase 8), free and without a key: it writes a request the teacher pastes into any
 * chat assistant they already use, and reads the CSV answer back through the normal spreadsheet import. Nothing is
 * sent anywhere by the site. A paid API or a server of our own is the owner's decision (see the plan).
 */
import { parseCsv } from './importRows'
import type { QType } from './types'

/** The question types the helper may ask for: the ones an assistant writes reliably as one CSV row. */
export const DRAFT_TYPES: QType[] = ['quiz', 'multi', 'truefalse', 'type', 'number', 'order', 'match', 'slide']
export const DRAFT_MIN = 3
export const DRAFT_MAX = 30
/** Longest topic and pasted material; long material makes a prompt some assistants cut short. */
export const DRAFT_TOPIC_LEN = 200
export const DRAFT_MATERIAL_LEN = 6000

/** A shorter header than the full template: fewer columns, fewer mistakes. */
export const DRAFT_HEADERS = ['Type', 'Question', 'Option 1', 'Option 2', 'Option 3', 'Option 4', 'Correct', 'Accepted', 'Answer', 'Margin', 'Unit', 'Text', 'Explanation', 'Notes']

export type DraftLevel = 'early' | 'primary' | 'secondary' | 'university'
export const DRAFT_LEVELS: DraftLevel[] = ['early', 'primary', 'secondary', 'university']

export type DraftRequest = {
  topic: string
  material?: string
  count: number
  level: DraftLevel
  lang: 'bn' | 'en'
  types: QType[]
}

const LEVEL_WORDS: Record<DraftLevel, string> = {
  early: 'young children (ages 4 to 7): very short, simple words',
  primary: 'primary school pupils (ages 7 to 11)',
  secondary: 'secondary school students (ages 11 to 16)',
  university: 'university students',
}

/** How each type is written, with one example row (columns as in DRAFT_HEADERS). */
const TYPE_RULES: Record<string, { rule: string; row: string[] }> = {
  quiz: {
    rule: 'one right answer: 2 to 4 options, Correct is the number of the right option (1 to 4)',
    row: ['quiz', 'Which planet is closest to the Sun?', 'Mercury', 'Venus', 'Earth', 'Mars', '1', '', '', '', '', '', 'Mercury orbits closest to the Sun.', ''],
  },
  multi: { rule: 'several right answers: Correct lists their numbers split by ;', row: ['multi', 'Which are even numbers?', '2', '3', '4', '5', '1;3', '', '', '', '', '', '', ''] },
  truefalse: { rule: 'a statement; Correct is true or false', row: ['truefalse', 'Water boils at 100 degrees Celsius at sea level.', '', '', '', '', 'true', '', '', '', '', '', '', ''] },
  type: { rule: 'a short typed answer: Accepted lists the accepted answers split by ;', row: ['type', 'What is the capital of Japan?', '', '', '', '', '', 'Tokyo', '', '', '', '', '', ''] },
  number: {
    rule: 'a number answer: Answer is the number, Margin the allowed difference (0 for exact), Unit optional',
    row: ['number', 'How many sides does a hexagon have?', '', '', '', '', '', '', '6', '0', 'sides', '', '', ''],
  },
  order: {
    rule: 'put in order: write the options in the RIGHT order (players see them mixed up)',
    row: ['order', 'Order from smallest to largest', '1/4', '1/3', '1/2', '1', '', '', '', '', '', '', '', ''],
  },
  match: { rule: 'match the pairs: each option is "left = right"', row: ['match', 'Match the animal to its young', 'Cat = Kitten', 'Dog = Puppy', 'Cow = Calf', '', '', '', '', '', '', '', '', ''] },
  slide: {
    rule: 'a teaching slide with no answer, placed before the questions it prepares: Question is the title, Text the explanation, Unit is info, story, example or discussion; a worked example (Unit example) puts its steps in Option 1 to 4',
    row: [
      'slide',
      'Adding fractions',
      'Find a common denominator',
      'Rewrite both fractions',
      'Add the numerators',
      '',
      '',
      '',
      '',
      '',
      'example',
      'To add 1/2 and 1/3, first make the denominators equal.',
      '',
      'Ask the class why we cannot add the denominators.',
    ],
  },
}

const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)
const csvLine = (r: string[]) => r.map(esc).join(',')

/** The request to paste into a chat assistant. */
export function draftPrompt(r: DraftRequest): string {
  const types = DRAFT_TYPES.filter((t) => r.types.includes(t))
  const use = types.length ? types : (['quiz'] as QType[])
  const count = Math.min(DRAFT_MAX, Math.max(DRAFT_MIN, Math.round(r.count) || DRAFT_MIN))
  const material = (r.material ?? '').trim().slice(0, DRAFT_MATERIAL_LEN)
  const lines = [
    `Write ${count} quiz items about: ${r.topic.trim().slice(0, DRAFT_TOPIC_LEN) || 'the material below'}.`,
    `Audience: ${LEVEL_WORDS[r.level]}.`,
    `Language of the questions and answers: ${r.lang === 'bn' ? 'Bangla (Bengali script)' : 'English'}. Keep the column names and the type words in English.`,
    `Use only these types: ${use.join(', ')}.${use.includes('slide') && use.length > 1 ? ' Slides do not count towards the number of questions; use at most one slide for every three questions.' : ''}`,
    '',
    'Reply with ONLY a CSV table, nothing before or after it, no code fences. The first line must be exactly this header:',
    DRAFT_HEADERS.join(','),
    'Put a cell in double quotes when it contains a comma, a quote or a new line. Leave a cell empty when it does not apply.',
    'Options are at most 120 characters, questions at most 300. Every fact must be correct; when unsure, leave the item out.',
    '',
    'How each type is written:',
    ...use.map((t) => `- ${t}: ${TYPE_RULES[t].rule}`),
    '',
    'Example rows (follow the format, not the content):',
    DRAFT_HEADERS.join(','),
    ...use.map((t) => csvLine(TYPE_RULES[t].row)),
  ]
  if (material) lines.push('', 'Base the items on this material only:', '"""', material, '"""')
  return lines.join('\n')
}

/**
 * The rows of an assistant's answer: code fences, chatter before the header and trailing lines are dropped.
 * Null when no header row with a Question column is found.
 */
export function readDraft(text: string): string[][] | null {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const start = lines.findIndex((l) => /^\s*"?type"?\s*,/i.test(l) && /question/i.test(l))
  if (start < 0) return null
  // The table ends at a closing code fence, if there is one.
  const fence = lines.findIndex((l, i) => i > start && /^\s*```/.test(l))
  const width = parseCsv(lines[start])[0]?.length ?? 0
  const rows = parseCsv(lines.slice(start, fence < 0 ? undefined : fence).join('\n'))
    .map((r) => r.map((c) => c.trim()))
    // A line of prose after the table is one cell; a row of the table has many.
    .filter((r) => r.some(Boolean) && (r.length > 1 || width === 1))
  return rows.length ? rows : null
}
