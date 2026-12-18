/**
 * Optional AI pass (`npm run book:build -- --ai`): improves one chapter's rule-based draft (clearer key ideas,
 * better questions, English titles, a parent note) from the chapter's OCR text.
 *
 * Cost control: every answer is cached in content-cache/ai/<hash>.json, keyed by the chapter text, the
 * rule-based draft, the prompt version and the model. The cache is committed with the content, so running the
 * pipeline again, or on a new edition where a chapter did not change, makes no API call at all.
 *
 * Credentials: ANTHROPIC_API_KEY (from .env.local locally, a GitHub secret in CI), or an `ant auth login`
 * profile. The key is never printed.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export const PROMPT_VERSION = 1
export const DEFAULT_MODEL = 'claude-opus-5-5'

const bi = { type: 'object', properties: { bn: { type: 'string' }, en: { type: 'string' } }, required: ['bn', 'en'], additionalProperties: false }

/** What the model must return: titles, key ideas, discussion prompts, questions and a parent note. */
export const CHAPTER_SCHEMA = {
  type: 'object',
  properties: {
    title: bi,
    keyIdeas: { type: 'array', items: { type: 'string' } },
    discuss: { type: 'array', items: { type: 'string' } },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          prompt: bi,
          show: { type: 'string' },
          right: { type: 'string' },
          wrong: { type: 'array', items: { type: 'string' } },
        },
        required: ['prompt', 'show', 'right', 'wrong'],
        additionalProperties: false,
      },
    },
    teacherNotes: bi,
  },
  required: ['title', 'keyIdeas', 'discuss', 'questions', 'teacherNotes'],
  additionalProperties: false,
}

const SYSTEM = `You prepare lesson content for an interactive edition of a Bangladeshi primary school textbook (NCTB).
You receive the OCR text of one chapter (it has reading mistakes: fix obvious ones from context) and a draft made by simple rules.
Write for children of the given class, in the book's language (Bangla books in Bangla, English books in simple English).
Return only content that is supported by the chapter text; never invent facts beyond it.
- title: the chapter title in Bangla (bn) and English (en), spelled correctly.
- keyIdeas: 4 to 6 short sentences with the chapter's main ideas.
- discuss: 2 to 4 questions or tasks a child can talk about or do, based on the chapter.
- questions: 10 multiple-choice questions. prompt is the question in both Bangla and English; show is an optional sentence or expression shown with the question (empty string if none); right is the single correct answer; wrong has exactly 3 plausible but clearly wrong answers. Answers are short. No two choices may be the same.
- teacherNotes: 2 to 3 sentences for the parent or teacher in Bangla and English: what to say, what to point at, a small activity away from the screen.
Never use the long em dash character.`

const hashOf = (s) => createHash('sha256').update(s).digest('hex')

/** Cache key for one chapter: changes only when the text, the draft, the prompt or the model changes. */
export function aiCacheKey({ chapterText, draft, model }) {
  return hashOf(JSON.stringify({ v: PROMPT_VERSION, model, chapterText, draft }))
}

/** Turn the model's answer into LessonContent pieces in the app's shape (right answer first). */
export function toLessonContent(lessonId, lang, ai) {
  const L = lang === 'en' ? 'en' : 'bn'
  const quiz = []
  const seen = new Set()
  for (const q of ai.questions) {
    const choices = []
    for (const t of [q.right, ...q.wrong]) {
      const text = String(t).trim()
      if (text && !choices.some((c) => c.text === text)) choices.push({ text })
    }
    if (choices.length < 2) continue
    const id = `${lessonId}:ai-${hashOf(`${q.prompt.bn}|${q.show}|${q.right}`).slice(0, 8)}`
    if (seen.has(id)) continue
    seen.add(id)
    quiz.push({
      id,
      prompt: q.prompt,
      say: { text: L === 'en' ? q.prompt.en : q.prompt.bn, lang: L },
      ...(q.show ? { show: { text: q.show } } : {}),
      choices,
      answer: 0,
    })
  }
  const read = (title, lines) => ({ kind: 'read', title, lines, ...(L === 'en' ? { lang: 'en' } : {}) })
  return {
    title: ai.title,
    steps: [read({ bn: 'পাঠের মূল কথা', en: 'Key ideas' }, ai.keyIdeas), ...(ai.discuss.length ? [read({ bn: 'ভেবে দেখি ও আলোচনা করি', en: 'Think and discuss' }, ai.discuss)] : [])],
    quiz,
    teacherNotes: ai.teacherNotes,
  }
}

/**
 * Improve one chapter. Returns { content, cached }. Throws when the API cannot be reached, so the caller can
 * keep the rule-based draft for that chapter.
 */
export async function improveChapter({ cacheDir, model = DEFAULT_MODEL, lessonId, classNo, lang, chapterTitle, chapterText, draft }) {
  const key = aiCacheKey({ chapterText, draft, model })
  const file = join(cacheDir, `${key}.json`)
  if (existsSync(file)) return { content: toLessonContent(lessonId, lang, JSON.parse(readFileSync(file, 'utf8'))), cached: true }

  const { default: Anthropic } = await import('@anthropic-ai/sdk')
  const client = new Anthropic()
  const user = [
    `Class ${classNo}. Book language: ${lang === 'en' ? 'English' : 'Bangla'}. Chapter title (OCR): ${chapterTitle}`,
    `Rule-based draft:\n${JSON.stringify(draft)}`,
    `Chapter text (OCR):\n${chapterText}`,
  ].join('\n\n')
  const stream = client.beta.messages.stream({
    model,
    max_tokens: 32000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: CHAPTER_SCHEMA } },
    system: SYSTEM,
    messages: [{ role: 'user', content: user }],
  })
  const msg = await stream.finalMessage()
  if (msg.stop_reason === 'refusal') throw new Error(`The model declined this chapter (${msg.stop_details?.category ?? 'no category'}).`)
  if (msg.stop_reason === 'max_tokens') throw new Error('The answer was cut off (max_tokens).')
  const text = msg.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('')
  const ai = JSON.parse(text)
  mkdirSync(cacheDir, { recursive: true })
  writeFileSync(file, JSON.stringify(ai, null, 1))
  return { content: toLessonContent(lessonId, lang, ai), cached: false, usage: msg.usage }
}
