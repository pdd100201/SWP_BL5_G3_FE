import { Panel } from '../../../shared/components/UI.jsx'
import ApiStatus from '../../../shared/components/ApiStatus.jsx'
import { useApiData } from '../../../shared/services/useApiData.js'
import './achievements.css'
export default function AchievementsPage() {
  const summary = useApiData('/api/v1/achievements/me/summary')
  const journey = useApiData('/api/v1/achievements/me/journey')
  const badges = useApiData('/api/v1/achievements/me/badges')
  return <section className="achievements-page">
    <h1>Hành trình</h1><p className="lede">Chuỗi ngày học · Huy hiệu · Những bước tiến nhỏ</p>
    <h2>Một chút mỗi ngày — <em>thành con đường</em></h2>
    <ApiStatus error={summary.error} loading={!summary.data && !summary.error} retry={summary.retry} />
    {summary.data && <Panel className="achievements-streak">
      <div className="achievements-day"><strong>{summary.data.streakDays}</strong><span>NGÀY</span></div>
      <div className="achievements-streak-text"><h2>Bạn đã học {summary.data.streakDays} ngày liên tục.</h2><p>Kỷ lục: {summary.data.bestStreakDays} ngày.</p></div>
      <div className="achievements-totals"><span>{summary.data.xp} XP</span><span>{summary.data.learnedCharacters} chữ đã thuộc</span></div>
    </Panel>}
    <Panel className="achievements-road"><h2>Lộ trình học</h2>
      <ApiStatus error={journey.error} retry={journey.retry} loading={!journey.data && !journey.error} empty={journey.data?.items.length === 0} />
      <ol className="achievements-stages">{journey.data?.items.map((item,index) => <li key={item.code} aria-current={item.status === 'CURRENT' ? 'step' : undefined}><span>{index + 1}</span><small>{item.title}</small></li>)}</ol>
    </Panel>
    <h2>Huy hiệu thu thập</h2><ApiStatus error={badges.error} retry={badges.retry} loading={!badges.data && !badges.error} empty={badges.data?.items.length === 0} />
    <div className="achievements-badges">{badges.data?.items.map(item => <Panel key={item.code} className="achievements-badge"><span aria-label={item.unlocked ? 'Đã mở khóa' : 'Chưa mở khóa'}>{item.unlocked ? '☆' : '🔒'}</span><div><h3>{item.title}</h3><p>{item.requirement}</p></div></Panel>)}</div>
  </section>
}
