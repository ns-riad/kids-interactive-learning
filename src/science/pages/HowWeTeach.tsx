import { ChartNoAxesColumn, Eye, FlaskConical, House, Lightbulb, MessageCircleQuestion, ShieldCheck, SlidersHorizontal, Wrench, type LucideIcon } from 'lucide-react'
import { Page } from '../../components/Page'
import { useT } from '../../i18n/useT'
import type { Bi } from '../../lib/types'

const steps: { icon: LucideIcon; title: Bi; body: Bi }[] = [
  {
    icon: MessageCircleQuestion,
    title: { bn: 'অনুমান (Predict)', en: 'Predict' },
    body: {
      bn: 'দেখার আগে শিশু বেছে নেয় কী ঘটবে বলে তার মনে হয়। আগে ভাবলে দেখাটা মনোযোগী হয়।',
      en: 'Before watching, the child picks what they think will happen. Thinking first makes the watching attentive.',
    },
  },
  {
    icon: Eye,
    title: { bn: 'দেখা (Observe)', en: 'Observe' },
    body: { bn: 'বইয়ের পরীক্ষাটি ধাপে ধাপে ছবিতে চলে, প্রতি ট্যাপে একটি ধাপ, শোনার সুবিধাসহ।', en: 'The book’s experiment plays step by step as a picture, one step per tap, with a voice to listen to.' },
  },
  {
    icon: Lightbulb,
    title: { bn: 'ব্যাখ্যা (Explain)', en: 'Explain' },
    body: {
      bn: 'শেষে "কেন এমন হলো" পড়ে শিশু নিজের অনুমান মিলিয়ে দেখে, তারপর ছোটো প্রশ্নের উত্তর দেয়।',
      en: 'At the end the child reads why it happened, checks their guess, then answers short questions.',
    },
  },
  {
    icon: Wrench,
    title: { bn: 'নিজে সাজাও (Build it)', en: 'Build it' },
    body: {
      bn: 'সিমুলেটর চালানোর আগে শিশু টেবিলে ঠিক জিনিস ঠিক জায়গায় টেনে বসায়। ট্রেতে দুটি অপ্রয়োজনীয় জিনিসও থাকে, তাই ভাবতে হয় পরীক্ষায় আসলে কী লাগে। আঙুল, মাউস বা কিবোর্ড দিয়ে করা যায়।',
      en: 'Before running a simulator, the child drags the right things to the right places on a bench. Two things on the tray are not needed, so the child has to think about what the test really needs. It works with a finger, a mouse or the keyboard.',
    },
  },
  {
    icon: SlidersHorizontal,
    title: { bn: 'সিমুলেশন (Explore)', en: 'Simulations (Explore)' },
    body: {
      bn: 'শিশু নিজে জিনিস সরায়, বদলায় আর সঙ্গে সঙ্গে ফল দেখে। লেখা কম, সংখ্যা শুধু চাইলে, আর "এগুলো করে দেখো" প্রশ্ন খুঁজে দেখতে সাহায্য করে। একবারে একটি জিনিস বদলানোই ন্যায্য পরীক্ষা।',
      en: 'The child moves and changes things and sees the result at once. Little text, numbers only when asked, and "Try this" questions guide the exploring. Changing one thing at a time is a fair test.',
    },
  },
  {
    icon: House,
    title: { bn: 'বাড়িতে করি', en: 'Try at home' },
    body: {
      bn: 'নিরাপদ ঘরোয়া জিনিস দিয়ে বাড়িতে আসল পরীক্ষা, যেখানে দরকার বড়দের সাথে। শেষে শিশু শুধু বেছে নেয় কী ঘটল (ছবি বা লেখা নয়), আর তা ল্যাব খাতায় জমা থাকে। আগুন, বিদ্যুৎ বা ধারালো জিনিস লাগে এমন পরীক্ষা শুধু দেখার জন্য।',
      en: 'Real experiments at home with safe household things, with a grown-up where needed. Afterwards the child only chooses what happened (no photos, no writing), and it is kept in the lab notebook. Experiments that need fire, mains electricity or sharp tools are for watching only.',
    },
  },
  {
    icon: ChartNoAxesColumn,
    title: { bn: 'যেভাবে গোনা হয়', en: 'How it counts' },
    body: {
      bn: 'আগে একবার দেখা পরীক্ষায় অনুমান আর ব্যাখ্যার প্রশ্নে প্রথম চেষ্টার উত্তর বইয়ের রেটিংয়ে যোগ হয়, অন্য প্রশ্নের মতোই। প্রথমবার অনুমান শুধু ভাবার জন্য, তাই গোনা হয় না। গ্রেডবুকে প্রতিটি পরীক্ষার সেরা ফল আর পদকে খুদে বিজ্ঞানী, ন্যায্য পরীক্ষক আর ঘরের ল্যাব দেখা যায়।',
      en: 'First-try answers to the Explain questions, and predictions on an experiment already watched once, count in the book rating like any other question. A first prediction is for thinking only, so it does not count. The gradebook shows each experiment’s best score, and the achievements include Young scientist, Fair tester and Home lab.',
    },
  },
]

