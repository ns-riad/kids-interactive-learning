/**
 * Team libraries (Phase 7): a shared shelf of quizzes for a class, a school or a department. A grown-up makes a
 * library and passes on its code; colleagues join with it, share copies of their quizzes, and host or copy any quiz
 * on the shelf. Rules: firestore.rules ("Team libraries").
 *
 *   libraries/{code}                  ownerUid, ownerName, name, memberUids[], memberNames{uid: name}, createdAt
 *   libraries/{code}/quizzes/{quizId} authorUid, authorName, title, count, sharedAt, quiz (a copy of the quiz)
 */
import { arrayRemove, arrayUnion, collection, deleteDoc, deleteField, doc, getDoc, getDocs, query, setDoc, updateDoc, where, writeBatch, type DocumentData } from 'firebase/firestore'
import { fbAuth, fbDb } from '../../lib/cloud/firebase'
import { newLibraryCode } from '../engine/libraryCode'
import type { QuizDoc } from '../engine/types'
import { newQuizId, saveQuiz } from './api'

export type LibraryDoc = { code: string; ownerUid: string; ownerName: string; name: string; memberUids: string[]; memberNames: Record<string, string>; createdAt: number }
export type SharedQuiz = { id: string; authorUid: string; authorName: string; title: string; count: number; sharedAt: number; quiz: QuizDoc }

function me() {
  const u = fbAuth.currentUser
  if (!u || u.isAnonymous) throw new Error('Please sign in first')
  return u
}
const myName = () => (me().displayName ?? '').slice(0, 80)

const toLibrary = (code: string, d: DocumentData): LibraryDoc => ({
  code,
  ownerUid: String(d.ownerUid ?? ''),
  ownerName: String(d.ownerName ?? ''),
  name: String(d.name ?? ''),
  memberUids: Array.isArray(d.memberUids) ? d.memberUids : [],
  memberNames: d.memberNames && typeof d.memberNames === 'object' ? d.memberNames : {},
  createdAt: Number(d.createdAt ?? 0),
})

export async function myLibraries(): Promise<LibraryDoc[]> {
  const s = await getDocs(query(collection(fbDb, 'libraries'), where('memberUids', 'array-contains', me().uid)))
  return s.docs.map((d) => toLibrary(d.id, d.data())).sort((a, b) => a.name.localeCompare(b.name))
}

export async function getLibrary(code: string): Promise<LibraryDoc | null> {
  me()
  const s = await getDoc(doc(fbDb, 'libraries', code))
  return s.exists() ? toLibrary(s.id, s.data()) : null
}

export async function createLibrary(name: string): Promise<string> {
  const u = me()
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = newLibraryCode()
    if ((await getDoc(doc(fbDb, 'libraries', code))).exists()) continue
    await setDoc(doc(fbDb, 'libraries', code), { ownerUid: u.uid, ownerName: myName(), name: name.trim().slice(0, 60), memberUids: [u.uid], memberNames: { [u.uid]: myName() }, createdAt: Date.now() })
    return code
  }
  throw new Error('Could not make a free code, please try again')
}

/** Joins a library by its code. Returns null when there is no such library. */
export async function joinLibrary(code: string): Promise<LibraryDoc | null> {
  const u = me()
  const lib = await getLibrary(code)
  if (!lib) return null
  if (!lib.memberUids.includes(u.uid)) await updateDoc(doc(fbDb, 'libraries', code), { memberUids: arrayUnion(u.uid), [`memberNames.${u.uid}`]: myName() })
  return lib
}

export async function leaveLibrary(code: string) {
  const u = me()
  await updateDoc(doc(fbDb, 'libraries', code), { memberUids: arrayRemove(u.uid), [`memberNames.${u.uid}`]: deleteField() })
}

/** The owner takes a colleague out (their shared quizzes stay until removed). */
export async function removeMember(code: string, uid: string) {
  await updateDoc(doc(fbDb, 'libraries', code), { memberUids: arrayRemove(uid), [`memberNames.${uid}`]: deleteField() })
}

export const renameLibrary = (code: string, name: string) => updateDoc(doc(fbDb, 'libraries', code), { name: name.trim().slice(0, 60) })

/** The owner deletes the library and everything shared in it. */
export async function deleteLibrary(code: string) {
  const items = await getDocs(collection(fbDb, 'libraries', code, 'quizzes'))
  for (let i = 0; i < items.docs.length; i += 400) {
    const b = writeBatch(fbDb)
    items.docs.slice(i, i + 400).forEach((d) => b.delete(d.ref))
    await b.commit()
  }
  await deleteDoc(doc(fbDb, 'libraries', code))
}

export async function libraryQuizzes(code: string): Promise<SharedQuiz[]> {
  const s = await getDocs(collection(fbDb, 'libraries', code, 'quizzes'))
  return s.docs
    .map((d) => {
      const x = d.data()
      return { id: d.id, authorUid: x.authorUid, authorName: x.authorName ?? '', title: x.title ?? '', count: x.count ?? 0, sharedAt: x.sharedAt ?? 0, quiz: x.quiz as QuizDoc }
    })
    .sort((a, b) => b.sharedAt - a.sharedAt)
}

/** Shares a copy of one of my quizzes (sharing it again replaces the copy). */
export async function shareQuiz(code: string, quiz: QuizDoc) {
  const u = me()
  await setDoc(doc(fbDb, 'libraries', code, 'quizzes', quiz.id), {
    authorUid: u.uid,
    authorName: myName(),
    title: quiz.title.slice(0, 200),
    count: quiz.questions.length,
    sharedAt: Date.now(),
    quiz: { ...quiz, folder: '' },
  })
}

export const unshareQuiz = (code: string, quizId: string) => deleteDoc(doc(fbDb, 'libraries', code, 'quizzes', quizId))

/** A shared quiz becomes my own draft, to edit as I like. */
export async function copyShared(item: SharedQuiz, folder = ''): Promise<QuizDoc> {
  const now = Date.now()
  return saveQuiz({ ...item.quiz, id: newQuizId(), ownerUid: me().uid, ownerName: '', title: item.quiz.title, folder, status: 'draft', createdAt: now, updatedAt: now, version: 0 })
}
