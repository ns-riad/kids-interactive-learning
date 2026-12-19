/**
 * /play/create and /play/edit/:id: the quiz editor. Questions on the left, the chosen question on
 * the right, settings, previews, undo/redo, autosave and imports (book lessons, CSV or Excel).
 */
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BarChart2,
  Binary,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Cloud,
  Code2,
  Copy,
  Eye,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Hash,
  Keyboard,
  LayoutTemplate,
  Lightbulb,
  Link2,
  MapPin,
  Minus,
  NotebookText,
  Play,
  Plus,
  Presentation,
  Redo2,
  Save,
  Scale,
  Search,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Star,
  TextCursorInput,
  ToggleLeft,
  Trash2,
  Undo2,
  Volume2,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Page } from '../../components/Page'
import { authMessage } from '../../components/cloud/authMessage'
import { books, lessonsOf } from '../../content/curriculum'
import { useT } from '../../i18n/useT'
import { useCloud } from '../../lib/cloud/CloudContext'
import { AnswerPad } from '../components/AnswerPad'
import { HostGate } from '../components/HostGate'
import { HostSetup } from '../components/HostSetup'
import { QuestionView } from '../components/QuestionView'
import { TypeFields } from '../components/TypeEditors'
import { btn, btnMain, btnSoft, card, input, OPTION_STYLES, OptionBadge, TimerRing } from '../components/ui'
import { download } from '../export/csv'
import { fromLesson, lessonMaterial, lessonsWithQuiz } from '../engine/fromAcademy'
import { DRAFT_LEVELS, DRAFT_MATERIAL_LEN, DRAFT_MAX, DRAFT_MIN, DRAFT_TOPIC_LEN, DRAFT_TYPES, draftPrompt, readDraft, type DraftLevel } from '../engine/aiPrompt'
import { NOTES_LEN, questionNo } from '../engine/audience'
import { templateQuestions, TEMPLATE_TYPES } from '../engine/template'
import { classTitle } from '../../content/curriculum/subjects'
import { parseCsv, rowsToQuestions, templateCsv, xlsxRows } from '../engine/importRows'
import { blankQuestion, MAX_QUIZ_IMAGES, maxOptions, newId, OPEN_TIME, publish, TRUE_FALSE, validate } from '../engine/questions'
import { defaultSettings, type GameSettings, type PointsMode, type QType, type Question, type QuizDoc } from '../engine/types'
import { createGame, getQuiz, newQuizId, saveQuiz, type SeriesChoice } from '../firebase/api'
import { MathText } from '../components/MathText'
import { hasMath } from '../engine/math'
import { equivalent, EXPR_LEN, exprTex, parseExpr, type ExprMode } from '../engine/expr'
import { outName, TRUTH_MAX_VARS, truthSpec, type TruthMode } from '../engine/truth'
import { TruthGrid } from '../components/Truth'

/** Maths answer: logic or algebra, the right expression shown as a formula, and a box to try other answers. */
function ExprEditor({ q, onChange }: { q: Question; onChange: (f: (q: Question) => Question) => void }) {
  const { L } = useT()
  const mode = q.exprMode ?? 'boolean'
  const answer = q.accepted[0] ?? ''
  const parsed = answer.trim() ? parseExpr(answer, mode) : null
  const [trial, setTrial] = useState('')
  const trialOk = trial.trim() ? parseExpr(trial, mode) : null
  return (
    <div className="flex flex-col gap-3" data-expr-editor>
      <label className="flex flex-col gap-1 font-bold">
        {L('ধরন', 'Kind')}
        <select className={input} value={mode} onChange={(e) => onChange((x) => ({ ...x, exprMode: e.target.value as ExprMode }))} data-expr-mode>
          <option value="boolean">{L('বুলিয়ান (ডিজিটাল লজিক)', 'Boolean (digital logic)')}</option>
          <option value="algebra">{L('বীজগণিত', 'Algebra')}</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 font-bold">
        {L('সঠিক রাশি', 'Right expression')}
        <input
          className={`${input} font-mono`}
          value={answer}
          maxLength={EXPR_LEN}
          onChange={(e) => onChange((x) => ({ ...x, accepted: [e.target.value] }))}
          placeholder={mode === 'boolean' ? "A'B + AB'" : '2x + 2'}
          spellCheck={false}
          data-expr-answer
        />
        <span className="text-sm font-normal text-ink/60">
          {mode === 'boolean'
            ? L(
                "যেকোনো সমতুল্য রাশি সঠিক ধরা হয় (একই সত্যক সারণি)। NOT: A' বা ~A, AND: AB বা A·B, OR: A + B, XOR: A ^ B।",
                "Any equivalent expression counts as right (same truth table). NOT: A' or ~A, AND: AB or A·B, OR: A + B, XOR: A ^ B.",
              )
            : L('যেকোনো সমতুল্য রাশি সঠিক ধরা হয় (সব মানে একই ফল)। যেমন 2(x+1) আর 2x+2।', 'Any equivalent expression counts as right (same value everywhere), e.g. 2(x+1) and 2x+2.')}
        </span>
      </label>
      {parsed && (
        <div className="rounded-2xl bg-cream/70 px-4 py-2 text-xl">{parsed.ok ? <MathText text={`$${exprTex(answer, mode)}$`} /> : <span className="text-base text-berry">{parsed.error}</span>}</div>
      )}
      <label className="flex flex-col gap-1 font-bold">
        {L('একটি উত্তর যাচাই করুন', 'Try an answer')}
        <input className={`${input} font-mono`} value={trial} maxLength={EXPR_LEN} onChange={(e) => setTrial(e.target.value)} spellCheck={false} data-expr-trial />
      </label>
      {trialOk && parsed?.ok && (
        <p className={`font-bold ${trialOk.ok && equivalent(trial, answer, mode) ? 'text-leaf' : 'text-berry'}`} data-expr-verdict>
          {!trialOk.ok ? trialOk.error : equivalent(trial, answer, mode) ? L('সঠিক ধরা হবে', 'Would be marked right') : L('ভুল ধরা হবে', 'Would be marked wrong')}
        </p>
      )}
    </div>
  )
}

/** Truth table: fill in the outputs, or write an expression for a given table; the table comes from one expression. */
function TruthEditor({ q, onChange }: { q: Question; onChange: (f: (q: Question) => Question) => void }) {
  const { L } = useT()
  const mode = q.truth?.mode ?? 'fill'
  const expr = q.accepted[0] ?? ''
  const spec = expr.trim() ? truthSpec(expr) : null
  return (
    <div className="flex flex-col gap-3" data-truth-editor>
      <label className="flex flex-col gap-1 font-bold">
        {L('খেলোয়াড়েরা কী করবে', 'Players')}
        <select className={input} value={mode} onChange={(e) => onChange((x) => ({ ...x, truth: { ...x.truth, mode: e.target.value as TruthMode } }))} data-truth-mode>
          <option value="fill">{L('রাশি দেখে আউটপুট কলাম পূরণ করবে', 'fill in the output column for an expression')}</option>
          <option value="write">{L('সারণি দেখে রাশি লিখবে', 'write an expression for a table')}</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 font-bold">
        {L('রাশি (সারণি এটি থেকে তৈরি হয়)', 'Expression (the table is made from it)')}
        <input
          className={`${input} font-mono`}
          value={expr}
          maxLength={EXPR_LEN}
          onChange={(e) => onChange((x) => ({ ...x, accepted: [e.target.value] }))}
          placeholder="AB + C"
          spellCheck={false}
          data-truth-expr-input
        />
        <span className="text-sm font-normal text-ink/60">
          {mode === 'fill'
            ? L(
                `১ থেকে ${TRUTH_MAX_VARS}টি চলক (১৬ সারি পর্যন্ত)। প্রতিটি ঠিক সারির জন্য আংশিক নম্বর মিলতে পারে।`,
                `1 to ${TRUTH_MAX_VARS} variables (up to 16 rows). Each right row can earn partial credit.`,
              )
            : L('একই সারণি দেয় এমন যেকোনো রাশি সঠিক ধরা হয়।', 'Any expression that gives the same table counts as right.')}
        </span>
      </label>
      {mode === 'fill' && (
        <label className="flex items-center gap-2 font-bold">
          <input
            type="checkbox"
            className="h-5 w-5 accent-tiger"
            checked={!!q.truth?.hideExpr}
            onChange={(e) => onChange((x) => ({ ...x, truth: { mode: 'fill', hideExpr: e.target.checked } }))}
            data-truth-hide
          />
          {L('খেলোয়াড়দের রাশিটি দেখাবেন না (প্রশ্ন বা ছবিতে সার্কিট থাকলে)', 'Do not show players the expression (when the question or a picture gives the circuit)')}
        </label>
      )}
      {spec && !spec.ok && <p className="text-berry">{spec.error}</p>}
      {spec?.ok && (
        <div className="flex flex-col items-start gap-2 text-xl" data-truth-editor-table>
          <MathText text={`$${outName(spec.vars)} = ${exprTex(expr, 'boolean') ?? expr}$`} />
          <TruthGrid vars={spec.vars} out={spec.table} />
        </div>
      )}
    </div>
  )
}

