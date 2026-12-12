import { useEffect, useState } from 'react'
import { getHangulStrokes } from '../../catalog/api/hangulApi.js'
import StrokeCanvas from '../components/StrokeCanvas.jsx'
import '../../styles/hangul.css'

export default function HangulWritingPage({ code, settings, onPracticed }) {
  const [template, setTemplate] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getHangulStrokes(code, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setTemplate(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    return () => controller.abort()
  }, [code])

  return (
    <main className="hangul-page">
      <a href="/hangul">Danh mục Hangul</a>
      <h1>Luyện viết Hangul</h1>
      {error && <p role="alert">Không tải được mẫu nét của mục này.</p>}
      {!error && !template && <p role="status">Đang tải mẫu nét…</p>}
      {template && <StrokeCanvas template={template} settings={settings} onPracticed={() => onPracticed(code)} />}
    </main>
  )
}
