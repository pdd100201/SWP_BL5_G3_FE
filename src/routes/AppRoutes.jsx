import HangulPracticePage from '../features/hangul/screens/HangulPracticePage.jsx'
import LandingPage from '../features/home/screens/LandingPage.jsx'
import HangulListPage from '../features/hangul/screens/HangulListPage.jsx'
import HangulWritingPage from '../features/hangul/screens/HangulWritingPage.jsx'
import { useSyncExternalStore } from 'react'
import Home from '../features/home/screens/HomePage.jsx'
import Account from '../features/home/screens/Account.jsx'
import AuthPage from '../features/auth/screens/AuthPage.jsx'
import Learn from '../features/learning/Learn.jsx'
import { modules } from '../features/learning/modules.js'
import Workspace from '../features/workspace/screens/Workspace.jsx'
import AccountsPage from '../features/admin/screens/AccountsPage.jsx'
import RecognitionPage from '../features/hangul/screens/RecognitionPage.jsx'
import TopikPage from '../features/topik/TopikPage.jsx'
import GrammarPage from '../features/grammar/GrammarPage.jsx'
import LibraryPage from '../features/library/screens/LibraryPage.jsx'
import PodcastPage from '../features/podcast/screens/PodcastPage.jsx'
import BooksPage from '../features/books/screens/BooksPage.jsx'
import BlogPage from '../features/blog/screens/BlogPage.jsx'
import TutorsPage from '../features/tutors/screens/TutorsPage.jsx'
import TutorApplicationPage from '../features/tutors/screens/TutorApplicationPage.jsx'
import { findPost } from '../features/blog/posts.js'
import ShadowingPage from '../features/shadowing/screens/ShadowingPage.jsx'
import SettingsPage from '../features/settings/screens/SettingsPage.jsx'
import { practiceToday, recordLetter } from '../features/settings/settings.js'
import { useSettings } from '../features/settings/useSettings.js'
import PronunciationPage from '../features/pronunciation/PronunciationPage.jsx'
import JournalPage from '../features/journal/JournalPage.jsx'
import StudyRoomPage from '../features/study-room/StudyRoomPage.jsx'
import AchievementsPage from '../features/achievements/screens/AchievementsPage.jsx'
import Shell from '../shared/components/Shell.jsx'
import { LinkButton, Page, Panel } from '../shared/components/UI.jsx'
import { useDemoSession } from '../shared/services/session.js'
import { activeDemoRole, canOpenManagement, demoRoles } from '../shared/services/demoRoles.js'

const moduleIds = modules.map(module => module.id)
const defaultGrants = { expert: moduleIds, manager: moduleIds }

function subscribe(listener) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

function getLocation() {
  return window.location.hash.startsWith('#/')
    ? window.location.hash.slice(1)
    : window.location.pathname + window.location.search
}

