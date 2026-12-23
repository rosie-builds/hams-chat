const DB_NAME = 'hams-media'
const STORE = 'blobs'
const cache = new Map()

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function putMedia(blob) {
  const id = `m_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  const db = await openDB()
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put(blob, id)
    tx.oncomplete = resolve
    tx.onerror = () => reject(tx.error)
  })
  return id
}

export async function getMediaBlob(id) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const req = tx.objectStore(STORE).get(id)
    req.onsuccess = () => resolve(req.result || null)
    req.onerror = () => reject(req.error)
  })
}

export async function mediaURL(id) {
  if (!id) return ''
  if (cache.has(id)) return cache.get(id)
  const blob = await getMediaBlob(id)
  if (!blob) return ''
  const url = URL.createObjectURL(blob)
  cache.set(id, url)
  return url
}
