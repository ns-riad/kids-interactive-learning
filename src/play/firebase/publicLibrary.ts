/**
 * The public library (Phase 9): a catalogue any signed-in grown-up can browse, copy from and host. A teacher submits a
 * copy of a quiz; an administrator reads it and approves or rejects it (with a note); only approved quizzes are
 * shown. Anyone may report a shown quiz; the administrator sees the reports and can take a quiz down.
 * Rules: firestore.rules ("Public library").
 *
 *   public_quizzes/{quizId}      authorUid, authorName, title, description, lang, subject, level, count, types[],
 *                                flags[], status (pending, approved, rejected, removed), note, submittedAt,
 *                                reviewedAt, quiz (a copy of the quiz)
 *   quiz_reports/{quizId_uid}    quizId, reporterUid, reason, note, at
 */
import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where, type DocumentData } from 'firebase/firestore'
import { fbAuth, fbDb } from '../../lib/cloud/firebase'
import { quizFlags, type ModFlag } from '../engine/moderation'
import type { QType, QuizDoc } from '../engine/types'
import { newQuizId, saveQuiz } from './api'

export type PublicStatus = 'pending' | 'approved' | 'rejected' | 'removed'
export type PublicQuiz = {
  id: string
  authorUid: string
  authorName: string
  title: string
  description: string
  lang: 'bn' | 'en'
  subject: string
  level: string
  count: number
  types: QType[]
  flags: ModFlag[]
  status: PublicStatus
  note: string
  submittedAt: number
  reviewedAt: number
  quiz: QuizDoc
}
export type ReportReason = 'wrong' | 'unsuitable' | 'copyright' | 'spam' | 'other'
export const REPORT_REASONS: ReportReason[] = ['wrong', 'unsuitable', 'copyright', 'spam', 'other']
export type QuizReport = { id: string; quizId: string; reporterUid: string; reason: ReportReason; note: string; at: number }

/** Subject and level labels are free text, kept short. */
export const META_LEN = 40
export const NOTE_LEN = 300

function me() {
  const u = fbAuth.currentUser
  if (!u || u.isAnonymous) throw new Error('Please sign in first')
  return u
}

const toPublic = (id: string, d: DocumentData): PublicQuiz => ({
  id,
  authorUid: String(d.authorUid ?? ''),
  authorName: String(d.authorName ?? ''),
  title: String(d.title ?? ''),
  description: String(d.description ?? ''),
  lang: d.lang === 'bn' ? 'bn' : 'en',
  subject: String(d.subject ?? ''),
  level: String(d.level ?? ''),
  count: Number(d.count ?? 0),
  types: Array.isArray(d.types) ? d.types : [],
  flags: Array.isArray(d.flags) ? d.flags : [],
  status: d.status ?? 'pending',
  note: String(d.note ?? ''),
  submittedAt: Number(d.submittedAt ?? 0),
  reviewedAt: Number(d.reviewedAt ?? 0),
  quiz: d.quiz as QuizDoc,
})

/** Quizzes shown to everyone, newest first. */
export async function approvedQuizzes(): Promise<PublicQuiz[]> {
  me()
  const s = await getDocs(query(collection(fbDb, 'public_quizzes'), where('status', '==', 'approved')))
  return s.docs.map((d) => toPublic(d.id, d.data())).sort((a, b) => b.reviewedAt - a.reviewedAt)
}

/** My own submissions, whatever their state. */
export async function mySubmissions(): Promise<PublicQuiz[]> {
  const s = await getDocs(query(collection(fbDb, 'public_quizzes'), where('authorUid', '==', me().uid)))
  return s.docs.map((d) => toPublic(d.id, d.data())).sort((a, b) => b.submittedAt - a.submittedAt)
}

export async function getSubmission(quizId: string): Promise<PublicQuiz | null> {
  const s = await getDoc(doc(fbDb, 'public_quizzes', quizId)).catch(() => null)
  return s?.exists() ? toPublic(s.id, s.data()) : null
}

/**
 * Sends a copy of my quiz for review (sending it again replaces the copy and asks for a new review). The folder,
 * owner fields and draft state are not shared.
 */
export async function submitQuiz(quiz: QuizDoc, meta: { description: string; subject: string; level: string }) {
  const u = me()
  const copy: QuizDoc = { ...quiz, ownerUid: '', ownerName: '', folder: '', status: 'published' }
  await setDoc(doc(fbDb, 'public_quizzes', quiz.id), {
    authorUid: u.uid,
    authorName: (u.displayName ?? '').slice(0, 80),
    title: quiz.title.slice(0, 200),
    description: meta.description.trim().slice(0, NOTE_LEN),
    lang: quiz.lang,
    subject: meta.subject.trim().slice(0, META_LEN),
    level: meta.level.trim().slice(0, META_LEN),
    count: quiz.questions.length,
    types: [...new Set(quiz.questions.map((q) => q.type))].slice(0, 30),
    flags: quizFlags({ ...copy, description: meta.description }),
    status: 'pending',
    note: '',
    submittedAt: Date.now(),
    reviewedAt: 0,
    quiz: copy,
  })
}

/** The author takes a submission back (or an administrator deletes it). */
export const withdrawQuiz = (quizId: string) => deleteDoc(doc(fbDb, 'public_quizzes', quizId))

/** A public quiz becomes my own draft. */
export async function copyPublic(item: PublicQuiz, folder = ''): Promise<QuizDoc> {
  const now = Date.now()
  return saveQuiz({ ...item.quiz, id: newQuizId(), ownerUid: me().uid, ownerName: '', folder, status: 'draft', createdAt: now, updatedAt: now, version: 0 })
}

/** Reports a shown quiz. One report per person and quiz: a second one is refused (returns false). */
export async function reportQuiz(quizId: string, reason: ReportReason, note: string): Promise<boolean> {
  const u = me()
  try {
    await setDoc(doc(fbDb, 'quiz_reports', `${quizId}_${u.uid}`), { quizId, reporterUid: u.uid, reason, note: note.trim().slice(0, NOTE_LEN), at: Date.now() })
    return true
  } catch {
    return false
  }
}

// ---------- the administrator ----------

export async function queue(status: PublicStatus): Promise<PublicQuiz[]> {
  const s = await getDocs(query(collection(fbDb, 'public_quizzes'), where('status', '==', status)))
  return s.docs.map((d) => toPublic(d.id, d.data())).sort((a, b) => a.submittedAt - b.submittedAt)
}

/** Approve, reject (with a note for the author) or take down. */
export const review = (quizId: string, status: Exclude<PublicStatus, 'pending'>, note: string) =>
  updateDoc(doc(fbDb, 'public_quizzes', quizId), { status, note: note.trim().slice(0, NOTE_LEN), reviewedAt: Date.now() })

export async function allReports(): Promise<QuizReport[]> {
  const s = await getDocs(collection(fbDb, 'quiz_reports'))
  return s.docs
    .map((d) => {
      const x = d.data()
      return { id: d.id, quizId: String(x.quizId ?? ''), reporterUid: String(x.reporterUid ?? ''), reason: x.reason as ReportReason, note: String(x.note ?? ''), at: Number(x.at ?? 0) }
    })
    .sort((a, b) => b.at - a.at)
}

export const dismissReport = (id: string) => deleteDoc(doc(fbDb, 'quiz_reports', id))
