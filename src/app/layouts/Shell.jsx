import { useEffect, useState } from 'react'
import { accountRequest } from '../../shared/api/accountRequest.js'
import { useLandingLanguage } from '../../features/language-settings/index.js'
import { LinkButton } from '../../shared/ui/UI.jsx'
import { demoRoles } from '../../features/administration/index.js'
import { learningPaths } from '../../shared/lib/learningModules.js'
import { extendedCatalogs } from '../../features/extended-content-management/index.js'
import '../styles/management-typography.css'

export default function Shell({ path, role, setRole, apiEnabled, signOut, hangulCount, accountCount, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [logoutFailed, setLogoutFailed] = useState(false)
  const [logoutPending, setLogoutPending] = useState(false)
  const [language, changeLanguage] = useLandingLanguage()
  const [profile, setProfile] = useState(null)
  const signedIn = Boolean(signOut)
  useEffect(() => {
    let active = true
    if (!signedIn) { setProfile(null); return }
    accountRequest('/me').then(value => { if (active) setProfile(value) }).catch(() => {})
    return () => { active = false }
  }, [signedIn, path])
  const name = profile?.displayName || profile?.email || ''
  const initials = name.trim().split(/\s+/).filter(Boolean).slice(-2).map(word => Array.from(word)[0]).join('').toUpperCase()
  const english = {
    'Trang chính': 'Home', 'Cài đặt': 'Settings', 'LUYỆN TẬP & THI CỬ': 'PRACTICE & EXAMS',
    'Luyện viết Hangul': 'Hangul writing', 'Nhận diện': 'Recognition', 'Đọc hiểu': 'Reading',
    'Luyện phát âm': 'Pronunciation', 'Shadowing video': 'Video shadowing', 'Luyện thi TOPIK': 'TOPIK practice',
    'Ngữ pháp tiếng Hàn': 'Korean grammar', 'KHÔNG GIAN & TIẾN ĐỘ': 'SPACE & PROGRESS',
    'Góc học': 'Study room', 'Nhật ký': 'Journal', 'Hành trình': 'Achievements',
    'TÀI NGUYÊN & CỘNG ĐỒNG': 'RESOURCES & COMMUNITY', 'Thư viện': 'Library',
    'Kênh & Podcast': 'Channels & podcasts', 'Shadowing cộng đồng': 'Community shadowing',
    'Gia sư & Lớp học': 'Tutors & classes', 'Chế độ lớp học': 'Classroom', 'Sách bản quyền': 'Books',
    'Danh mục học liệu': 'Learning catalog', 'Quản lý học liệu': 'Content management',
    'Ngân hàng chữ': 'Character bank', 'Bộ đề TOPIK': 'TOPIK tests', 'Nội dung mở rộng': 'More content',
    'Quản lý tài khoản': 'Account management', 'Xem trang học': 'Learning space',
    'Ngữ pháp': 'Grammar', 'Bảng âm': 'Sound chart', 'Bài phát âm': 'Pronunciation lessons',
    'Bài đọc hiểu': 'Reading lessons', 'Sách': 'Books', 'Gia sư': 'Tutors',
    'HỌC LIỆU': 'LEARNING CONTENT', 'TÀI NGUYÊN': 'RESOURCES', 'HỆ THỐNG': 'SYSTEM',
    'Câu hỏi nhận diện': 'Recognition questions', 'Xem trang học viên': 'View learner screen',
    'Hệ thống': 'System', 'Đến nội dung chính': 'Skip to main content',
    'Đóng điều hướng': 'Close navigation', 'Điều hướng chính': 'Main navigation',
    'Chưa triển khai': 'Coming soon', 'Sắp có': 'Coming soon',
    'Vai trò demo': 'Demo role', 'Không đăng xuất được. Hãy thử lại.': 'Could not sign out. Please try again.',
  }
  const t = text => language === 'en' ? english[text] ?? text : text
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
      [area + '/catalog/recognition', 'Câu hỏi nhận diện', '◉'],
      [area + '/catalog/shadowing', 'Video Shadowing', '▷'],
      [area + '/catalog/topik', 'Bộ đề TOPIK', '▣'],
      [area + '/content', 'Nội dung mở rộng', '▦'],
    ] },
    { title: 'TÀI NGUYÊN', items: ['library', 'books', 'podcasts', 'blog'].map(id => [area + '/content/' + id, ...extended(id).slice(1)]) },
    { title: 'HỆ THỐNG', items: [
      [area + '/content/tutors', ...extended('tutors').slice(1)],
      ...(role === 'admin' ? [['/accounts', 'Quản lý tài khoản', '⚑']] : []),
      ['/settings', 'Cài đặt', '⚙'],
    ] },
  ]
  const groups = role === 'learner' ? studentGroups : managementGroups

  return <div className={'shell' + (role !== 'learner' ? ' shell-management' : '')}>
    <a href="#content" className="skip-link" onClick={event => {
      event.preventDefault()
      document.getElementById('content').focus()
    }}>{t('Đến nội dung chính')}</a>
    {sidebarOpen && <button type="button" className="sidebar-backdrop" aria-label={t('Đóng điều hướng')} onClick={() => setSidebarOpen(false)} />}
    <aside id="main-navigation" className={'sidebar' + (sidebarOpen ? ' is-open' : '')}>
      <a href="#/" className="brand"><span lang="ko">다</span><div>Dami<small>{language === 'vi' ? 'LUYỆN TIẾNG HÀN' : 'LEARN KOREAN'}</small></div></a>
      <nav aria-label={t('Điều hướng chính')}>
        {groups.map(group => <div className="sidebar-group" key={group.title}>
          {group.title && <p className="sidebar-heading">{t(group.title)}</p>}
          {group.items.map(([url, label, icon]) => {
            if (role !== 'learner' && url === area + '/content') return <details className="sidebar-content-dropdown" key={path + label}
              open={path === url || ['grammar', 'sounds', 'pronunciation', 'reading'].some(id => path === url + '/' + id)}>
              <summary><span aria-hidden="true">{icon}</span>{t(label)}<span className="sidebar-dropdown-chevron" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></span></summary>
              <div className="sidebar-content-submenu">
                {['grammar', 'sounds', 'pronunciation', 'reading'].map(id => {
                  const [, childLabel, childIcon] = extended(id)
                  const target = url + '/' + id
                  return <a key={id} href={'#' + target} aria-current={path === target ? 'page' : undefined}
                    onClick={() => setSidebarOpen(false)}><span aria-hidden="true">{childIcon}</span>{t(childLabel)}</a>
                })}
              </div>
            </details>
            const active = url && (path === url || path.startsWith(url + '/')) && label !== 'Góc học'
              && !group.items.some(([other]) => other?.startsWith(url + '/') && (path === other || path.startsWith(other + '/')))
            return url
              ? <a key={label} href={'#' + url} aria-current={active ? 'page' : undefined} onClick={() => setSidebarOpen(false)}><span aria-hidden="true">{icon}</span>{t(label)}{label === 'Ngân hàng chữ' && Number.isInteger(hangulCount) && <small className="sidebar-count">{hangulCount}</small>}{label === 'Quản lý tài khoản' && accountCount != null && <small className="sidebar-count">{accountCount}</small>}</a>
              : <button key={label} type="button" disabled title={t('Chưa triển khai')} aria-label={t(label) + ' — ' + t('Chưa triển khai')}><span aria-hidden="true">{icon}</span>{t(label)}<small>{t('Sắp có')}</small></button>
          })}
        </div>)}
      </nav>
      {role !== 'learner' && <a className="sidebar-student-link" href="#/study" onClick={() => setSidebarOpen(false)}>⌂ &nbsp;{t('Xem trang học viên')} ↗</a>}
    </aside>
    <div className="shell-body">
      <header className="topbar">
        <button type="button" className="mobile-menu-button secondary" aria-expanded={sidebarOpen} aria-controls="main-navigation" onClick={() => setSidebarOpen(previous => !previous)}>☰ <span>Menu</span></button>
        <span className="eyebrow">{language === 'en' ? (role === 'learner' ? 'LEARNING SPACE' : role.toUpperCase() + ' WORKSPACE') : role === 'learner' ? 'KHÔNG GIAN HỌC' : 'KHÔNG GIAN ' + demoRoles[role].label.toUpperCase()}</span>
        {path === '/accounts' && <span className="topbar-context">{t('Hệ thống')}&nbsp; / &nbsp;{t('Quản lý tài khoản')}</span>}
        <div className="top-actions">
          <div className="workspace-languages" role="group" aria-label="Language">
            {['vi', 'en'].map(value => <button type="button" key={value} aria-pressed={language === value} onClick={() => changeLanguage(value)}>{value.toUpperCase()}</button>)}
          </div>
          {import.meta.env.DEV && !apiEnabled && <label className="role-select">{t('Vai trò demo')}
            <select value={role} onChange={event => setRole(event.target.value)}>
              {Object.entries(demoRoles).map(([key, { label }]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </label>}
          {signOut ? <><a href="#/account" className="workspace-profile" aria-label={language === 'vi' ? 'Mở hồ sơ cá nhân' : 'Open profile'}><span className="workspace-avatar" aria-hidden="true">{initials || '…'}</span><span className="workspace-profile-name">{name || (language === 'vi' ? 'Đang tải hồ sơ…' : 'Loading profile…')}</span></a><button type="button" className="secondary" disabled={logoutPending} onClick={async () => {
            if (logoutPending) return
            setLogoutPending(true)
            setLogoutFailed(false)
            try { await signOut() } catch { setLogoutFailed(true) }
            finally { setLogoutPending(false) }
          }}>{logoutPending ? (language === 'vi' ? 'Đang đăng xuất…' : 'Signing out…') : (language === 'vi' ? 'Đăng xuất' : 'Sign out')}</button></> : <>
            <LinkButton to="/login" secondary>{language === 'vi' ? 'Đăng nhập' : 'Log in'}</LinkButton>
            <LinkButton to="/register">{language === 'vi' ? 'Đăng ký' : 'Sign up'}</LinkButton>
          </>}
        </div>
      </header>
      <main id="content" tabIndex={-1} className="content">
        {logoutFailed && <p role="alert">{t('Không đăng xuất được. Hãy thử lại.')}</p>}
        {children}
      </main>
    </div>
  </div>
}