const TYPE_LABELS: Record<QType, [string, string]> = {
  quiz: ['কুইজ (একটি সঠিক)', 'Quiz (one answer)'],
  multi: ['একাধিক সঠিক', 'Multi-select'],
  truefalse: ['সত্য না মিথ্যা', 'True or false'],
  type: ['লিখে উত্তর', 'Type answer'],
  slider: ['স্লাইডার (সংখ্যা)', 'Slider (number)'],
  order: ['ক্রমে সাজাও', 'Put in order'],
  poll: ['মতামত (পোল)', 'Poll'],
  wordcloud: ['শব্দমেঘ', 'Word cloud'],
  blanks: ['শূন্যস্থান পূরণ', 'Fill in the blanks'],
  number: ['সংখ্যায় উত্তর', 'Number answer'],
  match: ['মিল করো (জোড়া)', 'Match the pairs'],
  classify: ['দলে ভাগ করো', 'Sort into groups'],
  pin: ['ছবিতে পিন বসাও', 'Pin on a picture'],
  audio: ['শুনে উত্তর দাও', 'Listen and answer'],
  open: ['বড় উত্তর (আপনি নম্বর দেবেন)', 'Long answer (you mark it)'],
  expr: ['গাণিতিক উত্তর (রাশি)', 'Maths answer (expression)'],
  truth: ['সত্যক সারণি (ডিজিটাল লজিক)', 'Truth table (digital logic)'],
  numline: ['সংখ্যারেখা', 'Number line'],
  code: ['কোড (আউটপুট বা হারানো লাইন)', 'Code (output or missing line)'],
  slide: ['স্লাইড (পড়ানোর জন্য)', 'Slide (to teach)'],
  rating: ['রেটিং স্কেল', 'Rating scale'],
  likert: ['একমত না দ্বিমত', 'Agree or disagree'],
  brainstorm: ['ভাবনার ঝড় (আইডিয়া)', 'Brainstorm ideas'],
}

const TYPE_META: Record<QType, { icon: LucideIcon; hint: [string, string] }> = {
  quiz: { icon: CheckCircle2, hint: ['২–৬টি বিকল্প, একটি সঠিক', '2–6 choices, one right'] },
  multi: { icon: CheckSquare, hint: ['একাধিক সঠিক উত্তর বাছা যায়', 'Pick all right answers'] },
  truefalse: { icon: ToggleLeft, hint: ['সত্য বা মিথ্যা দ্রুত বাছাই', 'Quick true or false'] },
  poll: { icon: BarChart2, hint: ['নম্বর নেই, সবার মতামত দেখায়', 'No points, shows votes'] },
  type: { icon: Keyboard, hint: ['ছোট শব্দ বা বাক্য লিখে উত্তর', 'Type a short text answer'] },
  blanks: { icon: TextCursorInput, hint: ['বাক্যের ফাঁকা ঘর পূরণ করো', 'Fill missing words in text'] },
  wordcloud: { icon: Cloud, hint: ['সবাই শব্দ লিখবে, মেঘ তৈরি হবে', 'Everyone types words'] },
  open: { icon: FileText, hint: ['বড় লেখা, শেষে আপনি নম্বর দেবেন', 'Paragraph, teacher marks'] },
  order: { icon: ArrowUpDown, hint: ['তালিকা সঠিক ক্রমে সাজাতে হবে', 'Arrange items in order'] },
  match: { icon: Link2, hint: ['বাম ও ডান পাশের জোড়া মেলাও', 'Pair items from two sides'] },
  classify: { icon: FolderKanban, hint: ['জিনিসগুলো সঠিক দলে ফেলো', 'Sort items into buckets'] },
  pin: { icon: MapPin, hint: ['ছবির সঠিক জায়গায় ট্যাপ করো', 'Tap a spot on a picture'] },
  audio: { icon: Volume2, hint: ['কথা শুনে সঠিক উত্তর বাছাই', 'Listen, then pick a choice'] },
  number: { icon: Hash, hint: ['সঠিক সংখ্যা ও সীমা যাচাই', 'Exact number or range'] },
  slider: { icon: SlidersHorizontal, hint: ['স্কেল টেনে আনুমানিক সংখ্যা', 'Slide along a number range'] },
  numline: { icon: Minus, hint: ['সংখ্যারেখায় বিন্দু বসাও', 'Place a mark on a line'] },
  expr: { icon: Calculator, hint: ['বীজগণিত বা যুক্তির রাশি', 'Algebra or logic formula'] },
  truth: { icon: Binary, hint: ['লজিক গেটের সত্যক সারণি', 'Digital logic truth table'] },
  code: { icon: Code2, hint: ['প্রোগ্রামের আউটপুট বা লাইন', 'Code output or missing line'] },
  slide: { icon: Presentation, hint: ['তথ্য, গল্প, উদাহরণ বা আলোচনা', 'Information, story, example or discussion'] },
  rating: { icon: Star, hint: ['১ থেকে ৫ (বা ১০) পর্যন্ত মান দাও', 'Rate from 1 to 5 (or 10)'] },
  likert: { icon: Scale, hint: ['একটি কথার সাথে কতটা একমত', 'How much do you agree'] },
  brainstorm: { icon: Lightbulb, hint: ['সবাই আইডিয়া পাঠাবে, নম্বর নেই', 'Everyone sends ideas, no points'] },
}

const TYPE_GROUPS: { id: string; title: [string, string]; types: QType[] }[] = [
  { id: 'choice', title: ['পছন্দ ও দ্রুত', 'Choice & quick'], types: ['quiz', 'multi', 'truefalse', 'poll'] },
  { id: 'words', title: ['শব্দ ও লেখা', 'Words & text'], types: ['type', 'blanks', 'wordcloud', 'open'] },
  { id: 'interactive', title: ['ইন্টারঅ্যাক্টিভ ও ছবি', 'Interactive & media'], types: ['order', 'match', 'classify', 'pin', 'audio'] },
  { id: 'stem', title: ['গণিত, যুক্তি ও কোড', 'Maths, logic & code'], types: ['number', 'slider', 'numline', 'expr', 'truth', 'code'] },
  { id: 'present', title: ['স্লাইড ও মতামত', 'Slides & audience'], types: ['slide', 'rating', 'likert', 'brainstorm'] },
]

/** Types with no right answer, so no explanation or hint. */
const NO_ANSWER: QType[] = ['slide', 'poll', 'wordcloud', 'rating', 'likert', 'brainstorm']

export function Editor() {
  const { L } = useT()
  return (
    <HostGate title={L('কুইজ সম্পাদনা', 'Edit quiz')}>
      <EditorLoader />
    </HostGate>
  )
}

function EditorLoader() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const fromTemplate = params.get('template') === '1'
  const { L, lang } = useT()
  const cloud = useCloud()
  const [quiz, setQuiz] = useState<QuizDoc | null>(null)
  const [error, setError] = useState('')
  const uid = cloud.user?.uid
  // Only the quiz id and the signed-in uid matter here; L and the user object change identity often.
  const ctx = useRef({ L, cloud, lang })
  useEffect(() => {
    ctx.current = { L, cloud, lang }
  })
  useEffect(() => {
    const { L, cloud, lang } = ctx.current
    if (id)
      getQuiz(id).then(
        (q) => (q ? setQuiz(q) : setError(L('কুইজটি পাওয়া যায়নি।', 'Quiz not found.'))),
        (e) => setError(authMessage(e, L)),
      )
    else
      setQuiz({
        id: newQuizId(),
        ownerUid: cloud.user!.uid,
        ownerName: cloud.user!.name,
        // From the template: one example of every question type, in the site's language, ready to edit.
        title: fromTemplate ? L('টেমপ্লেট: সব ধরনের প্রশ্ন', 'Template: every question type') : '',
        description: '',
        folder: '',
        status: 'draft',
        lang: fromTemplate ? lang : 'bn',
        settings: defaultSettings,
        questions: fromTemplate ? templateQuestions(lang, defaultSettings.defaultTime) : [blankQuestion('quiz', defaultSettings.defaultTime)],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: 0,
      })
  }, [id, uid, fromTemplate])
  if (error)
    return (
      <Page title={L('কুইজ', 'Quiz')} backTo="/play/library">
        <p className="py-6 text-xl text-berry">{error}</p>
      </Page>
    )
  if (!quiz)
    return (
      <Page title={L('কুইজ', 'Quiz')} backTo="/play/library">
        <p className="py-6 text-xl">{L('লোড হচ্ছে...', 'Loading...')}</p>
      </Page>
    )
  // Keyed by quiz, so a different quiz (or a fresh one) starts a fresh editor with its own undo history.
  return <EditorInner key={quiz.id} initial={quiz} isNew={!id} />
}

/** Undo/redo over the whole quiz. */
function useHistory<T>(initial: T) {
  const [state, setState] = useState({ past: [] as T[], now: initial, future: [] as T[] })
  const set = useCallback((f: (x: T) => T) => setState((s) => ({ past: [...s.past.slice(-60), s.now], now: f(s.now), future: [] })), [])
  const undo = useCallback(() => setState((s) => (s.past.length ? { past: s.past.slice(0, -1), now: s.past.at(-1)!, future: [s.now, ...s.future] } : s)), [])
  const redo = useCallback(() => setState((s) => (s.future.length ? { past: [...s.past, s.now], now: s.future[0], future: s.future.slice(1) } : s)), [])
  return { value: state.now, set, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0 }
}

