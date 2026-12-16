import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useT } from '../i18n/useT'
import { developer, formatReleaseDate, releaseDate } from '../content/site/releases'

export function HomeFooter() {
  const { L, t, lang, N } = useT()
  return (
    <footer className="home-footer mt-5 border-t border-ink/10 pt-3 text-center text-sm text-ink/70">
      <div className="home-footer-links">
        <Link to="/whats-new" className="home-news mx-auto mb-2 flex w-fit max-w-full items-center justify-center gap-2 rounded-full bg-grape/10 px-4 py-2 font-bold text-grape hover:bg-grape/15">
          <Sparkles size={16} className="shrink-0" aria-hidden />
          <span>{L('নতুন: ভাবনার পাঁচটি সিঁড়িতে ৬০টি করে ধাপ', 'New: five thinking ladders, 60 levels each')}</span>
          <ArrowRight size={16} className="shrink-0" aria-hidden />
        </Link>
        <nav aria-label={L('সাইটের তথ্য', 'Site information')} className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-bold">
          <Link className="py-1 hover:underline" to="/about">
            {L('ডেভেলপারের পরিচয়', 'About developer')}
          </Link>
          <a className="py-1 hover:underline" href={`mailto:${developer.email}`}>
            {L('ডেভেলপারের সঙ্গে যোগাযোগ', 'Contact developer')}
          </a>
          <Link className="py-1 hover:underline" to="/whats-new">
            {L('নতুন কী আছে', 'What’s new')}
          </Link>
        </nav>
      </div>
      <div className="home-footer-credit">
        <p className="mt-1">
          © {N(2026)} Khelaghor Kids · {L('তৈরি করেছেন', 'Developed by')}{' '}
          <Link to="/about" className="hover:underline">
            {developer.name}
          </Link>
        </p>
        <p>
          {L('সর্বশেষ হালনাগাদ:', 'Last updated:')} <time dateTime={releaseDate}>{formatReleaseDate(releaseDate, lang)}</time>
        </p>
      </div>
      <p className="mt-1 text-xs text-ink/60">
        {L('বইয়ের পাতা: জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি)।', 'Book pages: National Curriculum and Textbook Board (NCTB).')} {t('voiceCredit')}{' '}
        <a href="https://elevenlabs.io" target="_blank" rel="noreferrer" className="underline hover:text-ink">
          ElevenLabs
        </a>
      </p>
    </footer>
  )
}
