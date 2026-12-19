/** Choices made before hosting: who may join and how the game runs. */
import { GOAL_CHOICES } from '../engine/goal'
import { CalendarClock, ImagePlus, Palette, Play, Radio, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useT } from '../../i18n/useT'
import { defaultGameSettings, HOMEWORK_HOURS, JOURNEY_WORLDS, type GameSettings, type IdentityMode, type JourneyWorld } from '../engine/types'
import { WORLDS } from './worlds'
import { btnMain, btnSoft, input } from './ui'
import { BRAND_COLORS, BRAND_LOGO_LEN, BRAND_NAME_LEN } from '../engine/audience'
import { BrandBar } from './Audience'
import { shrinkImage } from './shrinkImage'
import { mySeries, type SeriesDoc } from '../firebase/api'

const STORE = 'khelaghor-play-game-settings'
const SERIES_STORE = 'khelaghor-play-last-series'
const NEW = '__new'
export const lastGameSettings = (): GameSettings => {
  try {
    return { ...defaultGameSettings, ...JSON.parse(localStorage.getItem(STORE) ?? '{}') }
  } catch {
    return defaultGameSettings
  }
}

export function HostSetup({
  title,
  onStart,
  onClose,
  busy,
  error,
}: {
  title: string
  /**
   * `homeworkHours` is null for a live game, else how long the homework stays open. `series` is the series the
   * game joins: an existing one's id, a new one's title, or null.
   */
  onStart: (gs: GameSettings, homeworkHours: number | null, series: { id: string } | { title: string } | null) => void
  onClose: () => void
  busy: boolean
  error: string
}) {
  const { L, N } = useT()
  const [gs, setGs] = useState<GameSettings>(lastGameSettings)
  const [homework, setHomework] = useState(false)
  const [hours, setHours] = useState<number>(24)
  const [seriesList, setSeriesList] = useState<SeriesDoc[]>([])
  const [series, setSeries] = useState<string>(() => localStorage.getItem(SERIES_STORE) ?? '')
  const [newSeries, setNewSeries] = useState('')
  useEffect(() => {
    mySeries().then(setSeriesList, () => setSeriesList([]))
  }, [])
  const seriesChoice = series === NEW ? (newSeries.trim() ? { title: newSeries.trim() } : null) : seriesList.some((s) => s.id === series) ? { id: series } : null
  const hoursLabel = (h: number) => (h < 24 ? L(`${N(h)} ঘণ্টা`, `${h} hour${h > 1 ? 's' : ''}`) : L(`${N(h / 24)} দিন`, `${h / 24} day${h > 24 ? 's' : ''}`))
  const set = <K extends keyof GameSettings>(k: K, v: GameSettings[K]) => setGs((g) => ({ ...g, [k]: v }))
  const toggle = (k: keyof GameSettings, label: string, help: string) => (
    <label className="flex items-start gap-3 rounded-2xl bg-cream/60 p-3">
      <input type="checkbox" className="mt-1 size-6 shrink-0 accent-tiger" checked={Boolean(gs[k])} onChange={(e) => set(k, e.target.checked as never)} />
      <span>
        <b className="text-lg">{label}</b>
        <span className="block text-ink/70">{help}</span>
      </span>
    </label>
  )
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-3" role="dialog" aria-modal="true" aria-label={L('খেলা শুরুর আগে', 'Before hosting')}>
      <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-[2rem] bg-white p-5 shadow-xl">
        <div className="flex items-center gap-3">
          <h2 className="flex-1 text-2xl font-extrabold">{title}</h2>
          <button className="rounded-full p-2 hover:bg-cream" onClick={onClose} aria-label={L('বন্ধ', 'Close')}>
            <X />
          </button>
        </div>
        <div className="mt-4 grid gap-3">
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={L('কীভাবে খেলা হবে', 'How it is played')}>
            {[false, true].map((hw) => (
              <button
                key={String(hw)}
                role="radio"
                aria-checked={homework === hw}
                data-mode={hw ? 'homework' : 'live'}
                onClick={() => setHomework(hw)}
                className={`flex flex-col items-center gap-1 rounded-2xl p-3 text-center shadow-sm ${homework === hw ? 'bg-sky-deep text-white' : 'bg-cream/70'}`}
              >
                {hw ? <CalendarClock /> : <Radio />}
                <b className="text-lg leading-snug">{hw ? L('বাড়ির কাজ', 'Homework') : L('লাইভ খেলা', 'Live game')}</b>
                <span className="text-sm leading-snug opacity-95">
                  {hw ? L('নির্দিষ্ট সময় খোলা, যে যার মতো খেলবে', 'Open for a set time, each at their own pace') : L('সবাই একসাথে, আপনি চালাবেন', 'Everyone together, you lead')}
                </span>
              </button>
            ))}
          </div>
          {homework && (
            <label className="flex flex-col gap-1 text-lg font-bold">
              {L('কতক্ষণ খোলা থাকবে', 'Open for')}
              <select className={input} value={hours} onChange={(e) => setHours(Number(e.target.value))} data-hours>
                {HOMEWORK_HOURS.map((h) => (
                  <option key={h} value={h}>
                    {hoursLabel(h)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="flex flex-col gap-1 text-lg font-bold">
            {L('খেলোয়াড়দের পরিচয়', 'How players are named')}
            <select className={input} value={gs.identity} onChange={(e) => set('identity', e.target.value as IdentityMode)}>
              <option value="generated">{L('মজার বানানো নাম (শিশুদের জন্য সবচেয়ে নিরাপদ)', 'Made-up fun names (safest for children)')}</option>
              <option value="nickname">{L('খেলোয়াড় নিজের নাম লিখবে', 'Players type a nickname')}</option>
              <option value="studentId">{L('নাম আর শিক্ষার্থী আইডি / রোল', 'Name and student ID or roll number')}</option>
            </select>
          </label>
          {!homework && (
            <label className="flex flex-col gap-1 text-lg font-bold">
              {L('ক্লাসের লক্ষ্য', 'Class goal')}
              <select className={input} value={gs.goal} onChange={(e) => set('goal', Number(e.target.value))} data-goal>
                <option value={0}>{L('লক্ষ্য নেই', 'No class goal')}</option>
                {GOAL_CHOICES.map((n) => (
                  <option key={n} value={n}>
                    {L(`সবাই মিলে ${N(n)}%`, `${n}% together`)}
                  </option>
                ))}
              </select>
              {gs.goal > 0 && (
                <span className="text-base font-normal text-ink/70">
                  {L(
                    'প্রতিটি প্রশ্নের পর একটি দাগ দেখাবে ক্লাসের গড় স্কোর সেরা সম্ভাব্য স্কোরের কত শতাংশ। সবাই মিলে লক্ষ্যে পৌঁছানোই খেলা।',
                    'After each question one bar shows the class average as a share of the best possible score. The class wins together by reaching the goal.',
                  )}
                </span>
              )}
            </label>
          )}
          <label className="flex flex-col gap-1 text-lg font-bold">
            {L('দলে খেলা', 'Teams')}
            <select className={input} value={gs.teams} onChange={(e) => set('teams', Number(e.target.value))} data-teams>
              <option value={0}>{L('দল ছাড়া, প্রত্যেকে নিজে', 'No teams, everyone on their own')}</option>
              {[2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {L(`${N(n)}টি দল`, `${n} teams`)}
                </option>
              ))}
            </select>
            {gs.teams >= 2 && (
              <span className="text-base font-normal text-ink/70">
                {L(
                  'খেলোয়াড়েরা যোগ দেওয়ার সময় দল বাছবে। দলের স্কোর হলো সদস্যদের গড় স্কোর, তাই ছোট দলও জিততে পারে।',
                  'Players pick a team as they join. A team scores the average of its members, so a small team can still win.',
                )}
              </span>
            )}
          </label>
          <label className="flex flex-col gap-1 text-lg font-bold">
            {L('সিরিজের অংশ (ঐচ্ছিক)', 'Part of a series (optional)')}
            <select className={input} value={seriesList.some((s) => s.id === series) || series === NEW ? series : ''} onChange={(e) => setSeries(e.target.value)} data-series>
              <option value="">{L('কোনো সিরিজে নয়', 'Not in a series')}</option>
              {seriesList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title || L('নাম নেই', 'Untitled')}
                </option>
              ))}
              <option value={NEW}>{L('নতুন সিরিজ...', 'New series...')}</option>
            </select>
            {series === NEW && (
              <input
                className={input}
                value={newSeries}
                maxLength={80}
                onChange={(e) => setNewSeries(e.target.value)}
                placeholder={L('যেমন: ডিজিটাল লজিক ল্যাব, বসন্ত ২০২৭', 'e.g. Digital Logic Lab, Spring 2027')}
                data-series-title
              />
            )}
            <span className="text-base font-normal text-ink/70">
              {L(
                'একটি সিরিজ কয়েকটি খেলার মোট স্কোর রাখে, যেমন পুরো কোর্সের কুইজ, আর বোনাস নম্বর হিসাব করে।',
                'A series keeps a running total over several games, such as a whole course, and works out bonus marks.',
              )}
            </span>
          </label>
          <label className="flex flex-col gap-1 text-lg font-bold">
            {L('বাড়তি প্রশ্ন (ঐচ্ছিক, যেমন "শাখা")', 'Extra field (optional, e.g. "Section")')}
            <input className={input} value={gs.customField} maxLength={30} onChange={(e) => set('customField', e.target.value)} />
          </label>
          {toggle('guests', L('অতিথিরা যোগ দিতে পারবে', 'Guests can join'), L('পিন জানলে যে কেউ অ্যাকাউন্ট ছাড়া যোগ দিতে পারবে।', 'Anyone with the PIN can join without an account.'))}
          {!homework && (
            <>
              {toggle('approve', L('ঢোকার আগে অনুমতি লাগবে', 'Approve each player'), L('আপনি অনুমতি দিলে তবেই খেলোয়াড় খেলতে পারবে।', 'Players wait until you let them in.'))}
              {toggle('lateJoin', L('দেরিতে যোগ দেওয়া যাবে', 'Allow late joining'), L('খেলা শুরুর পরেও যোগ দেওয়া যাবে।', 'Players can join after the game starts.'))}
              {toggle('leaderboard', L('স্কোর তালিকা দেখাও', 'Show the leaderboard'), L('প্রশ্নের মাঝে সেরা খেলোয়াড়দের দেখাও।', 'Show the top players between questions.'))}
              {gs.leaderboard &&
                toggle(
                  'race',
                  L('দৌড়ের ট্র্যাক হিসেবে দেখাও', 'Show it as a race'),
                  L('প্রত্যেকের একটি গাড়ি শেষ দাগের দিকে এগোয়; শেষ দাগ মানে সব প্রশ্নে পুরো নম্বর।', 'Each player drives towards the finish line, which stands for full marks on every question.'),
                )}
              {toggle(
                'journey',
                L('ক্লাসের অভিযান', 'Class journey'),
                L('প্রতিটি প্রশ্ন মানচিত্রের একটি থামা; যত বেশি জন ঠিক বলবে, থামায় তত তারা।', 'Each question is a stop on a map; the more of the class gets it right, the more stars it earns.'),
              )}
              {gs.journey && (
                <div className="flex flex-col gap-1 sm:col-span-2" role="radiogroup" aria-label={L('অভিযানের জগৎ', 'Journey world')}>
                  <span className="font-bold">{L('অভিযানের জগৎ', 'Journey world')}</span>
                  <div className="flex flex-wrap gap-2">
                    {JOURNEY_WORLDS.map((w) => {
                      const Icon = WORLDS[w].badge
                      const on = (gs.world ?? 'meadow') === w
                      const name: Record<JourneyWorld, string> = { meadow: L('মাঠ ও বন', 'Meadow'), ocean: L('সাগর', 'Ocean'), space: L('মহাকাশ', 'Space'), city: L('শহর', 'City') }
                      return (
                        <button
                          key={w}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          className={`lift flex items-center gap-2 rounded-full px-4 py-2 font-bold shadow-sm ${on ? 'bg-ink text-white' : ''}`}
                          style={on ? undefined : { background: WORLDS[w].ground }}
                          onClick={() => set('world', w)}
                          data-world={w}
                        >
                          <Icon size={20} /> {name[w]}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
              {toggle('lockWhenAllAnswered', L('সবাই উত্তর দিলে প্রশ্ন বন্ধ', 'Close when everyone has answered'), L('সময় শেষের আগেই ফলাফল দেখাও।', 'Show results without waiting for the timer.'))}
              {toggle('autoAdvance', L('নিজে থেকে এগোবে', 'Move on automatically'), L('ফলাফল আর স্কোর কয়েক সেকেন্ড দেখিয়ে পরের প্রশ্নে যাবে।', 'Show results and scores for a few seconds, then go on.'))}
            </>
          )}
        </div>
        <BrandFields brand={gs.brand} onChange={(b) => set('brand', b)} />
        {error && (
          <p className="mt-3 text-lg text-berry-deep" role="alert">
            {error}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-3">
          <button className={btnSoft} onClick={onClose}>
            {L('বাতিল', 'Cancel')}
          </button>
          <button
            className={btnMain}
            disabled={busy}
            onClick={() => {
              localStorage.setItem(STORE, JSON.stringify(gs))
              if (series !== NEW) localStorage.setItem(SERIES_STORE, series)
              onStart(gs, homework ? hours : null, seriesChoice)
            }}
          >
            <Play /> {busy ? L('তৈরি হচ্ছে...', 'Setting up...') : homework ? L('বাড়ির কাজ দিন', 'Set homework') : L('খেলা শুরু করুন', 'Host now')}
          </button>
        </div>
      </div>
    </div>
  )
}

/** The game's own look: a name, an accent colour and a small logo on every screen of this game. */
function BrandFields({ brand, onChange }: { brand: GameSettings['brand']; onChange: (b: GameSettings['brand']) => void }) {
  const { L, N } = useT()
  const [err, setErr] = useState('')
  const on = brand !== undefined
  const b = brand ?? { name: '', color: 0 }
  return (
    <section className="mt-3 flex flex-col gap-3 rounded-2xl bg-cream/60 p-3" data-brand-setup>
      <label className="flex items-start gap-3">
        <input type="checkbox" className="mt-1 size-6 shrink-0 accent-tiger" checked={on} onChange={(e) => onChange(e.target.checked ? { name: '', color: 0 } : undefined)} data-brand-on />
        <span>
          <b className="flex items-center gap-2 text-lg">
            <Palette size={18} className="text-grape-deep" /> {L('খেলার নিজস্ব নাম ও রং', 'Your own name and colour')}
          </b>
          <span className="block text-ink/70">{L('স্কুল, ক্লাব বা কোর্সের নাম আর লোগো সব পর্দায় দেখাবে।', 'Show a school, club or course name and logo on every screen.')}</span>
        </span>
      </label>
      {on && (
        <>
          <label className="flex flex-col gap-1 font-bold">
            {L('নাম', 'Name')}
            <input
              className={input}
              value={b.name}
              maxLength={BRAND_NAME_LEN}
              onChange={(e) => onChange({ ...b, name: e.target.value })}
              placeholder={L('যেমন: সপ্তম শ্রেণি, বিজ্ঞান ক্লাব', 'e.g. Digital Logic Lab, Section B')}
              data-brand-name
            />
          </label>
          <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={L('রং', 'Colour')}>
            {BRAND_COLORS.map((c, i) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={b.color === i}
                aria-label={L(`রং ${N(i + 1)}`, `Colour ${i + 1}`)}
                className={`lift size-9 rounded-full shadow ${b.color === i ? 'ring-4 ring-ink/40 ring-offset-2' : ''}`}
                style={{ background: c }}
                onClick={() => onChange({ ...b, color: i })}
                data-brand-color={i}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className={`${btnSoft} cursor-pointer`}>
              <ImagePlus size={20} /> {b.logo ? L('লোগো বদলান', 'Change logo') : L('লোগো যোগ করুন (ঐচ্ছিক)', 'Add a logo (optional)')}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  if (!f) return
                  setErr('')
                  const data = await shrinkImage(f, BRAND_LOGO_LEN, 240)
                  if (!data) return setErr(L('লোগোটি ব্যবহার করা গেল না। আরেকটি ছবি চেষ্টা করুন।', 'That logo could not be used. Try another picture.'))
                  onChange({ ...b, logo: data })
                }}
              />
            </label>
            {b.logo && (
              <button type="button" className={`${btnSoft} text-berry-deep`} onClick={() => onChange({ name: b.name, color: b.color })}>
                <X size={18} /> {L('লোগো সরান', 'Remove logo')}
              </button>
            )}
          </div>
          {err && <p className="text-berry-deep">{err}</p>}
          {(b.name.trim() || b.logo) && <BrandBar brand={b} />}
        </>
      )}
    </section>
  )
}
