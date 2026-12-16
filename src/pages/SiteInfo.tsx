import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, GraduationCap, Globe, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Page } from '../components/Page'
import { developer, formatReleaseDate, releaseNotes } from '../content/site/releases'
import { useT } from '../i18n/useT'

const photo = `${import.meta.env.BASE_URL}images/developer.webp`
const logo = `${import.meta.env.BASE_URL}favicon.svg`

/** The developer's visiting card: photo, role and contact on one card, then a short note about the site. */
export function AboutDeveloper() {
  const { L, pick } = useT()
  const reduce = useReducedMotion()
  const site = developer.website.replace(/^https?:\/\//, '').replace(/\/$/, '')
  return (
    <Page title={L('ডেভেলপারের পরিচয়', 'About developer')} backTo="/">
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
              <img src={logo} alt="" className="size-5" /> Khelaghor Kids
            </span>
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-8">
            <p className="text-xs font-extrabold tracking-[0.18em] text-sky-700 uppercase">{L('ডেভেলপার', 'Developer')}</p>
            <h2 className="mt-1 text-2xl leading-tight font-extrabold sm:text-3xl">{pick(developer.name)}</h2>
            <p className="mt-2 flex items-center gap-2 text-base font-bold text-ink/80">
              <GraduationCap size={20} className="shrink-0 text-grape" aria-hidden />
              {L('কম্পিউটার ইঞ্জিনিয়ারিংয়ে পিএইচডি গবেষক', 'Ph.D. student, Computer Engineering')}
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
          className="rounded-[2rem] bg-white/85 p-6 text-lg leading-relaxed shadow-sm sm:p-8"
        >
          <p>
            {L(
              'মোঃ নাজমুস সাকিব রিয়াদ যুক্তরাষ্ট্রের University of Alabama in Huntsville-এ Computer Engineering-এ পিএইচডি করছেন। তাঁর গবেষণা নির্ভরযোগ্য কৃত্রিম বুদ্ধিমত্তা ও স্বয়ংক্রিয় ব্যবস্থায় বিভিন্ন ধরনের তথ্য একসঙ্গে ব্যবহার করা নিয়ে।',
              'Md Nazmus Shakib Riad is a Ph.D. student in Computer Engineering at the University of Alabama in Huntsville. His research explores reliable machine learning and combining different kinds of data for autonomous systems.',
            )}
          </p>
          <p className="mt-4">
            {L(
              'খেলাঘর শিশুদের বাংলা, ইংরেজি ও গণিত শেখার একটি বিনামূল্যের জায়গা। এখানে বই, খেলা, আঁকা ও ধাঁধা দিয়ে পরিবারের সঙ্গে শেখা যায়।',
              'Khelaghor is a free place for children to learn Bangla, English and maths through books, games, drawing and puzzles, together with their families.',
            )}
          </p>
        </motion.section>
      </div>
    </Page>
  )
}

export function WhatsNew() {
  const { L, pick, lang } = useT()
  return (
    <Page title={L('নতুন কী আছে', 'What’s new')} backTo="/">
      <div className="mx-auto mt-5 max-w-2xl space-y-4">
        <p className="text-lg text-ink/70">{L('শেখা ও খেলার নতুন সুবিধাগুলো এক নজরে।', 'The latest additions for learning and playing together.')}</p>
        {releaseNotes.map((note) => (
          <article key={note.title.en} className="rounded-3xl bg-white p-5 shadow-sm">
            <time dateTime={note.date} className="text-sm text-ink/60">
              {formatReleaseDate(note.date, lang, true)}
            </time>
            <h2 className="mt-1 flex items-center gap-2 text-xl font-extrabold">
              {pick(note.title)}
            </h2>
            <p className="mt-2 text-lg">{pick(note.body)}</p>
            <Link to={note.to} className="mt-3 inline-flex items-center gap-1 rounded-lg py-1 font-bold text-grape hover:underline">
              {L('দেখি', 'Take a look')} <ArrowUpRight size={18} />
            </Link>
          </article>
        ))}
      </div>
    </Page>
  )
}
