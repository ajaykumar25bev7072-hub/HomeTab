import { useCallback, useEffect, useState } from 'react'

/**
 * HomeTab persistence helpers.
 *
 * Every setting is stored as a JSON string under a plain key so the data stays
 * easy to inspect in DevTools today and easy to migrate to `chrome.storage`
 * later (swap the two functions below and everything else keeps working).
 *
 * Storage access is always guarded: blocked storage and corrupted JSON fall
 * back to the default value and never crash the component tree.
 */

/** Name of the in-page event that keeps every useLocalStorage copy in sync. */
const SETTING_EVENT = 'hometab:setting-change'

/** Returns localStorage, or null when the browser blocks access to it. */
function getStorage() {
  if (typeof window === 'undefined') return null

  try {
    return window.localStorage ?? null
  } catch {
    return null
  }
}

/** Reads a setting from localStorage, falling back to `defaultValue`. */
export function getSetting(key, defaultValue = null) {
  const storage = getStorage()
  if (!storage) return defaultValue

  try {
    const raw = storage.getItem(key)
    if (raw === null) return defaultValue
    return JSON.parse(raw)
  } catch {
    // Corrupted JSON or a blocked storage read: use the default value.
    return defaultValue
  }
}

/** Writes a setting to localStorage as a JSON string. Returns the value written. */
export function setSetting(key, value) {
  const storage = getStorage()
  if (!storage) return value

  try {
    storage.setItem(key, JSON.stringify(value))
  } catch {
    // Quota errors or private mode can block writes. The UI keeps its state.
  }

  return value
}

/**
 * React-friendly wrapper around getSetting/setSetting.
 * Behaves like useState, but the value survives page reloads and every
 * component that uses the same key stays in step (the settings panel edits the
 * same lists the page shows).
 */
export function useLocalStorage(key, defaultValue = null) {
  const [value, setValue] = useState(() => getSetting(key, defaultValue))

  // Write only when the stored text really differs, so sync events stop here.
  useEffect(() => {
    const raw = JSON.stringify(value)
    const stored = JSON.stringify(getSetting(key, null))
    if (raw === stored) return

    setSetting(key, value)
    try {
      window.dispatchEvent(new CustomEvent(SETTING_EVENT, { detail: { key, value } }))
    } catch {
      // A missing window must not break the write.
    }
  }, [key, value])

  // Adopt changes written by other components using the same key.
  useEffect(() => {
    const onSettingChange = (event) => {
      if (event.detail?.key !== key) return
      setValue(event.detail.value)
    }

    window.addEventListener(SETTING_EVENT, onSettingChange)
    return () => window.removeEventListener(SETTING_EVENT, onSettingChange)
  }, [key])

  const update = useCallback((next) => {
    setValue((previous) => (typeof next === 'function' ? next(previous) : next))
  }, [])

  return [value, update]
}

export default useLocalStorage
