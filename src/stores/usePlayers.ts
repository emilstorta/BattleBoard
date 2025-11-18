import { defineStore } from 'pinia'
import { ref } from 'vue'
import { collection, addDoc, doc, updateDoc, deleteDoc, onSnapshot, getDocs } from 'firebase/firestore'
import { getDb } from '../firebase'
import { openDB } from 'idb'

const DB_NAME = 'lanparty-db'
const STORE_NAME = 'players'

async function getIDB() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
  })
}

export const usePlayers = defineStore('players', () => {
  const players = ref<Array<any>>([])
  const db = getDb()
  const colRef = collection(db, 'players')

  async function loadFromIndexedDB() {
    const idb = await getIDB()
    const allPlayers = await idb.getAll(STORE_NAME)
    players.value = allPlayers
  }

  async function saveToIndexedDB(player: any) {
    const idb = await getIDB()
    await idb.put(STORE_NAME, player)
  }

  async function removeFromIndexedDB(id: string) {
    const idb = await getIDB()
    await idb.delete(STORE_NAME, id)
  }

  async function fetchPlayers() {
    try {
      const snapshot = await getDocs(colRef)
      const list: any[] = []
      snapshot.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() })
      })
      players.value = list
      // Sync to IndexedDB
      const idb = await getIDB()
      const tx = idb.transaction(STORE_NAME, 'readwrite')
      await tx.objectStore(STORE_NAME).clear()
      for (const p of list) {
        await tx.objectStore(STORE_NAME).put(p)
      }
      await tx.done
    } catch (e) {
      // fallback to IndexedDB
      await loadFromIndexedDB()
    }
  }

  function subscribeRealtime() {
    return onSnapshot(colRef, async (snapshot) => {
      const list: any[] = []
      snapshot.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() })
      })
      players.value = list
      // Sync to IndexedDB
      const idb = await getIDB()
      const tx = idb.transaction(STORE_NAME, 'readwrite')
      await tx.objectStore(STORE_NAME).clear()
      for (const p of list) {
        await tx.objectStore(STORE_NAME).put(p)
      }
      await tx.done
    })
  }

  async function addPlayer(player: { name: string }) {
    const docRef = await addDoc(colRef, player)
    const newPlayer = { id: docRef.id, ...player }
    players.value.push(newPlayer)
    await saveToIndexedDB(newPlayer)
  }

  async function updatePlayer(id: string, data: any) {
    const docRef = doc(db, 'players', id)
    await updateDoc(docRef, data)
    const idx = players.value.findIndex(p => p.id === id)
    if (idx !== -1) {
      players.value[idx] = { ...players.value[idx], ...data }
      await saveToIndexedDB(players.value[idx])
    }
  }

  async function deletePlayer(id: string) {
    const docRef = doc(db, 'players', id)
    await deleteDoc(docRef)
    players.value = players.value.filter(p => p.id !== id)
    await removeFromIndexedDB(id)
  }

  return {
    players,
    fetchPlayers,
    subscribeRealtime,
    addPlayer,
    updatePlayer,
    deletePlayer
  }
})
