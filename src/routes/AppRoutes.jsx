import HangulListPage from '../features/hangul/screens/HangulListPage.jsx'
import HangulWritingPage from '../features/hangul/screens/HangulWritingPage.jsx'
import HomePage from '../features/home/screens/HomePage.jsx'

export default function AppRoutes() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const writing = /^\/hangul\/([A-Za-z0-9_-]+)\/writing$/.exec(path)

  if (path === '/') return <HomePage />
  if (path === '/hangul') return <HangulListPage />
  if (writing) return <HangulWritingPage code={writing[1]} />

  return (
    <main>
      <h1>Không tìm thấy trang</h1>
      <a href="/">Về trang chủ</a>
    </main>
  )
}
