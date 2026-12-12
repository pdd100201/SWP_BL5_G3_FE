import { useEffect, useState } from 'react'
import { getHangulPage } from '../api/hangulApi.js'
import '../../styles/hangul.css'

export default function HangulListPage() {
  const [page, setPage] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getHangulPage(page, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    return () => controller.abort()
  }, [page])

  function goToPage(nextPage) {
    setError(false)
    setResult(null)
    setPage(nextPage)
  }

  return (
    <main className="hangul-page">
      <a href="/">Trang chủ</a>
      <h1>Danh mục Hangul</h1>
      {error && <p role="alert">Không tải được danh mục Hangul.</p>}
      {!error && !result && <p role="status">Đang tải danh mục…</p>}
      {result?.items.length === 0 && <p>Chưa có mục Hangul.</p>}
      {result?.items.length > 0 && (
        <ul className="hangul-list">
          {result.items.map(({ code, text }) => (
            <li key={code}>
              <a href={`/hangul/${encodeURIComponent(code)}/writing`} lang="ko">{text}</a>
            </li>
          ))}
        </ul>
      )}
      {(page > 0 || result?.hasNext) && (
        <nav aria-label="Phân trang Hangul" className="hangul-pagination">
          <button type="button" disabled={page === 0} onClick={() => goToPage(page - 1)}>
            Trang trước
          </button>
          <span>Trang {page + 1}</span>
          <button type="button" disabled={!result?.hasNext} onClick={() => goToPage(page + 1)}>
            Trang sau
          </button>
        </nav>
      )}
    </main>
  )
}
