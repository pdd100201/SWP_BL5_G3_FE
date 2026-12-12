import { useEffect, useState } from 'react'
import { defaultSettings, normalizeSettings } from '../settings.js'

const key = 'dami:settings:v1'

export function useSettings() {
  const [settings, setSettings] = useState(() => {
    try {
      return normalizeSettings(JSON.parse(localStorage.getItem(key)))
    } catch {
      return defaultSettings
    }
  })
  const [storageError, setStorageError] = useState(false)

  function save(changes) {
    const next = normalizeSettings({ ...settings, ...changes })
    setSettings(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }

  const { theme, fontSize, reducedMotion, ambient } = settings
  useEffect(() => {
    const root = document.documentElement
    function applyTheme() {
      const hour = new Date().getHours()
      root.dataset.damiTheme = theme === 'auto' ? (hour < 12 ? 'paper' : hour < 18 ? 'mint' : 'lavender') : theme
    }
    applyTheme()
    root.dataset.damiFont = fontSize
    root.toggleAttribute('data-dami-reduce-motion', reducedMotion)
    root.toggleAttribute('data-dami-ambient', ambient)
    if (theme === 'auto') {
      const timer = window.setInterval(applyTheme, 60000)
      return () => window.clearInterval(timer)
    }
  }, [theme, fontSize, reducedMotion, ambient])

  return [settings, save, storageError]
}