function EditorInner({ initial, isNew }: { initial: QuizDoc; isNew: boolean }) {
  const { L, N } = useT()
  const nav = useNavigate()
  const h = useHistory(initial)
  const quiz = h.value
  const [sel, setSel] = useState(0)
  const [saved, setSaved] = useState<'saved' | 'saving' | 'dirty' | 'error'>(isNew ? 'dirty' : 'saved')
  const [saveErr, setSaveErr] = useState<unknown>(null)
  const [panel, setPanel] = useState<null | 'settings' | 'academy' | 'file' | 'preview' | 'template' | 'ai'>(null)
  const [hosting, setHosting] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const first = useRef(true)

  const update = (f: (q: QuizDoc) => QuizDoc) => h.set(f)
  const setQ = (i: number, f: (q: Question) => Question) => update((z) => ({ ...z, questions: z.questions.map((q, j) => (j === i ? f(q) : q)) }))
  const issues = quiz.questions.map(validate)
  // Uploaded pictures are kept inside the quiz document, which Firestore limits to 1 MiB.
  const imageBytes = quiz.questions.reduce((n, x) => n + (x.image?.length ?? 0), 0)
  const tooBig = imageBytes > MAX_QUIZ_IMAGES
  const ready = issues.every((x) => !x.length) && quiz.questions.length > 0 && quiz.title.trim().length > 0 && !tooBig

  const save = useCallback(
    async (q: QuizDoc) => {
      setSaved('saving')
      try {
        await saveQuiz(q)
        setSaved('saved')
        setSaveErr(null)
        if (isNew) nav(`/play/edit/${q.id}`, { replace: true })
      } catch (e) {
        setSaved('error')
        setSaveErr(e)
      }
    },
    [isNew, nav],
  )

  // Autosave two seconds after the last change.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setSaved('dirty')
    const t = setTimeout(() => void save(quiz), 2000)
    return () => clearTimeout(t)
  }, [quiz, save])

  // Keyboard: Ctrl/Cmd+Z undo, Shift+Ctrl/Cmd+Z or Ctrl+Y redo, Ctrl/Cmd+S save.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return
      const k = e.key.toLowerCase()
      if (k === 'z' && !e.shiftKey) {
        e.preventDefault()
        h.undo()
      } else if ((k === 'z' && e.shiftKey) || k === 'y') {
        e.preventDefault()
        h.redo()
      } else if (k === 's') {
        e.preventDefault()
        void save(quiz)
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [h, quiz, save])

  const add = (type: QType) => {
    update((z) => ({ ...z, questions: [...z.questions, blankQuestion(type, z.settings.defaultTime)] }))
    setSel(quiz.questions.length)
  }
  const addMany = (qs: Question[]) => {
    if (!qs.length) return
    // Replace a single untouched blank question instead of keeping it.
    const blank = quiz.questions.length === 1 && !quiz.questions[0].prompt && validate(quiz.questions[0]).length > 0
    update((z) => ({ ...z, questions: [...(blank ? [] : z.questions), ...qs] }))
    setSel(blank ? 0 : quiz.questions.length)
    setPanel(null)
  }
  const move = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= quiz.questions.length) return
    update((z) => {
      const qs = [...z.questions]
      ;[qs[i], qs[j]] = [qs[j], qs[i]]
      return { ...z, questions: qs }
    })
    setSel(j)
  }
  const remove = (i: number) => {
    update((z) => ({ ...z, questions: z.questions.filter((_, j) => j !== i) }))
    setSel(Math.max(0, Math.min(sel, quiz.questions.length - 2)))
  }
  const duplicate = (i: number) => {
    update((z) => {
      const qs = [...z.questions]
      qs.splice(i + 1, 0, { ...structuredClone(z.questions[i]), id: newId() })
      return { ...z, questions: qs }
    })
    setSel(i + 1)
  }

  const host = async (gs: GameSettings, homeworkHours: number | null, series: SeriesChoice) => {
    setBusy(true)
    setError('')
    try {
      const q = { ...quiz, status: 'published' as const }
      await saveQuiz(q)
      const id = await createGame(q, gs, homeworkHours, series)
      nav(`/play/host/${id}`)
    } catch (e) {
      setError(e instanceof Error && !('code' in e) ? e.message : authMessage(e, L))
      setBusy(false)
    }
  }

  const q = quiz.questions[sel]
  return (
    <Page title={quiz.title || L('নতুন কুইজ', 'New quiz')} backTo="/play/library" className="pb-24">
      <div className="flex flex-col gap-4 py-4">
        {/* title bar */}
        <section className={`${card} grid gap-3 md:grid-cols-[2fr_1fr_1fr]`}>
          <label className="flex flex-col gap-1 font-bold">
            {L('কুইজের নাম', 'Quiz title')}
            <input
              className={`${input} text-2xl font-bold`}
              value={quiz.title}
              maxLength={100}
              onChange={(e) => update((z) => ({ ...z, title: e.target.value }))}
              placeholder={L('যেমন: ফল ও সবজি', 'e.g. Fruits and vegetables')}
            />
          </label>
          <label className="flex flex-col gap-1 font-bold">
            {L('ফোল্ডার', 'Folder')}
            <input className={input} value={quiz.folder} maxLength={40} onChange={(e) => update((z) => ({ ...z, folder: e.target.value }))} placeholder={L('যেমন: ক্লাস ১', 'e.g. Class 1')} />
          </label>
          <label className="flex flex-col gap-1 font-bold">
            {L('ভাষা', 'Language')}
            <select className={input} value={quiz.lang} onChange={(e) => update((z) => ({ ...z, lang: e.target.value as 'bn' | 'en' }))}>
              <option value="bn">বাংলা</option>
              <option value="en">English</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 font-bold md:col-span-3">
            {L('নির্দেশনা (ঐচ্ছিক)', 'Instructions (optional)')}
            <input className={input} value={quiz.description} maxLength={300} onChange={(e) => update((z) => ({ ...z, description: e.target.value }))} />
          </label>
        </section>

        {/* toolbar: tools on the first row; preview, save and host on the second */}
        <section className="flex flex-col gap-3 rounded-[2rem] bg-white/70 p-3 shadow">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
            <div className="grid grid-cols-2 gap-2">
              <button className={`${btnSoft} px-3`} onClick={h.undo} disabled={!h.canUndo} aria-label={L('ফিরিয়ে নিন', 'Undo')} title="Ctrl+Z">
                <Undo2 size={20} />
              </button>
              <button className={`${btnSoft} px-3`} onClick={h.redo} disabled={!h.canRedo} aria-label={L('আবার করুন', 'Redo')} title="Ctrl+Shift+Z">
                <Redo2 size={20} />
              </button>
            </div>
            <button className={`${btnSoft} px-3 text-base leading-snug lg:text-lg`} onClick={() => setPanel('settings')}>
              <Settings2 size={20} className="shrink-0" /> {L('স্কোর ও সময়', 'Scoring and timing')}
            </button>
            <button className={`${btnSoft} px-3 text-base leading-snug lg:text-lg`} onClick={() => setPanel('academy')}>
              <BookOpen size={20} className="shrink-0" /> {L('বইয়ের পাঠ থেকে', 'From book lessons')}
            </button>
            <button className={`${btnSoft} px-3 text-base leading-snug lg:text-lg`} onClick={() => setPanel('file')}>
              <FileSpreadsheet size={20} className="shrink-0" /> {L('CSV / Excel থেকে', 'From CSV or Excel')}
            </button>
            <button className={`${btnSoft} px-3 text-base leading-snug lg:text-lg`} onClick={() => setPanel('template')} data-template-open>
              <LayoutTemplate size={20} className="shrink-0" /> {L('টেমপ্লেট থেকে', 'From the template')}
            </button>
            <button className={`${btnSoft} px-3 text-base leading-snug lg:text-lg`} onClick={() => setPanel('ai')} data-ai-open>
              <Sparkles size={20} className="shrink-0" /> {L('এআই দিয়ে খসড়া', 'Draft with AI')}
            </button>
          </div>
          <div className="grid grid-cols-2 items-center gap-2 border-t border-ink/10 pt-3 md:grid-cols-4">
            <span className="col-span-2 text-center text-ink/60 md:col-span-1 md:pl-2 md:text-left" role="status">
              {saved === 'saved'
                ? L('সংরক্ষিত', 'Saved')
                : saved === 'saving'
                  ? L('সংরক্ষণ হচ্ছে...', 'Saving...')
                  : saved === 'error'
                    ? L('সংরক্ষণ হয়নি', 'Not saved')
                    : L('পরিবর্তন আছে', 'Unsaved changes')}
            </span>
            <button className={`${btnSoft} whitespace-nowrap`} onClick={() => setPanel('preview')} disabled={!q}>
              <Eye size={20} className="shrink-0" /> {L('দেখে নিন', 'Preview')}
            </button>
            <button className={`${btnSoft} whitespace-nowrap`} onClick={() => void save(quiz)}>
              <Save size={20} className="shrink-0" /> {L('সংরক্ষণ', 'Save')}
            </button>
            <button
              className={`${btnMain} col-span-2 whitespace-nowrap md:col-span-1`}
              disabled={!ready}
              onClick={() => setHosting(true)}
              title={!ready ? L('নাম দিন আর সব প্রশ্ন শেষ করুন', 'Add a title and finish every question') : ''}
            >
              <Play size={20} className="shrink-0" /> {L('প্রকাশ ও লাইভ খেলা', 'Publish and host')}
            </button>
          </div>
        </section>
        {saved === 'error' && (
          <p className="-mt-2 mb-3 rounded-2xl bg-berry/10 p-3 text-lg text-berry" role="alert">
            {L('কুইজটি সংরক্ষণ করা গেল না: ', 'The quiz could not be saved: ')}
            {authMessage(saveErr, L)}
            {(saveErr as { code?: string } | null)?.code === 'permission-denied' &&
              L(' সাইটের মালিককে Firestore rules ডিপ্লয় করতে হবে (docs/academy-play/DEPLOYMENT.md)।', ' The site owner needs to deploy the Firestore rules (docs/academy-play/DEPLOYMENT.md).')}
          </p>
        )}
        {tooBig && (
          <p className="-mt-2 mb-3 rounded-2xl bg-berry/10 p-3 text-lg text-berry" role="alert">
            {L('এই কুইজে আপলোড করা ছবি খুব বেশি। কয়েকটি ছবি সরিয়ে দিন বা ইমোজি ব্যবহার করুন।', 'This quiz has too many uploaded pictures. Remove some, or use emoji pictures instead.')}
          </p>
        )}
        {!ready && !tooBig && (
          <p className="-mt-2 mb-3 text-lg text-ink/70">
            {!quiz.title.trim()
              ? L('খেলাতে হলে উপরে কুইজের একটি নাম দিন।', 'To host, give the quiz a title at the top.')
              : L(
                  `খেলাতে হলে লাল দাগ দেওয়া ${N(issues.filter((x) => x.length).length)}টি প্রশ্ন শেষ করুন বা মুছে দিন।`,
                  `To host, finish or delete the ${issues.filter((x) => x.length).length} question(s) marked red.`,
                )}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-[17rem_minmax(0,1fr)]">
          {/* question list */}
          <aside className="flex min-w-0 flex-col gap-2">
            <ol className="flex flex-col gap-2">
              {quiz.questions.map((x, i) => (
                <li key={x.id}>
                  <button
                    onClick={() => setSel(i)}
                    aria-current={i === sel}
                    className={`flex w-full items-center gap-2 rounded-2xl p-3 text-left shadow ${i === sel ? 'bg-sky text-white' : 'bg-white'}`}
                  >
                    <span className="font-extrabold">{x.type === 'slide' ? <Presentation size={18} aria-label={L('স্লাইড', 'Slide')} /> : N(questionNo(quiz.questions, i))}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{x.prompt || x.cloze?.replace(/\[[^\]]*\]/g, '___') || L('(প্রশ্ন নেই)', '(no question yet)')}</span>
                      <span className="block text-sm opacity-80">
                        {L(...TYPE_LABELS[x.type])}
                        {x.type !== 'slide' && <> · {x.time === null ? '∞' : `${N(x.time)}s`}</>}
                      </span>
                    </span>
                    {issues[i].length > 0 && <span className="size-3 rounded-full bg-berry" title={issues[i].join(' ')} aria-label={L('অসম্পূর্ণ', 'Unfinished')} />}
                  </button>
                </li>
              ))}
            </ol>
            <AddMenu onAdd={add} />
          </aside>

          {/* the chosen question */}
          {q ? (
            <QuestionForm
              key={q.id}
              q={q}
              n={questionNo(quiz.questions, sel)}
              issues={issues[sel]}
              onChange={(f) => setQ(sel, f)}
              onMove={(d) => move(sel, d)}
              onDuplicate={() => duplicate(sel)}
              onRemove={() => remove(sel)}
              canUp={sel > 0}
              canDown={sel < quiz.questions.length - 1}
            />
          ) : (
            <div className={`${card} text-xl`}>{L('একটি প্রশ্ন যোগ করুন।', 'Add a question.')}</div>
          )}
        </div>
      </div>

      {panel === 'settings' && <SettingsPanel quiz={quiz} onChange={update} onClose={() => setPanel(null)} />}
      {panel === 'academy' && <AcademyImport time={quiz.settings.defaultTime} lang={quiz.lang} onAdd={addMany} onClose={() => setPanel(null)} />}
      {panel === 'template' && <TemplatePanel time={quiz.settings.defaultTime} lang={quiz.lang} onAdd={addMany} onClose={() => setPanel(null)} />}
      {panel === 'ai' && <AiDraft time={quiz.settings.defaultTime} lang={quiz.lang} onAdd={addMany} onClose={() => setPanel(null)} />}
      {panel === 'file' && <FileImport time={quiz.settings.defaultTime} onAdd={addMany} onClose={() => setPanel(null)} />}
      {panel === 'preview' && q && <Preview q={q} onClose={() => setPanel(null)} />}
      {hosting && <HostSetup title={quiz.title} busy={busy} error={error} onClose={() => setHosting(false)} onStart={(gs, hours, series) => void host(gs, hours, series)} />}
    </Page>
  )
}

