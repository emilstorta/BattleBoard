import { defineStore } from 'pinia'
import { ref } from 'vue'
import { collection, addDoc, doc, updateDoc, deleteDoc, onSnapshot, getDocs } from 'firebase/firestore'
import { getDb } from '../firebase'
import { openDB } from 'idb'

const DB_NAME = 'lanparty-db'
const STORE_NAME = 'challenges'

async function getIDB() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
  })
}

export const useChallenges = defineStore('challenges', () => {
  const challenges = ref<Array<any>>([])
  const db = getDb()
  const colRef = collection(db, 'challenges')

  async function loadFromIndexedDB() {
    const idb = await getIDB()
    const allChallenges = await idb.getAll(STORE_NAME)
    challenges.value = allChallenges
  }

  async function saveToIndexedDB(challenge: any) {
    const idb = await getIDB()
    await idb.put(STORE_NAME, challenge)
  }

  async function removeFromIndexedDB(id: string) {
    const idb = await getIDB()
    await idb.delete(STORE_NAME, id)
  }

  async function fetchChallenges() {
    try {
      const snapshot = await getDocs(colRef)
      const list: any[] = []
      snapshot.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() })
      })
      challenges.value = list
      // Sync to IndexedDB
      const idb = await getIDB()
      const tx = idb.transaction(STORE_NAME, 'readwrite')
      await tx.objectStore(STORE_NAME).clear()
      for (const c of list) {
        await tx.objectStore(STORE_NAME).put(c)
      }
      await tx.done
    } catch (e) {
      await loadFromIndexedDB()
    }
  }

  function subscribeRealtime() {
    return onSnapshot(colRef, async (snapshot) => {
      const list: any[] = []
      snapshot.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() })
      })
      challenges.value = list
      // Sync to IndexedDB
      const idb = await getIDB()
      const tx = idb.transaction(STORE_NAME, 'readwrite')
      await tx.objectStore(STORE_NAME).clear()
      for (const c of list) {
        await tx.objectStore(STORE_NAME).put(c)
      }
      await tx.done
    })
  }

  async function addChallenge(challenge: { title: string; description: string; teamSize: number; points: number }) {
    const docRef = await addDoc(colRef, challenge)
    const newChallenge = { id: docRef.id, ...challenge }
    challenges.value.push(newChallenge)
    await saveToIndexedDB(newChallenge)
  }

  async function updateChallenge(id: string, data: any) {
    const docRef = doc(db, 'challenges', id)
    await updateDoc(docRef, data)
    const idx = challenges.value.findIndex(c => c.id === id)
    if (idx !== -1) {
      challenges.value[idx] = { ...challenges.value[idx], ...data }
      await saveToIndexedDB(challenges.value[idx])
    }
  }

  async function deleteChallenge(id: string) {
    const docRef = doc(db, 'challenges', id)
    await deleteDoc(docRef)
    challenges.value = challenges.value.filter(c => c.id !== id)
    await removeFromIndexedDB(id)
  }

  return {
    challenges,
    fetchChallenges,
    subscribeRealtime,
    addChallenge,
    updateChallenge,
    deleteChallenge
  }
})
