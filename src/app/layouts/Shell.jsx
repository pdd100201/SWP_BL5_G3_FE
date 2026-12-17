import { useEffect, useState } from 'react'
import { accountRequest } from '../../shared/api/accountRequest.js'
import { useLandingLanguage, useText } from '../../features/language-settings/index.js'
import { LinkButton } from '../../shared/ui/UI.jsx'
import { demoRoles } from '../../features/administration/index.js'
import { learningPaths } from '../../shared/lib/learningModules.js'
import { extendedCatalogs } from '../../features/extended-content-management/index.js'
import '../styles/management-typography.css'

export default function Shell({ path, role, setRole, apiEnabled, signOut, hangulCount, accountCount, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [logoutFailed, setLogoutFailed] = useState(false)
  const [logoutPending, setLogoutPending] = useState(false)
  const [language, changeLanguage] = useLandingLanguage()
  const [profile, setProfile] = useState(null)
  const [learningSummary, setLearningSummary] = useState(null)
  const signedIn = Boolean(signOut)
  useEffect(() => {
    let active = true
    // XP/streak summary belongs to the learner area. Requesting it from
    // manager/admin pages can return 403, which emits session-changed and
    // causes the management shell to reload repeatedly.
    if (!signedIn) { setProfile(null); setLearningSummary(null); return }
    accountRequest('/me').then(value => { if (active) setProfile(value) }).catch(() => {})
    if (role === 'learner') {
      accountRequest('/achievements/me/summary').then(value => { if (active) setLearningSummary(value) }).catch(() => {})
    } else setLearningSummary(null)
    return () => { active = false }
  }, [signedIn, role, path])
  useEffect(() => {
    if (!notificationsOpen) return undefined
    const closeOnEscape = event => { if (event.key === 'Escape') setNotificationsOpen(false) }
    const closeOnOutsideClick = event => { if (!event.target.closest('.notification-wrap')) setNotificationsOpen(false) }
    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('click', closeOnOutsideClick)
    return () => { document.removeEventListener('keydown', closeOnEscape); document.removeEventListener('click', closeOnOutsideClick) }
  }, [notificationsOpen])
  const name = profile?.displayName || profile?.email || ''
  const initials = name.trim().split(/\s+/).filter(Boolean).slice(-2).map(word => Array.from(word)[0]).join('').toUpperCase()
  const t = useText(language)
  const studentGroups = [
    { title: '', items: [['/study', 'Trang chính', '⌂']] },
    { title: 'LUYỆN TẬP & THI CỬ', items: [
      ['/hangul', 'Bảng chữ cái', '한'],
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
      ['/game-box', 'Game Box', '⊞'],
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
    { title: 'HỆ THỐNG', items: [['/settings', 'Cài đặt', '⚙']] },
  ]
  const area = role === 'manager' ? '/manage' : '/admin'
  const extended = id => extendedCatalogs.find(([key]) => key === id)
  const managementGroups = [
    ...(role === 'manager' ? [{ title: 'HỌC LIỆU', items: [
      ['/manage/catalog', 'Danh mục học liệu', '▥'],
      ['/manage/catalog/hangul', 'Bảng chữ cái Hangul', '한'],
      ['/manage/catalog/recognition', 'Câu hỏi nhận diện', '◉'],
      ['/manage/catalog/shadowing', 'Video Shadowing', '▷'],
      ['/manage/catalog/topik', 'Bộ đề TOPIK', '▣'],
      ['/manage/content/pronunciation', 'Lộ trình phát âm', '♫'],
      ['/manage/content/sounds', 'Bảng âm Hangul', '♪'],
      ['/manage/content', 'Nội dung mở rộng', '▦'],
    ] }] : []),
    ...(role === 'admin' ? [{ title: 'TÀI NGUYÊN', items: [
      ...['library', 'books', 'podcasts', 'blog'].map(id => [area + '/content/' + id, ...extended(id).slice(1)]),
      [area + '/community-shadowing', 'Shadowing cộng đồng', '♧'],
      [area + '/content/tutors', 'Duyệt yêu cầu gia sư', '♙'],
      [area + '/classroom', 'Quản lý chế độ lớp học', '⚑'],
      [area + '/rewards', language === 'en' ? 'Collection management' : 'Quản lý bộ sưu tập', '▧'],
      ['/admin/game-box', 'Quản lý Game Box', '⊞'],
    ] }] : []),
    { title: 'HỆ THỐNG', items: [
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
            if (role === 'admin' && url === '/admin/game-box') return <details className="sidebar-content-dropdown" key={path + label}
              open={path === url || path.startsWith(url + '/')}>
              <summary><span aria-hidden="true">{icon}</span>{t(label)}<span className="sidebar-dropdown-chevron" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></span></summary>
              <div className="sidebar-content-submenu">
                {[['word_match', 'Dọn Bàn Từ Vựng'], ['hangul_block', 'Lắp Khối Hangul'], ['audio_snap', 'Bắt Đúng Âm Tiết'], ['sentence_domino', 'Xếp Gạch Câu Ngắn']].map(([id, childLabel]) => { const target = url + '/' + id; return <a key={id} href={'#' + target} aria-current={path === target ? 'page' : undefined} onClick={() => setSidebarOpen(false)}><span aria-hidden="true">⊞</span>{t(childLabel)}</a> })}
              </div>
            </details>
            if (role !== 'learner' && url === area + '/catalog/recognition') return <details className="sidebar-content-dropdown" key={path + label}
              open={path === url || path.startsWith(url + '/')}>
              <summary><span aria-hidden="true">{icon}</span>{t(label)}<span className="sidebar-dropdown-chevron" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></span></summary>
              <div className="sidebar-content-submenu">
                {[['meaning', 'Nhìn chữ → chọn nghĩa', 'Look → choose meaning'], ['listening', 'Nghe → chọn chữ', 'Listen → choose character']].map(([id, vi, english]) => <a key={id} href={'#' + url + '/' + id} aria-current={path === url + '/' + id ? 'page' : undefined} onClick={() => setSidebarOpen(false)}>{language === 'en' ? english : vi}</a>)}
              </div>
            </details>
            if (role !== 'learner' && url === area + '/content') return <details className="sidebar-content-dropdown" key={path + label}
              open={path === url || ['grammar', 'reading'].some(id => path === url + '/' + id)}>
              <summary><span aria-hidden="true">{icon}</span>{t(label)}<span className="sidebar-dropdown-chevron" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></span></summary>
              <div className="sidebar-content-submenu">
                {['grammar', 'reading'].map(id => {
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
              ? <a key={label} href={'#' + url} aria-current={active ? 'page' : undefined} onClick={() => setSidebarOpen(false)}><span aria-hidden="true">{icon}</span>{t(label)}{label === 'Quản lý tài khoản' && accountCount != null && <small className="sidebar-count">{accountCount}</small>}</a>
              : <button key={label} type="button" disabled title={t('Chưa triển khai')} aria-label={t(label) + ' — ' + t('Chưa triển khai')}><span aria-hidden="true">{icon}</span>{t(label)}<small>{t('Sắp có')}</small></button>
          })}
        </div>)}
      </nav>
      {role === 'learner' && signedIn && <a className="sidebar-learning-summary" href="#/achievements">
        <span className="sidebar-summary-avatar" aria-hidden="true">{initials || '…'}</span>
        <span className="sidebar-summary-content"><strong>{name || 'Đang tải hồ sơ…'}</strong><small>{learningSummary ? `🔥 ${learningSummary.streakDays} ngày · ✦ ${learningSummary.xp} XP` : 'Đang tải tiến độ…'}</small><small>{learningSummary ? `Lv.${learningSummary.level ?? 1} · ${learningSummary.levelTitle ?? '한글 입문'}` : 'Trình độ chưa tải'}</small></span>
      </a>}
      {role !== 'learner' && <a className="sidebar-student-link" href="#/study" onClick={() => setSidebarOpen(false)}>⌂ &nbsp;{t('Xem trang học viên')} ↗</a>}
    </aside>
    <div className="shell-body">
      <header className="topbar">
        <button type="button" className="mobile-menu-button secondary" aria-expanded={sidebarOpen} aria-controls="main-navigation" onClick={() => setSidebarOpen(previous => !previous)}>☰ <span>Menu</span></button>
        <span className="eyebrow">{language === 'en' ? (role === 'learner' ? 'LEARNING SPACE' : role.toUpperCase() + ' WORKSPACE') : role === 'learner' ? 'KHÔNG GIAN HỌC' : 'KHÔNG GIAN ' + demoRoles[role].label.toUpperCase()}</span>
        {path === '/accounts' && <span className="topbar-context">{t('Hệ thống')}&nbsp; / &nbsp;{t('Quản lý tài khoản')}</span>}
        <div className="top-actions">
          <div className="notification-wrap">
            <button type="button" className="notification-button secondary" aria-label={language === 'vi' ? 'Thông báo' : 'Notifications'} title={language === 'vi' ? 'Thông báo' : 'Notifications'} aria-expanded={notificationsOpen} aria-controls="notifications-panel" onClick={() => setNotificationsOpen(previous => !previous)}>
              <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>
            </button>
            {notificationsOpen && <section id="notifications-panel" className="notification-popover" aria-label={language === 'vi' ? 'Danh sách thông báo' : 'Notification list'}>
              <div className="notification-popover-heading"><strong>{language === 'vi' ? 'Thông báo' : 'Notifications'}</strong><span>0</span></div>
              <p>{language === 'vi' ? 'Bạn chưa có thông báo mới.' : 'You have no new notifications.'}</p>
            </section>}
          </div>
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
