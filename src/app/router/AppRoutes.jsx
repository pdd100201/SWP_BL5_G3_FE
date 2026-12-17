import { ProgressPage as Progress } from '../../features/learning-progress/index.jsx'
import { HangulPracticePage, completeHangulWriting } from '../../features/hangul/index.jsx'
import { LandingPage } from '../../features/home/index.jsx'
import { HangulListPage } from '../../features/hangul/index.jsx'
import { HangulWritingPage } from '../../features/hangul/index.jsx'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { HomePage as Home } from '../../features/dashboard/index.jsx'
import { Account } from '../../features/account/index.jsx'
import { LearnerAccountPage } from '../../features/account/index.jsx'
import { AuthPage } from '../../features/authentication/index.jsx'
import { ReadingPage } from '../../features/reading/index.jsx'
import { ExtendedCatalogPage, ExtendedCatalogOverview, CommunityShadowingReviewPage } from '../../features/extended-content-management/index.jsx'
import Learn from './LearningPage.jsx'
import { Topik } from '../../features/topik/index.jsx'
import { CatalogPage } from '../../features/content-management/index.jsx'
import { catalogSections, initialCatalog, publishedItems } from '../../features/content-management/index.js'
import { staffDemoCatalog } from '../../features/content-management/index.js'
import { useCatalogApi } from '../providers/useCatalogApi.js'
import { learningPaths, modules } from '../../shared/lib/learningModules.js'
import { Workspace } from '../../features/content-review/index.jsx'
import { reviewDemo } from '../../features/content-review/index.js'
import { AccountsPage } from '../../features/administration/index.jsx'
import { AccountManagementPage } from '../../features/administration/index.jsx'
import { RecognitionPage } from '../../features/hangul/index.jsx'
import { TopikPage } from '../../features/topik/index.jsx'
import { GrammarPage } from '../../features/grammar/index.jsx'
import { LibraryPage } from '../../features/resources/index.jsx'
import { PodcastPage } from '../../features/resources/index.jsx'
import { BooksPage } from '../../features/resources/index.jsx'
import { BlogPage } from '../../features/resources/index.jsx'
import { TutorsPage } from '../../features/tutors/index.jsx'
import { TutorApplicationPage } from '../../features/tutors/index.jsx'
import { ShadowingPage } from '../../features/shadowing/index.jsx'
import { SettingsPage } from '../../features/learning-settings/index.jsx'
import { practiceToday, recordLetter } from '../../features/learning-settings/index.js'
import { useSettings } from '../../features/learning-settings/index.js'
import { PronunciationPage } from '../../features/pronunciation/index.jsx'
import { JournalPage, RewardManagementPage } from '../../features/journal/index.jsx'
import { StudyRoomPage } from '../../features/study-collections/index.jsx'
import { AchievementsPage } from '../../features/achievements/index.jsx'
import { GameBoxPage, GameBoxManagementPage } from '../../features/game-box/index.js'
import { ClassroomPage } from '../../features/classroom/index.jsx'
import { ClassroomManagement } from '../../features/classroom/index.jsx'
import Shell from '../layouts/Shell.jsx'
import { LinkButton, Page } from '../../shared/ui/UI.jsx'
import { useDemoSession } from '../../shared/hooks/useDemoSession.js'
import { activeDemoRole, canOpenManagement, demoRoles } from '../../features/administration/index.js'

const moduleIds = modules.map(module => module.id)
const defaultGrants = { manager: moduleIds }
const catalogApiEnabled = import.meta.env.VITE_LEARNING_CATALOG_API !== 'false'

