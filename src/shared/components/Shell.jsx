import { LinkButton } from './UI.jsx'

const roles = { learner: 'Learner', expert: 'Expert', manager: 'Manager', admin: 'Admin' }

export default function Shell({ path, role, setRole, children }) {
  const groups = [
    { title: '', items: [['/study', 'Trang chính', '⌂']] },
    { title: 'LUYỆN TẬP & THI CỬ', items: [
      ['/practise', 'Luyện viết Hangul', '✎'],
      ['/recognize', 'Nhận diện', '◎'],
      ['/pronunciation', 'Luyện phát âm', '♪'],
      ['/learn/shadowing', 'Shadowing video', '▷'],
      ['/learn/topik', 'Luyện thi TOPIK', '▣'],
      ['/grammar', 'Ngữ pháp tiếng Hàn', '문'],
    ] },
    { title: 'KHÔNG GIAN & TIẾN ĐỘ', items: [
      ['/study-room', 'Góc học', '☕'],
      ['/journal', 'Nhật ký', '▤'],
      ['/achievements', 'Hành trình', '☆'],
      [null, 'Game Box', '⊞'],
    ] },
    { title: 'TÀI NGUYÊN & CỘNG ĐỒNG', items: [
      [null, 'Thư viện', '▥'],
      [null, 'Kênh & Podcast', '♫'],
      [null, 'Shadowing cộng đồng', '♧'],
      [null, 'Gia sư & Lớp học', '♙'],
      [null, 'Chế độ lớp học', '⚑'],
      [null, 'Sách bản quyền', '▧'],
    ] },
  ]
  if (role === 'expert' || role === 'manager') groups.push({ title: 'QUẢN LÝ', items: [['/workspace', 'Quản lý nội dung', '▤']] })
  if (role === 'admin') groups.push({ title: 'QUẢN TRỊ', items: [['/accounts', 'Quản lý tài khoản', '▤']] })

  return <div className="shell">
    <a href="#content" className="skip-link" onClick={event => {
      event.preventDefault()
      document.getElementById('content').focus()
    }}>Đến nội dung chính</a>
    <aside className="sidebar">
      <a href="#/" className="brand"><span lang="ko">다</span><div>Dami<small>LUYỆN TIẾNG HÀN</small></div></a>
      <nav aria-label="Điều hướng chính">
        {groups.map(group => <div className="sidebar-group" key={group.title}>
          {group.title && <p className="sidebar-heading">{group.title}</p>}
          {group.items.map(([url, label, icon]) => {
            const active = url && (path === url || path.startsWith(url + '/')) && label !== 'Góc học'
            return url
              ? <a key={label} href={'#' + url} aria-current={active ? 'page' : undefined}><span aria-hidden="true">{icon}</span>{label}</a>
              : <button key={label} type="button" disabled title="Chưa triển khai" aria-label={label + ' — chưa triển khai'}><span aria-hidden="true">{icon}</span>{label}<small>Sắp có</small></button>
          })}
        </div>)}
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
