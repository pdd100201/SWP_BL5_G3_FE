import { useEffect, useState } from 'react'

const LANGUAGE_EVENT = 'dami:language-changed'

export function useLandingLanguage() {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem('dami:language') === 'en' ? 'en' : 'vi' } catch { return 'vi' }
  })
  useEffect(() => {
    function onLanguageChanged(event) {
      if (event.detail === 'vi' || event.detail === 'en') setLanguage(event.detail)
    }
    window.addEventListener(LANGUAGE_EVENT, onLanguageChanged)
    return () => window.removeEventListener(LANGUAGE_EVENT, onLanguageChanged)
  }, [])
  function changeLanguage(value) {
    setLanguage(value)
    try { localStorage.setItem('dami:language', value) } catch { /* Preference remains active for this page. */ }
    window.dispatchEvent(new CustomEvent(LANGUAGE_EVENT, { detail: value }))
  }
  return [language, changeLanguage]
}
