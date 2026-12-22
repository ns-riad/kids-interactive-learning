import { BookOpen, BookMarked, Brain, CalendarCheck, FlaskConical, Gauge, Puzzle, Scale, ShieldCheck, Sigma, TrendingDown, TrendingUp } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Page } from '../components/Page'
import { TIERS } from '../content/achievements'
import { classTitle } from '../content/curriculum/subjects'
import type { ClassNo } from '../content/curriculum/types'
import { useT } from '../i18n/useT'
import { BRANCH_WEIGHTS, CREATIVE, HALF_LIFE, LEAGUES, PROGRESS_POINTS, SCIENCE, TEXTBOOK, WINDOW } from '../lib/rating/engine.mjs'
import type { Bi } from '../lib/types'

/** The indicators of each branch, named for children and grown-ups (weights come from engine.mjs). */
const NAMES: Record<string, Bi> = {
  mastered: { bn: 'ভালোভাবে শেখা প্রশ্ন (পুনরাবৃত্তির বাক্স ৩ বা বেশি)', en: 'Questions known well (spaced-repetition box 3 or higher)' },
  stars: { bn: 'তারা', en: 'Stars' },
  quizzes: { bn: 'শেষ করা কুইজ ও রিভিউ', en: 'Quizzes and reviews finished' },
  xp: { bn: 'পয়েন্ট (XP)', en: 'Points (XP)' },
  medals: { bn: 'অর্জনের পদকের ধাপ', en: 'Achievement medal tiers reached' },
  consistency: { bn: 'নিয়মিত শেখা', en: 'Consistency' },
  cleared: { bn: 'পার হওয়া ধাপ', en: 'Levels cleared' },
  breadth: { bn: 'কয়টি খেলা খেলেছে', en: 'How many of the games are played' },
  champions: { bn: 'চ্যাম্পিয়ন ধাপ', en: 'Champion levels cleared' },
  watched: { bn: 'নিজের শ্রেণির শেষ পর্যন্ত দেখা পরীক্ষা', en: 'Own class experiments watched to the end' },
  explained: { bn: 'ব্যাখ্যার প্রশ্ন শেষ করা পরীক্ষা', en: 'Experiments explained' },
  home: { bn: 'বাড়িতে করে লেখা পরীক্ষা', en: 'Try at home experiments recorded' },
  built: { bn: 'শেষ করা "বানিয়ে দেখি"', en: 'Build it set-ups finished' },
}

const REFERENCES = [
  'Elo, A. E. (1978). The Rating of Chessplayers, Past and Present. New York: Arco.',
  'Rasch, G. (1960). Probabilistic Models for Some Intelligence and Attainment Tests. Copenhagen: Danish Institute for Educational Research.',
  'Glickman, M. E. (1999). Parameter estimation in large dynamic paired comparison experiments. Journal of the Royal Statistical Society, Series C (Applied Statistics), 48(3), 377-394.',
  'Glickman, M. E. (2001). Dynamic paired comparison models with stochastic variances. Journal of Applied Statistics, 28(6), 673-689.',
  'Glickman, M. E. (2012). Example of the Glicko-2 system. Boston University (technical note).',
  'Herbrich, R., Minka, T., & Graepel, T. (2007). TrueSkill: A Bayesian skill rating system. Advances in Neural Information Processing Systems 19, 569-576.',
  'Klinkenberg, S., Straatemeier, M., & van der Maas, H. L. J. (2011). Computer adaptive practice of Maths ability using a new item response model for on the fly ability and difficulty estimation. Computers & Education, 57(2), 1813-1824.',
  'Pelánek, R. (2016). Applications of the Elo rating system in adaptive educational systems. Computers & Education, 98, 169-179.',
  'OECD & JRC (2008). Handbook on Constructing Composite Indicators: Methodology and User Guide. Paris: OECD Publishing.',
  'Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. Psychological Bulletin, 132(3), 354-380.',
  'Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. Psychological Science, 17(3), 249-255.',
]

/**
 * How the Khelaghor Learning Rating works (#/leaderboards/how), for children and grown-ups: the three methods it
 * is built on, by name, with the formulas, weights and references. Weights and limits are read from engine.mjs.
 */
