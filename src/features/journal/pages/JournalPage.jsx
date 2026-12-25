import { useEffect, useState } from 'react'
import { LinkButton, Panel } from '../../../shared/ui/UI.jsx'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { useDemoSession } from '../../../shared/hooks/useDemoSession.js'
import WritingJournal from '../components/WritingJournal.jsx'
import { journalCollectibles } from '../../collectibles/index.js'
import { useJournalText } from '../journalText.js'
import './journal.css'

// Lam nhiem vu: moi ma hoat dong quyet dinh nhan va duong dan den bai luyen.
const missions = {
  writing: ['Luyện viết chữ Hangul', '/practise'],
  reading: ['Hoàn thành bài Đọc hiểu', '/learn/reading'],
  shadowing: ['Hoàn thành bài Shadowing', '/learn/shadowing'],
  topik: ['Hoàn thành đề TOPIK', '/learn/topik'],
  grammar: ['Hoàn thành bài Ngữ pháp', '/grammar'],
  // Hoan thanh bai Nhan dien va Hoan thanh bai Phat am dung hai ma rieng ben duoi.
  recognition: ['Hoàn thành bài Nhận diện', '/recognize'],
  pronunciation: ['Hoàn thành bài Phát âm', '/pronunciation'],
}

// Nhat ky > Nhat ky ngay / Buu thiep / Sticker / Ghi chu tay: Tab dang chon quyet dinh can tai nhat ky ngay, bo suu tap hay ghi chu tay.
export default function JournalPage({ apiEnabled, session, progress, lettersToday }) {
  const { language, t } = useJournalText()
  const [tab, setTab] = useState('daily')
  const [today, setToday] = useState(() => new Date())
  const [notice, setNotice] = useState('')
  const [earned, saveEarned] = useDemoSession('journal-earned', [])
  // Chi tai nhat ky ca nhan khi phien hoc vien da xac thuc va API duoc bat.
  const canLoad = apiEnabled && session?.authenticated && session.role === 'learner'
  const collectibles = journalCollectibles(progress, lettersToday, earned)
  // Nhat ky > Buu thiep / Sticker: ten tab tao duong dan GET /api/v1/journal/me/postcards hoac /stickers.
  const collectionTab = tab === 'postcards' || tab === 'stickers'
  const path = collectionTab && canLoad ? '/api/v1/journal/me/' + tab : null
  const list = useApiData(path)
  const date = today.toLocaleDateString('en-CA')
  // Nhat ky ngay > Hoat dong trong ngay: Tab ngay gui ngay tren trinh duyet. Hai tab bo suu tap dung duong dan rieng theo ten tab.
  const daily = useApiData(canLoad && tab === 'daily' ? '/api/v1/journal/me/daily?date=' + date : null)
  const unlocked = Object.values(collectibles).flat().filter(item => item.unlocked).map(item => item.code)
  const cards = path ? list.data?.items ?? [] : collectibles[tab] ?? []
  const newRewards = unlocked.some(code => !earned.includes(code))

  useEffect(() => {
    if (newRewards) saveEarned(unlocked)
  }, [newRewards, saveEarned, unlocked])

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = new Date()
      setToday(current => next.toDateString() !== current.toDateString() ? next : current)
    }, 60000)
    return () => window.clearInterval(timer)
  }, [])

  // Dung trang thai mo khoa cua tung the de hien noi dung va tien do.
  function renderCards(items) {
    return <div className="journal-card-grid">{items.map(item => <Panel key={item.code} className={'journal-card' + (item.unlocked ? '' : ' locked')}>
      <div className={'journal-card-art ' + (item.unlocked ? 'journal-art-' + (item.tone ?? 'mint') : 'journal-art-locked')}>
        {/* Anh Sticker va Buu thiep: hien anh khi da mo khoa, hien o khoa khi chua dat. */}
        {item.unlocked && item.imageUrl ? <img src={item.imageUrl} alt={item.title} /> : <span aria-hidden="true">{item.unlocked ? item.symbol ?? '✦' : '🔒'}</span>}
      </div>
      {/* Ten Sticker nhu "Vui ve len", "Ban lam tot lam" hay Buu thiep "Loi chao Seoul" lay tu rewards.title qua API. */}
      <h3>{item.title}</h3>
      {/* Cau tieng Han va loi nhan phan thuong chi hien sau khi mo khoa. */}
      {item.unlocked && item.korean && <span lang="ko">{item.korean}</span>}
      {path && item.unlocked && item.description && <p>{item.description}</p>}
      {path && item.metric && item.metric !== 'none' && missions[item.metric] ? <>
        {/* Hoan thanh bai Nhan dien: 1/1 luot. Hoan thanh bai Phat am: 2/2 luot. Chi hien toi da so luot yeu cau. */}
        <small>{t(missions[item.metric][0])}: {Math.min(item.current ?? 0, item.target)}/{item.target} {t('lượt')}</small>
        {/* Lam nhiem vu: mo bai luyen tuong ung khi the con khoa. */}
        {!item.unlocked && <LinkButton to={missions[item.metric][1]} secondary>{t('Làm nhiệm vụ')} →</LinkButton>}
      </> : <small>{item.unlocked ? t('Đã mở khóa') : item.requirement || t('Chưa mở khóa')}</small>}
      {/* Sao chep loi: chi Buu thiep da mo khoa moi cho sao chep ten va cau tieng Han. */}
      {item.unlocked && tab === 'postcards' && <button className="secondary journal-share" type="button" onClick={async () => {
        try { await navigator.clipboard.writeText(item.title + ' · ' + item.korean); setNotice(t('Đã sao chép lời bưu thiếp.')) }
        catch { setNotice(t('Trình duyệt không cho phép sao chép.')) }
      }}>{t('Sao chép lời')}</button>}
    </Panel>)}</div>
  }

  return <section className="journal-page">
    <h1>{t('Nhật ký')}</h1><p className="lede">{t('Những dấu mốc trong hành trình học tiếng Hàn.')}</p>
    <div className="journal-toolbar">
      <h2>{t('Hành trình')} <em>{t('qua từng dấu mốc')}</em></h2>
      {/* Hanh trinh qua tung dau moc: chon Nhat ky ngay, Buu thiep, Sticker hoac Ghi chu tay. */}
      <div className="journal-tabs">{[
        ['daily', 'Nhật ký ngày'], ['postcards', 'Bưu thiếp'], ['stickers', 'Sticker'], ['writing', 'Ghi chú tay'],
      ].map(([id, label]) => <button key={id} className={tab === id ? 'selected' : ''} aria-pressed={tab === id}
        onClick={() => { setTab(id); setNotice('') }}>{t(label)}{collectibles[id] && !canLoad ? ' · ' + collectibles[id].filter(item => item.unlocked).length + '/' + collectibles[id].length : ''}</button>)}</div>
    </div>
    {notice && <p role="status">{notice}</p>}
    {tab === 'daily' && <DailyLog data={daily.data ?? (!canLoad ? { date, dailyGoalXp: 150, totalXp: Object.values(progress ?? {}).filter(item => item?.complete).length * 25, practiceSessions: [], learnedLetters: [], rewardsEarned: [] } : null)} loading={canLoad && !daily.data && !daily.error} error={daily.error} retry={daily.retry} progress={progress} />}
    {collectionTab && (path ? <>
      <ApiStatus error={list.error} retry={list.retry} loading={!list.data && !list.error} empty={list.data?.items.length === 0} />
      {renderCards(cards)}
    </> : <>
      <div className="journal-board-heading"><h2>{t(tab === 'postcards' ? 'Sổ bưu thiếp' : 'Sổ sticker')}</h2>
        <strong>{today.toLocaleDateString(language === 'en' ? 'en-US' : 'vi-VN', { month: 'long', year: 'numeric' })}</strong></div>
      <div className="journal-board">
        <div className="journal-board-column"><h3>{t('Đã mở khóa')}</h3>{renderCards(cards.filter(item => item.unlocked))}</div>
        <div className="journal-board-column"><h3>{t('Sắp mở')}</h3>
          {cards.every(item => item.unlocked) ? <p>{t('Bạn đã mở tất cả phần thưởng.')}</p> : renderCards(cards.filter(item => !item.unlocked))}
        </div>
      </div>
    </>)}
    {tab === 'writing' && (canLoad
      ? <WritingJournal session={session} />
      : <Panel><p>{t('Đăng nhập bằng tài khoản học viên để mở nhật ký viết.')}</p><LinkButton to="/login">{t('Đăng nhập')}</LinkButton></Panel>)}
  </section>
}

