import { defineStore } from 'pinia'
import { ref } from 'vue'
import { collection, addDoc, doc, updateDoc, deleteDoc, onSnapshot, getDocs } from 'firebase/firestore'
import { getDb } from '../firebase'
import { openDB } from 'idb'

const DB_NAME = 'lanparty-db'
const STORE_NAME = 'matches'

async function getIDB() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
  })
}

export const useMatches = defineStore('matches', () => {
  const matches = ref<Array<any>>([])
  const db = getDb()
  const colRef = collection(db, 'matches')

  async function loadFromIndexedDB() {
    const idb = await getIDB()
    const allMatches = await idb.getAll(STORE_NAME)
    matches.value = allMatches
  }

  async function saveToIndexedDB(match: any) {
    const idb = await getIDB()
    await idb.put(STORE_NAME, match)
  }

  async function removeFromIndexedDB(id: string) {
    const idb = await getIDB()
    await idb.delete(STORE_NAME, id)
  }

  async function fetchMatches() {
    try {
      const snapshot = await getDocs(colRef)
      const list: any[] = []
      snapshot.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() })
      })
      matches.value = list
      // Sync to IndexedDB
      const idb = await getIDB()
      const tx = idb.transaction(STORE_NAME, 'readwrite')
      await tx.objectStore(STORE_NAME).clear()
      for (const m of list) {
        await tx.objectStore(STORE_NAME).put(m)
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
      matches.value = list
      // Sync to IndexedDB
      const idb = await getIDB()
      const tx = idb.transaction(STORE_NAME, 'readwrite')
      await tx.objectStore(STORE_NAME).clear()
      for (const m of list) {
        await tx.objectStore(STORE_NAME).put(m)
      }
      await tx.done
    })
  }

  async function addMatch(match: { challengeId: string; playerIds: string[]; winners: string[]; timestamp: number }) {
    const docRef = await addDoc(colRef, match)
    const newMatch = { id: docRef.id, ...match }
    matches.value.push(newMatch)
    await saveToIndexedDB(newMatch)
  }

  async function updateMatch(id: string, data: any) {
    const docRef = doc(db, 'matches', id)
    await updateDoc(docRef, data)
    const idx = matches.value.findIndex(m => m.id === id)
    if (idx !== -1) {
      matches.value[idx] = { ...matches.value[idx], ...data }
      await saveToIndexedDB(matches.value[idx])
    }
  }

  async function deleteMatch(id: string) {
    const docRef = doc(db, 'matches', id)
    await deleteDoc(docRef)
    matches.value = matches.value.filter(m => m.id !== id)
    await removeFromIndexedDB(id)
  }

  return {
    matches,
    fetchMatches,
    subscribeRealtime,
    addMatch,
    updateMatch,
    deleteMatch
  }
})
