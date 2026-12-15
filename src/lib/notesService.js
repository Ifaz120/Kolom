import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { auth, db } from '@/firebase'
import { validateNote } from '@/lib/validators'

const NOTES = 'notes'

function createdMillis(note) {
  // A just-written document can briefly have a null (pending) server timestamp.
  return note.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER
}

export async function getUserNotes(uid) {
  // Filtering on userId == uid is what satisfies the security rules (rules check ownership
  // against resource.data.userId), and sorting on the client avoids a composite index.
  const snap = await getDocs(query(collection(db, NOTES), where('userId', '==', uid)))
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => createdMillis(b) - createdMillis(a))
}

export async function createNote({ title, content }) {
  const problem = validateNote({ title, content })
  if (problem) throw new Error(problem)
  const user = auth.currentUser
  if (!user) throw new Error('You must be signed in to create a note.')
  return addDoc(collection(db, NOTES), {
    title: title.trim(),
    content: content.trim(),
    userId: user.uid,
    createdAt: serverTimestamp(),
  })
}

export async function updateNote(id, { title, content }) {
  const problem = validateNote({ title, content })
  if (problem) throw new Error(problem)
  // Only title and content change; userId and createdAt are never touched.
  return updateDoc(doc(db, NOTES, id), { title: title.trim(), content: content.trim() })
}

export async function deleteNote(id) {
  return deleteDoc(doc(db, NOTES, id))
}