function catalogHome(role) {
  return role === 'manager' ? '/manage/catalog' : role === 'admin' ? '/accounts' : '/study'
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

function LoginRedirect() {
  useEffect(() => { window.location.hash = '/login' }, [])
  return null
}

export default function AppRoutes() {
  const location = useSyncExternalStore(subscribe, getLocation)
  const queryStart = location.indexOf('?')
  const pathname = queryStart === -1 ? location : location.slice(0, queryStart)
  const path = pathname.replace(/\/+$/, '') || '/'
  const query = new URLSearchParams(queryStart === -1 ? '' : location.slice(queryStart + 1))
  const [savedRole, setRole] = useDemoSession('role', 'learner')
  const [accountCount, setAccountCount] = useState(null)
  const [grants, saveGrants, grantsError] = useDemoSession('module-grants', defaultGrants)
  const [drafts, saveDrafts, draftsError] = useDemoSession('drafts', reviewDemo)
  const [demoCatalog, saveCatalog, catalogError] = useDemoSession('learning-catalog', staffDemoCatalog)
  const [sampleCatalog, saveSampleCatalog, sampleCatalogError] = useDemoSession('staff-sample-catalog', staffDemoCatalog)
  const demoEnabled = import.meta.env.DEV && !catalogApiEnabled
  const api = useCatalogApi(catalogApiEnabled)
  const role = catalogApiEnabled ? api.data?.session.role ?? 'learner' : activeDemoRole(savedRole, demoEnabled)
  const home = catalogApiEnabled ? catalogHome(role) : demoRoles[role].home
  const [progress, saveProgress, storageError] = useDemoSession('progress', {})
  const [settings, saveSettings, settingsError] = useSettings()
  const learn = path.match(/^\/learn\/([^/]+)(\/practice)?$/)
  const workspace = path.match(/^\/(workspace|review)(?:\/([^/]+))?$/)
  const catalogRoute = path.match(/^\/(manage|admin)\/catalog(?:\/(hangul|recognition|shadowing|topik))?(?:\/(meaning|listening))?$/)
  const extendedRoute = path.match(/^\/(manage|admin)\/content(?:\/(grammar|sounds|pronunciation|reading|library|books|podcasts|blog|tutors))?$/)
  const communityReviewRoute = path.match(/^\/(manage|admin)\/community-shadowing$/)
  const rewardManagementRoute = path.match(/^\/(manage|admin)\/rewards$/)
  const gameBoxManagementRoute = path.match(/^\/admin\/game-box(?:\/(word_match|hangul_block|audio_snap|sentence_domino))?$/)
  const classroomManagementRoute = path.match(/^\/(manage|admin)\/classroom(?:\/(classes|matches|tests))?$/)
  const shadowingRoute = path.match(/^\/(learn\/shadowing|community-shadowing)(?:\/([\w-]+))?$/)
  const testRoute = path.match(/^\/learn\/topik\/set\/([\w-]+)$/)
  const catalog = demoEnabled ? demoCatalog : initialCatalog
  const hangulPractice = path === learningPaths.hangul || path === '/learn/hangul' || path === '/learn/hangul/practice'
  const useHangulSamples = hangulPractice && query.get('source') === 'sample'
  const hangulSampleLink = path + '?source=sample'
  const topikPractice = testRoute || path === '/learn/topik/practice'
  const usePublishedPractice = catalogApiEnabled && query.get('source') !== 'sample'
  const useStaffSample = catalogApiEnabled && query.get('source') === 'sample'
  const published = kind => catalogApiEnabled ? api.data.published[kind] : publishedItems(catalog[kind])
  const learnModule = learn && modules.find(module => module.id === learn[1])
  const workModule = workspace && modules.find(module => module.id === workspace[2])
  const writing = /^\/hangul\/([^/]+)\/writing$/.exec(path)
  const blog = /^\/blog\/([^/]+)$/.exec(path)
  const managementPath = path === '/accounts' || path === '/workspace' || path.startsWith('/workspace/')
    || path === '/review' || path.startsWith('/review/')
    || path === '/manage' || path.startsWith('/manage/') || path === '/admin' || path.startsWith('/admin/')
  if (catalogApiEnabled && managementPath) {
    if (!api.data) return <Status title="Đang kiểm tra quyền truy cập" description={api.error ? 'Không kiểm tra được phiên đăng nhập. Vui lòng tải lại trang.' : 'Vui lòng đợi…'} to="/study" />
    if (!api.data.session.authenticated) return <LoginRedirect />
    if (role !== 'admin' && (role !== 'manager' || path === '/accounts' || path === '/admin' || path.startsWith('/admin/')))
      return <Status title="Không có quyền truy cập" description="Khu quản lý chỉ dành cho tài khoản có quyền phù hợp." to={home} />
  }
  if (path === '/hangul') return <HangulListPage demoLetters={catalogApiEnabled ? undefined : publishedItems(catalog.hangul)} />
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

  async function finishHangul(result) {
    if (!result) return { xp: 0 }

    // In API mode never silently mark the exercise complete when the session
    // is not authenticated. That used to make the popup show 0 XP while the
    // user believed the writing result had been saved.
    if (catalogApiEnabled) {
      if (!api.data?.session?.authenticated) {
        throw new Error('Bạn cần đăng nhập để nhận XP và lưu tiến độ luyện viết.')
      }
      const reward = await completeHangulWriting(api.data.session, result)
      saveProgress({ ...progress, hangul: { ...(progress.hangul ?? {}), complete: true, letters: { ...(progress.hangul?.letters ?? {}), [result.letter]: true } } })
      return reward
    }

    // Demo/static mode has no server account, so local progress is retained
    // but XP is intentionally not persisted.
    saveProgress({ ...progress, hangul: { ...(progress.hangul ?? {}), complete: true, letters: { ...(progress.hangul?.letters ?? {}), [result.letter]: true } } })
    return { xp: 0, demo: true }
  }

  function switchRole(nextRole) {
    if (!demoEnabled || !Object.hasOwn(demoRoles, nextRole)) return
    setRole(nextRole)
    window.location.hash = demoRoles[nextRole].home
  }

  if (writing) return <HangulWritingPage key={writing[1]} code={decodeURIComponent(writing[1])} settings={settings} onPracticed={markLetter}
    demoLetters={catalogApiEnabled ? undefined : publishedItems(catalog.hangul)}
    complete={Boolean(progress.hangul?.letters?.[writing[1]])} onComplete={finishHangul} />

  if (path === '/') return <LandingPage session={api.data?.session} sessionLoading={catalogApiEnabled && !api.data && !api.error} home={home} />
  if (path === '/classroom/management') {
    window.location.replace('#' + (role === 'manager' ? '/manage/classroom' : '/admin/classroom'))
    return null
  }
  if (path === '/classroom' || path.startsWith('/classroom/')) {
    return <Shell path={path} role={role} setRole={switchRole} apiEnabled={catalogApiEnabled}
      hangulCount={catalogApiEnabled ? api.data?.staff?.hangul?.records.length : catalog.hangul.length}
      accountCount={accountCount}
      signOut={catalogApiEnabled && api.data?.session.authenticated ? async () => {
        await api.signOut()
        window.location.hash = '/study'
      } : undefined}>
      <ClassroomPage key={location} path={path} testId={query.get('test')} />
    </Shell>
  }
  if (path === '/login' || path === '/register') return <AuthPage key={path} register={path === '/register'}
    apiEnabled={catalogApiEnabled}
    onGoogleLogin={catalogApiEnabled ? session => {
      api.refresh()
      window.location.hash = catalogHome(session.role)
    } : undefined}
    onRegister={catalogApiEnabled ? api.register : undefined}
    onLogin={catalogApiEnabled ? async (email, password) => {
      window.location.hash = catalogHome(await api.authenticate(email, password))
    } : undefined} />

  let screen

  if (catalogApiEnabled && !api.data && (catalogRoute || extendedRoute || (hangulPractice && !useHangulSamples) || shadowingRoute || path === '/accounts'
    || usePublishedPractice && (topikPractice || path === '/learn/topik'))) {
    screen = <Page title="Học liệu" description={api.error ? 'Không tải được học liệu từ máy chủ.' : 'Đang tải học liệu…'}>
      {api.error && <button type="button" onClick={api.refresh}>Thử lại</button>}
      {hangulPractice && <LinkButton to={hangulSampleLink} secondary>Thử bộ chữ mẫu</LinkButton>}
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
  else if (path === '/game-box') screen = <GameBoxPage />
  else if (gameBoxManagementRoute) screen = role === 'admin' ? <GameBoxManagementPage key={gameBoxManagementRoute[1] ?? 'overview'} gameId={gameBoxManagementRoute[1]} /> : <Status title="Không có quyền truy cập" description="Chỉ Admin được quản lý Game Box." to={home} />
  else if (hangulPractice) {
    const letters = useHangulSamples ? publishedItems(initialCatalog.hangul) : published('hangul')
    const sourceLink = catalogApiEnabled ? (useHangulSamples
      ? { to: path, label: 'Về chữ đã công bố' }
      : { to: hangulSampleLink, label: 'Thử bộ chữ mẫu' }) : undefined
    screen = letters.length
      ? <HangulPracticePage key={useHangulSamples} settings={settings} onPracticed={markLetter} letters={letters} sourceLink={sourceLink}
        completedLetters={progress.hangul?.letters ?? {}} onComplete={finishHangul} />
      : <Page title="Luyện viết Hangul" description="Chưa có chữ được công bố.">
        <LinkButton to={hangulSampleLink} secondary>Thử bộ chữ mẫu</LinkButton>
      </Page>
  }
  else if (path === '/recognize') screen = <RecognitionPage key={usePublishedPractice} apiEnabled={usePublishedPractice} canSwitchSource={catalogApiEnabled} />
  else if (path === '/learn/topik') screen = <TopikPage key={location} initialLevel={query.get('level') === 'II' ? 'TOPIK II' : query.get('level') === 'I' ? 'TOPIK I' : settings.topik} tests={usePublishedPractice ? published('topik') : publishedItems(catalog.topik)} demo={!usePublishedPractice} canSwitchSource={catalogApiEnabled} />
  else if (topikPractice) {
    const test = (usePublishedPractice ? published('topik') : publishedItems(catalog.topik)).find(item => item.id === (testRoute?.[1] ?? 'demo'))
    const timed = query.get('mode') !== 'practice'
    screen = test ? <Page title={test.title} description={test.level}>
      <div className="page-tools"><LinkButton to={'/learn/topik' + (usePublishedPractice ? '?source=published' : '')} secondary>← Các bộ đề</LinkButton></div>
      <Topik key={test.id + ':' + timed + ':' + usePublishedPractice} test={test} timed={timed} grade={usePublishedPractice ? api.grade : undefined}
        onStart={() => startLearning('topik')} onComplete={() => {
        saveProgress({ ...progress, topik: { complete: true } })
      }} />
    </Page> : <Status title="Không tìm thấy bộ đề" description="Chọn một bộ đề đang mở để tiếp tục." to={'/learn/topik' + (usePublishedPractice ? '?source=published' : '')} />
  }
  else if (path === '/grammar') screen = <GrammarPage key={usePublishedPractice} apiEnabled={usePublishedPractice} canSwitchSource={catalogApiEnabled} />
  else if (path === '/library') screen = <LibraryPage apiEnabled={catalogApiEnabled} />
  else if (path === '/podcasts') screen = <PodcastPage apiEnabled={catalogApiEnabled} />
  else if (path === '/books') screen = <BooksPage key={location} initialQuery={query.get('q') ?? ''} apiEnabled={catalogApiEnabled} />
  else if (path === '/tutors') screen = <TutorsPage apiEnabled={catalogApiEnabled} />
  else if (path === '/tutors/apply') screen = <TutorApplicationPage />
  else if (path === '/blog') screen = <BlogPage apiEnabled={catalogApiEnabled} />
  else if (blog) screen = <BlogPage key={location} slug={blog[1]} apiEnabled={catalogApiEnabled} />
  else if (shadowingRoute) {
    const communityShadowing = shadowingRoute[1] === 'community-shadowing'
    const videos = published('shadowing')
    const videoId = shadowingRoute[2] === 'practice' ? 'greetings' : shadowingRoute[2]
    const video = videos.find(item => item.id === videoId)
    const progressKey = 'shadowing:' + videoId
    const legacy = videoId === 'greetings' && progress.shadowing?.videoId === video?.videoId ? progress.shadowing : undefined
    screen = communityShadowing || !videoId || video ? <ShadowingPage key={path} path={path} videos={videos} lesson={video}
      saved={progress[progressKey] ?? legacy} onSave={data => {
        const next = { ...progress, [progressKey]: progress[progressKey]?.complete ? progress[progressKey] : data }
        if (data.complete) next.shadowing = { ...(next.shadowing ?? {}), complete: true }
        else if (!next.shadowing?.complete && !next.shadowing?.step) next.shadowing = { ...next.shadowing, step: 1 }
        saveProgress(next)
      }} /> : <Status title="Video chưa được công bố" description="Chọn video khác trong danh mục." to={'/' + shadowingRoute[1]} />
  }
  else if (path === '/pronunciation') screen = <PronunciationPage key={usePublishedPractice} apiEnabled={usePublishedPractice} canSwitchSource={catalogApiEnabled} />
  else if (path === '/study-room') screen = <StudyRoomPage key={usePublishedPractice} name={settings.name} apiEnabled={usePublishedPractice} canSwitchSource={catalogApiEnabled} />
  else if (learnModule?.id === 'reading' && usePublishedPractice) screen = <ReadingPage key={location}
    code={query.get('code') ?? query.get('lesson') ?? ''} canSwitchSource={catalogApiEnabled}
    onComplete={() => saveProgress({ ...progress, reading: { complete: true } })} />
  else if (path === '/journal') screen = <JournalPage apiEnabled={catalogApiEnabled} session={api.data?.session} progress={progress} lettersToday={practiceToday(settings.practice).letters.length} />
  else if (learnModule) screen = <Learn key={location} module={learnModule} lesson={Boolean(learn[2])} sampleId={query.get('lesson')} saved={progress[learnModule.id]} onSave={data => {
    saveProgress({ ...progress, [learnModule.id]: progress[learnModule.id]?.complete ? progress[learnModule.id] : data })
  }} />
  else if (classroomManagementRoute) {
    const allowed = catalogApiEnabled && (role === 'manager' || role === 'admin')
      && (classroomManagementRoute[1] !== 'admin' || role === 'admin')
    screen = allowed ? <ClassroomManagement area={classroomManagementRoute[1]} section={classroomManagementRoute[2]} />
      : <Status title="Không có quyền truy cập" description="Đăng nhập bằng tài khoản Manager hoặc Admin." />
  }
  else if (rewardManagementRoute) {
    const allowed = catalogApiEnabled && (role === 'manager' || role === 'admin')
      && (rewardManagementRoute[1] !== 'admin' || role === 'admin')
    screen = allowed ? <RewardManagementPage session={api.data.session} />
      : <Status title="Không có quyền truy cập" description="Đăng nhập bằng tài khoản Manager hoặc Admin." />
  }
  else if (communityReviewRoute) {
    screen = <CommunityShadowingReviewPage area={communityReviewRoute[1]} />
  }
  else if (extendedRoute) {
    const [, area, kind] = extendedRoute
    const allowed = catalogApiEnabled && (role === 'manager' || role === 'admin') && (area !== 'admin' || role === 'admin')
    screen = allowed ? kind ? <ExtendedCatalogPage key={location} area={area} kind={kind} />
      : <Page title="Quản lý học liệu mở rộng"><ExtendedCatalogOverview area={area} /></Page>
      : <Status to={role === 'learner' ? '/login' : home} title="Không có quyền truy cập" description="Đăng nhập bằng tài khoản Manager hoặc Admin." />
  }
  else if (catalogRoute) {
    const [, area, kind, recognitionSection] = catalogRoute
    const editable = role === 'manager'
    const permitted = Object.keys(catalogSections)
    const allowed = editable && area === 'manage'
    const staffCatalog = useStaffSample ? sampleCatalog : catalogApiEnabled
      ? Object.fromEntries(Object.entries(api.data.staff).map(([section, snapshot]) => [section, snapshot.records]))
      : catalog
    screen = allowed
      ? <CatalogPage key={location} area={area} kind={kind} recognitionMode={kind === 'recognition' ? recognitionSection === 'listening' ? 'LISTENING' : 'MEANING' : undefined} catalog={staffCatalog} editable={editable} permitted={permitted}
        extension={catalogApiEnabled && !useStaffSample ? <ExtendedCatalogOverview area={area} /> : null}
        sample={useStaffSample || !catalogApiEnabled} canSwitchSource={catalogApiEnabled}
        storageError={useStaffSample ? sampleCatalogError : !catalogApiEnabled && catalogError}
        onChange={useStaffSample ? (section, _id, _action, _data, records) => saveSampleCatalog({ ...sampleCatalog, [section]: records })
          : catalogApiEnabled ? api.mutate : (section, _id, _action, _data, records) => saveCatalog({ ...catalog, [section]: records })} />
      : <Status to={catalogApiEnabled && role === 'learner' ? '/login' : home}
        title="Không có quyền truy cập" description="Hãy kiểm tra vai trò và quyền theo mô-đun." />
  }
  else if (workspace && (!workspace[2] || workModule)) {
    const area = workspace[1]
    const canOpen = canOpenManagement(role, area, workModule?.id, grants, demoEnabled)
    const missingSubmission = area === 'review' && workModule && (!drafts[workModule.id] || drafts[workModule.id].status === 'draft')
    screen = canOpen && !missingSubmission
      ? <Workspace key={role + area} area={area} module={workModule} role={role} drafts={drafts} saveDrafts={saveDrafts}
        moduleIds={grants[role] ?? []} storageError={draftsError} />
      : <Status to={home} title={canOpen ? 'Chưa có bản gửi duyệt' : 'Không có quyền truy cập'}
        description={canOpen ? 'Chưa có nội dung được gửi duyệt trong mô-đun này.' : 'Hãy kiểm tra vai trò và quyền theo mô-đun.'} />
  } else if (path === '/accounts') {
    screen = catalogApiEnabled && role === 'admin'
      ? useStaffSample
        ? <AccountsPage grants={grants} saveGrants={saveGrants} storageError={grantsError} canSwitchSource />
        : <AccountManagementPage onCountChange={setAccountCount} />
      : canOpenManagement(role, 'accounts', undefined, grants, demoEnabled)
      ? <AccountsPage grants={grants} saveGrants={saveGrants} storageError={grantsError} />
      : <Status to={home} title="Không có quyền truy cập" description="Khu tài khoản dành cho Admin." />
  } else screen = <Status title="Không tìm thấy màn hình" description="Hãy chọn lại từ menu hoặc quay về trang học." />

  return <Shell path={path} role={role} setRole={switchRole} apiEnabled={catalogApiEnabled}
    hangulCount={catalogApiEnabled ? api.data?.staff?.hangul?.records.length : catalog.hangul.length}
    accountCount={accountCount}
    signOut={catalogApiEnabled && api.data?.session.authenticated ? async () => {
      await api.signOut()
      window.location.hash = '/study'
    } : undefined}>
    {storageError && <p role="status">Tiến độ hiện chỉ có trong màn đang mở vì trình duyệt không cho lưu phiên.</p>}
    {screen}
  </Shell>
}
