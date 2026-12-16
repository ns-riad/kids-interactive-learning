import { ArrowUpRight, Code, Mail, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Page } from '../components/Page'
import { developer, formatReleaseDate, releaseNotes } from '../content/site/releases'
import { useT } from '../i18n/useT'

export function AboutDeveloper() {
  const { L } = useT()
  return (
    <Page title={L('ডেভেলপারের পরিচয়', 'About developer')} backTo="/">
      <article className="mx-auto mt-6 max-w-2xl rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
        <Code size={32} className="mb-4 text-grape" aria-hidden />
        <h2 className="text-2xl font-extrabold sm:text-3xl">{developer.name}</h2>
        <p className="mt-4 text-lg leading-relaxed">
          {L(
            'মোঃ নাজমুস সাকিব রিয়াদ যুক্তরাষ্ট্রের University of Alabama in Huntsville-এ Computer Engineering-এ পিএইচডি করছেন। তাঁর গবেষণা নির্ভরযোগ্য কৃত্রিম বুদ্ধিমত্তা ও স্বয়ংক্রিয় ব্যবস্থায় বিভিন্ন ধরনের তথ্য একসঙ্গে ব্যবহার করা নিয়ে।',
            'Md Nazmus Shakib Riad is a Ph.D. student in Computer Engineering at the University of Alabama in Huntsville. His research explores reliable machine learning and combining different kinds of data for autonomous systems.',
          )}
        </p>
        <p className="mt-4 text-lg leading-relaxed">
          {L(
            'খেলাঘর শিশুদের বাংলা, ইংরেজি ও গণিত শেখার একটি বিনামূল্যের জায়গা। এখানে বই, খেলা, আঁকা ও ধাঁধা দিয়ে পরিবারের সঙ্গে শেখা যায়।',
            'Khelaghor is a free place for children to learn Bangla, English and maths through books, games, drawing and puzzles, together with their families.',
          )}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={developer.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-2xl bg-grape px-4 py-3 font-bold text-white">
            {L('ব্যক্তিগত ওয়েবসাইট', 'Personal website')} <ArrowUpRight size={18} />
          </a>
          <a href={`mailto:${developer.email}`} className="flex items-center gap-2 rounded-2xl bg-cream px-4 py-3 font-bold">
            <Mail size={18} /> {L('যোগাযোগ', 'Contact developer')}
          </a>
        </div>
        <p className="mt-4 break-all text-sm text-ink/65">{developer.email}</p>
      </article>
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
              <Sparkles size={20} className="shrink-0 text-grape" aria-hidden />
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
