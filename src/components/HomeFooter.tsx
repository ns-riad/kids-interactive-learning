import { Link } from 'react-router-dom'
import { useT } from '../i18n/useT'
import { developer, formatReleaseDate, releaseDate } from '../content/site/releases'

const link = 'font-bold text-sky-700 underline decoration-sky-700/40 underline-offset-2 hover:text-sky-800 hover:decoration-sky-800'

/**
 * One credit line, What's new first. The developer's name links to the About page (biography and contact),
 * so the footer needs no separate About or Contact links. Then the content credits.
 * On phones the parts wrap as whole pieces without separators; wider screens show " · " between them.
 */
export function HomeFooter() {
  const { L, t, lang, N, pick } = useT()
  const dot = (
    <span aria-hidden className="mx-2 hidden text-ink/35 sm:inline">
      ·
    </span>
  )
  return (
    <footer className="home-footer mt-5 border-t border-ink/10 pt-3 text-center text-sm text-ink/70">
      <p className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 sm:gap-x-0">
        <Link to="/whats-new" className={link}>
          {L('নতুন কী আছে', 'What’s new')}
        </Link>
        {dot}
        <span className="whitespace-nowrap">© {N(2026)} Khelaghor Kids</span>
        {dot}
        <span className="whitespace-nowrap">
          {L('তৈরি করেছেন', 'Developed by')}{' '}
          <Link to="/about" className={link}>
            {pick(developer.name)}
          </Link>
        </span>
        {dot}
        <span className="whitespace-nowrap">
          {L('সর্বশেষ হালনাগাদ:', 'Last updated:')} <time dateTime={releaseDate}>{formatReleaseDate(releaseDate, lang)}</time>
        </span>
      </p>
      <p className="mt-1 text-xs text-ink/60">
        {L('বইয়ের পাতা: জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি)।', 'Book pages: National Curriculum and Textbook Board (NCTB).')} {t('voiceCredit')}{' '}
        <a href="https://elevenlabs.io" target="_blank" rel="noreferrer" className="underline hover:text-ink">
          ElevenLabs
        </a>
      </p>
    </footer>
  )
}