export function RatingMethod() {
  const { L, pick, N } = useT()
  const pct = (w: number) => L(`${N(Math.round(w * 100))}%`, `${Math.round(w * 100)}%`)
  return (
    <Page title={L('রেটিং কীভাবে হিসাব হয়', 'How the rating works')} backTo="/leaderboards">
      <section className="mt-3 rounded-[2rem] bg-gradient-to-r from-grape to-sky p-5 text-white shadow-lg">
        <p className="flex items-center gap-2 text-2xl font-extrabold">
          <Gauge /> {L('খেলাঘর লার্নিং রেটিং', 'Khelaghor Learning Rating')}
        </p>
        <p className="mt-2 text-lg leading-relaxed text-white/90">
          {L(
            'তিনটি প্রতিষ্ঠিত বৈজ্ঞানিক পদ্ধতির উপর গড়া: দক্ষতা মাপতে Glicko-2 রেটিং পদ্ধতি, প্রশ্নের কঠিনতা মাপতে Elo ও Rasch মডেল, আর অগ্রগতি মাপতে OECD-এর যৌগিক সূচক পদ্ধতি। প্রতিটি উত্তর ও খেলার সাথে সাথে রেটিং বাড়ে বা কমে।',
            'Built on three established scientific methods: the Glicko-2 rating system for skill, the Elo and Rasch model for how hard each question is, and the OECD composite indicator method for progress. The rating goes up or down with every answer and every game.',
          )}
        </p>
      </section>

      <Card icon={<Brain className="text-grape" />} title={L('১. দক্ষতা: Glicko-2 রেটিং পদ্ধতি', '1. Skill: the Glicko-2 rating system')}>
        <p>
          {L(
            'প্রতিটি প্রথম চেষ্টার উত্তর একটি "খেলা": শিক্ষার্থী বনাম প্রশ্ন। সৃজনশীল জগতের প্রতিটি ধাপও একটি খেলা (৩ তারা পূর্ণ জয়, কম তারা আংশিক জয়)। দাবার অনলাইন সাইট Lichess-ও এই Glicko-2 পদ্ধতি ব্যবহার করে।',
            'Every first-try answer is a "game" between the learner and the question. Every Creative zone level is a game too (3 stars is a full win, fewer stars a partial win). Glicko-2 is the method the online chess site Lichess uses.',
          )}
        </p>
        <Formula tex={[String.raw`E = \frac{1}{1 + e^{-g(\phi_j)\,(\mu - \mu_j)}}`]} />
        <ul className="mt-2 flex flex-col gap-1.5">
          <Li icon={<TrendingUp size={18} className="text-emerald-700" />}>
            {L('ঠিক উত্তরে রেটিং বাড়ে; কঠিন প্রশ্নে ঠিক হলে বেশি বাড়ে।', 'A right answer raises the rating; more so on a hard question.')}
          </Li>
          <Li icon={<TrendingDown size={18} className="text-berry" />}>{L('ভুল উত্তরে রেটিং কমে; সহজ প্রশ্নে ভুল হলে বেশি কমে।', 'A wrong answer lowers it; more so on an easy question.')}</Li>
          <Li icon={<Sigma size={18} className="text-grape" />}>
            {L(
              'Glicko-2 শুধু রেটিং (r) নয়, অনিশ্চয়তাও (RD) রাখে। বোর্ডে দেখানো হয় সতর্ক হিসাব r − 2·RD, তাই নতুন শিক্ষার্থী ০ থেকে শুরু করে, আর যত বেশি খেলে তত নিশ্চিতভাবে রেটিং ওঠে। কিছুদিন না খেললে অনিশ্চয়তা বাড়ে, তাই রেটিং ধীরে ধীরে কমে।',
              'Glicko-2 keeps both a rating (r) and its uncertainty (RD). The board shows the conservative estimate r − 2·RD, so a new learner starts at 0 and climbs as the evidence grows. Days away widen the uncertainty, so the rating slowly slips.',
            )}
          </Li>
        </ul>
      </Card>

      <Card icon={<Scale className="text-sky" />} title={L('২. প্রশ্নের কঠিনতা: Elo ও Rasch মডেল', '2. Question difficulty: the Elo and Rasch model')}>
        <p>
          {L(
            'প্রতিটি প্রশ্ন ও ধাপেরও নিজের রেটিং আছে: অনেক শিক্ষার্থী ভুল করলে প্রশ্নটি "কঠিন" হয়। প্রতি রাতে সব উত্তর থেকে এটি মাপা হয়। শেখার অ্যাপে Elo পদ্ধতি এভাবেই ব্যবহার হয় (Klinkenberg ও সহকর্মী ২০১১; Pelánek ২০১৬); প্রত্যাশিত ফলের সূত্রটি Rasch মডেলের সূত্রই।',
            'Every question and level has its own rating too: when many learners miss it, it becomes "harder". It is measured every night from all answers. This is how the Elo method is used in learning apps (Klinkenberg et al. 2011; Pelánek 2016); the expected-score curve is the Rasch model’s.',
          )}
        </p>
      </Card>

      <Card icon={<CalendarCheck className="text-emerald-700" />} title={L('৩. অগ্রগতি: OECD যৌগিক সূচক', '3. Progress: an OECD composite indicator')}>
        <p>
          {L(
            `প্রতিটি সংখ্যা লগ স্কেলে এক বছরের লক্ষ্যের সাথে তুলনা করে ০ থেকে ১ করা হয়, তারপর ওজন দিয়ে যোগ করা হয় (OECD/JRC ২০০৮)। পূর্ণ অগ্রগতি = ${N(PROGRESS_POINTS)} পয়েন্ট। নিয়মিত শেখা মাপা হয় গত ${N(WINDOW)} দিনের ওজনযুক্ত গড়ে (${N(HALF_LIFE)} দিনে ওজন অর্ধেক), কারণ ছড়িয়ে ছড়িয়ে অনুশীলন একবারে অনেক পড়ার চেয়ে ভালো মনে থাকে (Cepeda ও সহকর্মী ২০০৬)।`,
            `Each number is put on a log scale against a year’s goal, from 0 to 1, then weighted and added (OECD/JRC 2008). Full progress = ${PROGRESS_POINTS} points. Consistency is a weighted average of the last ${WINDOW} days (weight halves every ${HALF_LIFE} days), because spread-out practice is remembered better than cramming (Cepeda et al. 2006).`,
          )}
        </p>
        <Formula
          tex={[
            L(
              String.raw`\text{অংশ} = \min\!\left(\text{১},\ \frac{\log(\text{১} + x)}{\log(\text{১} + \text{লক্ষ্য})}\right)`,
              String.raw`\text{part} = \min\!\left(1,\ \frac{\log(1 + x)}{\log(1 + \text{goal})}\right)`,
            ),
          ]}
        />
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Weights icon={<BookOpen size={18} />} title={L('পাঠ্যবই', 'Textbook')} weights={TEXTBOOK} pct={pct} pick={pick} />
          <Weights icon={<Puzzle size={18} />} title={L('সৃজনশীল জগৎ', 'Creative zone')} weights={CREATIVE} pct={pct} pick={pick} />
          <Weights icon={<FlaskConical size={18} />} title={L('বিজ্ঞান ল্যাব (৩য় থেকে ৫ম শ্রেণি)', 'Science lab (Class 3 to 5)')} weights={SCIENCE} pct={pct} pick={pick} />
        </div>
      </Card>

      <Card icon={<Gauge className="text-sun" />} title={L('৪. সব মিলিয়ে রেটিং', '4. The overall rating')}>
        <Formula
          tex={[
            L(String.raw`\text{শাখা} = \text{দক্ষতা} + \text{অগ্রগতি}`, String.raw`\text{branch} = \text{skill} + \text{progress}`),
            L(
              String.raw`\text{রেটিং} = w_t \times \text{পাঠ্যবই} + w_c \times \text{সৃজনশীল জগৎ} + w_s \times \text{বিজ্ঞান ল্যাব}`,
              String.raw`\text{rating} = w_t \times \text{textbook} + w_c \times \text{Creative zone} + w_s \times \text{Science lab}`,
            ),
          ]}
        />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead>
              <tr className="text-ink/60">
                <th className="py-1 pr-3">{L('শ্রেণি', 'Class')}</th>
                <th className="py-1 pr-3">{L('পাঠ্যবই', 'Textbook')}</th>
                <th className="py-1 pr-3">{L('সৃজনশীল জগৎ', 'Creative zone')}</th>
                <th className="py-1">{L('বিজ্ঞান ল্যাব', 'Science lab')}</th>
              </tr>
            </thead>
            <tbody>
              {BRANCH_WEIGHTS.map((w, c) => (
                <tr key={c} className="border-t border-ink/10">
                  <td className="py-1 pr-3 font-bold">{pick(classTitle(c as ClassNo))}</td>
                  <td className="py-1 pr-3 tabular-nums">{pct(w.t)}</td>
                  <td className="py-1 pr-3 tabular-nums">{pct(w.c)}</td>
                  <td className="py-1 tabular-nums">{w.s ? pct(w.s) : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2">
          {L(
            'ছোটরা খেলে খেলে বেশি শেখে, তাই ছোট শ্রেণিতে সৃজনশীল জগতের ওজন বেশি। ৩য় থেকে ৫ম শ্রেণিতে বিজ্ঞান ল্যাব একই ১০০%-এর একটি অংশ পায়, তাই সব শ্রেণির রেটিং একই মাপে থাকে।',
            'Younger children learn more through play, so the Creative zone weighs more in the lower classes. In Class 3 to 5 the Science lab takes a share of the same 100%, so every class is rated on the same scale.',
          )}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {LEAGUES.map((at, i) => (
            <span key={at} className="rounded-full px-3 py-1 text-sm font-bold" style={{ background: TIERS[i].ring, color: '#1f2937' }}>
              {pick(TIERS[i].name)} {L(`${N(at)}+`, `${at}+`)}
            </span>
          ))}
        </div>
      </Card>

      <Card icon={<ShieldCheck className="text-emerald-700" />} title={L('ন্যায্য খেলা', 'Fair play')}>
        <p>
          {L(
            'শুধু প্রথম চেষ্টার উত্তর গোনা হয়। প্রশ্নের কঠিনতা রাতের হিসাবে সবার উত্তর থেকে আসে, কোনো একটি ডিভাইস থেকে নয়। প্রতি রাতে প্রতিটি রেটিং শিক্ষার্থীর আসলে খেলা প্রশ্ন ও ধাপের সাথে মিলিয়ে দেখা হয়; না মিললে সাইটের পরিচালক দেখে নাম সরাতে পারেন। বোর্ডের সংখ্যারও সীমা আছে।',
            'Only first tries count. Question difficulty comes from everyone’s answers in the nightly count, not from any one device. Every night each rating is checked against the questions and levels the learner was actually seen playing; when they do not match, the site owner looks and can remove the name. Numbers on the board are bounded too.',
          )}
        </p>
        <p className="mt-2">
          {L(
            'সাপ্তাহিক রেটিং চ্যালেঞ্জ: প্রতি রবিবার রাতে নিজের শ্রেণিতে যাদের রেটিং সপ্তাহে সবচেয়ে বেশি বেড়েছে, সেই প্রথম ১০ জন একটি পদক পায়। তাই নতুন শিক্ষার্থীও জিততে পারে।',
            'Weekly rating challenge: every Sunday night, the 10 learners in each class whose rating grew most that week win a medal, so a new learner can win too.',
          )}
        </p>
      </Card>

      <Card icon={<BookMarked className="text-ink/70" />} title={L('তথ্যসূত্র', 'References')}>
        <ol className="list-decimal pl-5 text-sm leading-relaxed text-ink/80">
          {REFERENCES.map((r) => (
            <li key={r} className="mt-1">
              {r}
            </li>
          ))}
        </ol>
      </Card>
    </Page>
  )
}

function Card({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="mt-3 rounded-[2rem] bg-white p-4 text-lg leading-relaxed shadow sm:p-5">
      <h2 className="mb-2 flex items-center gap-2 text-xl font-extrabold">
        {icon} {title}
      </h2>
      {children}
    </section>
  )
}

type Render = (tex: string, opts: { displayMode: boolean; throwOnError: boolean; trust: boolean; strict: 'ignore'; output: 'html' }) => string
let katex: Promise<Render> | null = null
const loadKatex = () => (katex ??= Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([m]) => m.default.renderToString))

/**
 * A formula box, typeset by KaTeX (loaded with this page). Each part is one formula; parts sit side by side and
 * wrap onto the next line on phones, so nothing scrolls. Until KaTeX loads, the LaTeX shows as plain text.
 */
function Formula({ tex }: { tex: string[] }) {
  const [render, setRender] = useState<Render | null>(null)
  useEffect(() => {
    void loadKatex().then((r) => setRender(() => r))
  }, [])
  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-x-8 gap-y-1 rounded-2xl bg-cream px-3 py-3 text-[0.95rem] text-ink sm:text-base" dir="ltr">
      {tex.map((t) =>
        render ? (
          // KaTeX escapes the input and builds the markup itself; `trust: false` keeps links and HTML commands out.
          <span
            key={t}
            className="max-w-full"
            dangerouslySetInnerHTML={{ __html: render(String.raw`\displaystyle ` + t, { displayMode: false, throwOnError: false, trust: false, strict: 'ignore', output: 'html' }) }}
          />
        ) : (
          <span key={t} className="font-mono text-sm break-all">
            {t}
          </span>
        ),
      )}
    </div>
  )
}

function Li({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span className="mt-1 shrink-0">{icon}</span>
      <span>{children}</span>
    </li>
  )
}

function Weights({ icon, title, weights, pct, pick }: { icon: ReactNode; title: string; weights: Record<string, { w: number }>; pct: (w: number) => string; pick: (b: Bi) => string }) {
  return (
    <div className="rounded-2xl bg-cream/60 p-3">
      <p className="mb-1 flex items-center gap-1.5 font-extrabold">
        {icon} {title}
      </p>
      <ul className="text-base">
        {Object.entries(weights).map(([k, { w }]) => (
          <li key={k} className="flex justify-between gap-3 border-t border-ink/10 py-1 first:border-0">
            <span>{pick(NAMES[k] ?? { bn: k, en: k })}</span>
            <span className="shrink-0 font-bold tabular-nums">{pct(w)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
