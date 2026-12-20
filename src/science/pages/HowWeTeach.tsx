import { Eye, FlaskConical, House, Lightbulb, MessageCircleQuestion, ShieldCheck, type LucideIcon } from 'lucide-react'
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
    icon: House,
    title: { bn: 'বাড়িতে করি ও নিজে বানাই (শিগগিরই)', en: 'Try at home and Build it (coming soon)' },
    body: {
      bn: 'নিরাপদ ঘরোয়া জিনিস দিয়ে বাড়িতে পরীক্ষা, আর পর্দায় যন্ত্রপাতি সাজিয়ে একবারে একটি জিনিস বদলে দেখার ভার্চুয়াল ল্যাব।',
      en: 'Experiments at home with safe household things, and a virtual lab where the child sets up the equipment and changes one thing at a time.',
    },
  },
]

const refs = [
  'White, R., & Gunstone, R. (1992). Probing Understanding. London: Falmer Press.',
  'Bybee, R. W., Taylor, J. A., Gardner, A., Van Scotter, P., Powell, J. C., Westbrook, A., & Landes, N. (2006). The BSCS 5E Instructional Model: Origins and Effectiveness. Colorado Springs: BSCS.',
  'de Jong, T., Linn, M. C., & Zacharia, Z. C. (2013). Physical and virtual laboratories in science and engineering education. Science, 340(6130), 305-308.',
  'Chen, Z., & Klahr, D. (1999). All other things being equal: Acquisition and transfer of the control of variables strategy. Child Development, 70(5), 1098-1120.',
]

/** How the Science corner teaches: Predict, Observe, Explain inside the 5E model, with the sources. */
export function HowWeTeach() {
  const { L, pick } = useT()
  return (
    <Page title={L('কীভাবে শেখাই', 'How we teach')} backTo="/science">
      <p className="mt-3 flex items-start gap-2 text-lg leading-relaxed">
        <FlaskConical className="mt-1 shrink-0 text-leaf" />
        {L(
          'বিজ্ঞান কোণের প্রতিটি পরীক্ষা "অনুমান, দেখা, ব্যাখ্যা" (Predict, Observe, Explain) পদ্ধতিতে সাজানো, আর পুরো পাতাটি 5E মডেল (Engage, Explore, Explain, Elaborate, Evaluate) মেনে চলে।',
          'Every experiment in the Science corner follows Predict, Observe, Explain, and the whole page follows the 5E model (Engage, Explore, Explain, Elaborate, Evaluate).',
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
