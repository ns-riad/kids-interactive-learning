import {
  BarChart3,
  Radio,
  BookOpen,
  Download,
  FileText,
  Info,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  FlaskConical,
  Headphones,
  Lightbulb,
  ClipboardList,
  GraduationCap,
  HardDriveDownload,
  Lock,
  LockOpen,
  Pencil,
  Plus,
  Settings2,
  Timer,
  Trash2,
  Trophy,
  Upload,
  Users,
  Volume2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { autoVoiceKey } from '../lib/autoVoice'
import { AccountCard } from '../components/cloud/AccountCard'
import { ChildClasses } from '../components/cloud/ChildClasses'
import { GrownUpGate } from '../components/GrownUpGate'
import { useCloud } from '../lib/cloud/CloudContext'
import { willDelete } from '../lib/analytics/registry'
import { studentCode } from '../lib/analytics/studentCode'
import { importOrReload } from '../lib/newVersion'
import { cardQuizItemById } from '../lib/customCards'
import { activityOfTeach } from '../lib/teaching'
import { Page } from '../components/Page'
import { SoundCheck } from '../components/SoundCheck'
import { books, lessonById, lessonIdOfItem, quizItemById } from '../content/curriculum'
import { classTitle, subjectStyle } from '../content/curriculum/subjects'
import { useT } from '../i18n/useT'
import { bookProgress } from '../lib/learning'
import { useProgress, useStore } from '../lib/progress/ProgressContext'
import { backupFileName, importBackup, makeBackup, parseBackup } from '../lib/progress/backup'
import { emptyKid, type Profile } from '../lib/progress/ProgressStore'
import { gradeFor } from '../lib/srs'
import { ProfileForm } from './Profiles'

export function Parents() {
  const { L } = useT()
  return (
    <GrownUpGate title={L('অভিভাবকের নিয়ন্ত্রণ', 'Parental Control')}>
      <ParentDashboard />
    </GrownUpGate>
  )
}

function ParentDashboard() {
  const { L, N, pick } = useT()
  const data = useProgress()
  const store = useStore()
  const cloud = useCloud()
  const [editing, setEditing] = useState<string | null>(null)
  const [viewId, setViewId] = useState<string | null>(data.activeId ?? data.profiles[0]?.id ?? null)
  // Learners can arrive later (from the account), so fall back to whoever is there.
  const viewed = data.profiles.find((p) => p.id === viewId) ?? data.profiles.find((p) => p.id === data.activeId) ?? data.profiles[0]
  const card = 'rounded-[2rem] bg-white p-5 shadow'
  const h2 = 'flex items-center gap-2 text-2xl font-extrabold'

  return (
    <Page title={L('অভিভাবকের নিয়ন্ত্রণ', 'Parental Control')} backTo="/">
      <div className="grid gap-4 py-4 md:grid-cols-2">
        <details className={`group ${card} md:col-span-2`}>
          <summary className={`${h2} cursor-pointer list-none justify-between [&::-webkit-details-marker]:hidden`}>
            <span className="flex items-center gap-2">
              <Info className="text-sky" /> {L('কে কী করতে পারে?', 'Who can do what?')}
            </span>
            <ChevronDown className="shrink-0 text-ink/50 transition-transform group-open:rotate-180" />
          </summary>
          <ul className="mt-3 flex list-disc flex-col gap-2 pl-6 text-lg text-ink/80">
            <li>
              {L(
                'যে কেউ সাইট খুললে সে শিক্ষার্থী। কোনো অ্যাকাউন্ট লাগে না: নাম, ছবি আর শ্রেণি বেছে শেখা শুরু করে। অগ্রগতি শুধু এই ডিভাইসে থাকে।',
                'Anyone who opens the site is a learner. No account is needed: they pick a name, picture and class and start. Progress stays on this device.',
              )}
            </li>
            <li>
              {L(
                'শিক্ষার্থী তার শ্রেণির বই আগে দেখে, তবে চাইলে অন্য শ্রেণির বইও খুলতে পারে। গ্রেডবুকে নিজের শ্রেণি আর যে বইয়ে কুইজ খেলেছে তা দেখায়।',
                'A learner sees their own class first but can open the other class too. The gradebook shows their class plus any book they have tried.',
              )}
            </li>
            <li>{L('এই বড়দের ঘর একটা যোগের অঙ্ক দিয়ে আটকানো, যাতে ছোটরা ভুল করে কিছু বদলে না ফেলে।', 'This grown-up area is behind a sum, so young children do not change settings by mistake.')}</li>
            <li>
              {L(
                'বাবা-মা বা শিক্ষক সাইন ইন করলে অগ্রগতি অ্যাকাউন্টে জমা হয় আর অন্য ডিভাইসে মেলে। শিক্ষক ক্লাস কোড বানান, পড়ান আর সব শিক্ষার্থীর রিপোর্ট দেখেন। শিশুদের কোনো অ্যাকাউন্ট লাগে না।',
                'A parent or teacher who signs in keeps progress in their account and on every device. Teachers make class codes, teach and see reports. Children never need an account.',
              )}
            </li>
          </ul>
        </details>

        <AccountCard />

        <Link to="/teach" className={`${card} lift flex items-center gap-4`}>
          <GraduationCap size={44} className="shrink-0 text-grape" />
          <span className="flex-1">
            <span className="block text-2xl font-extrabold">{L('শিক্ষকের ঘর', 'Teaching')}</span>
            <span className="block text-lg text-ink/70">{L('ক্লাস কোড, আজ পড়ানো, পড়ানোর হিসাব আর শিক্ষার্থীদের অগ্রগতি।', 'Class codes, teach now, a teaching log and your students’ progress.')}</span>
          </span>
          <ChevronRight className="shrink-0" />
        </Link>

        <section className={`${card} flex flex-col md:col-span-2`}>
          <div>
            <h2 className={h2}>
              <Users className="text-sky" /> {L('শিক্ষার্থীরা', 'Learners')}
            </h2>
            <p className="mt-0.5 text-sm text-ink/60">
              {L('লিডারবোর্ডে শুধু ডাকনাম ও ছবি দেখানো হয়।', 'Only nicknames and pictures appear on leaderboards.')}
            </p>
          </div>
          {data.profiles.length > 1 && viewed && (
            <label className="relative mt-3 block w-full">
              <select
                value={viewed.id}
                onChange={(e) => setViewId(e.target.value)}
                aria-label={L('শিক্ষার্থী বাছুন', 'Select learner')}
                className="w-full appearance-none rounded-2xl border-2 border-ink/15 bg-cream/60 py-2 pr-10 pl-4 text-base font-bold focus:border-sky focus:outline-none"
              >
                {data.profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name || L('শিক্ষার্থী', 'Learner')} · {pick(classTitle(p.classNo))}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink/60" />
            </label>
          )}
          <div className="mt-3 flex-1">
            {viewed ? (
              <div className="rounded-2xl border border-ink/10 bg-cream/40 p-3.5">
                <div className="flex items-center gap-3">
                  <Avatar profile={viewed} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xl font-bold">{viewed.name || L('শিক্ষার্থী', 'Learner')}</span>
                    <span className="block text-sm text-ink/60">
                      {pick(classTitle(viewed.classNo))} ·{' '}
                      <span title={L('শিক্ষার্থী কোড', 'Student code')} className="font-mono tracking-wide whitespace-nowrap">
                        {studentCode(viewed.id)}
                      </span>
                    </span>
                  </span>
                  <button onClick={() => setEditing(editing === viewed.id ? null : viewed.id)} className="lift rounded-full bg-white p-2 shadow" aria-label={L('বদলাও', 'Edit')}>
                    <Pencil size={18} />
                  </button>
                  <button
                    onClick={() => {
                      const owner = cloud.engine?.meta().owner[viewed.id]
                      const msg =
                        owner && owner !== cloud.user?.uid
                          ? L(`${viewed.name} আপনার শিক্ষার্থীর তালিকা থেকে সরে যাবে (শিশুর অগ্রগতি মুছবে না)। সরাবেন?`, `Remove ${viewed.name} from your students? (Their progress is not deleted.)`)
                          : owner
                            ? L(`${viewed.name}-এর সব অগ্রগতি সব ডিভাইস আর অ্যাকাউন্ট থেকে মুছে যাবে। মুছবেন?`, `Delete ${viewed.name} and all their progress on every device and in the account?`)
                            : L(`${viewed.name}-এর সব অগ্রগতি মুছে যাবে। মুছবেন?`, `Delete ${viewed.name} and all their progress?`)
                      if (!confirm(msg)) return
                      if (!owner || owner === cloud.user?.uid) willDelete(viewed.id)
                      store.removeProfile(viewed.id)
                    }}
                    className="lift rounded-full bg-white p-2 text-berry shadow"
                    aria-label={L('মুছুন', 'Delete')}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="mt-3 flex flex-col divide-y divide-ink/10 border-t border-ink/10 pt-2">
                  <ChildClasses childId={viewed.id} name={viewed.name} />
                  <HideRequest profile={viewed} onChange={(requested) => store.updateProfile(viewed.id, { hideFromBoards: requested })} />
                  <SaveLive profile={viewed} onChange={(on) => store.updateProfile(viewed.id, { saveLive: on || undefined })} />
                </div>
                {editing === viewed.id && (
                  <div className="mt-3 border-t border-ink/10 pt-3">
                    <ProfileForm
                      id={viewed.id}
                      initial={viewed}
                      saveLabel={L('রাখুন', 'Save')}
                      onSave={(patch) => {
                        store.updateProfile(viewed.id, patch)
                        setEditing(null)
                      }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <p className="text-lg text-ink/60">{L('এখনো কোনো শিক্ষার্থী নেই।', 'No learners yet.')}</p>
            )}
          </div>
          <Link to="/profiles" className="lift mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-leaf px-5 py-2.5 text-lg font-bold text-white shadow">
            <Plus size={20} /> {L('নতুন শিক্ষার্থী যোগ করুন', 'Add a learner')}
          </Link>
        </section>

        <section id="progress-report" className={`${card} flex flex-col md:col-span-2`}>
          <h2 className={h2}>
            <BarChart3 className="text-tiger" /> {L('অগ্রগতির খবর', 'Progress report')}
          </h2>
          {data.profiles.length > 1 && viewed && (
            <label className="relative mt-3 block w-full">
              <select
                value={viewed.id}
                onChange={(e) => setViewId(e.target.value)}
                aria-label={L('শিক্ষার্থী বাছুন', 'Select learner')}
                className="w-full appearance-none rounded-2xl border-2 border-ink/15 bg-cream/60 py-2 pr-10 pl-4 text-base font-bold focus:border-sky focus:outline-none"
              >
                {data.profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name || L('শিক্ষার্থী', 'Learner')} · {pick(classTitle(p.classNo))}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink/60" />
            </label>
          )}
          {viewed ? <Report profile={viewed} /> : <p className="mt-2 text-lg text-ink/60">{L('এখনো কোনো শিক্ষার্থী নেই।', 'No learners yet.')}</p>}
        </section>

        <section className={`${card} flex flex-col justify-between gap-4`}>
          <div>
            <h2 className={h2}>
              <Settings2 className="text-grape" /> {L('পাঠ খোলা', 'Opening lessons')}
            </h2>
            <p className="mt-1 text-lg text-ink/70">
              {L(
                'সাধারণত আগের পাঠ শেষ করলে পরের পাঠ খোলে। শিশু যদি বইয়ের মাঝখান থেকে শুরু করে, বা আপনি নিজে পড়ান, সব পাঠ খুলে দিন।',
                'Normally a lesson opens when the one before it is done. If your child starts in the middle of the book, or you are teaching, open all lessons.',
              )}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={data.settings.openAllLessons}
            onClick={() => store.updateSettings({ openAllLessons: !data.settings.openAllLessons })}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-cream/50 px-4 py-3 text-left text-lg font-bold transition-colors hover:bg-cream"
          >
            <span className="flex items-center gap-2">
              {data.settings.openAllLessons ? <LockOpen size={20} className="text-leaf" /> : <Lock size={20} className="text-ink/60" />}
              {data.settings.openAllLessons ? L('সব পাঠ খোলা আছে', 'All lessons are open') : L('সব পাঠ খুলে দিন', 'Open all lessons')}
            </span>
            <TogglePill on={data.settings.openAllLessons} />
          </button>
        </section>

        <section className={`${card} flex flex-col justify-between gap-4`}>
          <div>
            <h2 className={h2}>
              <Settings2 className="text-grape" />
              {L('খেলার ধাপ', 'Game levels')}
            </h2>
            <p className="mt-1 text-lg text-ink/70">
              {L(
                'সব ভাবনার সিঁড়ির ধাপ খুলুন, অথবা আবার ধাপে ধাপে খেলার নিয়ম চালু করুন। অর্জিত তারা থাকবে।',
                'Unlock every available Thinking Ladder level, or restore normal progression. Earned stars are kept.',
              )}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={data.settings.openAllGameLevels}
            onClick={() => store.updateSettings({ openAllGameLevels: !data.settings.openAllGameLevels })}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-cream/50 px-4 py-3 text-left text-lg font-bold transition-colors hover:bg-cream"
          >
            <span className="flex items-center gap-2">
              {data.settings.openAllGameLevels ? <LockOpen size={20} className="text-leaf" /> : <Lock size={20} className="text-ink/60" />}
              {data.settings.openAllGameLevels ? L('সব ধাপ খোলা', 'All levels unlocked') : L('সব খেলার ধাপ খুলুন', 'Unlock all game levels')}
            </span>
            <TogglePill on={data.settings.openAllGameLevels} />
          </button>
        </section>

        <section className={`${card} flex flex-col gap-4 md:col-span-2`}>
          <div>
            <h2 className={h2}>
              <Volume2 className="text-sky" /> {L('নিজে থেকে পড়ে শোনানো', 'Reading aloud on its own')}
            </h2>
            <p className="mt-1 text-lg text-ink/70">
              {L(
                'প্রাক-প্রাথমিক ও প্রথম শ্রেণির শিশুরা সবসময় প্রশ্ন ও নির্দেশনা নিজে থেকে শোনে। দ্বিতীয় থেকে পঞ্চম শ্রেণি, বিজ্ঞান কর্নার আর ভাবনার খেলার জন্য এখানে চালু বা বন্ধ করুন। বন্ধ থাকলেও শুনি বোতাম চাপলে শোনা যাবে।',
                'Pre-School and Class 1 always hear questions and instructions on their own. For Class 2 to 5, the science corner and the thinking games, turn it on or off here. When it is off, the Listen button still reads aloud.',
              )}
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                ['quiz', CircleHelp, L('কুইজ ও অঙ্কের প্রশ্ন', 'Quiz and math questions')],
                ['listen', Headphones, L('পাঠের শোনার অংশ', 'Listening parts of lessons')],
                ['science', FlaskConical, L('বিজ্ঞান কর্নার', 'Science corner')],
                ['hints', Lightbulb, L('ভাবনার খেলার নির্দেশনা', 'Thinking game hints')],
              ] as const
            ).map(([area, Icon, label]) => {
              const key = autoVoiceKey[area]
              const on = data.settings[key] !== false
              return (
                <button
                  key={area}
                  type="button"
                  role="switch"
                  aria-checked={on}
                  onClick={() => store.updateSettings({ [key]: !on })}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-cream/50 px-4 py-3 text-left text-lg font-bold transition-colors hover:bg-cream"
                >
                  <span className="flex items-center gap-2">
                    <Icon size={20} className={on ? 'text-sky-deep' : 'text-ink/50'} />
                    {label}
                  </span>
                  <TogglePill on={on} />
                </button>
              )
            })}
          </div>
        </section>

        <section className={`${card} flex flex-col justify-between gap-4`}>
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className={h2}>
                <Timer className="text-sky" /> {L('বিরতির সময়', 'Break reminder')}
              </h2>
              <span className={`rounded-full px-3 py-1 text-sm font-extrabold ${data.settings.breakMinutes ? 'bg-tiger text-white' : 'bg-cream text-ink/70'}`}>
                {data.settings.breakMinutes === 0 ? L('বন্ধ', 'Off') : `${N(data.settings.breakMinutes)} ${L('মিনিট', 'min')}`}
              </span>
            </div>
            <p className="mt-1 text-lg text-ink/70">{L('এতক্ষণ খেলার পর শিশুকে বিশ্রাম নিতে বলা হবে।', 'After this long, the app asks your child to take a break.')}</p>
          </div>
          <div className="rounded-2xl border border-ink/10 bg-cream/40 px-4 py-3">
            <input
              type="range"
              min={0}
              max={45}
              step={5}
              value={data.settings.breakMinutes}
              onChange={(e) => store.updateSettings({ breakMinutes: Number(e.target.value) })}
              aria-label={L('বিরতির সময়', 'Break reminder')}
              className="w-full accent-tiger"
            />
            <div className="mt-1.5 flex justify-between text-xs font-bold text-ink/60">
              <span>{L('বন্ধ', 'Off')}</span>
              <span>{N(15)}</span>
              <span>{N(30)}</span>
              <span>{N(45)} {L('মিনিট', 'min')}</span>
            </div>
          </div>
        </section>

        <section className={card}>
          <h2 className={`mb-3 ${h2}`}>
            <Volume2 className="text-tiger" /> {L('সাউন্ড চেক', 'Sound check')}
          </h2>
          <SoundCheck L={L} />
        </section>

        <section className={`${card} flex flex-col justify-between gap-4`}>
          <div>
            <h2 className={h2}>
              <Lock className="text-grape" /> {L('গোপনীয়তা', 'Privacy')}
            </h2>
            <p className="mt-1 text-lg text-ink/70">
              {cloud.status === 'signedIn'
                ? L(
                    'অগ্রগতি এই ডিভাইসে আর আপনার অ্যাকাউন্টে রাখা হয়। শিশুর শুধু ডাকনাম আর ছবি রাখা হয়। শুধু আপনি আর আপনি যে ক্লাসে যোগ দিয়েছেন তার শিক্ষক তা দেখতে পান।',
                    'Progress is kept on this device and in your account. Only a nickname and picture are kept for each child. Only you, and the teachers of classes you joined, can see it.',
                  )
                : L(
                    'সব অগ্রগতি শুধু এই ডিভাইসে রাখা হয়। শিশুর শুধু ডাকনাম রাখা হয়, আর কোনো তথ্য কোথাও পাঠানো হয় না।',
                    'All progress stays on this device. Only a nickname is kept for each child, and nothing is sent anywhere.',
                  )}
            </p>
          </div>
          <div className={`grid gap-2 ${viewed ? 'sm:grid-cols-2' : ''}`}>
            <Link to="/privacy" className="lift flex w-full items-center justify-center gap-2 rounded-full bg-cream px-4 py-2.5 text-base font-bold shadow">
              <FileText size={18} /> {L('গোপনীয়তার নীতি', 'Privacy note')}
            </Link>
            {viewed && (
              <button
                onClick={() => {
                  const msg =
                    cloud.status === 'signedIn'
                      ? L(`${viewed.name}-এর তারা ও অগ্রগতি এই ডিভাইস আর অ্যাকাউন্ট দুই জায়গা থেকেই মুছে যাবে। মুছবেন?`, `Erase ${viewed.name}'s stars and progress on this device and in the account?`)
                      : L(`${viewed.name}-এর তারা ও অগ্রগতি মুছে ফেলবেন?`, `Erase ${viewed.name}'s stars and progress?`)
                  if (confirm(msg)) {
                    const was = data.activeId
                    store.setActive(viewed.id)
                    store.resetActive()
                    store.setActive(was)
                    // Save the reset to the account now, so the old progress cannot come back.
                    void cloud.engine?.flush()
                  }
                }}
                className="lift flex w-full items-center justify-center rounded-full bg-berry px-4 py-2.5 text-base font-bold text-white shadow"
              >
                {L('মুছুন', 'Reset')}: {viewed.name}
              </button>
            )}
          </div>
        </section>

        <BackupCard viewed={viewed} />
      </div>
    </Page>
  )
}

function TogglePill({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${on ? 'bg-leaf' : 'bg-ink/20'}`}>
      <span className={`size-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : 'translate-x-0'}`} />
    </span>
  )
}

/** Save a child's progress to a file, or bring one back (merged with this device). */
/**
 * Leaderboards: every learner is shown by nickname and picture. A grown-up can only ask the site owner
 * to hide a name; the owner approves or declines it in the dashboard, so a child (or a parent unhappy
 * with a place) cannot take a name off the boards on their own.
 */
function HideRequest({ profile: p, onChange }: { profile: Profile; onChange: (requested: boolean) => void }) {
  const { L } = useT()
  // The owner's decision: true hidden, false kept on the boards, undefined not decided (or offline).
  const [owner, setOwner] = useState<boolean | undefined>(undefined)
  useEffect(() => {
    let live = true
    importOrReload(() => import('../lib/analytics/boardsCloud'))
      .then((c) => c.loadMine(p.id))
      .then((m) => live && setOwner(m?.adminHidden))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [p.id])
  const btn = 'lift ml-auto shrink-0 rounded-full bg-white px-3 py-1 text-sm font-bold text-grape shadow'
  const text =
    owner === true
      ? L('লিডারবোর্ড থেকে লুকানো', 'Hidden from leaderboards')
      : p.hideFromBoards && owner === false
        ? L('লিডারবোর্ডে রাখা হয়েছে', 'Kept on leaderboards')
        : p.hideFromBoards
          ? L('লুকানোর অনুরোধ পাঠানো হয়েছে', 'Hide requested')
          : L('লিডারবোর্ডে দেখানো হয়', 'Shown on leaderboards')
  return (
    <div className="flex items-center gap-2 py-2 text-sm sm:text-base">
      <Trophy size={16} className="shrink-0 text-sun" />
      <span className="min-w-0 flex-1 text-ink/80">{text}</span>
      {owner !== true &&
        (p.hideFromBoards ? (
          <button onClick={() => onChange(false)} className={btn}>
            {L('অনুরোধ তুলে নিন', 'Withdraw')}
          </button>
        ) : (
          <button
            onClick={() => {
              if (
                confirm(
                  L(
                    `${p.name}-এর নাম লিডারবোর্ড থেকে লুকাতে সাইটের পরিচালকের কাছে অনুরোধ পাঠাবেন? পরিচালক প্রতিটি অনুরোধ দেখে সিদ্ধান্ত নেন।`,
                    `Ask the site owner to hide ${p.name}'s name from the leaderboards? The owner reviews each request.`,
                  ),
                )
              )
                onChange(true)
            }}
            className={btn}
          >
            {L('লুকানোর অনুরোধ', 'Ask to hide')}
          </button>
        ))}
    </div>
  )
}

