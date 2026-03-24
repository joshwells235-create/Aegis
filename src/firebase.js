import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth'
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, updateDoc, deleteDoc, getDocs, query, orderBy, serverTimestamp } from 'firebase/firestore'

// Replace with your Firebase project config
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "YOUR_SENDER_ID",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "YOUR_APP_ID"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()

// Auth helpers
export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider)
  await ensureUserProfile(result.user)
  return result.user
}

export async function signInWithEmail(email, password) {
  const result = await signInWithEmailAndPassword(auth, email, password)
  return result.user
}

export async function signUpWithEmail(email, password, displayName) {
  const result = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(result.user, { displayName })
  await ensureUserProfile(result.user, displayName)
  return result.user
}

export async function logOut() {
  return signOut(auth)
}

async function ensureUserProfile(user, nameOverride) {
  const userRef = doc(db, 'users', user.uid)
  const userDoc = await getDoc(userRef)
  if (!userDoc.exists()) {
    const name = nameOverride || user.displayName || 'Participant'
    await setDoc(userRef, {
      name,
      email: user.email,
      initials: name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
      cohort: '',
      createdAt: new Date().toISOString()
    })
  }
}

// Firestore helpers
export async function getUserProfile(uid) {
  const userDoc = await getDoc(doc(db, 'users', uid))
  return userDoc.exists() ? userDoc.data() : null
}

export async function updateUserProfile(uid, data) {
  await updateDoc(doc(db, 'users', uid), data)
}

export function getUserCollection(uid, collectionName) {
  return collection(db, 'users', uid, collectionName)
}

export async function getDocuments(uid, collectionName, orderField = 'createdAt') {
  const q = query(getUserCollection(uid, collectionName), orderBy(orderField, 'desc'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function addDocument(uid, collectionName, data) {
  const docRef = await addDoc(getUserCollection(uid, collectionName), {
    ...data,
    createdAt: new Date().toISOString()
  })
  return { id: docRef.id, ...data, createdAt: new Date().toISOString() }
}

export async function updateDocument(uid, collectionName, docId, data) {
  await updateDoc(doc(db, 'users', uid, collectionName, docId), {
    ...data,
    updatedAt: new Date().toISOString()
  })
}

export async function deleteDocument(uid, collectionName, docId) {
  await deleteDoc(doc(db, 'users', uid, collectionName, docId))
}

export async function getSingleDocument(uid, collectionName, docId) {
  const docSnap = await getDoc(doc(db, 'users', uid, collectionName, docId))
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null
}

// Capstone is a single document
export async function getCapstone(uid) {
  const docSnap = await getDoc(doc(db, 'users', uid, 'capstone', 'project'))
  return docSnap.exists() ? docSnap.data() : null
}

export async function saveCapstone(uid, data) {
  await setDoc(doc(db, 'users', uid, 'capstone', 'project'), {
    ...data,
    updatedAt: new Date().toISOString()
  })
}
