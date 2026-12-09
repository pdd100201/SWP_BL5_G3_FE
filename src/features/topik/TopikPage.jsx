import { useState } from 'react'
import { Panel } from '../../shared/components/UI.jsx'
import './topik.css'

// Temporary UI data. Replace this source with topikApi when BE is ready.
const levels = ['TOPIK I', 'TOPIK II']
const modes = [
  { id: 'practice', icon: '♧', title: 'Chế độ luyện tập', description: 'Không giới hạn thời gian. Xem đáp án và lời giải sau khi trả lời.' },
  { id: 'exam', icon: '◷', title: 'Chế độ thi thật', description: 'Làm bài theo thời gian chuẩn và nộp bài để xem kết quả.' },
]
const demoSets = {
  'TOPIK I': [
    { title: 'Đề thi thử TOPIK I · Bộ đề #1', listening: 5, reading: 5, duration: 60 },
    { title: 'Đề thi thử TOPIK I · Bộ đề #2', listening: 5, reading: 5, duration: 60 },
    { title: 'Đề thi thử TOPIK I · Bộ đề #3', listening: 5, reading: 5, duration: 60 },
    { title: 'Đề thi thử TOPIK I · Bộ đề #4', listening: 5, reading: 5, duration: 60 },
  ],
  'TOPIK II': [
    { title: 'Đề thi thử TOPIK II · Bộ đề #1', listening: 10, reading: 10, duration: 90 },
    { title: 'Đề thi thử TOPIK II · Bộ đề #2', listening: 10, reading: 10, duration: 90 },
    { title: 'Đề thi thử TOPIK II · Bộ đề #3', listening: 10, reading: 10, duration: 90 },
  ],
}

export default function TopikPage({ initialLevel = 'TOPIK I' }) {
  const [level, setLevel] = useState(initialLevel)
  const [mode, setMode] = useState('practice')
  const sets = demoSets[level]

  return <section className="topik-page">
    <div className="topik-titlebar"><div><p className="eyebrow">TOPIK · LUYỆN THI</p><h1>Luyện thi TOPIK</h1><p className="lede">Thi thử các bộ đề TOPIK tiếng Hàn, chọn chế độ luyện hoặc thi có giới hạn thời gian.</p></div><div className="topik-mark" aria-hidden="true">♧</div></div>
    <div className="topik-tabs" role="tablist" aria-label="Nội dung TOPIK"><button type="button" className="active" role="tab" aria-selected="true">♧ Đề thi thử TOPIK</button><button type="button" role="tab" aria-selected="false" disabled>▣ Học từ vựng TOPIK</button><button type="button" role="tab" aria-selected="false" disabled>◎ Luyện theo dạng</button></div>
    <div className="topik-level-heading"><h2>Chọn cấp độ TOPIK</h2><span>Dữ liệu mẫu</span></div>
    <div className="topik-levels">{levels.map(item => <button key={item} type="button" className={level === item ? 'selected' : ''} aria-pressed={level === item} onClick={() => setLevel(item)}>{item}{level === item && <span aria-hidden="true"> ✓</span>}</button>)}</div>
    <h2 className="topik-section-title">Chế độ làm bài</h2>
    <div className="topik-modes">{modes.map(item => <button key={item.id} type="button" className={'topik-mode ' + (mode === item.id ? 'selected' : '')} aria-pressed={mode === item.id} onClick={() => setMode(item.id)}><span className="topik-mode-icon" aria-hidden="true">{item.icon}</span><strong>{item.title}</strong><span>{item.description}</span></button>)}</div>
    <h2 className="topik-section-title">Danh sách bộ đề {level}</h2>
    <div className="topik-set-list">{sets.map(item => <Panel key={item.title} className="topik-set"><div><h3>{item.title}</h3><p>♬ {item.listening} câu nghe&nbsp;&nbsp; ▣ {item.reading} câu đọc&nbsp;&nbsp; ◷ {item.duration} phút</p></div><button type="button" onClick={() => window.alert('Màn làm bài sẽ được nối API sau.')}>Vào thi →</button></Panel>)}</div>
  </section>
}
