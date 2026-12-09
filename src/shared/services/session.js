import { useState } from 'react'

export function useDemoSession(key, fallback) {
  const storageKey = 'dami:foundation:v1:' + key
  const [value, setValue] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey))
      return saved ?? fallback
    } catch {
      return fallback
    }
  })
  const [storageError, setStorageError] = useState(false)

  function save(next) {
    setValue(next)
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }

  return [value, save, storageError]
}
