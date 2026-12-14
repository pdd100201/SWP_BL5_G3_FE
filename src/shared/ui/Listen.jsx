import { useState } from 'react'

export default function Listen({ phrase, label = 'Nghe mẫu', onStart, rate = 1 }) {
  const [notice, setNotice] = useState('')
  function speak() {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setNotice('Thiết bị này chưa hỗ trợ đọc mẫu.')
      return
    }
    const voice = speechSynthesis.getVoices().find(item => item.lang.startsWith('ko'))
    if (!voice) {
      setNotice('Chưa tìm thấy giọng tiếng Hàn trên thiết bị.')
      return
    }
    speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(phrase)
    utterance.voice = voice
    utterance.lang = 'ko-KR'
    utterance.rate = rate
    utterance.onstart = onStart ?? null
    utterance.onerror = event => {
      if (event.error !== 'interrupted' && event.error !== 'canceled') setNotice('Không thể phát âm thanh. Hãy thử lại.')
    }
    setNotice('')
    speechSynthesis.speak(utterance)
  }
  return <div><button type="button" className="secondary" onClick={speak}>{label}</button>{notice && <p role="status">{notice}</p>}</div>
}
