import { Check, Plus } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Avatar, avatarIcons } from '../components/Avatar'
import { Mascot } from '../components/Mascot'
import { Page } from '../components/Page'
import { useT } from '../i18n/useT'
import { useProgress, useStore } from '../lib/progress/ProgressContext'
import { avatarColors, avatarIds, type Profile } from '../lib/progress/ProgressStore'

/** "Who is learning?": pick a child, or add one. */
export function Profiles() {
  const { L } = useT()
  const { profiles } = useProgress()
  const store = useStore()
  const navigate = useNavigate()
  const [adding, setAdding] = useState(profiles.length === 0)

  if (adding) {
    return (
      <Page title={L('নতুন শিক্ষার্থী', 'New learner')} backTo={profiles.length ? '/profiles' : undefined}>
        <div className="mx-auto max-w-xl py-4">
          {profiles.length === 0 && <Mascot size={100} say={L('স্বাগতম! তোমার নাম কী?', 'Welcome! What is your name?')} className="mx-auto" />}
          <ProfileForm
            onSave={(p) => {
              store.addProfile(p)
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

type Draft = Omit<Profile, 'id' | 'createdAt'>

/** Name, picture, colour and class for a learner. Only a first name or nickname is asked for. */
export function ProfileForm({ initial, onSave, saveLabel }: { initial?: Draft; onSave: (p: Draft) => void; saveLabel?: string }) {
  const { L } = useT()
  const [p, setP] = useState<Draft>(initial ?? { name: '', avatar: 'cat', color: avatarColors[0], classNo: 1 })
  const set = (patch: Partial<Draft>) => setP((x) => ({ ...x, ...patch }))
  const chip = (on: boolean) => `lift rounded-full px-5 py-2 text-xl font-bold shadow ${on ? 'bg-tiger text-white' : 'bg-white'}`

  return (
    <form
      className="mt-4 flex flex-col gap-5 rounded-[2rem] bg-white p-5 shadow"
      onSubmit={(e) => {
        e.preventDefault()
        onSave({ ...p, name: p.name.trim().slice(0, 20) })
      }}
    >
      <div className="flex justify-center">
        <Avatar profile={p} size={110} />
      </div>
      <label className="flex flex-col gap-1 text-xl font-bold">
        {L('নাম বা ডাকনাম', 'Name or nickname')}
        <input
          value={p.name}
          onChange={(e) => set({ name: e.target.value })}
          maxLength={20}
          required
          className="rounded-2xl border-2 border-ink/15 px-4 py-2 text-2xl font-normal"
          autoFocus
        />
        <span className="text-sm font-normal text-ink/55">{L('শুধু ডাকনাম দিন, পুরো নাম নয়।', 'A first name or nickname only, never a full name.')}</span>
      </label>
      <fieldset>
        <legend className="mb-2 text-xl font-bold">{L('ছবি', 'Picture')}</legend>
        <div className="flex flex-wrap gap-2">
          {avatarIds.map((a) => {
            const Icon = avatarIcons[a]
            return (
              <button
                type="button"
                key={a}
                onClick={() => set({ avatar: a })}
                aria-label={a}
                className={`lift flex h-14 w-14 items-center justify-center rounded-full shadow ${p.avatar === a ? 'bg-ink text-white' : 'bg-cream'}`}
              >
                <Icon size={28} />
              </button>
            )
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-xl font-bold">{L('রং', 'Colour')}</legend>
        <div className="flex flex-wrap gap-2">
          {avatarColors.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => set({ color: c })}
              aria-label={c}
              className="lift flex h-12 w-12 items-center justify-center rounded-full text-white shadow"
              style={{ background: c }}
            >
              {p.color === c && <Check size={24} strokeWidth={3} />}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-xl font-bold">{L('কোন শ্রেণি?', 'Which class?')}</legend>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={chip(p.classNo === 1)} onClick={() => set({ classNo: 1 })}>
            {L('প্রথম শ্রেণি', 'Class 1')}
          </button>
          <button type="button" className={chip(p.classNo === 2)} onClick={() => set({ classNo: 2 })}>
            {L('দ্বিতীয় শ্রেণি', 'Class 2')}
          </button>
        </div>
      </fieldset>
      <button className="lift rounded-full bg-leaf px-6 py-3 text-2xl font-bold text-white shadow">{saveLabel ?? L('শুরু করি', 'Let’s start')}</button>
    </form>
  )
}
