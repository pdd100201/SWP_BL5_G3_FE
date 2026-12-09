import { LinkButton, Panel } from './UI.jsx'
export default function ApiStatus({ error, retry, loading, empty }) {
  if (error) return <Panel><p role="alert">{[401, 403].includes(error.status)
    ? 'Đăng nhập bằng tài khoản học viên để xem nội dung này.' : 'Không tải được dữ liệu. Hãy thử lại.'}</p>
    {[401, 403].includes(error.status) ? <LinkButton to="/login">Đăng nhập</LinkButton> : <button onClick={retry}>Thử lại</button>}</Panel>
  if (loading) return <p role="status">Đang tải…</p>
  if (empty) return <Panel><p>Chưa có nội dung được công bố.</p></Panel>
  return null
}
