import HangulPracticePage from '../features/hangul/screens/HangulPracticePage.jsx'
import LandingPage from '../features/home/screens/LandingPage.jsx'
import HangulListPage from '../features/hangul/screens/HangulListPage.jsx'
import HangulWritingPage from '../features/hangul/screens/HangulWritingPage.jsx'
import { useSyncExternalStore } from 'react'
import Home from '../features/home/screens/HomePage.jsx'
import Account from '../features/home/screens/Account.jsx'
import LearnerAccountPage from '../features/account/screens/LearnerAccountPage.jsx'
import AuthPage from '../features/auth/screens/AuthPage.jsx'
import Learn, { Topik } from '../features/learning/Learn.jsx'
import CatalogPage from '../features/content-catalog/screens/CatalogPage.jsx'
import { catalogSections, initialCatalog, publishedItems } from '../features/content-catalog/catalog.js'
import { useCatalogApi } from '../features/content-catalog/useCatalogApi.js'
import { useCommunityCatalog } from '../features/content-catalog/useCommunityCatalog.js'
import { learningPaths, modules } from '../features/learning/modules.js'
import Workspace from '../features/workspace/screens/Workspace.jsx'
import AccountsPage from '../features/admin/screens/AccountsPage.jsx'
import CatalogGrantsPage from '../features/admin/screens/CatalogGrantsPage.jsx'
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
const catalogApiEnabled = import.meta.env.VITE_LEARNING_CATALOG_API !== 'false'

