import HangulListPage from '../features/hangul/screens/HangulListPage.jsx'
import HangulWritingPage from '../features/hangul/screens/HangulWritingPage.jsx'
import { useState, useSyncExternalStore } from 'react'
import Home from '../features/home/screens/HomePage.jsx'
import Account from '../features/home/screens/Account.jsx'
import AuthPage from '../features/auth/screens/AuthPage.jsx'
import Learn from '../features/learning/Learn.jsx'
import { modules } from '../features/learning/modules.js'
import Workspace from '../features/workspace/Workspace.jsx'
import Shell from '../shared/components/Shell.jsx'
import { LinkButton, Page, Panel } from '../shared/components/UI.jsx'
import { useDemoSession } from '../shared/services/session.js'

function subscribe(listener) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

function getPath() {
  return window.location.pathname.replace(/\/+$/, '') || window.location.hash.slice(1) || '/'
}

function Status({ title, description }) {
  return <Page title={title} description={description}><LinkButton to="/">Về trang học</LinkButton></Page>
}

function Progress({ progress }) {
  return <Page title="Tiến độ học" description="Kết quả các bài mẫu trong phiên hiện tại.">
    <Panel><ul className="progress-list">
      {modules.map(({ id, name }) => <li key={id}>
        <a href={'#/learn/' + id}>{name}</a>
        <span className={'badge' + (progress[id]?.complete ? ' success' : '')}>
          {progress[id]?.complete ? 'Đã hoàn thành' : progress[id]?.step ? 'Đang học' : 'Chưa hoàn thành'}
        </span>
      </li>)}
    </ul></Panel>
  </Page>
}

export default function AppRoutes() {
  const path = useSyncExternalStore(subscribe, getPath)
  const [role, setRole] = useState('learner')
  const [progress, saveProgress, storageError] = useDemoSession('progress', {})
  const learn = path.match(/^\/learn\/([^/]+)(\/practice)?$/)
  const workspace = path.match(/^\/workspace(?:\/([^/]+))?$/)
  const learnModule = learn && modules.find(module => module.id === learn[1])
  const workModule = workspace && modules.find(module => module.id === workspace[1])
  const writing = /^\/hangul\/([A-Za-z0-9_-]+)\/writing$/.exec(path)
  if (path === '/hangul') return <HangulListPage />
  if (writing) return <HangulWritingPage code={writing[1]} />

  let screen

  if (path === '/') screen = <Home progress={progress} />
  else if (path === '/account') screen = <Account />
  else if (path === '/login' || path === '/register') screen = <AuthPage key={path} register={path === '/register'} />
  else if (path === '/progress') screen = <Progress progress={progress} />
  else if (learnModule) screen = <Learn key={path} module={learnModule} lesson={Boolean(learn[2])} saved={progress[learnModule.id]} onSave={data => {
    saveProgress({ ...progress, [learnModule.id]: progress[learnModule.id]?.complete ? progress[learnModule.id] : data })
  }} />
  else if (workspace && (!workspace[1] || workModule)) {
    screen = import.meta.env.DEV && ['expert', 'manager'].includes(role)
      ? <Workspace module={workModule} role={role} />
      : <Status title="Không có quyền truy cập" description="Khu nội dung dành cho Expert và Manager." />
  } else if (path === '/accounts') {
    screen = import.meta.env.DEV && role === 'admin' ? <Page title="Quản lý tài khoản" description="Danh sách minh họa các vai trò trong dự án.">
      <Panel><ul className="progress-list">{['Learner', 'Expert', 'Manager', 'Admin'].map(name =>
        <li key={name}><span>Tài khoản mẫu</span><span className="badge">{name}</span></li>
      )}</ul></Panel>
    </Page> : <Status title="Không có quyền truy cập" description="Khu tài khoản dành cho Admin." />
  } else screen = <Status title="Không tìm thấy màn hình" description="Hãy chọn lại từ menu hoặc quay về trang học." />

  return <Shell path={path} role={role} setRole={setRole}>
    {storageError && <p role="status">Tiến độ hiện chỉ có trong màn đang mở vì trình duyệt không cho lưu phiên.</p>}
    {screen}
  </Shell>
}
