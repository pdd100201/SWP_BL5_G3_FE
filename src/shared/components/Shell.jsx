import { useState } from 'react'
import { LinkButton } from './UI.jsx'
import { demoRoles } from '../services/demoRoles.js'
import { learningPaths } from '../../features/learning/modules.js'

export default function Shell({ path, role, setRole, managedModuleIds = [], apiEnabled, signOut, children }) {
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
      [null, 'Chế độ lớp học', '⚑'],
      ['/books', 'Sách bản quyền', '▧'],
      ['/blog', 'Blog', '▤'],
    ] },
  ]
  const managementItems = {
    expert: [['/workspace', 'Nội dung của tôi', '✎']],
    manager: [
      ...(!apiEnabled ? [['/review', 'Kiểm duyệt nội dung', '▤']] : []),
      ['/manage/catalog', 'Danh mục học liệu', '▥'],
      ...[
        ['hangul', 'Ngân hàng chữ', '한'],
        ['shadowing', 'Video Shadowing', '▷'],
        ['topik', 'Bộ đề TOPIK', '▣'],
      ].filter(([id]) => managedModuleIds.includes(id)).map(([id, label, icon]) => ['/manage/catalog/' + id, label, icon]),
    ],
    admin: [['/accounts', apiEnabled ? 'Phân quyền học liệu' : 'Tài khoản & phân quyền', '⚑'], ['/admin/catalog', 'Tổng quan học liệu', '▥']],
  }
  const groups = role === 'learner' ? studentGroups : [
    { title: demoRoles[role].label.toUpperCase(), items: managementItems[role] },
    { title: '', items: [['/study', 'Xem trang học', '⌂'], ['/settings', 'Cài đặt', '⚙']] },
  ]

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
              && !group.items.some(([other]) => other?.startsWith(url + '/') && (path === other || path.startsWith(other + '/')))
            return url
              ? <a key={label} href={'#' + url} aria-current={active ? 'page' : undefined}><span aria-hidden="true">{icon}</span>{label}</a>
              : <button key={label} type="button" disabled title="Chưa triển khai" aria-label={label + ' — chưa triển khai'}><span aria-hidden="true">{icon}</span>{label}<small>Sắp có</small></button>
          })}
        </div>)}
      </nav>
    </aside>
    <div className="shell-body">
      <header className="topbar">
        <span className="eyebrow">{role === 'learner' ? 'KHÔNG GIAN HỌC' : 'KHÔNG GIAN ' + demoRoles[role].label.toUpperCase()}</span>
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
