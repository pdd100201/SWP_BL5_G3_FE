import { useEffect, useState } from 'react'
import { getHangulLetter } from '../../catalog/api/hangulApi.js'
import HangulPracticePage from './HangulPracticePage.jsx'
import { practiceLetters } from '../practiceLetters.js'
import '../../styles/hangul.css'

/**
 * Mở trang luyện một chữ theo code: lấy từ demoLetters hoặc API, xử lý tải/lỗi rồi truyền letters=[current].
 * Với chữ có trong practiceLetters, paths mẫu frontend được ưu tiên hơn paths nhận từ API.
 */
export default function HangulWritingPage({ code, settings, onPracticed, demoLetters, complete, onComplete }) {
  const [letter, setLetter] = useState()
  const [error, setError] = useState(null)
  const [retry, setRetry] = useState(0)
  const demo = demoLetters !== undefined

  /** Tải lại chữ khi code hoặc retry thay đổi; hủy request cũ và không cập nhật state nếu đã bị abort. */
  useEffect(() => {
    if (demo) return
    const controller = new AbortController()
    getHangulLetter(code, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setLetter(data)
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure)
      })
    return () => controller.abort()
  }, [code, demo, retry])

  const source = demo ? demoLetters.find(item => item.id === code || item.text === code) : letter
  const canonical = source && practiceLetters.find(item => item.text === source.text)
  const current = source ? { ...source, paths: canonical?.paths ?? source.paths ?? [] } : source

  return (
    <main className="hangul-page">
      {current ? <HangulPracticePage letters={[current]} settings={settings} onPracticed={onPracticed} complete={complete} onComplete={onComplete} /> : <>
        <a href="/hangul">← Danh mục Hangul</a>
        <h1>Luyện viết Hangul</h1>
        {(demo || letter === null) && <p role="alert">Không tìm thấy chữ Hangul này.</p>}
        {error && <>
          <p role="alert">Không tải được mẫu nét.</p>
          <button type="button" onClick={() => { setError(null); setRetry(value => value + 1) }}>Thử lại</button>
        </>}
        {!demo && !error && letter === undefined && <p role="status">Đang tải mẫu nét…</p>}
      </>}
    </main>
  )
}