function catalogHome(role) {
  return role === 'manager' ? '/manage/catalog' : role === 'admin' ? '/admin/catalog' : '/study'
}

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
        <a href={'#' + learningPaths[id]}>{name}</a>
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
  const [demoCatalog, saveCatalog, catalogError] = useDemoSession('learning-catalog', initialCatalog)
  const demoEnabled = import.meta.env.DEV && !catalogApiEnabled
  const api = useCatalogApi(catalogApiEnabled)
  const role = catalogApiEnabled ? api.data?.session.role ?? 'learner' : activeDemoRole(savedRole, demoEnabled)
  const home = catalogApiEnabled ? catalogHome(role) : demoRoles[role].home
  const [progress, saveProgress, storageError] = useDemoSession('progress', {})
  const [settings, saveSettings, settingsError] = useSettings()
  const learn = path.match(/^\/learn\/([^/]+)(\/practice)?$/)
  const workspace = path.match(/^\/(workspace|review)(?:\/([^/]+))?$/)
  const catalogRoute = path.match(/^\/(manage|admin)\/catalog(?:\/(hangul|shadowing|topik))?$/)
  const shadowingRoute = path.match(/^\/(learn\/shadowing|community-shadowing)(?:\/([\w-]+))?$/)
  const testRoute = path.match(/^\/learn\/topik\/set\/([\w-]+)$/)
  const catalog = demoEnabled ? demoCatalog : initialCatalog
  const hangulPractice = path === learningPaths.hangul || path === '/learn/hangul' || path === '/learn/hangul/practice'
  const topikPractice = testRoute || path === '/learn/topik/practice'
  const managerModules = catalogApiEnabled ? api.data?.session.managerModules ?? [] : grants.manager ?? []
  const published = kind => catalogApiEnabled ? api.data.published[kind] : publishedItems(catalog[kind])
  const learnModule = learn && modules.find(module => module.id === learn[1])
  const workModule = workspace && modules.find(module => module.id === workspace[2])
  const writing = /^\/hangul\/([A-Za-z0-9_-]+)\/writing$/.exec(path)
  const blog = /^\/blog\/([^/]+)$/.exec(path)
  const publicKind = blog ? 'blog' : ({
    '/library': 'library', '/podcasts': 'podcasts', '/books': 'books', '/blog': 'blog', '/tutors': 'tutors',
  })[path]
  const community = useCommunityCatalog(catalogApiEnabled ? publicKind : undefined)
  if (path === '/hangul') return <HangulListPage />
  function startLearning(id) {
    if (!progress[id]?.complete && !progress[id]?.step) {
      saveProgress({ ...progress, [id]: { step: 1 } })
    }
  }

  function markLetter(letter) {
    const practice = recordLetter(settings.practice, letter)
    if (practice !== settings.practice) saveSettings({ practice })
    startLearning('hangul')
  }

  function switchRole(nextRole) {
    if (!demoEnabled || !Object.hasOwn(demoRoles, nextRole)) return
    setRole(nextRole)
    window.location.hash = demoRoles[nextRole].home
  }

  if (writing) return <HangulWritingPage key={writing[1]} code={writing[1]} settings={settings} onPracticed={markLetter} />

  if (path === '/') return <LandingPage />
  if (path === '/login' || path === '/register') return <AuthPage key={path} register={path === '/register'}
    onRegister={catalogApiEnabled ? api.register : undefined}
    onLogin={catalogApiEnabled ? async (email, password) => {
      window.location.hash = catalogHome(await api.authenticate(email, password))
    } : undefined} />

  let screen

  if (catalogApiEnabled && !api.data && (catalogRoute || hangulPractice || shadowingRoute || topikPractice || path === '/learn/topik' || path === '/accounts')) {
    screen = <Page title="Học liệu" description={api.error ? 'Không tải được học liệu từ máy chủ.' : 'Đang tải học liệu…'}>
      {api.error && <button type="button" onClick={api.refresh}>Thử lại</button>}
    </Page>
  } else if (catalogApiEnabled && publicKind && community.loading) {
    screen = <Page title="Tài nguyên & Cộng đồng" description={community.error ? 'Không tải được danh mục từ máy chủ.' : 'Đang tải danh mục…'}>
      {community.error && <button type="button" onClick={community.retry}>Thử lại</button>}
    </Page>
  } else if (path === '/study') screen = <Home progress={progress} settings={settings}
    published={demoEnabled ? drafts : undefined} lettersToday={practiceToday(settings.practice).letters.length} />
  else if (path === '/account') screen = !catalogApiEnabled ? <Account />
    : api.data?.session.authenticated ? <LearnerAccountPage session={api.data.session} />
      : api.data ? <Page title="Tài khoản"><LinkButton to="/login">Đăng nhập</LinkButton></Page>
        : <Page title="Tài khoản" description={api.error ? 'Không tải được phiên đăng nhập.' : 'Đang tải phiên đăng nhập…'} />
  else if (path === '/settings') screen = <SettingsPage settings={settings} save={saveSettings} progress={progress} storageError={settingsError} />

  else if (path === '/progress') screen = <Progress progress={progress} />
  else if (path === '/achievements') screen = <AchievementsPage />
  else if (hangulPractice) {
    const letters = published('hangul')
    screen = letters.length
      ? <HangulPracticePage settings={settings} onPracticed={markLetter} letters={letters}
        complete={progress.hangul?.complete} onComplete={() => saveProgress({ ...progress, hangul: { complete: true } })} />
      : <Page title="Luyện viết Hangul" description="Chưa có chữ được công bố." />
  }
  else if (path === '/recognize') screen = <RecognitionPage apiEnabled={catalogApiEnabled} />
  else if (path === '/learn/topik') screen = <TopikPage initialLevel={settings.topik} tests={published('topik')} demo={!catalogApiEnabled} />
  else if (topikPractice) {
    const test = published('topik').find(item => item.id === (testRoute?.[1] ?? 'demo'))
    const timed = query.get('mode') !== 'practice'
    screen = test ? <Page title={test.title} description={test.level}>
      <div className="page-tools"><LinkButton to="/learn/topik" secondary>← Các bộ đề</LinkButton></div>
      <Topik key={test.id + ':' + timed} test={test} timed={timed} grade={catalogApiEnabled ? api.grade : undefined}
        onStart={() => startLearning('topik')} onComplete={() => {
        saveProgress({ ...progress, topik: { complete: true } })
      }} />
    </Page> : <Status title="Bộ đề chưa được công bố" description="Chọn một bộ đề đang mở để tiếp tục." to="/learn/topik" />
  }
  else if (path === '/grammar') screen = <GrammarPage />
  else if (path === '/library') screen = <LibraryPage items={community.items} />
  else if (path === '/podcasts') screen = <PodcastPage items={community.items} />
  else if (path === '/books') screen = <BooksPage key={location} initialQuery={query.get('q') ?? ''} items={community.items} />
  else if (path === '/tutors') screen = <TutorsPage items={community.items} />
  else if (path === '/tutors/apply') screen = <TutorApplicationPage />
  else if (path === '/blog') screen = <BlogPage items={community.items} />
  else if (blog) {
    const post = findPost(blog[1], community.items)
    screen = post
      ? <BlogPage post={post} />
      : <Page title="Không tìm thấy bài viết" description="Bài viết này không có trong Blog Dami."><LinkButton to="/blog">Về Blog</LinkButton></Page>
  }
  else if (shadowingRoute) {
    const videos = published('shadowing')
    const videoId = shadowingRoute[2] === 'practice' ? 'greetings' : shadowingRoute[2]
    const video = videos.find(item => item.id === videoId)
    const progressKey = 'shadowing:' + videoId
    const legacy = videoId === 'greetings' && progress.shadowing?.videoId === video?.videoId ? progress.shadowing : undefined
    screen = !videoId || video ? <ShadowingPage key={path} path={path} videos={videos} lesson={video}
      saved={progress[progressKey] ?? legacy} onSave={data => {
        const next = { ...progress, [progressKey]: progress[progressKey]?.complete ? progress[progressKey] : data }
        if (data.complete) next.shadowing = { ...(next.shadowing ?? {}), complete: true }
        else if (!next.shadowing?.complete && !next.shadowing?.step) next.shadowing = { ...next.shadowing, step: 1 }
        saveProgress(next)
      }} /> : <Status title="Video chưa được công bố" description="Chọn video khác trong danh mục." to={'/' + shadowingRoute[1]} />
  }
  else if (path === '/pronunciation') screen = <PronunciationPage apiEnabled={catalogApiEnabled} />
  else if (path === '/study-room') screen = <StudyRoomPage />
  else if (path === '/journal') screen = <JournalPage apiEnabled={catalogApiEnabled} session={api.data?.session} />
  else if (learnModule) screen = <Learn key={path} module={learnModule} lesson={Boolean(learn[2])} saved={progress[learnModule.id]} onSave={data => {
    saveProgress({ ...progress, [learnModule.id]: progress[learnModule.id]?.complete ? progress[learnModule.id] : data })
  }} />
  else if (catalogRoute) {
    const [, area, kind] = catalogRoute
    const editable = area === 'manage'
    const permissionArea = editable ? 'review' : 'accounts'
    const permitted = editable ? managerModules : Object.keys(catalogSections)
    const allowed = canOpenManagement(role, permissionArea, kind, { manager: managerModules }, demoEnabled || catalogApiEnabled)
    const staffCatalog = catalogApiEnabled
      ? Object.fromEntries(Object.entries(api.data.staff).map(([section, snapshot]) => [section, snapshot.records]))
      : catalog
    screen = allowed
      ? <CatalogPage key={path} area={area} kind={kind} catalog={staffCatalog} editable={editable} permitted={permitted}
        storageError={!catalogApiEnabled && catalogError}
        onChange={catalogApiEnabled ? api.mutate : (section, _id, _action, _data, records) => saveCatalog({ ...catalog, [section]: records })} />
      : <Status to={catalogApiEnabled && role === 'learner' ? '/login' : home}
        title="Không có quyền truy cập" description="Hãy kiểm tra vai trò và quyền theo mô-đun." />
  }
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
    screen = catalogApiEnabled && role === 'admin'
      ? <CatalogGrantsPage grants={api.data.grants} save={api.saveGrants} />
      : canOpenManagement(role, 'accounts', undefined, grants, demoEnabled)
      ? <AccountsPage grants={grants} saveGrants={saveGrants} storageError={grantsError} />
      : <Status to={home} title="Không có quyền truy cập" description="Khu tài khoản dành cho Admin." />
  } else screen = <Status title="Không tìm thấy màn hình" description="Hãy chọn lại từ menu hoặc quay về trang học." />

  return <Shell path={path} role={role} setRole={switchRole} managedModuleIds={managerModules} apiEnabled={catalogApiEnabled}
    signOut={catalogApiEnabled && api.data?.session.authenticated ? async () => {
      await api.signOut()
      window.location.hash = '/study'
    } : undefined}>
    {storageError && <p role="status">Tiến độ hiện chỉ có trong màn đang mở vì trình duyệt không cho lưu phiên.</p>}
    {screen}
  </Shell>
}
