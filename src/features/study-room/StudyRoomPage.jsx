import { useState } from 'react'
import { Panel } from '../../shared/components/UI.jsx'
import './study-room.css'

const sections = {
  pronunciation: { title: 'Lộ trình phát âm', subtitle: 'Luyện phát âm tiếng Hàn từ cơ bản đến nâng cao.', lessons: ['Phụ âm và nguyên âm cơ bản', 'Âm bật hơi', 'Âm căng', 'Batchim cơ bản', 'Nối âm và biến âm'] },
  'korean-course': { title: 'Giáo trình Hàn ngữ', subtitle: 'Các bài học tiếng Hàn theo chủ đề và cấp độ.', lessons: ['Bài 1 · Xin chào', 'Bài 2 · Gia đình', 'Bài 3 · Thời gian', 'Bài 4 · Sinh hoạt hằng ngày', 'Bài 5 · Mua sắm', 'Bài 6 · Thời tiết'] },
  topik: { title: 'Luyện thi TOPIK', subtitle: 'Ôn tập nội dung và bộ đề theo cấp độ TOPIK.', lessons: ['TOPIK I · Từ vựng cơ bản', 'TOPIK I · Ngữ pháp nền tảng', 'TOPIK I · Đọc hiểu', 'TOPIK II · Đọc hiểu trung cấp', 'TOPIK II · Viết câu'] },
  reading: { title: 'Đọc hiểu tiếng Hàn', subtitle: 'Luyện đọc đoạn văn ngắn và nắm bắt ý chính.', lessons: ['Đoạn văn · Giới thiệu bản thân', 'Đoạn văn · Một ngày của tôi', 'Đoạn văn · Du lịch Hàn Quốc', 'Đoạn văn · Văn hóa và đời sống'] },
}

export default function StudyRoomPage() {
  const [section, setSection] = useState('pronunciation')
  const content = sections[section]
  return <section className="pronunciation-page"><div className="pronunciation-heading"><div><p className="eyebrow">KHÔNG GIAN HỌC · CÁ NHÂN</p><h1>Góc học</h1><p className="lede">Tùy biến góc học và ôn tập theo lộ trình tiếng Hàn của riêng bạn.</p></div><div className="pronunciation-mark" aria-hidden="true">♪</div></div><nav className="study-room-nav" aria-label="Nội dung góc học">{[['pronunciation', '♧ Lộ trình phát âm'], ['korean-course', '▣ Giáo trình Hàn ngữ'], ['topik', '▥ TOPIK'], ['reading', '▤ Đọc hiểu']].map(([id, label]) => <button key={id} type="button" className={section === id ? 'selected' : ''} aria-selected={section === id} onClick={() => setSection(id)}>{label}</button>)}</nav><div className="study-room-section"><div className="study-room-section-heading"><div><p className="eyebrow">GÓC HỌC · NỘI DUNG CỦA BẠN</p><h2>{content.title}</h2><p>{content.subtitle}</p></div><span className="badge">0% hoàn thành</span></div><div className="study-room-lessons">{content.lessons.map((lesson, index) => <Panel key={lesson} className="study-room-lesson"><small>BÀI {index + 1}</small><h3>{lesson}</h3><p>Tiến độ: 0 mục đã học</p></Panel>)}</div></div></section>
}