/** The grown-up's consent: live quiz games played on this device may be saved to this learner's progress. */
function SaveLive({ profile: p, onChange }: { profile: Profile; onChange: (on: boolean) => void }) {
  const { L } = useT()
  return (
    <div className="flex items-center gap-2 pt-2 text-sm sm:text-base" data-save-live={p.saveLive ? 'on' : 'off'}>
      <Radio size={16} className="shrink-0 text-berry" />
      <span className="min-w-0 flex-1 text-ink/80">{L('লাইভ কুইজের ফল সংরক্ষণ', 'Save live quiz results')}</span>
      <button
        type="button"
        role="switch"
        aria-checked={Boolean(p.saveLive)}
        onClick={() => onChange(!p.saveLive)}
        className="ml-auto shrink-0"
        aria-label={L('লাইভ কুইজের ফল সংরক্ষণ', 'Save live quiz results')}
        data-save-live-toggle
      >
        <TogglePill on={Boolean(p.saveLive)} />
      </button>
    </div>
  )
}

function BackupCard({ viewed }: { viewed: Profile | undefined }) {
  const { L } = useT()
  const data = useProgress()
  const store = useStore()
  const file = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const download = () => {
    if (!viewed) return
    const b = makeBackup(viewed, data.kids[viewed.id] ?? emptyKid(), Date.now())
    const url = URL.createObjectURL(new Blob([JSON.stringify(b, null, 1)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = backupFileName(b)
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMsg({ ok: true, text: L('ফাইলটি ডাউনলোড হয়েছে। নিরাপদ জায়গায় রাখুন।', 'The file was downloaded. Keep it somewhere safe.') })
  }

  const upload = async (f: File) => {
    setMsg(null)
    let b
    try {
      b = parseBackup(await f.text())
    } catch (e) {
      const code = e instanceof Error ? e.message : ''
      setMsg({
        ok: false,
        text:
          code === 'newer-version'
            ? L('ফাইলটি এই অ্যাপের নতুন সংস্করণে বানানো। পাতাটি নতুন করে খুলে আবার চেষ্টা করুন।', 'This file was made by a newer version of the app. Reload the page and try again.')
            : L('এটি খেলাঘরের অগ্রগতির ফাইল নয়।', 'This is not a Khelaghor progress file.'),
      })
      return
    }
    const here = data.profiles.find((p) => p.id === b.profile.id)
    const ask = here
      ? L(
          `ফাইলের অগ্রগতি ${here.name}-এর এখনকার অগ্রগতির সাথে মেলানো হবে। কিছু মুছবে না, ভালোটা থাকবে। এগোবেন?`,
          `The file's progress will be merged with ${here.name}'s progress on this device. Nothing is erased; the better result of each is kept. Continue?`,
        )
      : L(`${b.profile.name || 'শিক্ষার্থী'} নতুন শিক্ষার্থী হিসেবে এই ডিভাইসে যোগ হবে। এগোবেন?`, `${b.profile.name || 'The learner'} will be added to this device as a new learner. Continue?`)
    if (!confirm(ask)) return
    const kid = data.kids[b.profile.id]
    store.applyCloud([importBackup(b, here && kid ? { profile: here, progress: kid } : undefined)], [])
    setMsg({ ok: true, text: L('অগ্রগতি ফিরিয়ে আনা হয়েছে।', 'The progress was brought back.') })
  }

  return (
    <section className="flex flex-col justify-between gap-4 rounded-[2rem] bg-white p-5 shadow">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-extrabold">
          <HardDriveDownload className="text-leaf" /> {L('অগ্রগতির ব্যাকআপ', 'Progress backup')}
        </h2>
        <p className="mt-1 text-lg text-ink/70">
          {L(
            'অ্যাকাউন্ট ছাড়াই শিশুর অগ্রগতি একটি ফাইলে রেখে দিন, পরে এই বা অন্য ডিভাইসে ফিরিয়ে আনুন। আঁকা ছবি ফাইলে থাকে না।',
            'Keep a child’s progress in a file without an account, and bring it back later on this or another device. Drawings are not in the file.',
          )}
        </p>
      </div>
      <div>
        <div className={`grid gap-2 ${viewed ? 'sm:grid-cols-2' : ''}`}>
          {viewed && (
            <button onClick={download} className="lift flex w-full items-center justify-center gap-2 rounded-full bg-leaf px-4 py-2.5 text-base font-bold text-white shadow">
              <Download size={18} /> {L('ফাইলে রাখি', 'Save')}: {viewed.name}
            </button>
          )}
          <button onClick={() => file.current?.click()} className="lift flex w-full items-center justify-center gap-2 rounded-full bg-cream px-4 py-2.5 text-base font-bold shadow">
            <Upload size={18} /> {L('ফাইল থেকে আনুন', 'Restore file')}
          </button>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) void upload(f)
            }}
          />
        </div>
        {msg && <p className={`mt-2 text-base ${msg.ok ? 'text-leaf' : 'text-berry'}`}>{msg.text}</p>}
      </div>
    </section>
  )
}

