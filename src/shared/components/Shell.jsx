import { modules } from '../../features/learning/modules.js'
import { LinkButton } from './UI.jsx'

const roles = { learner: 'Learner', expert: 'Expert', manager: 'Manager', admin: 'Admin' }

export default function Shell({ path, role, setRole, children }) {
  const items = [
    ['/', 'Trang học', '⌂'],
    ...modules.map(module => ['/learn/' + module.id, module.name, module.mark]),
    ['/progress', 'Tiến độ học', '◷'],
  ]
  if (role === 'expert' || role === 'manager') items.push(['/workspace', 'Quản lý nội dung', '▤'])
  if (role === 'admin') items.push(['/accounts', 'Quản lý tài khoản', '▤'])

  return <div className="shell">
    <a href="#content" className="skip-link" onClick={event => {
      event.preventDefault()
      document.getElementById('content').focus()
    }}>Đến nội dung chính</a>
    <aside className="sidebar">
      <a href="#/" className="brand"><span lang="ko">다</span><div>Dami<small>LUYỆN TIẾNG HÀN</small></div></a>
      <nav aria-label="Điều hướng chính">
        {items.map(([url, label, icon]) => {
          const active = path === url || (url !== '/' && path.startsWith(url + '/'))
          return <a key={url} href={'#' + url} aria-current={active ? 'page' : undefined}><span aria-hidden="true">{icon}</span>{label}</a>
        })}
      </nav>
    </aside>
    <div className="shell-body">
      <header className="topbar">
        <span className="eyebrow">KHÔNG GIAN HỌC</span>
        <div className="top-actions">
          {import.meta.env.DEV && <label className="role-select">Vai trò demo
            <select value={role} onChange={event => setRole(event.target.value)}>
              {Object.entries(roles).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </label>}
          <LinkButton to="/login" secondary>Đăng nhập</LinkButton>
          <LinkButton to="/register">Đăng ký</LinkButton>
        </div>
      </header>
      <main id="content" tabIndex={-1} className="content">{children}</main>
    </div>
  </div>
}
