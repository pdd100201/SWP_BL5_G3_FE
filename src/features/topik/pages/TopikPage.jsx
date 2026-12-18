import { useState } from 'react'
import { LinkButton, Panel } from '../../../shared/ui/UI.jsx'
import './topik.css'

const levels = ['TOPIK I', 'TOPIK II']
const modes = [
  { id: 'practice', icon: '♧', title: 'Chế độ luyện tập', description: 'Không giới hạn thời gian. Xem đáp án sau khi nộp bài.' },
  { id: 'exam', icon: '◷', title: 'Chế độ thi thật', description: 'Làm bài theo thời gian chuẩn và nộp bài để xem kết quả.' },
]
export default function TopikPage({ initialLevel = 'TOPIK I', tests = [], demo, canSwitchSource }) {
  const [level, setLevel] = useState(initialLevel)
  const [mode, setMode] = useState('practice')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const sets = (Array.isArray(tests) ? tests : []).filter(test => test?.level === level)
  const pageCount = Math.max(1, Math.ceil(sets.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const pagedSets = sets.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return <section className="topik-page">
    <div className="topik-titlebar"><div><p className="eyebrow">TOPIK · LUYỆN THI</p><h1>Luyện thi TOPIK</h1><p className="lede">Thi thử các bộ đề TOPIK tiếng Hàn, chọn chế độ luyện hoặc thi có giới hạn thời gian.</p></div><div className="topik-mark" aria-hidden="true">♧</div></div>
    <div className="topik-level-heading"><h2>Chọn cấp độ TOPIK</h2>{demo && <span>Dữ liệu mẫu</span>}</div>
    <div className="topik-levels">{levels.map(item => <button key={item} type="button" className={level === item ? 'selected' : ''} aria-pressed={level === item} onClick={() => { setLevel(item); setPage(1) }}>{item}{level === item && <span aria-hidden="true"> ✓</span>}</button>)}</div>
    <h2 className="topik-section-title">Chế độ làm bài</h2>
    <div className="topik-modes">{modes.map(item => <button key={item.id} type="button" className={'topik-mode ' + (mode === item.id ? 'selected' : '')} aria-pressed={mode === item.id} onClick={() => setMode(item.id)}><span className="topik-mode-icon" aria-hidden="true">{item.icon}</span><strong>{item.title}</strong><span>{item.description}</span></button>)}</div>
    <h2 className="topik-section-title">Danh sách bộ đề {level}</h2>
    <div className="topik-set-list">{pagedSets.map(item => {
      const questions = Array.isArray(item.questions) ? item.questions : []
      const listening = questions.filter(question => question.section === 'Nghe').length
      return <Panel key={item.id} className="topik-set">
        <div><h3>{item.title}</h3><p>{listening} câu nghe · {questions.length - listening} câu đọc · {item.duration} phút khi thi</p></div>
        <LinkButton to={'/learn/topik/set/' + item.id + '?mode=' + mode + (demo ? '&source=sample' : '')}>{mode === 'exam' ? 'Vào thi' : 'Luyện tập'} →</LinkButton>
      </Panel>
    })}</div>
    {!sets.length && <p>Chưa có bộ đề {level} được công bố.</p>}
    <div className="topik-pagination"><span>Hiển thị {pagedSets.length} trên {sets.length} bộ đề · Trang {currentPage} / {pageCount}</span><div className="topik-pagination-controls"><button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} aria-label="Trang trước">‹</button><button type="button" className="selected" aria-current="page">{currentPage}</button><button type="button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)} aria-label="Trang sau">›</button><select value={pageSize} onChange={event => { setPageSize(Number(event.target.value)); setPage(1) }} aria-label="Số bộ đề mỗi trang"><option value="5">5 / trang</option><option value="10">10 / trang</option><option value="20">20 / trang</option></select></div></div>
  </section>
}
