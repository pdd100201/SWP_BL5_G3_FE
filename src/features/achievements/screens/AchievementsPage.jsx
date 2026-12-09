import { Panel } from '../../../shared/components/UI.jsx'
import './achievements.css'

// Temporary preview data. Replace with achievementsApi when available.
const journey = { streak: 0, best: 0, xp: 0, learned: 0, target: 100, stage: 1 }
const stages = ['Hangul', 'Chào hỏi', 'Gia đình', 'Số đếm', 'Thời gian', 'Ăn uống', 'Sinh hoạt', 'Mua sắm', 'Di chuyển', 'Ôn tập']
const badges = [
  ['Người mới chăm chỉ', 'Học 7 ngày liên tục'],
  ['Nét chữ đầu tiên', 'Luyện viết 10 chữ Hangul'],
  ['Lắng nghe mỗi ngày', 'Hoàn thành 5 bài nghe'],
  ['Bạn đồng hành Hangul', 'Ôn tập toàn bộ bảng chữ cái'],
  ['Từng bước tiến bộ', 'Hoàn thành 10 bài học'],
  ['Khởi đầu tiếng Hàn', 'Hoàn thành lộ trình nhập môn'],
]

export default function AchievementsPage() {
  return <section className="achievements-page">
    <p className="eyebrow">KHÔNG GIAN & TIẾN ĐỘ</p>
    <h1>Hành trình</h1>
    <p className="lede">Chuỗi ngày học · Huy hiệu · Những bước tiến nhỏ</p>
    <h2>Một chút mỗi ngày — <em>thành con đường</em></h2>
    <Panel className="achievements-streak">
      <div className="achievements-day"><span aria-hidden="true">♨</span><strong>{journey.streak}</strong><span>NGÀY</span></div>
      <div className="achievements-streak-text"><h2>Bạn đã học {journey.streak} ngày liên tục.</h2><p>Kỷ lục: {journey.best} ngày. Tiếp tục từng bước nhé.</p><label htmlFor="streak-progress">Mục tiêu chuỗi ngày: 7 ngày</label><progress id="streak-progress" value={journey.streak} max={7} /></div>
      <div className="achievements-totals"><span>✦ Tổng cộng: {journey.xp} XP</span><span>☆ {journey.learned} chữ đã học</span></div>
    </Panel>
    <Panel className="achievements-road">
      <div className="achievements-road-heading"><div><p className="eyebrow">LỘ TRÌNH TIẾNG HÀN NHẬP MÔN</p><h2>Bạn đang ở chặng {journey.stage}/{stages.length}</h2></div><span className="badge">{journey.learned}/{journey.target} chữ</span></div>
      <ol className="achievements-stages">{stages.map((title, index) => <li key={title} aria-current={index + 1 === journey.stage ? 'step' : undefined}><span>{index + 1}</span><small>{title}</small></li>)}</ol>
    </Panel>
    <h2 className="achievements-badge-heading">Huy hiệu thu thập <small>0/{badges.length}</small></h2>
    <div className="achievements-badges">{badges.map(([title, requirement]) => <Panel key={title} className="achievements-badge"><span className="achievements-lock" aria-label="Chưa mở khóa">🔒</span><div><h3>{title}</h3><p>{requirement}</p></div></Panel>)}</div>
  </section>
}
