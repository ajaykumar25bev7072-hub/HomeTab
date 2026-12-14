import { useCallback, useEffect, useState } from 'react'

/**
 * HomeTab persistence helpers.
 *
 * Every setting is stored as a JSON string under a plain key so the data stays
 * easy to inspect in DevTools today and easy to migrate to `chrome.storage`
 * later (swap the two functions below and everything else keeps working).
 */

/** Name of the in-page event that keeps every useLocalStorage copy in sync. */
const SETTING_EVENT = 'hometab:setting-change'

/** Reads a setting from localStorage, falling back to `defaultValue`. */
export function getSetting(key, defaultValue = null) {
  if (typeof window === 'undefined' || !window.localStorage) return defaultValue

  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return defaultValue
    return JSON.parse(raw)
  } catch (error) {
    console.warn(`[HomeTab] Unable to read "${key}" from localStorage.`, error)
    return defaultValue
  }
}

/** Writes a setting to localStorage as a JSON string. Returns the value written. */
export function setSetting(key, value) {
  if (typeof window === 'undefined' || !window.localStorage) return value

  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.warn(`[HomeTab] Unable to save "${key}" to localStorage.`, error)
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
    window.dispatchEvent(new CustomEvent(SETTING_EVENT, { detail: { key, value } }))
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
