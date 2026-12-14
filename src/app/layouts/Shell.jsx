import { useState } from 'react'
import { LinkButton } from '../../shared/ui/UI.jsx'
import { demoRoles } from '../../features/administration/index.js'
import { learningPaths } from '../../shared/lib/learningModules.js'
import { extendedCatalogs } from '../../features/extended-content-management/index.js'

export default function Shell({ path, role, setRole, apiEnabled, signOut, hangulCount, accountCount, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [logoutFailed, setLogoutFailed] = useState(false)
  const [logoutPending, setLogoutPending] = useState(false)
  const studentGroups = [
    { title: '', items: [['/study', 'Trang chính', '⌂'], ['/settings', 'Cài đặt', '⚙']] },
    { title: 'LUYỆN TẬP & THI CỬ', items: [
      [learningPaths.hangul, 'Luyện viết Hangul', '✎'],
      ['/recognize', 'Nhận diện', '◎'],
      [learningPaths.reading, 'Đọc hiểu', '문'],
      ['/pronunciation', 'Luyện phát âm', '♪'],
      [learningPaths.shadowing, 'Shadowing video', '▷'],
      [learningPaths.topik, 'Luyện thi TOPIK', '▣'],
      ['/grammar', 'Ngữ pháp tiếng Hàn', '문'],
    ] },
    { title: 'KHÔNG GIAN & TIẾN ĐỘ', items: [
      ['/study-room', 'Góc học', '☕'],
      ['/journal', 'Nhật ký', '▤'],
      ['/achievements', 'Hành trình', '☆'],
      [null, 'Game Box', '⊞'],
    ] },
    { title: 'TÀI NGUYÊN & CỘNG ĐỒNG', items: [
      ['/library', 'Thư viện', '▥'],
      ['/podcasts', 'Kênh & Podcast', '♫'],
      ['/community-shadowing', 'Shadowing cộng đồng', '♧'],
      ['/tutors', 'Gia sư & Lớp học', '♙'],
      ['/classroom', 'Chế độ lớp học', '⚑'],
      ['/books', 'Sách bản quyền', '▧'],
      ['/blog', 'Blog', '▤'],
    ] },
  ]
  const area = role === 'manager' ? '/manage' : '/admin'
  const extended = id => extendedCatalogs.find(([key]) => key === id)
  const managementGroups = [
    { title: 'HỌC LIỆU', items: [
      [area + '/catalog', role === 'admin' ? 'Quản lý học liệu' : 'Danh mục học liệu', '▥'],
      [area + '/catalog/hangul', 'Ngân hàng chữ', '한'],
      [area + '/catalog/shadowing', 'Video Shadowing', '▷'],
      [area + '/catalog/topik', 'Bộ đề TOPIK', '▣'],
      [area + '/content', 'Nội dung mở rộng', '▦'],
      ...['grammar', 'sounds', 'pronunciation', 'reading'].map(id => [area + '/content/' + id, ...extended(id).slice(1)]),
    ] },
    { title: 'TÀI NGUYÊN', items: ['library', 'books', 'podcasts', 'blog'].map(id => [area + '/content/' + id, ...extended(id).slice(1)]) },
    { title: 'HỆ THỐNG', items: [
      [area + '/content/tutors', ...extended('tutors').slice(1)],
      ...(role === 'admin' ? [['/accounts', 'Quản lý tài khoản', '⚑']] : []),
      ['/settings', 'Cài đặt', '⚙'],
    ] },
  ]
  const groups = role === 'learner' ? studentGroups : managementGroups

  return <div className="shell">
    <a href="#content" className="skip-link" onClick={event => {
      event.preventDefault()
      document.getElementById('content').focus()
    }}>Đến nội dung chính</a>
    {sidebarOpen && <button type="button" className="sidebar-backdrop" aria-label="Đóng điều hướng" onClick={() => setSidebarOpen(false)} />}
    <aside id="main-navigation" className={'sidebar' + (sidebarOpen ? ' is-open' : '')}>
      <a href="#/" className="brand"><span lang="ko">다</span><div>Dami<small>LUYỆN TIẾNG HÀN</small></div></a>
      <nav aria-label="Điều hướng chính">
        {groups.map(group => <div className="sidebar-group" key={group.title}>
          {group.title && <p className="sidebar-heading">{group.title}</p>}
          {group.items.map(([url, label, icon]) => {
            const active = url && (path === url || path.startsWith(url + '/')) && label !== 'Góc học'
              && !group.items.some(([other]) => other?.startsWith(url + '/') && (path === other || path.startsWith(other + '/')))
            return url
              ? <a key={label} href={'#' + url} aria-current={active ? 'page' : undefined} onClick={() => setSidebarOpen(false)}><span aria-hidden="true">{icon}</span>{label}{label === 'Ngân hàng chữ' && Number.isInteger(hangulCount) && <small className="sidebar-count">{hangulCount}</small>}{label === 'Quản lý tài khoản' && accountCount != null && <small className="sidebar-count">{accountCount}</small>}</a>
              : <button key={label} type="button" disabled title="Chưa triển khai" aria-label={label + ' — chưa triển khai'}><span aria-hidden="true">{icon}</span>{label}<small>Sắp có</small></button>
          })}
        </div>)}
      </nav>
      {role !== 'learner' && <a className="sidebar-student-link" href="#/study" onClick={() => setSidebarOpen(false)}>⌂ &nbsp;Xem trang học viên ↗</a>}
    </aside>
    <div className="shell-body">
      <header className="topbar">
        <button type="button" className="mobile-menu-button secondary" aria-expanded={sidebarOpen} aria-controls="main-navigation" onClick={() => setSidebarOpen(previous => !previous)}>☰ <span>Menu</span></button>
        <span className="eyebrow">{role === 'learner' ? 'KHÔNG GIAN HỌC' : 'KHÔNG GIAN ' + demoRoles[role].label.toUpperCase()}</span>
        {path === '/accounts' && <span className="topbar-context">Hệ thống&nbsp; / &nbsp;Quản lý tài khoản</span>}
        <div className="top-actions">
          {import.meta.env.DEV && !apiEnabled && <label className="role-select">Vai trò demo
            <select value={role} onChange={event => setRole(event.target.value)}>
              {Object.entries(demoRoles).map(([key, { label }]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </label>}
          {signOut ? <><LinkButton to="/account" secondary>Tài khoản</LinkButton><button type="button" className="secondary" disabled={logoutPending} onClick={async () => {
            if (logoutPending) return
            setLogoutPending(true)
            setLogoutFailed(false)
            try { await signOut() } catch { setLogoutFailed(true) }
            finally { setLogoutPending(false) }
          }}>{logoutPending ? 'Đang đăng xuất…' : 'Đăng xuất'}</button></> : <>
            <LinkButton to="/login" secondary>Đăng nhập</LinkButton>
            <LinkButton to="/register">Đăng ký</LinkButton>
          </>}
        </div>
      </header>
      <main id="content" tabIndex={-1} className="content">
        {logoutFailed && <p role="alert">Không đăng xuất được. Hãy thử lại.</p>}
        {children}
      </main>
    </div>
  </div>
}
