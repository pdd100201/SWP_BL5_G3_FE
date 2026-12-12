import { useState } from 'react'

export function useLandingLanguage() {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem('dami:language') === 'en' ? 'en' : 'vi' } catch { return 'vi' }
  })
  function changeLanguage(value) {
    setLanguage(value)
    try { localStorage.setItem('dami:language', value) } catch { /* Preference remains active for this page. */ }
  }
  return [language, changeLanguage]
}
