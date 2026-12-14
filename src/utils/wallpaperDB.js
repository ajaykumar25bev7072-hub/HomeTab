/**
 * Native IndexedDB storage for the uploaded wallpaper.
 *
 * The database holds one object store, `wallpapers`. The current wallpaper is
 * always stored under the fixed key `current`, so there is never more than one
 * saved image and no cleanup index is needed.
 *
 * Every operation resolves to null/false on failure instead of throwing, so
 * callers can ignore errors safely (for example in private browsing windows
 * where IndexedDB is blocked).
 */

const DB_NAME = 'HomeTabDB'
const DB_VERSION = 1
const STORE_NAME = 'wallpapers'
const CURRENT_KEY = 'current'

/** Opens (and creates on first use) the HomeTabDB database. */
function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available'))
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Unable to open HomeTabDB'))
  })
}

/** Runs one transaction against the wallpapers store. */
async function withStore(mode, run) {
  const db = await openDB()

  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, mode)
      const store = transaction.objectStore(STORE_NAME)
      let result = null

      transaction.oncomplete = () => resolve(result)
      transaction.onerror = () => reject(transaction.error ?? new Error('Wallpaper transaction failed'))
      transaction.onabort = () => reject(transaction.error ?? new Error('Wallpaper transaction aborted'))

      try {
        run(store, (value) => {
          result = value
        })
      } catch (error) {
        reject(error)
      }
    })
  } finally {
    db.close()
  }
}

/**
 * Saves (or replaces) the current wallpaper blob.
 * @param {Blob} blob
 * @returns {Promise<boolean>} true on success
 */
export async function saveWallpaper(blob) {
  try {
    if (!(blob instanceof Blob)) return false

    await withStore('readwrite', (store) => {
      store.put(blob, CURRENT_KEY)
    })
    return true
  } catch {
    return false
  }
}

/**
 * Reads the current wallpaper blob.
 * @returns {Promise<Blob | null>}
 */
export async function getWallpaper() {
  try {
    return await withStore('readonly', (store, setResult) => {
      const request = store.get(CURRENT_KEY)
      request.onsuccess = () => {
        setResult(request.result instanceof Blob ? request.result : null)
      }
    })
  } catch {
    return null
  }
}

/**
 * Deletes the current wallpaper blob.
 * @returns {Promise<boolean>} true on success
 */
export async function deleteWallpaper() {
  try {
    await withStore('readwrite', (store) => {
      store.delete(CURRENT_KEY)
    })
    return true
  } catch {
    return false
  }
}