const refs = [
  'White, R., & Gunstone, R. (1992). Probing Understanding. London: Falmer Press.',
  'Bybee, R. W., Taylor, J. A., Gardner, A., Van Scotter, P., Powell, J. C., Westbrook, A., & Landes, N. (2006). The BSCS 5E Instructional Model: Origins and Effectiveness. Colorado Springs: BSCS.',
  'de Jong, T., Linn, M. C., & Zacharia, Z. C. (2013). Physical and virtual laboratories in science and engineering education. Science, 340(6130), 305-308.',
  'Chen, Z., & Klahr, D. (1999). All other things being equal: Acquisition and transfer of the control of variables strategy. Child Development, 70(5), 1098-1120.',
  'Wieman, C. E., Adams, W. K., & Perkins, K. K. (2008). PhET: Simulations that enhance learning. Science, 322(5902), 682-683.',
  'Podolefsky, N. S., Perkins, K. K., & Adams, W. K. (2010). Factors promoting engaged exploration with computer simulations. Physical Review Special Topics - Physics Education Research, 6(2), 020117.',
]

/** How the Science Lab teaches: Predict, Observe, Explain inside the 5E model, with the sources. */
export function HowWeTeach() {
  const { L, pick } = useT()
  return (
    <Page title={L('কীভাবে শেখাই', 'How we teach')} backTo="/science">
      <p className="mt-3 flex items-start gap-2 text-lg leading-relaxed">
        <FlaskConical className="mt-1 shrink-0 text-leaf" />
        {L(
          'বিজ্ঞান ল্যাবের প্রতিটি পরীক্ষা "অনুমান, দেখা, ব্যাখ্যা" (Predict, Observe, Explain) পদ্ধতিতে সাজানো, আর পুরো পাতাটি 5E মডেল (Engage, Explore, Explain, Elaborate, Evaluate) মেনে চলে।',
          'Every experiment in the Science Lab follows Predict, Observe, Explain, and the whole page follows the 5E model (Engage, Explore, Explain, Elaborate, Evaluate).',
        )}
      </p>
      <ol className="mt-4 grid gap-3 sm:grid-cols-2">
        {steps.map(({ icon: Icon, title, body }) => (
          <li key={title.en} className="rounded-[2rem] bg-white p-4 shadow">
            <h2 className="flex items-center gap-2 text-xl font-extrabold">
              <Icon size={22} className="shrink-0 text-grape" /> {pick(title)}
            </h2>
            <p className="mt-1 text-base leading-relaxed">{pick(body)}</p>
          </li>
        ))}
      </ol>
      <section className="mt-4 rounded-[2rem] bg-white p-4 shadow">
        <h2 className="flex items-center gap-2 text-xl font-extrabold">
          <ShieldCheck size={22} className="shrink-0 text-berry" /> {L('নিরাপত্তা', 'Safety')}
        </h2>
        <p className="mt-1 text-base leading-relaxed">
          {L(
            'প্রতিটি পরীক্ষায় বইয়ের নিজের সতর্কতা দেখানো হয়। আগুন, ধারালো জিনিস বা গরম পানি লাগলে "বড়দের সাথে" লেখা থাকে, আর আগুনের পরীক্ষাগুলো শুধু দেখার জন্য।',
            'Each experiment shows the book’s own safety notes. Anything with fire, sharp tools or hot water is marked "with a grown-up", and the experiments with fire are for watching only.',
          )}
        </p>
      </section>
      <section className="mt-4 rounded-[2rem] bg-white p-4 shadow">
        <h2 className="text-xl font-extrabold">{L('সিমুলেশনের কৃতজ্ঞতা', 'Simulation credits')}</h2>
        <p className="mt-1 text-base leading-relaxed">
          {L(
            '"PhET" চিহ্নিত সিমুলেশনগুলো ইউনিভার্সিটি অফ কলোরাডো বোল্ডারের PhET Interactive Simulations-এর তৈরি, CC BY-NC 4.0 লাইসেন্সে, তাদের সাইট থেকে সরাসরি দেখানো হয়; প্রতিটির নিচে তাদের কৃতজ্ঞতা লেখা আছে। "খেলাঘরের" চিহ্নিত সিমুলেশনগুলো আমাদের নিজেদের লেখা।',
            'Simulations marked "PhET" are by PhET Interactive Simulations, University of Colorado Boulder, licensed under CC BY-NC 4.0, and shown directly from their site, with their credit under each one. Simulations marked "Khelaghor" are our own.',
          )}{' '}
          <a href="https://phet.colorado.edu" target="_blank" rel="noreferrer" className="font-bold text-sky-deep underline">
            phet.colorado.edu
          </a>
        </p>
      </section>
      <section className="mt-4 mb-8 rounded-[2rem] bg-white p-4 shadow">
        <h2 className="text-xl font-extrabold">{L('তথ্যসূত্র', 'References')}</h2>
        <ol className="mt-2 list-decimal space-y-1.5 pl-6 text-sm leading-relaxed text-ink/70">
          {refs.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
      </section>
    </Page>
  )
}
