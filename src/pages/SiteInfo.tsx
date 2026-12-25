import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, CalendarDays, GraduationCap, Globe, Heart, Mail, Tag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Page } from '../components/Page'
import { byDate, developer, formatReleaseDate, releases, versionLabel } from '../content/site/releases'
import { useT } from '../i18n/useT'

const photo = `${import.meta.env.BASE_URL}images/developer.webp`
const logo = `${import.meta.env.BASE_URL}favicon.svg`

/** The founder's visiting card: photo, role and contact on one card, then a short note about the site and a thank-you. */
export function AboutDeveloper() {
  const { L, pick } = useT()
  const reduce = useReducedMotion()
  const site = developer.website.replace(/^https?:\/\//, '').replace(/\/$/, '')
  return (
    <Page title={L('প্রতিষ্ঠাতার পরিচয়', 'About Founder')} backTo="/">
      <div className="mx-auto mt-6 max-w-3xl space-y-5 pb-4">
        <motion.article
          initial={reduce ? false : { opacity: 0, y: 24, rotate: -1 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 160, damping: 18 }}
          className="lift relative grid overflow-hidden rounded-[2rem] bg-white shadow-xl ring-1 ring-ink/5 sm:grid-cols-[16rem_1fr]"
        >
          <div
            className="relative flex flex-col items-center justify-center gap-4 px-6 py-8 text-white"
            style={{
              background: 'radial-gradient(circle at 20% 15%, rgba(255,255,255,.16) 0 2px, transparent 3px) 0 0 / 18px 18px, linear-gradient(160deg, #1d2748 0%, #2e3c74 55%, #4a5aa8 100%)',
            }}
          >
            <motion.img
              src={photo}
              alt={pick(developer.name)}
              width={176}
              height={176}
              className="size-36 rounded-full object-cover shadow-[0_12px_30px_rgba(0,0,0,.35)] ring-4 ring-white/90 sm:size-44"
              animate={reduce ? undefined : { y: [0, -5, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            />
            <span className="flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-bold backdrop-blur">
              <img src={logo} alt="" className="size-5" /> {L('প্রতিষ্ঠাতা, খেলাঘর', 'Founder, Khelaghor')}
            </span>
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-8">
            <p className="text-xs font-extrabold tracking-[0.18em] text-sky-700 uppercase">{L('প্রতিষ্ঠাতা', 'Founder')}</p>
            <h2 className="mt-1 text-2xl leading-tight font-extrabold sm:text-3xl">{pick(developer.name)}</h2>
            <p className="mt-2 flex items-center gap-2 text-base font-bold text-ink/80">
              <GraduationCap size={20} className="shrink-0 text-grape" aria-hidden />
              {L('পিএইচডি গবেষক, কম্পিউটার ইঞ্জিনিয়ারিং', 'Ph.D. student, Computer Engineering')}
            </p>
            <p className="mt-0.5 pl-7 text-base text-ink/65">University of Alabama in Huntsville</p>

            <div className="my-5 h-px bg-gradient-to-r from-ink/15 to-transparent" />

            <ul className="space-y-2.5 text-base">
              <li>
                <a href={developer.website} target="_blank" rel="noreferrer" className="group flex items-center gap-3 font-bold text-sky-700 hover:text-sky-800">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sky/15 transition group-hover:bg-sky/25">
                    <Globe size={18} />
                  </span>
                  <span className="min-w-0 break-all group-hover:underline">{site}</span>
                  <ArrowUpRight size={16} className="shrink-0 opacity-60" aria-hidden />
                </a>
              </li>
              <li>
                <a href={`mailto:${developer.email}`} className="group flex items-center gap-3 font-bold text-sky-700 hover:text-sky-800">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sky/15 transition group-hover:bg-sky/25">
                    <Mail size={18} />
                  </span>
                  <span className="min-w-0 break-all group-hover:underline">{developer.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </motion.article>

        <motion.section
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-[2rem] bg-white/85 p-6 text-justify text-lg leading-relaxed shadow-sm sm:p-8"
        >
          <p>
            {L(
              'মোঃ নাজমুস সাকিব রিয়াদ University of Alabama in Huntsville-এ কম্পিউটার ইঞ্জিনিয়ারিংয়ে পিএইচডি গবেষণা করছেন। তাঁর কাজ সাইবার-ফিজিক্যাল সিস্টেম ও মেশিন ইন্টেলিজেন্স নিয়ে: মাল্টিমোডাল ফিউশনের মাধ্যমে এসব ব্যবস্থাকে আরও নির্ভরযোগ্য ও নিরাপদ করা। তিনি খেলাঘর শুরু করেছেন, যাতে বাংলাভাষী শিশুরা যেখানেই থাকুক, নিজের পাঠ্যবই থেকে খেলার ছলে, আনন্দ নিয়ে শিখতে পারে।',
              'Md Nazmus Shakib Riad is a Ph.D. researcher in Computer Engineering at the University of Alabama in Huntsville, where he works on cyber-physical systems and machine intelligence, using multimodal fusion to make them more reliable and safer. He started Khelaghor so that Bangla-speaking children, wherever they live, can learn from their own textbooks through play and with joy.',
            )}
          </p>
          <p className="mt-4">
            {L(
              'খেলাঘরের লক্ষ্য ছোটবেলা থেকেই শিশুদের কৌতূহল, সৃজনশীলতা ও স্বাধীনভাবে চিন্তা করার অভ্যাস গড়ে তোলা। পাঠ্যবইয়ের শেখার সঙ্গে ধাঁধা, দাবা, আঁকা, গল্পের বই ও যুক্তির খেলা মিলিয়ে এটি শিশুদের প্রশ্ন করতে, নিজের মতো সমাধান খুঁজতে আর ভুল থেকে শিখতে উৎসাহ দেয়। ধাপে ধাপে কঠিন কাজ আর সুস্থ প্রতিযোগিতা তাদের ধৈর্য, আত্মবিশ্বাস ও সমস্যা সমাধানের দক্ষতা বাড়ায়, আর শেখার আনন্দ থেকে যায় পাঠ্যবইয়ের বাইরেও।',
              'Khelaghor aims to nurture curiosity, creativity and independent thinking from an early age. By mixing textbook learning with puzzles, chess, drawing, story books and reasoning games, it encourages children to ask questions, find their own solutions and learn from mistakes. Step-by-step challenges and friendly competition build patience, confidence and problem-solving skills, and keep the joy of learning alive beyond the textbook.',
            )}
          </p>
          <div className="mt-6 flex gap-3 rounded-2xl bg-berry/10 p-4 text-left text-base sm:p-5">
            <Heart size={22} className="mt-0.5 shrink-0 text-berry" aria-hidden />
            <p>
              {L(
                'বিশেষ কৃতজ্ঞতা তাঁর জীবনসঙ্গী ফারজানা আক্তার জুইয়ের প্রতি: ভুল খুঁজে বের করা, নকশা, নতুন খেলা ও মডিউলের ভাবনা, সংশোধন আর নানা পরামর্শে তাঁর সাহায্যের জন্য।',
                'Special thanks to his spouse, Farjana Akter Jui, for help with finding bugs, design, ideas for games and modules, revisions and suggestions.',
              )}
            </p>
          </div>
        </motion.section>
      </div>
    </Page>
  )
}

export function WhatsNew() {
  const { L, pick, lang } = useT()
  return (
    <Page title={L('নতুন কী আছে', 'What’s new')} backTo="/">
      <div className="mx-auto mt-5 max-w-2xl space-y-8">
        <p className="text-lg text-ink/70">{L('শেখা ও খেলার নতুন সুবিধাগুলো, সংস্করণ আর তারিখ অনুযায়ী।', 'The latest additions for learning and playing together, by version and date.')}</p>
        {releases.map((release, i) => (
          <section key={release.version} aria-labelledby={`v-${release.version}`} data-version={release.version} className="space-y-4">
            <header className="rounded-3xl bg-grape-deep p-5 text-white shadow-sm">
              <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1">
                  <Tag size={16} aria-hidden />
                  {L('সংস্করণ', 'Version')} {versionLabel(release.version, lang)}
                </span>
                {i === 0 && <span className="rounded-full bg-white px-3 py-1 text-grape-deep">{L('বর্তমান', 'Current')}</span>}
                <time dateTime={release.date} className="opacity-95">
                  {formatReleaseDate(release.date, lang, true)}
                </time>
              </div>
              <h2 id={`v-${release.version}`} className="mt-2 text-2xl font-extrabold">
                {pick(release.title)}
              </h2>
              <p className="mt-1 text-lg">{pick(release.summary)}</p>
            </header>
            {byDate(release.notes).map((day) => (
              <div key={day.date} className="space-y-3">
                <h3 className="flex items-center gap-2 px-1 text-base font-bold text-ink/70">
                  <CalendarDays size={18} aria-hidden />
                  <time dateTime={day.date}>{formatReleaseDate(day.date, lang, true)}</time>
                </h3>
                {day.notes.map((note) => (
                  <article key={note.title.en} className="rounded-3xl bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <h4 className="text-xl font-extrabold">{pick(note.title)}</h4>
                    <p className="mt-2 text-lg">{pick(note.body)}</p>
                    <Link to={note.to} className="mt-3 inline-flex items-center gap-1 rounded-lg py-1 font-bold text-grape-deep hover:underline">
                      {L('দেখি', 'Take a look')} <ArrowUpRight size={18} aria-hidden />
                    </Link>
                  </article>
                ))}
              </div>
            ))}
          </section>
        ))}
      </div>
    </Page>
  )
}