function QuestionTypePickerModal({ title, selected, onPick, onClose }: { title: string; selected?: QType; onPick: (t: QType) => void; onClose: () => void }) {
  const { L } = useT()
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<string>('all')
  const q = query.trim().toLowerCase()

  const visibleGroups = TYPE_GROUPS.filter((g) => group === 'all' || g.id === group)
    .map((g) => ({
      ...g,
      types: g.types.filter((t) => {
        if (!q) return true
        const [bn, en] = TYPE_LABELS[t]
        const [hbn, hen] = TYPE_META[t].hint
        return bn.toLowerCase().includes(q) || en.toLowerCase().includes(q) || hbn.toLowerCase().includes(q) || hen.toLowerCase().includes(q) || t.includes(q)
      }),
    }))
    .filter((g) => g.types.length > 0)

  return (
    <Modal title={title} onClose={onClose} wide>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2.5">
          <label className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink/40" size={18} />
            <input
              className={`${input} pl-10`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={L('প্রশ্নের ধরন খুঁজুন...', 'Search question types...')}
              aria-label={L('প্রশ্নের ধরন খুঁজুন', 'Search question types')}
            />
          </label>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={L('বিভাগ', 'Categories')}>
            <button
              type="button"
              onClick={() => setGroup('all')}
              aria-pressed={group === 'all'}
              className={`rounded-full px-3.5 py-1 text-sm font-bold transition-colors ${group === 'all' ? 'bg-sky text-white shadow' : 'bg-cream text-ink/80 hover:bg-cream/80'}`}
            >
              {L('সব', 'All')}
            </button>
            {TYPE_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGroup(g.id)}
                aria-pressed={group === g.id}
                className={`rounded-full px-3.5 py-1 text-sm font-bold transition-colors ${group === g.id ? 'bg-sky text-white shadow' : 'bg-cream text-ink/80 hover:bg-cream/80'}`}
              >
                {L(...g.title)}
              </button>
            ))}
          </div>
        </div>

        {visibleGroups.length === 0 ? (
          <p className="py-6 text-center text-lg text-ink/60">{L('এই নামে কোনো ধরন পাওয়া যায়নি।', 'No matching question types found.')}</p>
        ) : (
          <div className="flex flex-col gap-4">
            {visibleGroups.map((g) => (
              <section key={g.id}>
                <h3 className="mb-2 text-xs font-extrabold tracking-wider text-ink/50 uppercase">{L(...g.title)}</h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {g.types.map((t) => {
                    const Icon = TYPE_META[t].icon
                    const active = selected === t
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => onPick(t)}
                        aria-pressed={active}
                        className={`flex items-start gap-3 rounded-2xl border-2 p-3 text-left transition-all ${
                          active ? 'border-tiger bg-tiger/10 shadow-sm' : 'border-ink/10 bg-cream/40 hover:border-sky hover:bg-white hover:shadow-sm'
                        }`}
                      >
                        <span className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl ${active ? 'bg-tiger text-white' : 'bg-white text-tiger shadow-sm'}`}>
                          <Icon size={18} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-base font-extrabold leading-snug">{L(...TYPE_LABELS[t])}</span>
                          <span className="mt-0.5 block text-xs leading-snug text-ink/65">{L(...TYPE_META[t].hint)}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}

function AddMenu({ onAdd }: { onAdd: (t: QType) => void }) {
  const { L } = useT()
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button type="button" className={`${btnMain} w-full`} onClick={() => setOpen(true)} aria-expanded={open}>
        <Plus /> {L('প্রশ্ন যোগ করুন', 'Add question')}
      </button>
      {open && (
        <QuestionTypePickerModal
          title={L('নতুন প্রশ্ন যোগ করুন', 'Add a question')}
          onPick={(t) => {
            onAdd(t)
            setOpen(false)
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  )
}

function QuestionForm({
  q,
  n,
  issues,
  onChange,
  onMove,
  onDuplicate,
  onRemove,
  canUp,
  canDown,
}: {
  q: Question
  n: number
  issues: string[]
  onChange: (f: (q: Question) => Question) => void
  onMove: (d: number) => void
  onDuplicate: () => void
  onRemove: () => void
  canUp: boolean
  canDown: boolean
}) {
  const { L, N } = useT()
  const [pickingType, setPickingType] = useState(false)
  const set = <K extends keyof Question>(k: K, v: Question[K]) => onChange((x) => ({ ...x, [k]: v }))
  const hasOptions = ['quiz', 'multi', 'order', 'poll', 'audio'].includes(q.type)
  const choice = q.type === 'quiz' || q.type === 'audio'
  const CurrentTypeIcon = TYPE_META[q.type].icon
  const slide = q.type === 'slide'

  const changeType = (type: QType) =>
    onChange((x) => {
      const b = blankQuestion(type, x.time)
      const listLike = ['quiz', 'multi', 'order', 'poll', 'audio']
      const keep = listLike.includes(type) && listLike.includes(x.type) && x.options.length >= 2
      const marked = type === 'quiz' || type === 'multi' || type === 'audio'
      return {
        ...b,
        id: x.id,
        prompt: x.prompt,
        show: x.show,
        say: x.say ?? b.say,
        source: x.source,
        explanation: x.explanation,
        hint: x.hint,
        notes: x.notes,
        ...(keep ? { options: x.options, correct: marked ? (x.correct.length ? x.correct.slice(0, type === 'multi' ? undefined : 1) : [0]) : [] } : {}),
      }
    })

  return (
    <section className={`${card} flex min-w-0 flex-col gap-4`}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-2xl font-extrabold">{slide ? L('স্লাইড', 'Slide') : L(`প্রশ্ন ${N(n)}`, `Question ${n}`)}</h2>
        <button
          type="button"
          onClick={() => setPickingType(true)}
          aria-label={L('প্রশ্নের ধরন', 'Question type')}
          className="flex min-w-0 max-w-full flex-1 items-center justify-between gap-2 rounded-2xl border-2 border-ink/15 bg-cream/60 px-3 py-1.5 text-left text-base font-bold transition-colors hover:border-sky sm:flex-none"
        >
          <span className="flex min-w-0 items-center gap-2">
            <CurrentTypeIcon size={18} className="shrink-0 text-tiger" />
            <span className="truncate">{L(...TYPE_LABELS[q.type])}</span>
          </span>
          <ChevronDown size={18} className="shrink-0 text-ink/50" />
        </button>
        {pickingType && (
          <QuestionTypePickerModal
            title={L('প্রশ্নের ধরন বদলান', 'Change question type')}
            selected={q.type}
            onPick={(t) => {
              changeType(t)
              setPickingType(false)
            }}
            onClose={() => setPickingType(false)}
          />
        )}
        <span className="ml-auto flex gap-1">
          <button className="rounded-full bg-cream p-2 disabled:opacity-30" disabled={!canUp} onClick={() => onMove(-1)} aria-label={L('উপরে', 'Move up')}>
            <ArrowUp size={20} />
          </button>
          <button className="rounded-full bg-cream p-2 disabled:opacity-30" disabled={!canDown} onClick={() => onMove(1)} aria-label={L('নিচে', 'Move down')}>
            <ArrowDown size={20} />
          </button>
          <button className="rounded-full bg-cream p-2" onClick={onDuplicate} aria-label={L('কপি', 'Duplicate')}>
            <Copy size={20} />
          </button>
          <button className="rounded-full bg-cream p-2 text-berry" onClick={onRemove} aria-label={L('মুছুন', 'Delete')}>
            <Trash2 size={20} />
          </button>
        </span>
      </div>

      <label className="flex flex-col gap-1 font-bold">
        {slide ? L('স্লাইডের শিরোনাম', 'Slide title') : q.type === 'likert' ? L('যে কথায় একমত বা দ্বিমত', 'Statement to agree or disagree with') : L('প্রশ্ন', 'Question')}
        <textarea className={`${input} min-h-20 text-xl`} value={q.prompt} maxLength={300} onChange={(e) => set('prompt', e.target.value)} data-prompt />
        <span className="text-sm font-normal text-ink/60">
          {L(
            'গণিত: LaTeX লিখুন $ চিহ্নের মাঝে, যেমন $\\frac{1}{2}$ বা $\\overline{A}B$। উত্তরেও চলে।',
            'Maths: write LaTeX between $ signs, e.g. $\\frac{1}{2}$ or $\\overline{A}B$. Works in answers too.',
          )}
        </span>
      </label>
      {hasMath(q.prompt) && (
        <div className="rounded-2xl bg-cream/70 px-4 py-3 text-xl" data-math-preview>
          <span className="mb-1 block text-sm font-bold text-ink/60">{L('যেমন দেখাবে', 'How it will look')}</span>
          <MathText text={q.prompt} />
        </div>
      )}
      {q.source?.lessonId && (
        <p className="text-sm text-ink/60">
          {L('উৎস', 'Source')}: {q.source.lessonId}
        </p>
      )}
      {q.show && (
        <p className="flex items-center gap-2 text-ink/70">
          {L('প্রশ্নের সাথে ছবি/শব্দ আছে', 'Has a picture or word with it')}
          <button className="text-berry underline" onClick={() => set('show', undefined)}>
            {L('সরান', 'Remove')}
          </button>
        </p>
      )}

      {!slide && (
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1 font-bold">
            {L('সময় (সেকেন্ড)', 'Time (seconds)')}
            <select className={input} value={q.time ?? 0} onChange={(e) => set('time', Number(e.target.value) || null)}>
              {[5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240].map((t) => (
                <option key={t} value={t}>
                  {N(t)}
                </option>
              ))}
              <option value={0}>{L('সময়সীমা নেই', 'No time limit')}</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 font-bold">
            {L('পয়েন্ট', 'Points')}
            <select className={input} value={q.points} onChange={(e) => set('points', e.target.value as PointsMode)} disabled={NO_ANSWER.includes(q.type)}>
              <option value="standard">{L('সাধারণ (১০০০)', 'Standard (1000)')}</option>
              <option value="double">{L('দ্বিগুণ (২০০০)', 'Double (2000)')}</option>
              <option value="custom">{L('নিজে ঠিক করুন', 'Custom')}</option>
              <option value="none">{L('পয়েন্ট নেই', 'No points')}</option>
            </select>
          </label>
          {q.points === 'custom' && (
            <label className="flex flex-col gap-1 font-bold">
              {L('কত পয়েন্ট', 'How many points')}
              <input className={input} type="number" min={0} max={10000} value={q.customPoints ?? 500} onChange={(e) => set('customPoints', Number(e.target.value))} />
            </label>
          )}
        </div>
      )}

      {hasOptions && (
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="mb-1 font-bold">
            {q.type === 'order'
              ? L('সঠিক ক্রমে লিখুন (খেলায় এলোমেলো দেখাবে)', 'Write them in the RIGHT order (players see them mixed up)')
              : q.type === 'poll'
                ? L('বিকল্প', 'Options')
                : L('উত্তর; সঠিকগুলোতে টিক দিন', 'Answers; tick the right ones')}
          </legend>
          {q.options.map((o, i) => {
            const s = OPTION_STYLES[i % OPTION_STYLES.length]
            const right = q.correct.includes(i)
            return (
              <div key={i} className={`flex items-center gap-2 rounded-2xl ${s.bg} p-2 text-white`}>
                {q.type === 'order' ? <span className="w-8 text-center text-xl font-extrabold">{N(i + 1)}</span> : <OptionBadge i={i} size={20} />}
                <input
                  className="min-w-0 flex-1 rounded-xl bg-white px-3 py-2 text-lg text-ink"
                  value={o.text ?? ''}
                  maxLength={120}
                  onChange={(e) => onChange((x) => ({ ...x, options: x.options.map((y, j) => (j === i ? { ...y, text: e.target.value } : y)) }))}
                  placeholder={o.pic && 'emoji' in o.pic ? o.pic.emoji : L(`উত্তর ${N(i + 1)}`, `Answer ${i + 1}`)}
                  aria-label={L(`উত্তর ${N(i + 1)}`, `Answer ${i + 1}`)}
                />
                {o.pic && <span className="rounded-lg bg-white/30 px-2 text-sm">{'emoji' in o.pic ? o.pic.emoji : L('বইয়ের ছবি', 'book picture')}</span>}
                {(choice || q.type === 'multi') && (
                  <button
                    className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 font-bold sm:px-3 ${right ? 'bg-white text-leaf' : 'bg-white/25'}`}
                    aria-pressed={right}
                    aria-label={right ? L('সঠিক', 'Right') : L('ভুল', 'Wrong')}
                    onClick={() =>
                      onChange((x) => ({
                        ...x,
                        correct:
                          x.type === 'quiz' || x.type === 'audio'
                            ? right && x.correct.length > 1
                              ? x.correct.filter((c) => c !== i)
                              : right
                                ? x.correct
                                : [...x.correct, i].sort()
                            : right
                              ? x.correct.filter((c) => c !== i)
                              : [...x.correct, i].sort(),
                      }))
                    }
                  >
                    <Check size={18} /> <span className="hidden sm:inline">{right ? L('সঠিক', 'Right') : L('ভুল', 'Wrong')}</span>
                  </button>
                )}
                {q.options.length > 2 && (
                  <button
                    className="shrink-0 rounded-full bg-white/25 p-1.5"
                    onClick={() => onChange((x) => ({ ...x, options: x.options.filter((_, j) => j !== i), correct: x.correct.filter((c) => c !== i).map((c) => (c > i ? c - 1 : c)) }))}
                    aria-label={L('বিকল্পটি মুছুন', 'Remove this answer')}
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            )
          })}
          {q.options.length < maxOptions(q.type) && (
            <button className={`${btnSoft} self-start`} onClick={() => onChange((x) => ({ ...x, options: [...x.options, { text: '' }] }))}>
              <Plus size={18} /> {L('আরেকটি', 'Add another')}
            </button>
          )}
          {choice && <p className="text-sm text-ink/60">{L('একাধিক টিক দিলে যেকোনোটি সঠিক ধরা হবে।', 'Tick more than one to accept any of them.')}</p>}
        </fieldset>
      )}

      {q.type === 'truefalse' && (
        <div className="flex gap-3" role="radiogroup" aria-label={L('সঠিক উত্তর', 'Right answer')}>
          {TRUE_FALSE.map((_, i) => (
            <button key={i} role="radio" aria-checked={q.correct[0] === i} onClick={() => set('correct', [i])} className={`${btn} ${q.correct[0] === i ? 'bg-leaf text-white' : 'bg-cream'}`}>
              {i === 0 ? L('সত্য', 'True') : L('মিথ্যা', 'False')}
            </button>
          ))}
        </div>
      )}

      {q.type === 'type' && (
        <label className="flex flex-col gap-1 font-bold">
          {L('যে উত্তরগুলো সঠিক (প্রতি লাইনে একটি)', 'Accepted answers (one per line)')}
          <textarea className={`${input} min-h-20`} value={q.accepted.join('\n')} onChange={(e) => set('accepted', e.target.value.split('\n'))} />
          <span className="text-sm font-normal text-ink/60">{L('বড়-ছোট হাতের অক্ষর আর বাড়তি ফাঁকা গোনা হয় না।', 'Capital letters and extra spaces do not matter.')}</span>
        </label>
      )}

      {q.type === 'expr' && <ExprEditor q={q} onChange={onChange} />}
      {q.type === 'truth' && <TruthEditor q={q} onChange={onChange} />}

      {q.type === 'slider' && q.slider && (
        <div className="grid gap-3 sm:grid-cols-5">
          {(
            [
              ['min', L('সর্বনিম্ন', 'Min')],
              ['max', L('সর্বোচ্চ', 'Max')],
              ['step', L('ধাপ', 'Step')],
              ['answer', L('সঠিক মান', 'Right value')],
              ['margin', L('কতটা কাছে চলবে', 'Allowed margin')],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="flex flex-col gap-1 font-bold">
              {label}
              <input className={input} type="number" value={q.slider![k]} onChange={(e) => onChange((x) => ({ ...x, slider: { ...x.slider!, [k]: Number(e.target.value) } }))} />
            </label>
          ))}
        </div>
      )}

      <TypeFields q={q} onChange={onChange} />

      {q.type === 'likert' && (
        <p className="text-ink/70">
          {L('খেলোয়াড়েরা পাঁচটি উত্তরের একটি বাছবে: একদম একমত নই থেকে পুরোপুরি একমত। নম্বর নেই।', 'Players pick one of five answers, from strongly disagree to strongly agree. No points.')}
        </p>
      )}
      {q.type === 'brainstorm' && (
        <p className="text-ink/70">
          {L('প্রত্যেকে তিনটি পর্যন্ত ছোট আইডিয়া পাঠাবে; একই আইডিয়া একসাথে গোনা হবে। নম্বর নেই।', 'Everyone sends up to three short ideas; alike ideas are counted together. No points.')}
        </p>
      )}

      {!NO_ANSWER.includes(q.type) && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 font-bold">
            {L('উত্তরের ব্যাখ্যা (ঐচ্ছিক)', 'Explanation (optional)')}
            <input className={input} value={q.explanation ?? ''} maxLength={300} onChange={(e) => set('explanation', e.target.value || undefined)} />
          </label>
          <label className="flex flex-col gap-1 font-bold">
            {L('ইঙ্গিত (ঐচ্ছিক)', 'Hint (optional)')}
            <input className={input} value={q.hint ?? ''} maxLength={200} onChange={(e) => set('hint', e.target.value || undefined)} />
          </label>
        </div>
      )}

      <label className="flex flex-col gap-1 font-bold">
        <span className="flex items-center gap-2">
          <NotebookText size={18} className="text-grape" /> {L('উপস্থাপকের নোট (ঐচ্ছিক, খেলোয়াড়েরা দেখে না)', 'Speaker notes (optional, players never see them)')}
        </span>
        <textarea className={`${input} min-h-16`} value={q.notes ?? ''} maxLength={NOTES_LEN} onChange={(e) => set('notes', e.target.value || undefined)} data-notes />
      </label>

      {issues.length > 0 && (
        <ul className="rounded-2xl bg-berry/10 p-3 text-berry" role="status">
          {issues.map((m) => (
            <li key={m}>• {m}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const { L } = useT()
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-3" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className={`max-h-[92dvh] w-full ${wide ? 'max-w-4xl' : 'max-w-xl'} overflow-y-auto rounded-[2rem] bg-white p-5 shadow-xl`} onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center gap-3">
          <h2 className="flex-1 text-2xl font-extrabold">{title}</h2>
          <button className="rounded-full p-2 hover:bg-cream" onClick={onClose} aria-label={L('বন্ধ', 'Close')}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function SettingsPanel({ quiz, onChange, onClose }: { quiz: QuizDoc; onChange: (f: (q: QuizDoc) => QuizDoc) => void; onClose: () => void }) {
  const { L, N } = useT()
  const s = quiz.settings
  const set = <K extends keyof typeof s>(k: K, v: (typeof s)[K]) => onChange((z) => ({ ...z, settings: { ...z.settings, [k]: v } }))
  const [bulk, setBulk] = useState(s.defaultTime)
  const check = (k: 'partial' | 'streak' | 'randomQuestions' | 'randomAnswers', label: string) => (
    <label className="flex items-center gap-3 rounded-2xl bg-cream/60 p-3 text-lg">
      <input type="checkbox" className="size-6 accent-tiger" checked={s[k]} onChange={(e) => set(k, e.target.checked)} />
      {label}
    </label>
  )
  return (
    <Modal title={L('স্কোর ও সময়', 'Scoring and timing')} onClose={onClose}>
      <div className="grid gap-3">
        <label className="flex flex-col gap-1 font-bold">
          {L('স্কোর কীভাবে', 'Scoring')}
          <select className={input} value={s.scoring} onChange={(e) => set('scoring', e.target.value as 'speed' | 'accuracy')}>
            <option value="speed">{L('সঠিক আর দ্রুত উত্তরে বেশি পয়েন্ট', 'Right and fast answers score more')}</option>
            <option value="accuracy">{L('শুধু সঠিক হলেই পুরো পয়েন্ট (তাড়াহুড়ো নেই)', 'Right answers score full points (no rush)')}</option>
          </select>
        </label>
        {check('partial', L('আংশিক সঠিক হলে আংশিক পয়েন্ট', 'Partial credit for partly right answers'))}
        {check('streak', L('পরপর সঠিক হলে বোনাস', 'Bonus for answers right in a row'))}
        {check('randomQuestions', L('প্রশ্নগুলো এলোমেলো ক্রমে', 'Shuffle the questions'))}
        {check('randomAnswers', L('উত্তরগুলো এলোমেলো ক্রমে', 'Shuffle the answers'))}
        <label className="flex flex-col gap-1 font-bold">
          {L('ভুল উত্তরে পয়েন্ট কাটা', 'Negative marking for wrong answers')}
          <select className={input} value={s.negative} onChange={(e) => set('negative', Number(e.target.value))}>
            <option value={0}>{L('না (শিশুদের জন্য ভালো)', 'None (best for children)')}</option>
            <option value={0.25}>{L('এক-চতুর্থাংশ', 'A quarter of the points')}</option>
            <option value={0.5}>{L('অর্ধেক', 'Half of the points')}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 font-bold">
          {L('প্রশ্নভাণ্ডার: খেলায় কয়টি প্রশ্ন (০ = সব)', 'Question pool: play only this many, picked at random (0 = all)')}
          <input className={input} type="number" min={0} max={quiz.questions.length} value={s.pool} onChange={(e) => set('pool', Math.max(0, Number(e.target.value)))} />
        </label>
        <label className="flex flex-col gap-1 font-bold">
          {L('পাস নম্বর (%) (০ = নেই)', 'Pass mark (%) (0 = none)')}
          <input className={input} type="number" min={0} max={100} value={s.passPercent} onChange={(e) => set('passPercent', Math.min(100, Math.max(0, Number(e.target.value))))} />
        </label>
        <div className="flex flex-wrap items-end gap-2 rounded-2xl bg-cream/60 p-3">
          <label className="flex flex-col gap-1 font-bold">
            {L('সব প্রশ্নের সময়', 'Time for every question')}
            <select className={input} value={bulk} onChange={(e) => setBulk(Number(e.target.value))}>
              {[5, 10, 15, 20, 30, 45, 60, 90, 120].map((t) => (
                <option key={t} value={t}>
                  {N(t)} {L('সেকেন্ড', 'seconds')}
                </option>
              ))}
              <option value={0}>{L('সময়সীমা নেই', 'No time limit')}</option>
            </select>
          </label>
          <button
            className={btnSoft}
            onClick={() =>
              onChange((z) => ({
                ...z,
                settings: { ...z.settings, defaultTime: bulk || z.settings.defaultTime },
                questions: z.questions.map((q) => ({ ...q, time: bulk ? (q.type === 'open' ? Math.max(bulk, OPEN_TIME) : bulk) : null })),
              }))
            }
          >
            {L('সবগুলোতে লাগান', 'Apply to all')}
          </button>
          {quiz.questions.some((q) => q.type === 'open') && (
            <p className="w-full text-sm text-ink/60">{L(`বড় উত্তরের প্রশ্নে অন্তত ${N(OPEN_TIME)} সেকেন্ড থাকবে।`, `Long-answer questions keep at least ${OPEN_TIME} seconds.`)}</p>
          )}
        </div>
      </div>
    </Modal>
  )
}

/** The template: an example of every question type; tick the ones to add, then edit them. */
function TemplatePanel({ time, lang, onAdd, onClose }: { time: number; lang: 'bn' | 'en'; onAdd: (q: Question[]) => void; onClose: () => void }) {
  const { L, N } = useT()
  const [picked, setPicked] = useState<QType[]>(TEMPLATE_TYPES)
  const examples = templateQuestions(lang, time)
  const all = picked.length === TEMPLATE_TYPES.length
  return (
    <Modal title={L('টেমপ্লেট: সব ধরনের প্রশ্ন', 'Template: every question type')} onClose={onClose} wide>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-ink/70">{L('যে ধরনগুলো দরকার সেগুলো রাখুন, তারপর প্রশ্ন আর উত্তর বদলে নিন।', 'Keep the types you need, then change the questions and answers.')}</p>
        <button className="rounded-full bg-cream px-3 py-1 font-bold hover:bg-sun/40" onClick={() => setPicked(all ? [] : TEMPLATE_TYPES)}>
          {all ? L('সব বাদ দিন', 'Clear all') : L('সব বাছুন', 'Select all')}
        </button>
      </div>
      <ul className="mt-3 grid max-h-[55dvh] gap-1 overflow-y-auto sm:grid-cols-2" data-template-list>
        {examples.map((q) => (
          <li key={q.type}>
            <label className="flex items-start gap-2 rounded-xl p-2 hover:bg-cream">
              <input
                type="checkbox"
                className="mt-1 size-5 shrink-0 accent-tiger"
                checked={picked.includes(q.type)}
                onChange={(e) => setPicked((p) => (e.target.checked ? TEMPLATE_TYPES.filter((t) => t === q.type || p.includes(t)) : p.filter((t) => t !== q.type)))}
              />
              <span className="min-w-0">
                <b className="block">{L(...TYPE_LABELS[q.type])}</b>
                <span className="block truncate text-sm text-ink/60">{q.prompt}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-end">
        <button className={btnMain} disabled={!picked.length} onClick={() => onAdd(templateQuestions(lang, time, picked))} data-template-add>
          <Plus /> {L(`${N(picked.length)}টি প্রশ্ন যোগ করুন`, `Add ${picked.length} questions`)}
        </button>
      </div>
    </Modal>
  )
}

const LAST_BOOK = 'khelaghor-play-last-book'

function AcademyImport({ time, lang, onAdd, onClose }: { time: number; lang: 'bn' | 'en'; onAdd: (q: Question[]) => void; onClose: () => void }) {
  const { L, N, pick } = useT()
  const withQuiz = books.filter((b) => lessonsWithQuiz(b).length)
  const classes = [...new Set(withQuiz.map((b) => b.classNo))].sort((a, b) => a - b)
  const [bookId, setBookIdRaw] = useState<string | undefined>(() => {
    const last = localStorage.getItem(LAST_BOOK)
    return withQuiz.some((b) => b.id === last) ? last! : withQuiz[0]?.id
  })
  const setBookId = (id: string | undefined) => {
    setBookIdRaw(id)
    if (id) localStorage.setItem(LAST_BOOK, id)
  }
  // Lessons may be picked from several books; all of them are added together.
  const [picked, setPicked] = useState<string[]>([])
  const book = withQuiz.find((b) => b.id === bookId)
  const classNo = book?.classNo ?? classes[0]
  const inClass = withQuiz.filter((b) => b.classNo === classNo)
  const lessons = book ? lessonsWithQuiz(book) : []
  const chosen = withQuiz.flatMap((b) => lessonsWithQuiz(b)).filter((l) => picked.includes(l.id))
  const count = chosen.reduce((n, l) => n + (l.content?.quiz?.length ?? 0), 0)
  const allHere = lessons.length > 0 && lessons.every((l) => picked.includes(l.id))
  return (
    <Modal title={L('বইয়ের পাঠ থেকে প্রশ্ন', 'Questions from book lessons')} onClose={onClose} wide>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex min-w-0 flex-col gap-1 font-bold">
          {L('শ্রেণি', 'Class')}
          <select className={input} value={classNo} onChange={(e) => setBookId(withQuiz.find((b) => b.classNo === Number(e.target.value))?.id)} data-import-class>
            {classes.map((c) => (
              <option key={c} value={c}>
                {pick(classTitle(c))}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1 font-bold">
          {L('বই', 'Book')}
          <select className={input} value={bookId} onChange={(e) => setBookId(e.target.value)} data-import-book>
            {inClass.map((b) => (
              <option key={b.id} value={b.id}>
                {pick(b.title)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-ink/70">{L(`${N(lessons.length)}টি পাঠ`, `${lessons.length} lessons`)}</span>
        <button
          className="rounded-full bg-cream px-3 py-1 font-bold hover:bg-sun/40"
          onClick={() => setPicked((p) => (allHere ? p.filter((id) => !lessons.some((l) => l.id === id)) : [...new Set([...p, ...lessons.map((l) => l.id)])]))}
          data-import-all
        >
          {allHere ? L('সব বাদ দিন', 'Clear all') : L('সব বাছুন', 'Select all')}
        </button>
      </div>
      <ul className="mt-3 grid max-h-[50dvh] gap-1 overflow-y-auto sm:grid-cols-2">
        {lessons.map((l) => (
          <li key={l.id}>
            <label className="flex items-center gap-2 rounded-xl p-2 hover:bg-cream">
              <input
                type="checkbox"
                className="size-5 accent-tiger"
                checked={picked.includes(l.id)}
                onChange={(e) => setPicked((p) => (e.target.checked ? [...p, l.id] : p.filter((x) => x !== l.id)))}
              />
              <span className="flex-1">
                {N(l.no)}. {pick(l.title)}
              </span>
              <span className="text-sm text-ink/60">{L(`${N(l.content?.quiz?.length ?? 0)}টি`, `${l.content?.quiz?.length ?? 0} q`)}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
        {chosen.length > 0 && <span className="text-ink/70">{L(`${N(chosen.length)}টি পাঠ বাছা হয়েছে`, `${chosen.length} lessons chosen`)}</span>}
        <button className={btnMain} disabled={!count} onClick={() => onAdd(chosen.flatMap((l) => fromLesson(l, lang, time)))}>
          <Plus /> {L(`${N(count)}টি প্রশ্ন যোগ করুন`, `Add ${count} questions`)}
        </button>
      </div>
    </Modal>
  )
}

/**
 * Draft with AI, without a key: the editor writes a request, the teacher pastes it into any chat assistant and pastes
 * the CSV answer back, which goes through the spreadsheet import. Nothing is sent anywhere by the site.
 */
function AiDraft({ time, lang, onAdd, onClose }: { time: number; lang: 'bn' | 'en'; onAdd: (q: Question[]) => void; onClose: () => void }) {
  const { L, N, pick } = useT()
  const [topic, setTopic] = useState('')
  const [material, setMaterial] = useState('')
  const [bookId, setBookId] = useState('')
  const [lessonId, setLessonId] = useState('')
  const [count, setCount] = useState(10)
  const [level, setLevel] = useState<DraftLevel>('primary')
  const [qLang, setQLang] = useState<'bn' | 'en'>(lang)
  const [types, setTypes] = useState<QType[]>(['quiz', 'truefalse'])
  const [copied, setCopied] = useState(false)
  const [answer, setAnswer] = useState('')
  const book = books.find((b) => b.id === bookId)
  const lessons = book ? lessonsOf(book) : []
  const lesson = lessons.find((l) => l.id === lessonId)
  const source = [lesson ? lessonMaterial(lesson, qLang) : '', material.trim()].filter(Boolean).join('\n\n')
  const prompt = draftPrompt({ topic: topic || (lesson ? pick(lesson.title) : ''), material: source, count, level, lang: qLang, types })
  const canAsk = Boolean(topic.trim() || source)
  const rows = answer.trim() ? readDraft(answer) : null
  const result = rows ? rowsToQuestions(rows, time) : null
  const good = result?.questions.filter((q) => validate(q).length === 0) ?? []
  const levelName: Record<DraftLevel, string> = {
    early: L('শিশু (৪ থেকে ৭ বছর)', 'Early years (4 to 7)'),
    primary: L('প্রাথমিক', 'Primary school'),
    secondary: L('মাধ্যমিক', 'Secondary school'),
    university: L('বিশ্ববিদ্যালয়', 'University'),
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(false)
    }
  }
  return (
    <Modal title={L('এআই দিয়ে প্রশ্নের খসড়া', 'Draft questions with AI')} onClose={onClose} wide>
      <div className="flex flex-col gap-4" data-ai-panel>
        <p className="text-ink/70">
          {L(
            'তিন ধাপ: বিষয় লিখুন, অনুরোধটি কপি করে আপনার পছন্দের যেকোনো এআই চ্যাটে দিন, তারপর তার উত্তর এখানে বসান। এই সাইট নিজে কিছু পাঠায় না, কোনো চাবি লাগে না।',
            'Three steps: describe the topic, copy the request into any AI chat assistant you use, then paste its answer here. This site sends nothing itself and needs no key.',
          )}
        </p>
        <section className="flex flex-col gap-3 rounded-2xl bg-cream/60 p-3">
          <h3 className="font-extrabold">{L('১. কী নিয়ে প্রশ্ন', '1. What the questions are about')}</h3>
          <label className="flex flex-col gap-1 font-bold">
            {L('বিষয়', 'Topic')}
            <input
              className={input}
              value={topic}
              maxLength={DRAFT_TOPIC_LEN}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={L('যেমন: ভগ্নাংশের যোগ', 'e.g. Karnaugh maps with four variables')}
              data-ai-topic
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex min-w-0 flex-col gap-1 font-bold">
              {L('বইয়ের পাঠ (ঐচ্ছিক)', 'Book lesson (optional)')}
              <select
                className={input}
                value={bookId}
                onChange={(e) => {
                  setBookId(e.target.value)
                  setLessonId('')
                }}
                data-ai-book
              >
                <option value="">{L('কোনো বই নয়', 'No book')}</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {pick(classTitle(b.classNo))}: {pick(b.title)}
                  </option>
                ))}
              </select>
            </label>
            {book && (
              <label className="flex min-w-0 flex-col gap-1 font-bold">
                {L('পাঠ', 'Lesson')}
                <select className={input} value={lessonId} onChange={(e) => setLessonId(e.target.value)} data-ai-lesson>
                  <option value="">{L('পাঠ বাছুন', 'Choose a lesson')}</option>
                  {lessons.map((l) => (
                    <option key={l.id} value={l.id}>
                      {N(l.no)}. {pick(l.title)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <label className="flex flex-col gap-1 font-bold">
            {L('নিজের পড়ার বিষয় বা নোট (ঐচ্ছিক)', 'Your own material or notes (optional)')}
            <textarea className={`${input} min-h-20`} value={material} maxLength={DRAFT_MATERIAL_LEN} onChange={(e) => setMaterial(e.target.value)} data-ai-material />
            <span className="text-sm font-normal text-ink/60">
              {L(
                'শিক্ষার্থীর নাম বা ব্যক্তিগত তথ্য দেবেন না; এই লেখা আপনি নিজে অন্য সেবায় পাঠাবেন।',
                'Leave out learner names and personal details: you will paste this text into another service yourself.',
              )}
            </span>
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1 font-bold">
              {L('কয়টি প্রশ্ন', 'How many')}
              <input
                className={input}
                type="number"
                min={DRAFT_MIN}
                max={DRAFT_MAX}
                value={count}
                onChange={(e) => setCount(Math.min(DRAFT_MAX, Math.max(DRAFT_MIN, Number(e.target.value) || DRAFT_MIN)))}
                data-ai-count
              />
            </label>
            <label className="flex flex-col gap-1 font-bold">
              {L('স্তর', 'Level')}
              <select className={input} value={level} onChange={(e) => setLevel(e.target.value as DraftLevel)} data-ai-level>
                {DRAFT_LEVELS.map((lv) => (
                  <option key={lv} value={lv}>
                    {levelName[lv]}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 font-bold">
              {L('প্রশ্নের ভাষা', 'Question language')}
              <select className={input} value={qLang} onChange={(e) => setQLang(e.target.value as 'bn' | 'en')}>
                <option value="bn">বাংলা</option>
                <option value="en">English</option>
              </select>
            </label>
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 font-bold">{L('প্রশ্নের ধরন', 'Question types')}</legend>
            <div className="flex flex-wrap gap-2">
              {DRAFT_TYPES.map((t) => {
                const on = types.includes(t)
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setTypes((x) => (on ? (x.length > 1 ? x.filter((y) => y !== t) : x) : [...x, t]))}
                    className={`rounded-full px-3 py-1 text-sm font-bold transition-colors ${on ? 'bg-sky text-white shadow' : 'bg-white text-ink/80 hover:bg-sun/40'}`}
                    data-ai-type={t}
                  >
                    {L(...TYPE_LABELS[t])}
                  </button>
                )
              })}
            </div>
          </fieldset>
        </section>

        <section className="flex flex-col gap-2 rounded-2xl bg-cream/60 p-3">
          <h3 className="font-extrabold">{L('২. অনুরোধটি কপি করুন', '2. Copy the request')}</h3>
          <textarea className={`${input} min-h-28 font-mono text-sm`} value={canAsk ? prompt : ''} readOnly aria-label={L('অনুরোধ', 'Request')} data-ai-prompt />
          <button className={`${btnSoft} self-start`} disabled={!canAsk} onClick={() => void copy()} data-ai-copy>
            {copied ? <Check size={20} /> : <Copy size={20} />} {copied ? L('কপি হয়েছে', 'Copied') : L('অনুরোধ কপি করুন', 'Copy the request')}
          </button>
          {!canAsk && <p className="text-sm text-ink/60">{L('আগে একটি বিষয় লিখুন বা একটি পাঠ বাছুন।', 'Write a topic or choose a lesson first.')}</p>}
        </section>

        <section className="flex flex-col gap-2 rounded-2xl bg-cream/60 p-3">
          <h3 className="font-extrabold">{L('৩. উত্তরটি এখানে বসান', '3. Paste the answer here')}</h3>
          <textarea className={`${input} min-h-28 font-mono text-sm`} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type,Question,Option 1,..." data-ai-answer />
          {answer.trim() && !rows && (
            <p className="text-berry">{L('উত্তরে প্রশ্নের সারণি পাওয়া গেল না। এআই-কে শুধু CSV দিতে বলুন।', 'No question table found in the answer. Ask the assistant for the CSV only.')}</p>
          )}
          {result && (
            <>
              <p className="text-lg" data-ai-found>
                {L(`${N(result.questions.length)}টি প্রশ্ন পাওয়া গেছে, ${N(good.length)}টি তৈরি।`, `Found ${result.questions.length} questions, ${good.length} ready.`)}
              </p>
              {result.problems.length > 0 && (
                <ul className="max-h-32 overflow-y-auto rounded-2xl bg-berry/10 p-3 text-berry">
                  {result.problems.map((p, i) => (
                    <li key={i}>
                      {L(`সারি ${N(p.row)}`, `Row ${p.row}`)}: {p.message}
                    </li>
                  ))}
                </ul>
              )}
              <ol className="max-h-48 list-decimal overflow-y-auto rounded-2xl bg-white p-3 pl-8">
                {result.questions.map((q) => (
                  <li key={q.id} className="truncate">
                    <span className="text-ink/60">{L(...TYPE_LABELS[q.type])}:</span> {q.prompt}
                  </li>
                ))}
              </ol>
              <p className="text-sm text-ink/60">
                {L('যোগ করার পর প্রতিটি প্রশ্ন আর উত্তর মিলিয়ে দেখুন; এআই ভুল করতে পারে।', 'Check every question and answer after adding them: assistants make mistakes.')}
              </p>
              <div className="flex justify-end">
                <button className={btnMain} disabled={!result.questions.length} onClick={() => onAdd(result.questions)} data-ai-add>
                  <Plus /> {L(`${N(result.questions.length)}টি যোগ করুন`, `Add ${result.questions.length}`)}
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </Modal>
  )
}

function FileImport({ time, onAdd, onClose }: { time: number; onAdd: (q: Question[]) => void; onClose: () => void }) {
  const { L, N } = useT()
  const [result, setResult] = useState<ReturnType<typeof rowsToQuestions> | null>(null)
  const [error, setError] = useState('')
  const read = async (f: File) => {
    setError('')
    try {
      const rows = /\.xlsx$/i.test(f.name) ? await xlsxRows(await f.arrayBuffer()) : parseCsv(await f.text())
      setResult(rowsToQuestions(rows, time))
    } catch {
      setError(L('ফাইলটি পড়া গেল না। টেমপ্লেটটি ব্যবহার করুন।', 'Could not read that file. Please use the template.'))
    }
  }
  const good = result?.questions.filter((q) => validate(q).length === 0) ?? []
  return (
    <Modal title={L('CSV বা Excel থেকে প্রশ্ন', 'Questions from CSV or Excel')} onClose={onClose}>
      <p className="text-lg">{L('প্রতি সারিতে একটি প্রশ্ন। প্রথমে টেমপ্লেটটি নামিয়ে দেখুন।', 'One question per row. Download the template to see how.')}</p>
      <button className={`${btnSoft} mt-3`} onClick={() => download('khelaghor-quiz-template.csv', templateCsv(), 'text/csv;charset=utf-8')}>
        <FileSpreadsheet size={20} /> {L('টেমপ্লেট নামান', 'Download template')}
      </button>
      <label className="mt-4 flex flex-col gap-1 font-bold">
        {L('ফাইল বেছে নিন (.csv বা .xlsx)', 'Choose a file (.csv or .xlsx)')}
        <input type="file" accept=".csv,.xlsx,text/csv" className={input} onChange={(e) => e.target.files?.[0] && void read(e.target.files[0])} />
      </label>
      {error && <p className="mt-2 text-berry">{error}</p>}
      {result && (
        <div className="mt-3">
          <p className="text-lg">{L(`${N(result.questions.length)}টি প্রশ্ন পাওয়া গেছে, ${N(good.length)}টি তৈরি।`, `Found ${result.questions.length} questions, ${good.length} ready.`)}</p>
          {result.problems.length > 0 && (
            <ul className="mt-2 max-h-40 overflow-y-auto rounded-2xl bg-berry/10 p-3 text-berry">
              {result.problems.map((p, i) => (
                <li key={i}>
                  {L(`সারি ${N(p.row)}`, `Row ${p.row}`)}: {p.message}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-sm text-ink/60">{L('অসম্পূর্ণ প্রশ্নও যোগ হবে, পরে ঠিক করে নেবেন।', 'Unfinished questions are added too, so you can fix them.')}</p>
          <div className="mt-3 flex justify-end">
            <button className={btnMain} disabled={!result.questions.length} onClick={() => onAdd(result.questions)}>
              <Plus /> {L('যোগ করুন', 'Add them')}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

function Preview({ q, onClose }: { q: Question; onClose: () => void }) {
  const { L } = useT()
  const [view, setView] = useState<'player' | 'host'>('player')
  const { pub } = publish(q, false, 1)
  return (
    <Modal title={L('দেখে নিন', 'Preview')} onClose={onClose} wide>
      <div className="mb-3 flex gap-2">
        {(['player', 'host'] as const).map((v) => (
          <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`rounded-full px-4 py-1.5 font-bold shadow ${view === v ? 'bg-sky text-white' : 'bg-cream'}`}>
            {v === 'player' ? L('খেলোয়াড়ের ফোন', 'Player’s phone') : L('বড় পর্দা', 'Big screen')}
          </button>
        ))}
      </div>
      {view === 'player' ? (
        <div className="mx-auto max-w-sm rounded-[2.5rem] border-8 border-ink/80 bg-cream p-4">
          <div className="mb-3 flex justify-end">
            <TimerRing left={q.time ? q.time * 1000 : null} total={q.time ? q.time * 1000 : null} size={56} />
          </div>
          <h3 className="mb-3 text-center text-xl font-extrabold">
            <MathText text={q.prompt} />
          </h3>
          <AnswerPad q={pub} onAnswer={() => {}} busy={false} />
        </div>
      ) : (
        <div className="rounded-3xl bg-cream p-4">
          <QuestionView q={pub} />
        </div>
      )}
    </Modal>
  )
}
