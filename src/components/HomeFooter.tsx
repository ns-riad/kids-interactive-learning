import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useT } from '../i18n/useT'
import { currentVersion, developer, formatReleaseDate, releaseDate, versionLabel } from '../content/site/releases'

const link = 'font-bold text-sky-700 underline decoration-sky-700/40 underline-offset-2 hover:text-sky-800 hover:decoration-sky-800'

/**
 * Footer: one centred line, "© 2026 Khelaghor · Developed by … · Last updated … · What's new"
 * (stacked on phones), then the content credits in small print.
 * The developer's name links to the About page (biography and contact).
 * A phone gets two short lines instead: the name, version and What's new, then the credits in small print.
 */
export function HomeFooter() {
  const { L, t, lang, N, pick } = useT()
  // The dot after "© 2026 Khelaghor" shows only while the developer credit sits on the same line; on a
  // narrow phone in English the credit drops to its own line and the dot would hang at the end.
  const sep = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const d = sep.current
    const a = d?.previousElementSibling as HTMLElement | null
    const b = d?.nextElementSibling as HTMLElement | null
    if (!d || !a || !b) return
    const fit = () => {
      d.style.display = ''
      if (a.offsetTop !== b.offsetTop) d.style.display = 'none'
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(d.parentElement!)
    return () => ro.disconnect()
  }, [lang])
  const dot = (
    <span aria-hidden className="mx-2 text-ink/35">
      ·
    </span>
  )
  return (
    <footer className="home-footer mt-3 border-t border-ink/10 pt-2 text-sm text-ink/70 sm:mt-5 sm:pt-3">
      {/* Spaced, not dotted: when a line wraps on a narrow phone, no dot is left hanging at its end. */}
      <div className="text-center sm:hidden">
        <p className="flex flex-wrap items-center justify-center gap-x-2.5 text-[0.8125rem]">
          <span className="whitespace-nowrap">© {N(2026)} Khelaghor</span>
          <span className="whitespace-nowrap">
            {L('তৈরি করেছেন', 'By')}{' '}
            <Link to="/about" className={link}>
              {pick(developer.name)}
            </Link>
          </span>
        </p>
        <p className="mt-0.5 flex flex-wrap items-center justify-center gap-x-2.5 text-xs text-ink/60">
          <span className="whitespace-nowrap">{L(`সংস্করণ ${versionLabel(currentVersion, lang)}`, `v${currentVersion}`)}</span>
          <Link to="/whats-new" className={`${link} whitespace-nowrap`}>
            {L('নতুন কী আছে', 'What’s new')}
          </Link>
          <span className="whitespace-nowrap">{L('পাতা: এনসিটিবি', 'Pages: NCTB')}</span>
          <span className="whitespace-nowrap">
            {L('কণ্ঠ:', 'Voices:')}{' '}
            <a href="https://elevenlabs.io" target="_blank" rel="noreferrer" className="underline hover:text-ink">
              ElevenLabs
            </a>
          </span>
        </p>
      </div>
      <div className="hidden flex-col items-center gap-1 text-center sm:flex md:flex-row md:flex-wrap md:justify-center md:gap-0">
        <p className="flex flex-wrap justify-center gap-x-2 md:block">
          <span className="whitespace-nowrap">© {N(2026)} Khelaghor</span>
          <span ref={sep} aria-hidden className="text-ink/35 md:mx-2">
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
        <p className="flex flex-wrap justify-center md:block">
          <span className="whitespace-nowrap">
            {L('সংস্করণ', 'Version')} {versionLabel(currentVersion, lang)}
          </span>
          {dot}
          <span className="whitespace-nowrap">
            {L('সর্বশেষ হালনাগাদ:', 'Last updated:')} <time dateTime={releaseDate}>{formatReleaseDate(releaseDate, lang)}</time>
          </span>
          {dot}
          <Link to="/whats-new" className={`${link} whitespace-nowrap`}>
            {L('নতুন কী আছে', 'What’s new')}
          </Link>
        </p>
      </div>
      <p className="mt-1.5 hidden text-center text-xs text-ink/60 sm:block">
        {L('বইয়ের পাতা: জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি)।', 'Book pages: National Curriculum and Textbook Board (NCTB).')} {t('voiceCredit')}{' '}
        <a href="https://elevenlabs.io" target="_blank" rel="noreferrer" className="underline hover:text-ink">
          ElevenLabs
        </a>
      </p>
    </footer>
  )
}