function Status({ title, description, to = '/study' }) {
  return <Page title={title} description={description}><LinkButton to={to}>Về trang chính</LinkButton></Page>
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
  const location = useSyncExternalStore(subscribe, getLocation)
  const queryStart = location.indexOf('?')
  const pathname = queryStart === -1 ? location : location.slice(0, queryStart)
  const path = pathname.replace(/\/+$/, '') || '/'
  const query = new URLSearchParams(queryStart === -1 ? '' : location.slice(queryStart + 1))
  const [savedRole, setRole] = useDemoSession('role', 'learner')
  const [grants, saveGrants, grantsError] = useDemoSession('module-grants', defaultGrants)
  const [drafts, saveDrafts, draftsError] = useDemoSession('drafts', {})
  const demoEnabled = import.meta.env.DEV
  const role = activeDemoRole(savedRole, demoEnabled)
  const home = demoRoles[role].home
  const [progress, saveProgress, storageError] = useDemoSession('progress', {})
  const [settings, saveSettings, settingsError] = useSettings()
  const learn = path.match(/^\/learn\/([^/]+)(\/practice)?$/)
  const workspace = path.match(/^\/(workspace|review)(?:\/([^/]+))?$/)
  const learnModule = learn && modules.find(module => module.id === learn[1])
  const workModule = workspace && modules.find(module => module.id === workspace[2])
  const writing = /^\/hangul\/([A-Za-z0-9_-]+)\/writing$/.exec(path)
  const blog = /^\/blog\/([^/]+)$/.exec(path)
  if (path === '/hangul') return <HangulListPage />
  function markLetter(letter) {
    const practice = recordLetter(settings.practice, letter)
    if (practice !== settings.practice) saveSettings({ practice })
  }

  function switchRole(nextRole) {
    if (!demoEnabled || !Object.hasOwn(demoRoles, nextRole)) return
    setRole(nextRole)
    window.location.hash = demoRoles[nextRole].home
  }

  if (writing) return <HangulWritingPage key={writing[1]} code={writing[1]} settings={settings} onPracticed={markLetter} />

  if (path === '/') return <LandingPage />
  if (path === '/login' || path === '/register') return <AuthPage key={path} register={path === '/register'} />

  let screen

  if (path === '/study') screen = <Home progress={progress} settings={settings}
    published={demoEnabled ? drafts : undefined} lettersToday={practiceToday(settings.practice).letters.length} />
  else if (path === '/account') screen = <Account />
  else if (path === '/settings') screen = <SettingsPage settings={settings} save={saveSettings} progress={progress} storageError={settingsError} />

  else if (path === '/progress') screen = <Progress progress={progress} />
  else if (path === '/achievements') screen = <AchievementsPage />
  else if (path === '/practise' || path === '/learn/hangul/practice') screen = <HangulPracticePage settings={settings} onPracticed={markLetter} />
  else if (path === '/recognize') screen = <RecognitionPage />
  else if (path === '/learn/topik') screen = <TopikPage initialLevel={settings.topik} />
  else if (path === '/grammar') screen = <GrammarPage />
  else if (path === '/library') screen = <LibraryPage />
  else if (path === '/podcasts') screen = <PodcastPage />
  else if (path === '/books') screen = <BooksPage key={location} initialQuery={query.get('q') ?? ''} />
  else if (path === '/tutors') screen = <TutorsPage />
  else if (path === '/tutors/apply') screen = <TutorApplicationPage />
  else if (path === '/blog') screen = <BlogPage />
  else if (blog) {
    const post = findPost(blog[1])
    screen = post
      ? <BlogPage post={post} />
      : <Page title="Không tìm thấy bài viết" description="Bài viết này không có trong Blog Dami."><LinkButton to="/blog">Về Blog</LinkButton></Page>
  }
  else if (['/learn/shadowing', '/learn/shadowing/practice', '/community-shadowing', '/community-shadowing/greetings'].includes(path)) {
    screen = <ShadowingPage key={path} path={path} saved={progress.shadowing} onSave={data => {
      saveProgress({ ...progress, shadowing: progress.shadowing?.complete ? progress.shadowing : data })
    }} />
  }
  else if (path === '/pronunciation') screen = <PronunciationPage />
  else if (path === '/study-room') screen = <StudyRoomPage />
  else if (path === '/journal') screen = <JournalPage />
  else if (learnModule) screen = <Learn key={path} module={learnModule} lesson={Boolean(learn[2])} saved={progress[learnModule.id]} onSave={data => {
    saveProgress({ ...progress, [learnModule.id]: progress[learnModule.id]?.complete ? progress[learnModule.id] : data })
  }} />
  else if (workspace && (!workspace[2] || workModule)) {
    const area = workspace[1]
    const canOpen = canOpenManagement(role, area, workModule?.id, grants, demoEnabled)
    const missingSubmission = area === 'review' && workModule && (!drafts[workModule.id] || drafts[workModule.id].status === 'draft')
    screen = canOpen && !missingSubmission
      ? <Workspace key={role} module={workModule} role={role} drafts={drafts} saveDrafts={saveDrafts}
        moduleIds={grants[role] ?? []} storageError={draftsError} />
      : <Status to={home} title={canOpen ? 'Chưa có bản gửi duyệt' : 'Không có quyền truy cập'}
        description={canOpen ? 'Expert cần gửi bài trước khi Manager mở bản duyệt.' : 'Hãy kiểm tra vai trò và quyền theo mô-đun.'} />
  } else if (path === '/accounts') {
    screen = canOpenManagement(role, 'accounts', undefined, grants, demoEnabled)
      ? <AccountsPage grants={grants} saveGrants={saveGrants} storageError={grantsError} />
      : <Status to={home} title="Không có quyền truy cập" description="Khu tài khoản dành cho Admin." />
  } else screen = <Status title="Không tìm thấy màn hình" description="Hãy chọn lại từ menu hoặc quay về trang học." />

  return <Shell path={path} role={role} setRole={switchRole}>
    {storageError && <p role="status">Tiến độ hiện chỉ có trong màn đang mở vì trình duyệt không cho lưu phiên.</p>}
    {screen}
  </Shell>
}
