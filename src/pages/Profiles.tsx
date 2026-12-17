import { Pencil, Plus, ShieldCheck, UserPlus, Users } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { AvatarPicker } from '../components/AvatarPicker'
import { Mascot } from '../components/Mascot'
import { Page } from '../components/Page'
import { classNos, classTitle } from '../content/curriculum/subjects'
import { ages, countries, DEFAULT_COUNTRY, districtsByDivision } from '../content/site/places'
import { useT } from '../i18n/useT'
import { useProfile, useProgress, useStore } from '../lib/progress/ProgressContext'
import { setPhoto, usePhoto } from '../lib/progress/photos'
import { avatarColors, type Profile } from '../lib/progress/ProgressStore'

/** "Who is learning?": pick a child, or add one. */
export function Profiles() {
  const { L } = useT()
  const { profiles } = useProgress()
  const store = useStore()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [adding, setAdding] = useState(profiles.length === 0 || params.get('add') === '1')

  if (adding) {
    return (
      <Page title={L('নতুন শিক্ষার্থী', 'New learner')} backTo={profiles.length ? '/profiles' : undefined}>
        <div className="mx-auto max-w-xl py-4">
          {profiles.length === 0 && <Mascot size={100} say={L('স্বাগতম! তোমার নাম কী?', 'Welcome! What is your name?')} className="mx-auto" />}
          <ProfileForm
            onSave={(p, photo) => {
              const id = store.addProfile(p)
              if (photo) setPhoto(id, photo)
              navigate('/')
            }}
          />
        </div>
      </Page>
    )
  }

  return (
    <Page title={L('কে শিখবে আজ?', 'Who is learning today?')}>
      <div className="mx-auto grid max-w-3xl grid-cols-2 gap-4 py-6 sm:grid-cols-3">
        {profiles.map((p, i) => (
          <motion.button
            key={p.id}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: i * 0.06 }}
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              store.setActive(p.id)
              navigate('/')
            }}
            className="flex flex-col items-center gap-2 rounded-[2rem] bg-white p-5 shadow"
          >
            <Avatar profile={p} size={96} />
            <span className="text-2xl font-extrabold">{p.name || L('শিক্ষার্থী', 'Learner')}</span>
          </motion.button>
        ))}
        <motion.button
          whileHover={{ y: -6 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setAdding(true)}
          className="flex flex-col items-center justify-center gap-2 rounded-[2rem] border-4 border-dashed border-ink/15 p-5 text-ink/60"
        >
          <Plus size={56} />
          <span className="text-xl font-bold">{L('নতুন যোগ করি', 'Add a learner')}</span>
        </motion.button>
      </div>
    </Page>
  )
}

/** "My profile": tapping a learner's picture opens their own details to change, with a way to switch learner. */
export function MyProfile() {
  const { L } = useT()
  const profile = useProfile()
  const store = useStore()
  const navigate = useNavigate()
  if (!profile) return <Navigate to="/profiles" replace />
  const link = 'lift flex items-center justify-center gap-2 rounded-full bg-white px-2 py-2.5 text-center text-base leading-tight font-bold whitespace-nowrap shadow sm:text-lg'
  return (
    <Page title={L('আমার প্রোফাইল', 'My profile')} backTo="/">
      <div className="mx-auto max-w-xl py-4">
        <div className="grid grid-cols-2 gap-3">
          <Link to="/profiles" className={link}>
            <Users size={20} className="shrink-0 text-sky" /> {L('শিক্ষার্থী বদলাও', 'Switch learner')}
          </Link>
          <Link to="/profiles?add=1" className={link}>
            <UserPlus size={20} className="shrink-0 text-leaf" /> {L('নতুন শিক্ষার্থী', 'Add a learner')}
          </Link>
        </div>
        <ProfileForm
          key={profile.id}
          id={profile.id}
          initial={profile}
          saveLabel={L('রাখুন', 'Save')}
          onSave={(patch, photo) => {
            store.updateProfile(profile.id, patch)
            setPhoto(profile.id, photo)
            navigate('/')
          }}
        />
      </div>
    </Page>
  )
}

type Draft = Omit<Profile, 'id' | 'createdAt'>

const field = 'flex flex-col gap-1 text-lg font-bold'
const select = 'w-full rounded-2xl border-2 border-ink/15 bg-white px-3 py-2 text-lg font-normal leading-normal focus:border-sky focus:outline-none'

