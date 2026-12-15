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
import { validateCard, DEFAULT_DECK } from '@/lib/validators'
import { createdMillis } from '@/lib/utils'

// Each Firestore "note" is a flashcard: title = question, content = answer, deck = subject.
const NOTES = 'notes'

export function friendlyFirestoreError(err) {
  if (err?.code === 'permission-denied') {
    return 'Permission denied. Sign in with your verified .ac.bd account, and make sure the latest Firestore rules are deployed.'
  }
  if (err?.code === 'unavailable') return 'Could not reach Firestore. Check your connection and try again.'
  return err?.message || 'Something went wrong. Please try again.'
}

export async function getUserCards(uid) {
  // Filtering on userId == uid is what satisfies the security rules (they check ownership
  // against resource.data.userId); sorting on the client avoids needing a composite index.
  const snap = await getDocs(query(collection(db, NOTES), where('userId', '==', uid)))
  return snap.docs
    .map((d) => {
      const data = d.data()
      // Notes created before decks existed have no `deck`: show them under "General".
      return { id: d.id, ...data, deck: data.deck?.trim() || DEFAULT_DECK }
    })
    .sort((a, b) => createdMillis(b) - createdMillis(a))
}

export async function createCard({ title, content, deck }) {
  const problem = validateCard({ title, content, deck })
  if (problem) throw new Error(problem)
  const user = auth.currentUser
  if (!user) throw new Error('You must be signed in to write a card.')
  return addDoc(collection(db, NOTES), {
    title: title.trim(),
    content: content.trim(),
    deck: deck.trim(),
    userId: user.uid,
    createdAt: serverTimestamp(),
  })
}

export async function updateCard(id, { title, content, deck }) {
  const problem = validateCard({ title, content, deck })
  if (problem) throw new Error(problem)
  // Only title, content and deck change; userId and createdAt are never touched.
  // `deck` is always written, so updating an old note passes the rules (which require it).
  return updateDoc(doc(db, NOTES, id), {
    title: title.trim(),
    content: content.trim(),
    deck: deck.trim(),
  })
}

export async function deleteCard(id) {
  return deleteDoc(doc(db, NOTES, id))
}
