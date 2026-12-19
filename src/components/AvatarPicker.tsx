import { Camera, Check, ImagePlus, Smile, Trash2, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useT } from '../i18n/useT'
import { squarePhoto } from '../lib/progress/photo'
import { avatarColors, avatarIds, type AvatarId } from '../lib/progress/ProgressStore'
import { avatarBackground, avatarEmoji } from '../content/avatars'
import { Emoji } from './Emoji'

export type PictureChoice = { avatar: AvatarId; color: string; photo: string | null }

/**
 * Choose a learner's picture: a colour emoji animal on a colour, or a photo from the device
 * (cropped to a square and shown round). Opens as a sheet from the bottom on phones, a card on wider screens.
 */
export function AvatarPicker({ value, onDone, onClose }: { value: PictureChoice; onDone: (v: PictureChoice) => void; onClose: () => void }) {
  const { L } = useT()
  const [v, setV] = useState(value)
  const [tab, setTab] = useState<'pictures' | 'photo'>(value.photo ? 'photo' : 'pictures')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const file = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [onClose])

  const pickFile = async (f: File | undefined) => {
    if (!f) return
    setError('')
    setBusy(true)
    try {
      setV((x) => ({ ...x, photo: null }))
      const photo = await squarePhoto(f)
      setV((x) => ({ ...x, photo }))
    } catch {
      setError(L('এই ছবিটি খোলা গেল না। অন্য একটি ছবি বাছুন।', 'That picture could not be opened. Please choose another.'))
    } finally {
      setBusy(false)
    }
  }

  const tabs = [
    ['pictures', Smile, L('ছবির ঝুড়ি', 'Pictures')],
    ['photo', Camera, L('নিজের ছবি', 'My photo')],
  ] as const

  return (
    <AnimatePresence>
      <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose}>
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={L('ছবি বাছাই', 'Choose a picture')}
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
          className="flex max-h-[92dvh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-t-[2rem] bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-xl sm:rounded-[2rem]"
        >
          <div className="flex items-center gap-3">
            <h2 className="flex-1 text-2xl font-extrabold">{L('ছবি বাছাই', 'Choose a picture')}</h2>
            <button type="button" onClick={onClose} className="lift rounded-full bg-cream p-2" aria-label={L('বন্ধ', 'Close')}>
              <X size={22} />
            </button>
          </div>

          <div className="flex justify-center">
            {v.photo && tab === 'photo' ? (
              <img src={v.photo} alt="" className="size-28 rounded-full object-cover shadow" />
            ) : (
              <span className="flex size-28 items-center justify-center rounded-full shadow" style={{ background: avatarBackground(v.color) }}>
                <Emoji char={avatarEmoji[v.avatar] ?? avatarEmoji.cat} size={76} />
              </span>
            )}
          </div>

          <div role="tablist" className="drop-nav grid grid-cols-2 gap-1 rounded-full bg-cream p-1">
            {tabs.map(([id, Icon, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`flex items-center justify-center gap-2 rounded-full py-2 text-lg font-bold transition-colors ${tab === id ? 'bg-tiger text-white shadow' : ''}`}
              >
                <Icon size={20} /> {label}
              </button>
            ))}
          </div>

          {tab === 'pictures' ? (
            <>
              <div className="grid w-full grid-cols-6 gap-2 sm:grid-cols-8">
                {avatarIds.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setV((x) => ({ ...x, avatar: a }))}
                    aria-label={a}
                    aria-pressed={v.avatar === a}
                    className={`lift flex aspect-square w-full items-center justify-center rounded-2xl transition-shadow ${v.avatar === a ? 'bg-tiger/15 ring-4 ring-tiger' : 'bg-cream/80'}`}
                  >
                    <Emoji char={avatarEmoji[a]} className="size-[68%]" />
                  </button>
                ))}
              </div>
              <div>
                <p className="mb-2 text-lg font-bold">{L('পেছনের রং', 'Background colour')}</p>
                <div className="grid w-full grid-cols-6 gap-2">
                  {avatarColors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setV((x) => ({ ...x, color: c }))}
                      aria-label={c}
                      aria-pressed={v.color === c}
                      className="lift mx-auto flex aspect-square w-full max-w-12 items-center justify-center rounded-full text-white shadow"
                      style={{ background: c }}
                    >
                      {v.color === c && <Check size={22} strokeWidth={3} />}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-3xl bg-cream/70 p-4 text-center">
              <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => void pickFile(e.target.files?.[0])} />
              <div className="grid w-full grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => file.current?.click()}
                  disabled={busy}
                  className={`lift flex items-center justify-center gap-2 rounded-full bg-sky px-3 py-2.5 text-lg font-bold text-white shadow ${v.photo ? '' : 'col-span-2'}`}
                >
                  <ImagePlus size={20} /> {busy ? L('খুলছি...', 'Opening...') : v.photo ? L('বদলাও', 'Change') : L('ছবি বাছুন', 'Choose a photo')}
                </button>
                {v.photo && (
                  <button
                    type="button"
                    onClick={() => setV((x) => ({ ...x, photo: null }))}
                    className="lift flex items-center justify-center gap-2 rounded-full bg-white px-3 py-2.5 text-lg font-bold text-berry shadow"
                  >
                    <Trash2 size={20} /> {L('সরাও', 'Remove')}
                  </button>
                )}
              </div>
              {error && (
                <p className="text-base text-berry" role="alert">
                  {error}
                </p>
              )}
              <p className="text-sm text-ink/60">
                {L(
                  'ছবিটি মাঝখান থেকে চৌকো করে কেটে ছোট করা হয় আর গোল করে দেখানো হয়। এটি শিক্ষার্থীর তথ্যের সাথে রাখা হয়, যাতে একই নামের দুজনকে আলাদা চেনা যায়। লিডারবোর্ডে কখনো দেখানো হয় না। বড়রা বাছবেন।',
                  'The photo is cut to a small square from the middle and shown round. It is kept with the learner’s details so two learners with the same name can be told apart. It is never shown on leaderboards. For a grown-up to choose.',
                )}
              </p>
            </div>
          )}

          <button type="button" onClick={() => onDone(tab === 'pictures' ? { ...v, photo: null } : v)} className="lift rounded-full bg-leaf px-6 py-3 text-xl font-bold text-white shadow">
            {L('ঠিক আছে', 'Done')}
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