// Nhat ky ngay > Hoat dong trong ngay / Dieu kien nhan thuong: Tach trang hoat dong va trang dieu kien de hai danh sach chuyen trang doc lap.
function DailyLog({ data, loading, error, retry, progress }) {
  if (!data && loading) return <Panel><p>Đang tải nhật ký ngày…</p></Panel>
  if (error) return <Panel><p role="alert">Không tải được nhật ký ngày.</p><small className="journal-error-detail">{error.status ? `Máy chủ trả HTTP ${error.status}.` : 'Không kết nối được backend tại cổng 8080.'}</small><button type="button" onClick={retry}>Thử lại</button></Panel>
  const events = data?.practiceSessions ?? []
  // XP hom nay > Muc tieu: Uu tien tong XP tu API. Khi thieu du lieu, moi muc hoan thanh duoc tam tinh 25 XP.
  const totalXp = data?.totalXp ?? Object.values(progress ?? {}).filter(item => item?.complete).length * 25
  const letters = data?.learnedLetters ?? []
  const rules = data?.rewardRules ?? []
  const [eventsPage, setEventsPage] = useState(0)
  const [rulesPage, setRulesPage] = useState(0)
  // Hoat dong trong ngay / Dieu kien nhan thuong: moi danh sach hien toi da 5 muc moi trang.
  const pageSize = 5
  const eventPages = Math.max(1, Math.ceil(events.length / pageSize))
  const rulePages = Math.max(1, Math.ceil(rules.length / pageSize))
  // Cat danh sach tai trinh duyet nen chuyen trang khong can goi lai API.
  const visibleEvents = events.slice(eventsPage * pageSize, (eventsPage + 1) * pageSize)
  const visibleRules = rules.slice(rulesPage * pageSize, (rulesPage + 1) * pageSize)
  // Khi thieu current, giao dien dung so chu hoac tong XP. Day chi la so hien thi, khong quyet dinh mo khoa.
  const progressText = rule => `${Math.min(rule.current ?? (rule.type === 'sticker' ? letters.length : totalXp), rule.target)}/${rule.target} ${rule.metric === 'xp' ? 'XP' : 'lượt'}`
  // Trang truoc / Trang sau: Dung chung hai nut chuyen trang nhung cap nhat dung danh sach duoc chon.
  const pageControls = (page, total, setPage) => total > 1 && <nav className="journal-pagination" aria-label="Phân trang nhật ký"><button type="button" className="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Trang trước</button><span>Trang {page + 1} / {total}</span><button type="button" className="secondary" disabled={page + 1 >= total} onClick={() => setPage(page + 1)}>Trang sau</button></nav>
  return <div className="journal-daily">
    {/* XP hom nay / Chu da hoc / Bai luyen & thi / Phan thuong ngay: hien so lieu tu nhat ky ngay. */}
    <div className="journal-kpi-grid"><Panel><strong>XP hôm nay</strong><b>+{totalXp} XP</b><small>Mục tiêu {data?.dailyGoalXp ?? 150} XP</small></Panel><Panel><strong>Chữ đã học</strong><b>{letters.length}</b><small>{letters.length ? letters.map(item => item.char).join(' · ') : 'Chưa có chữ'}</small></Panel><Panel><strong>Bài luyện & thi</strong><b>{events.length}</b><small>{events.filter(item => item.module !== 'topik').length} luyện</small></Panel><Panel><strong>Phần thưởng ngày</strong><b>{data?.rewardsEarned?.length ?? 0}</b><small>Đã mở khóa</small></Panel></div>
    {/* Chu da luyen / Dieu kien nhan thuong / Da nhan hom nay: hien lich su, muc tieu va cac phan thuong da mo khoa. */}
    <div className="journal-daily-layout"><Panel><div className="journal-daily-heading"><h2>Hoạt động trong ngày</h2><strong>{data?.date ?? 'Hôm nay'}</strong></div>{letters.length > 0 && <div className="journal-letter-list"><h3>Chữ đã luyện</h3>{letters.map(item => <span key={item.char} title={`+${item.xp} XP`}>{item.char}<small>+{item.xp} XP</small></span>)}</div>}{events.length ? <><ul className="journal-event-list">{visibleEvents.map(item => <li key={item.id}><span><strong>{item.title}</strong><small>{item.summary}</small></span><b>+{item.xp} XP</b></li>)}</ul>{pageControls(eventsPage, eventPages, setEventsPage)}</> : <p className="writing-journal-empty">Chưa có hoạt động học trong ngày này.</p>}</Panel><Panel><h2>Điều kiện nhận thưởng</h2><ul className="journal-reward-rules">{visibleRules.map(rule => <li key={rule.type + rule.title}><strong>{rule.type === 'sticker' ? 'Sticker' : 'Bưu thiếp'} · {rule.title}</strong><span>{rule.condition}</span><small>{progressText(rule)}</small></li>)}</ul>{pageControls(rulesPage, rulePages, setRulesPage)}<details className="journal-earned"><summary>Đã nhận hôm nay <span>{data?.rewardsEarned?.length ?? 0}</span></summary>{data?.rewardsEarned?.length ? <ul>{data.rewardsEarned.map(item => <li key={item.id ?? item.code}>✓ {item.name}</li>)}</ul> : <p>Chưa có phần thưởng.</p>}</details></Panel></div>
  </div>
}