/** Name, picture, colour and class for a learner. Only a first name or nickname is asked for. */
export function ProfileForm({ id, initial, onSave, saveLabel }: { id?: string; initial?: Draft; onSave: (p: Draft, photo: string | null) => void; saveLabel?: string }) {
  const { L, N, pick } = useT()
  const [p, setP] = useState<Draft>(initial ?? { name: '', avatar: 'tiger', color: avatarColors[0], classNo: 1, country: DEFAULT_COUNTRY })
  const saved = usePhoto(id)
  // undefined: keep the saved photo; null: no photo; a string: the new photo.
  const [photoDraft, setPhotoDraft] = useState<string | null | undefined>(undefined)
  const photo = photoDraft === undefined ? (saved ?? null) : photoDraft
  const [picking, setPicking] = useState(false)
  const set = (patch: Partial<Draft>) => setP((x) => ({ ...x, ...patch }))
  const chip = (on: boolean) => `lift w-full rounded-full px-2 py-2 text-center text-xl leading-snug font-bold shadow ${on ? 'bg-tiger text-white' : 'bg-white'}`

  return (
    <form
      className="mt-4 flex flex-col gap-5 rounded-[2rem] bg-white p-5 shadow"
      onSubmit={(e) => {
        e.preventDefault()
        const country = p.country ?? DEFAULT_COUNTRY
        onSave({ ...p, name: p.name.trim().slice(0, 20), country, district: country === 'BD' ? p.district : undefined }, photo)
      }}
    >
      {/* The picture library opens from the picture itself, keeping the form short. */}
      <div className="flex flex-col items-center gap-2">
        <button type="button" onClick={() => setPicking(true)} className="group relative rounded-full" aria-label={L('ছবি বদলাও', 'Change picture')}>
          {photo ? <img src={photo} alt="" className="size-[110px] rounded-full object-cover shadow" /> : <Avatar profile={p} size={110} />}
          <span className="absolute right-0 bottom-0 flex size-10 items-center justify-center rounded-full border-4 border-white bg-tiger text-white shadow transition-transform group-hover:scale-110">
            <Pencil size={18} />
          </span>
        </button>
        <button type="button" onClick={() => setPicking(true)} className="text-base font-bold text-sky underline-offset-4 hover:underline">
          {L('ছবি বদলাও', 'Change picture')}
        </button>
      </div>
      {picking && (
        <AvatarPicker
          value={{ avatar: p.avatar, color: p.color, photo }}
          onClose={() => setPicking(false)}
          onDone={(v) => {
            set({ avatar: v.avatar, color: v.color })
            setPhotoDraft(v.photo)
            setPicking(false)
          }}
        />
      )}
      <label className="flex flex-col gap-1 text-xl font-bold">
        {L('নাম বা ডাকনাম', 'Name or nickname')}
        <input value={p.name} onChange={(e) => set({ name: e.target.value })} maxLength={20} required className="rounded-2xl border-2 border-ink/15 px-4 py-2 text-2xl font-normal" autoFocus={!id} />
        <span className="text-sm font-normal text-ink/55">{L('শুধু ডাকনাম দিন, পুরো নাম নয়।', 'A first name or nickname only, never a full name.')}</span>
      </label>

      <fieldset>
        <legend className="mb-2 text-xl font-bold">{L('কোন শ্রেণি?', 'Which class?')}</legend>
        {/* Six classes in equal cells: two per row on a phone, three on a wider screen. */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {classNos.map((c) => (
            <button key={c} type="button" aria-pressed={p.classNo === c} className={chip(p.classNo === c)} onClick={() => set({ classNo: c })}>
              {pick(classTitle(c))}
            </button>
          ))}
        </div>
      </fieldset>
      <div role="group" aria-labelledby="more-details" className="rounded-3xl bg-cream/70 p-4">
        <h3 id="more-details" className="text-xl font-bold">
          {L('আরও কিছু তথ্য (ইচ্ছা হলে)', 'A little more (optional)')}
        </h3>
        <p className="mb-3 text-sm text-ink/60">{L('বড়রা পূরণ করবেন।', 'For a grown-up to fill in.')}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className={field}>
            {L('বয়স', 'Age')}
            <select value={p.age ?? ''} onChange={(e) => set({ age: e.target.value ? Number(e.target.value) : undefined })} className={select}>
              <option value="">{L('বলতে চাই না', 'Not set')}</option>
              {ages.map((a) => (
                <option key={a} value={a}>
                  {L(`${N(a)} বছর`, `${a} ${a === 1 ? 'year' : 'years'}`)}
                </option>
              ))}
            </select>
          </label>
          <label className={field}>
            {L('দেশ', 'Country')}
            <select value={p.country ?? DEFAULT_COUNTRY} onChange={(e) => set({ country: e.target.value })} className={select}>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {pick(c.name)}
                </option>
              ))}
            </select>
          </label>
          {(p.country ?? DEFAULT_COUNTRY) === 'BD' && (
            <label className={field}>
              {L('জেলা', 'District')}
              <select value={p.district ?? ''} onChange={(e) => set({ district: e.target.value || undefined })} className={select}>
                <option value="">{L('বলতে চাই না', 'Not set')}</option>
                {districtsByDivision.map((dv) => (
                  <optgroup key={dv.division.en} label={L(`${dv.division.bn} বিভাগ`, `${dv.division.en} division`)}>
                    {dv.districts.map((dt) => (
                      <option key={dt.en} value={dt.en}>
                        {pick(dt)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>
      <button className="lift rounded-full bg-leaf px-6 py-3 text-2xl font-bold text-white shadow">{saveLabel ?? L('শুরু করি', 'Let’s start')}</button>
      <a href="#/privacy" target="_blank" rel="noopener" className="-mt-2 inline-flex items-center justify-center gap-1.5 self-center text-base text-sky underline underline-offset-4 hover:text-ink">
        <ShieldCheck size={18} /> {L('আমরা কী তথ্য রাখি আর কেন', 'What we keep and why')}
      </a>
    </form>
  )
}
