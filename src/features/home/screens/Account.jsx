import { useEffect, useState } from 'react'
import { Page, Panel } from '../../../shared/components/UI.jsx'
import { getBackendHealth } from '../api/healthApi.js'

export default function Account() {
  const [request, setRequest] = useState(0)
  const [health, setHealth] = useState({ state: 'loading' })
  useEffect(() => {
    const controller = new AbortController()
    getBackendHealth(controller.signal)
      .then(() => setHealth({ state: 'ready' }))
      .catch(() => {
        if (!controller.signal.aborted) setHealth({ state: 'error' })
      })
    return () => controller.abort()
  }, [request])
  return <Page title="Tài khoản" description="Màn nền cho đăng nhập và hồ sơ người học.">
    <Panel className="exercise">
      <h2>Đăng nhập</h2>
      <p>Tích hợp xác thực đang chờ API. Bạn có thể mở các bài mẫu từ trang học.</p>
      <h3>Kết nối máy chủ</h3>
      <p role="status">{{
        loading: 'Đang kiểm tra kết nối…',
        ready: 'API kiểm tra kết nối đã phản hồi.',
        error: 'Không kết nối được API. Hãy kiểm tra backend và thử lại.',
      }[health.state]}</p>
      <button className="secondary" disabled={health.state === 'loading'} onClick={() => {
        setHealth({ state: 'loading' })
        setRequest(request + 1)
      }}>Kiểm tra lại</button>
    </Panel>
  </Page>
}
