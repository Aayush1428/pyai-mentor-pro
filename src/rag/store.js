const DB_NAME = 'pyai_notes'

let dbPromise

const openDb = () => {
  dbPromise ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore('documents', { keyPath: 'id' })
      request.result.createObjectStore('chunks', { keyPath: 'id', autoIncrement: true }).createIndex('docId', 'docId')
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => {
      dbPromise = null
      reject(new Error("Your browser didn't allow notes to be stored. Private browsing can cause this."))
    }
  })
  return dbPromise
}

// Runs one transaction, so a document and its passages are saved or removed together
const transact = async (mode, work) => {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['documents', 'chunks'], mode)
    let result
    work(tx, (value) => (result = value))
    tx.oncomplete = () => resolve(result)
    tx.onabort = tx.onerror = () =>
      reject(new Error(tx.error?.name === 'QuotaExceededError' ? 'Your browser storage is full.' : 'Could not save your notes.'))
  })
}

const readAll = (storeName) =>
  transact('readonly', (tx, done) => {
    const request = tx.objectStore(storeName).getAll()
    request.onsuccess = () => done(request.result)
  })

const removeChunks = (tx, docId, onRemoved) => {
  const request = tx.objectStore('chunks').index('docId').openKeyCursor(IDBKeyRange.only(docId))
  request.onsuccess = () => {
    const cursor = request.result
    if (!cursor) return onRemoved?.()
    tx.objectStore('chunks').delete(cursor.primaryKey)
    cursor.continue()
  }
}

export const getDocuments = async () =>
  (await readAll('documents')).sort((a, b) => b.addedAt.localeCompare(a.addedAt))

export const getChunks = () => readAll('chunks')

export const saveDocument = (document, chunks) =>
  transact('readwrite', (tx) => {
    tx.objectStore('documents').put(document)
    // Add only after the old passages are gone, or the cleanup would delete the new ones too
    removeChunks(tx, document.id, () => {
      chunks.forEach((chunk) => tx.objectStore('chunks').add({ ...chunk, docId: document.id, docName: document.name }))
    })
  })

export const deleteDocument = (docId) =>
  transact('readwrite', (tx) => {
    removeChunks(tx, docId)
    tx.objectStore('documents').delete(docId)
  })
