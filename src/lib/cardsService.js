import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocsFromServer,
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

// Problems we can explain to the student as they are. Anything else gets a general message.
class CardError extends Error {}

const OFFLINE = "You're offline. Nothing was changed. Check your connection and try again."

export function friendlyFirestoreError(err) {
  if (err instanceof CardError) return err.message
  console.error('[cards]', err) // the technical detail, for developers
  switch (err?.code) {
    case 'permission-denied':
    case 'unauthenticated':
      return "Your account couldn't be confirmed. Sign out, sign in again, then try again."
    case 'unavailable':
    case 'deadline-exceeded':
      return "Kolom can't reach your cards right now. Check your connection and try again."
    case 'resource-exhausted':
      return 'Kolom is very busy right now. Please try again later.'
    default:
      return 'Something went wrong. Please try again.'
  }
}

// Firestore queues a write made offline and waits for the server, which would lock the form
// with no explanation. Stop before writing instead.
function assertOnline() {
  if (navigator.onLine === false) throw new CardError(OFFLINE)
}

export async function getUserCards(uid) {
  // Filtering on userId == uid is what satisfies the security rules (they check ownership
  // against resource.data.userId); sorting on the client avoids needing a composite index.
  // From the server, because plain getDocs answers "no cards" from an empty cache when offline.
  const snap = await getDocsFromServer(query(collection(db, NOTES), where('userId', '==', uid)))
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
  if (problem) throw new CardError(problem)
  assertOnline()
  const user = auth.currentUser
  if (!user) throw new CardError('You must be signed in to write a card.')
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
  if (problem) throw new CardError(problem)
  assertOnline()
  // Only title, content and deck change; userId and createdAt are never touched.
  // `deck` is always written, so updating an old note passes the rules (which require it).
  return updateDoc(doc(db, NOTES, id), {
    title: title.trim(),
    content: content.trim(),
    deck: deck.trim(),
  })
}

export async function deleteCard(id) {
  assertOnline()
  return deleteDoc(doc(db, NOTES, id))
}