/** One child's learning: books, recent quizzes, and the questions they find hard. */
export function Report({ profile }: { profile: Profile }) {
  const { L, N, pick } = useT()
  const data = useProgress()
  const [showAllBooks, setShowAllBooks] = useState(false)
  const kid = data.kids[profile.id] ?? emptyKid()
  const recent = [...kid.log].reverse().slice(0, 8)
  const hard = Object.entries(kid.cards)
    .filter(([, c]) => c.lapses > 0)
    .sort(([, a], [, b]) => b.lapses - a.lapses || a.box - b.box)
    .slice(0, 6)
  const date = (t: number) => new Date(t).toLocaleDateString(L('bn-BD', 'en-GB'), { day: 'numeric', month: 'short' })
  const bookRows = books.map((b) => ({ book: b, progress: bookProgress(b, kid) }))
  const focusedBooks = bookRows.filter(({ book, progress }) => book.classNo === (profile.classNo || 1) || progress.done > 0)
  const visibleBooks = showAllBooks ? bookRows : focusedBooks

  return (
    <div className="mt-3 flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl bg-cream p-2">
          <b className="block text-2xl">{N(kid.xp)}</b>
          <span className="text-sm">{L('পয়েন্ট', 'Points')}</span>
        </div>
        <div className="rounded-2xl bg-cream p-2">
          <b className="block text-2xl">{N(Object.keys(kid.lessons).length)}</b>
          <span className="text-sm">{L('পাঠ শেষ', 'Lessons done')}</span>
        </div>
        <div className="rounded-2xl bg-cream p-2">
          <b className="block text-2xl">{N(Object.keys(kid.cards).length)}</b>
          <span className="text-sm">{L('প্রশ্ন দেখা', 'Questions seen')}</span>
        </div>
      </div>

      <div>
        <h3 className="flex items-center gap-2 text-xl font-bold">
          <BookOpen size={20} /> {L('বই', 'Books')}
        </h3>
        <div className="mt-2 grid gap-x-6 gap-y-2 md:grid-cols-2">
          {visibleBooks.map(({ book: b, progress: p }) => {
            const s = subjectStyle[b.subject]
            return (
              <div key={b.id}>
                <div className="flex justify-between text-base">
                  <span>
                    {pick(s.title)} · {pick(classTitle(b.classNo))}
                  </span>
                  <span>
                    {N(p.done)}/{N(p.total)}
                    {p.mastery !== null && p.mastery > 0 && (
                      <span className="text-ink/50">
                        {' '}
                        · {L('শেখা', 'learned')} {N(Math.round(p.mastery * 100))}%
                      </span>
                    )}
                  </span>
                </div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-cream">
                  <div className={`h-full rounded-full ${s.bg}`} style={{ width: `${p.share * 100}%` }} />
                </div>
              </div>
            )
          })}
        </div>
        {bookRows.length > focusedBooks.length && (
          <button
            type="button"
            onClick={() => setShowAllBooks((s) => !s)}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-cream px-4 py-2 text-sm font-bold text-ink/80 hover:bg-cream/70"
          >
            {showAllBooks ? L('শুধু নিজের শ্রেণি দেখুন', 'Show own class only') : L(`সব বই দেখুন (${N(bookRows.length)})`, `Show all ${bookRows.length} books`)}
          </button>
        )}
      </div>

      <Link to={`/grades?kid=${profile.id}`} className="lift flex w-full items-center justify-center gap-2 rounded-full bg-leaf px-5 py-2.5 text-lg font-bold text-white shadow">
        <ClipboardList size={20} /> {L('পুরো গ্রেডবুক', 'Full gradebook')}
      </Link>

      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        <div className="rounded-2xl border border-ink/10 bg-cream/35 p-3.5">
          <h3 className="text-xl font-bold">{L('সাম্প্রতিক কুইজ', 'Recent quizzes')}</h3>
          {recent.length === 0 && <p className="mt-1 text-ink/60">{L('এখনো কোনো কুইজ খেলা হয়নি।', 'No quizzes yet.')}</p>}
          <ul className="mt-1">
            {recent.map((r, i) => {
              const l = r.lessonId ? lessonById(r.lessonId) : undefined
              const game = r.lessonId ? activityOfTeach(r.lessonId) : undefined
              const acc = r.asked ? r.firstTry / r.asked : 0
              return (
                <li key={i} className="flex justify-between gap-2 border-b border-ink/5 py-1.5 text-base last:border-b-0">
                  <span className="truncate">
                    {date(r.at)} · {l ? pick(l.title) : game ? `${pick(classTitle(0))}: ${pick(game.title)}` : L('দৈনিক অনুশীলন', 'Daily review')}
                  </span>
                  <span className="shrink-0 font-bold">
                    {N(r.firstTry)}/{N(r.asked)} · {gradeFor(acc)}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-cream/35 p-3.5">
          <h3 className="text-xl font-bold">{L('যেগুলো কঠিন লাগছে', 'Finding these hard')}</h3>
          {hard.length === 0 && <p className="mt-1 text-ink/60">{L('এখনো কিছু নেই।', 'Nothing yet.')}</p>}
          <ul className="mt-1">
            {hard.map(([id, c]) => {
              const q = quizItemById(id) ?? cardQuizItemById(id)
              const l = lessonById(lessonIdOfItem(id))
              const game = activityOfTeach(lessonIdOfItem(id))
              if (!q) return null
              return (
                <li key={id} className="flex justify-between gap-2 border-b border-ink/5 py-1.5 text-base last:border-b-0">
                  <span className="truncate">{q.show?.text ?? q.choices[q.answer].text ?? pick(q.prompt)}</span>
                  <span className="shrink-0 text-ink/60">
                    {l ? L(`পাঠ ${N(l.no)}`, `Lesson ${l.no}`) : game ? pick(game.title) : ''} · {N(c.lapses)}
                    {L('বার ভুল', ' misses')}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
