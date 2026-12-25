import { LinkButton, Panel } from '../../../shared/ui/UI.jsx'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import './achievements.css'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { getAuthSession } from '../../authentication/index.js'
import { useState } from 'react'
// Hanh trinh hien thi tung phan ngay khi API tuong ung tra ket qua.
export default function AchievementsPage() {
  // Hanh trinh > Chuoi ngay hoc / Ky luc / Chu da thuoc: Tong quan, lo trinh, huy hieu va nhiem vu ngay duoc tai tu bon API rieng.
  const summary = useApiData('/api/v1/achievements/me/summary')
  // Lo trinh hoc: tai cac chang va trang thai cua tung chang.
  const journey = useApiData('/api/v1/achievements/me/journey')
  // Huy hieu thu thap: tai danh sach huy hieu cua hoc vien.
  const badges = useApiData('/api/v1/achievements/me/badges')
  // Nhiem vu hom nay: kiem tra muc tieu va trang thai da nhan XP.
  const quest = useApiData('/api/v1/achievements/me/daily-quest')
  const [claiming, setClaiming] = useState(false)
  const [claimMessage, setClaimMessage] = useState('')
  const [claimConfirmed, setClaimConfirmed] = useState(false)
  // Nhan XP hom nay: Gui yeu cau nhan thuong de may chu kiem tra trang thai nhiem vu.
  async function claimQuest() {
    setClaiming(true); setClaimMessage('')
    try {
      const session = await getAuthSession()
      await accountRequest('/achievements/me/daily-quest/claim', session, 'POST')
      setClaimConfirmed(true); setClaimMessage('')
      // Hom nay ban da nhan duoc tong cong: Tai lai ca nhiem vu va tong XP sau khi nhan thuong de tranh cong diem hai lan tren giao dien.
      quest.retry(); summary.retry()
    }
    catch (error) {
      const message = String(error?.message || '')
      setClaimMessage(message.toLowerCase().includes('data changed') || message.toLowerCase().includes('constraint') || message.toLowerCase().includes('already')
        ? ''
        : 'Không thể nhận XP lúc này. Vui lòng thử lại sau.')
      if (message.toLowerCase().includes('data changed') || message.toLowerCase().includes('constraint') || message.toLowerCase().includes('already')) setClaimConfirmed(true)
    }
    finally { setClaiming(false) }
  }
  // Di den muc tieu: Ma muc tieu quyet dinh duong dan khi hoc vien bam Di den muc tieu.
  const goalRoutes = { writing: '/practise', recognition: '/recognize', reading: '/learn/reading/practice?lesson=reading-greeting-1' }
  return <section className="achievements-page">
    <h1>Hành trình</h1><p className="lede">Chuỗi ngày học · Huy hiệu · Những bước tiến nhỏ</p>
    <h2>Một chút mỗi ngày — <em>thành con đường</em></h2>
    <ApiStatus error={summary.error} loading={!summary.data && !summary.error} retry={summary.retry} />
    {summary.data && <Panel className="achievements-streak">
      <div className="achievements-day"><strong>{summary.data.streakDays}</strong><span>NGÀY</span></div>
      <div className="achievements-streak-text"><h2>Bạn đã học {summary.data.streakDays} ngày liên tục.</h2><p>Kỷ lục: {summary.data.bestStreakDays} ngày.</p></div>
      <div className="achievements-totals"><span>{summary.data.xp} XP</span><span>Lv.{summary.data.level ?? 1} · {summary.data.levelTitle ?? '한글 입문'}</span><span>{summary.data.learnedCharacters} chữ đã thuộc</span></div>
    </Panel>}
    {/* Nhiem vu hom nay > Da xong / Chua xong: chon muc tieu con thieu hoac nhan thuong khi da hoan thanh. */}
    {quest.data && <Panel className="achievements-daily-quest"><div><h2>Nhiệm vụ hôm nay</h2>{!(quest.data.claimed || claimConfirmed) && <p>Hoàn thành 3 mục tiêu để nhận +{quest.data.rewardXp} XP.</p>}</div><ul>{quest.data.goals.map(goal => <li key={goal.code} data-complete={goal.completed}>{goal.completed ? '✓' : '○'} {goal.completed ? goal.title : <a href={'#' + (goalRoutes[goal.code] || '/study-room')}>{goal.title}</a>}<small>{goal.completed ? 'Đã xong' : 'Chưa xong'}</small></li>)}</ul>{quest.data.completed || quest.data.claimed ? <button type="button" disabled={quest.data.claimed || claimConfirmed || claiming} onClick={claimQuest}>{claiming ? 'Đang nhận…' : quest.data.claimed || claimConfirmed ? `Hôm nay bạn đã nhận được tổng cộng +${quest.data.rewardXp} XP` : 'Nhận XP hôm nay'}</button> : <LinkButton to={goalRoutes[quest.data.goals.find(goal => !goal.completed)?.code] || '/study-room'} secondary>Đi đến mục tiêu</LinkButton>}{claimMessage && <p role="alert">{claimMessage}</p>}</Panel>}
    <Panel className="achievements-road"><h2>Lộ trình học</h2>
      <ApiStatus error={journey.error} retry={journey.retry} loading={!journey.data && !journey.error} empty={journey.data?.items.length === 0} />
      <ol className="achievements-stages">{journey.data?.items.map((item,index) => <li key={item.code} aria-current={item.status === 'CURRENT' ? 'step' : undefined}><span>{index + 1}</span><small>{item.title}</small></li>)}</ol>
    </Panel>
    <h2>Huy hiệu thu thập</h2><ApiStatus error={badges.error} retry={badges.retry} loading={!badges.data && !badges.error} empty={badges.data?.items.length === 0} />
    <div className="achievements-badges">{badges.data?.items.map(item => <Panel key={item.code} className="achievements-badge"><span aria-label={item.unlocked ? 'Đã mở khóa' : 'Chưa mở khóa'}>{item.unlocked ? '☆' : '🔒'}</span><div><h3>{item.title}</h3><p>{item.requirement}</p></div></Panel>)}</div>
  </section>
}
