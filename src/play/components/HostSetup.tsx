/** Choices made before hosting: who may join and how the game runs. */
import { Play, X } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../../i18n/useT'
import { defaultGameSettings, type GameSettings, type IdentityMode } from '../engine/types'
import { btnMain, btnSoft, input } from './ui'

const STORE = 'khelaghor-play-game-settings'
export const lastGameSettings = (): GameSettings => {
  try {
    return { ...defaultGameSettings, ...JSON.parse(localStorage.getItem(STORE) ?? '{}') }
  } catch {
    return defaultGameSettings
  }
}

export function HostSetup({ title, onStart, onClose, busy, error }: { title: string; onStart: (gs: GameSettings) => void; onClose: () => void; busy: boolean; error: string }) {
  const { L } = useT()
  const [gs, setGs] = useState<GameSettings>(lastGameSettings)
  const set = <K extends keyof GameSettings>(k: K, v: GameSettings[K]) => setGs((g) => ({ ...g, [k]: v }))
  const toggle = (k: keyof GameSettings, label: string, help: string) => (
    <label className="flex items-start gap-3 rounded-2xl bg-cream/60 p-3">
      <input type="checkbox" className="mt-1 size-6 accent-tiger" checked={Boolean(gs[k])} onChange={(e) => set(k, e.target.checked as never)} />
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
          <label className="flex flex-col gap-1 text-lg font-bold">
            {L('খেলোয়াড়দের পরিচয়', 'How players are named')}
            <select className={input} value={gs.identity} onChange={(e) => set('identity', e.target.value as IdentityMode)}>
              <option value="generated">{L('মজার বানানো নাম (শিশুদের জন্য সবচেয়ে নিরাপদ)', 'Made-up fun names (safest for children)')}</option>
              <option value="nickname">{L('খেলোয়াড় নিজের নাম লিখবে', 'Players type a nickname')}</option>
              <option value="studentId">{L('নাম আর শিক্ষার্থী আইডি / রোল', 'Name and student ID or roll number')}</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-lg font-bold">
            {L('বাড়তি প্রশ্ন (ঐচ্ছিক, যেমন "শাখা")', 'Extra field (optional, e.g. "Section")')}
            <input className={input} value={gs.customField} maxLength={30} onChange={(e) => set('customField', e.target.value)} />
          </label>
          {toggle('guests', L('অতিথিরা যোগ দিতে পারবে', 'Guests can join'), L('পিন জানলে যে কেউ অ্যাকাউন্ট ছাড়া যোগ দিতে পারবে।', 'Anyone with the PIN can join without an account.'))}
          {toggle('approve', L('ঢোকার আগে অনুমতি লাগবে', 'Approve each player'), L('আপনি অনুমতি দিলে তবেই খেলোয়াড় খেলতে পারবে।', 'Players wait until you let them in.'))}
          {toggle('lateJoin', L('দেরিতে যোগ দেওয়া যাবে', 'Allow late joining'), L('খেলা শুরুর পরেও যোগ দেওয়া যাবে।', 'Players can join after the game starts.'))}
          {toggle('leaderboard', L('স্কোর তালিকা দেখাও', 'Show the leaderboard'), L('প্রশ্নের মাঝে সেরা খেলোয়াড়দের দেখাও।', 'Show the top players between questions.'))}
          {toggle('lockWhenAllAnswered', L('সবাই উত্তর দিলে প্রশ্ন বন্ধ', 'Close when everyone has answered'), L('সময় শেষের আগেই ফলাফল দেখাও।', 'Show results without waiting for the timer.'))}
          {toggle('autoAdvance', L('নিজে থেকে এগোবে', 'Move on automatically'), L('ফলাফল আর স্কোর কয়েক সেকেন্ড দেখিয়ে পরের প্রশ্নে যাবে।', 'Show results and scores for a few seconds, then go on.'))}
        </div>
        {error && <p className="mt-3 text-lg text-berry" role="alert">{error}</p>}
        <div className="mt-5 flex justify-end gap-3">
          <button className={btnSoft} onClick={onClose}>
            {L('বাতিল', 'Cancel')}
          </button>
          <button
            className={btnMain}
            disabled={busy}
            onClick={() => {
              localStorage.setItem(STORE, JSON.stringify(gs))
              onStart(gs)
            }}
          >
            <Play /> {busy ? L('তৈরি হচ্ছে...', 'Setting up...') : L('খেলা শুরু করুন', 'Host now')}
          </button>
        </div>
      </div>
    </div>
  )
}
