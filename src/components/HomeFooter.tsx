import { Link } from 'react-router-dom'
import { useT } from '../i18n/useT'
import { developer, formatReleaseDate, releaseDate } from '../content/site/releases'

const link = 'font-bold text-sky-700 underline decoration-sky-700/40 underline-offset-2 hover:text-sky-800 hover:decoration-sky-800'

/**
 * Footer: one centred line, "© 2026 Khelaghor Kids · Developed by … · Last updated … · What's new"
 * (stacked on phones), then the content credits in small print.
 * The developer's name links to the About page (biography and contact).
 */
export function HomeFooter() {
  const { L, t, lang, N, pick } = useT()
  const dot = (
    <span aria-hidden className="mx-2 text-ink/35">
      ·
    </span>
  )
  return (
    <footer className="home-footer mt-5 border-t border-ink/10 pt-3 text-sm text-ink/70">
      <div className="flex flex-col items-center gap-1 text-center md:flex-row md:flex-wrap md:justify-center md:gap-0">
        <p className="flex flex-wrap justify-center gap-x-2 md:block">
          <span className="whitespace-nowrap">© {N(2026)} Khelaghor Kids</span>
          <span aria-hidden className="hidden text-ink/35 md:mx-2 md:inline">
            ·
          </span>
          <span className="whitespace-nowrap">
            {L('তৈরি করেছেন', 'Developed by')}{' '}
            <Link to="/about" className={link}>
              {pick(developer.name)}
            </Link>
          </span>
        </p>
        <span aria-hidden className="hidden text-ink/35 md:mx-2 md:inline">
          ·
        </span>
        <p>
          <span className="whitespace-nowrap">
            {L('সর্বশেষ হালনাগাদ:', 'Last updated:')} <time dateTime={releaseDate}>{formatReleaseDate(releaseDate, lang)}</time>
          </span>
          {dot}
          <Link to="/whats-new" className={`${link} whitespace-nowrap`}>
            {L('নতুন কী আছে', 'What’s new')}
          </Link>
        </p>
      </div>
      <p className="mt-1.5 text-center text-xs text-ink/60">
        {L('বইয়ের পাতা: জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি)।', 'Book pages: National Curriculum and Textbook Board (NCTB).')} {t('voiceCredit')}{' '}
        <a href="https://elevenlabs.io" target="_blank" rel="noreferrer" className="underline hover:text-ink">
          ElevenLabs
        </a>
      </p>
    </footer>
  )
}
