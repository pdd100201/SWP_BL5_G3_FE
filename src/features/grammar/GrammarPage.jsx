import { useMemo, useState } from 'react'
import { Panel } from '../../shared/components/UI.jsx'
import './grammar.css'

// Temporary UI data. Replace this source with grammarApi when BE is ready.
const levels = [1, 2, 3, 4, 5, 6]
const categories = ['Tất cả', 'Ngữ tố', 'Từ loại', 'Cụm từ', 'Thành phần câu']
const demoGrammar = [
  { level: 1, category: 'Từ loại', title: '은/는 · Chủ đề của câu', pattern: 'Danh từ + 은/는', example: '저는 학생이에요.' },
  { level: 1, category: 'Từ loại', title: '이/가 · Chủ ngữ của câu', pattern: 'Danh từ + 이/가', example: '친구가 와요.' },
  { level: 1, category: 'Cụm từ', title: '에 · Địa điểm và thời gian', pattern: 'Địa điểm / thời gian + 에', example: '학교에 가요.' },
  { level: 2, category: 'Thành phần câu', title: '고 싶다 · Muốn làm gì', pattern: 'Động từ + 고 싶다', example: '한국어를 배우고 싶어요.' },
  { level: 2, category: 'Ngữ tố', title: '았/었어요 · Thì quá khứ', pattern: 'Gốc động từ + 았/었어요', example: '어제 책을 읽었어요.' },
  { level: 3, category: 'Cụm từ', title: '기 때문에 · Bởi vì', pattern: 'Mệnh đề + 기 때문에', example: '비가 오기 때문에 집에 있어요.' },
]

export default function GrammarPage() {
  const [level, setLevel] = useState(1)
  const [category, setCategory] = useState('Tất cả')
  const [search, setSearch] = useState('')
  const [knownOnly, setKnownOnly] = useState(false)
  const entries = useMemo(() => demoGrammar.filter(item => item.level === level && (category === 'Tất cả' || item.category === category) && (!search || `${item.title} ${item.pattern} ${item.example}`.toLocaleLowerCase().includes(search.toLocaleLowerCase()))), [level, category, search])

  return <section className="grammar-page">
    <div className="grammar-heading"><div><p className="eyebrow">TOPIK · NGỮ PHÁP</p><h1>Ngữ pháp tiếng Hàn</h1><p className="lede">Tra cứu các chủ điểm ngữ pháp tiếng Hàn và luyện tập theo cấp độ TOPIK.</p></div><div className="grammar-mark" aria-hidden="true">문</div></div>
    <div className="grammar-levels">{levels.map(item => <button key={item} type="button" className={level === item ? 'selected' : ''} aria-pressed={level === item} onClick={() => setLevel(item)}>TOPIK {item}<small>{item === 1 ? '12' : item === 2 ? '18' : item === 3 ? '24' : '30'} mục</small></button>)}</div>
    <Panel className="grammar-overview"><div><p className="eyebrow">SỔ TAY NGỮ PHÁP TOPIK {level}</p><h2>Ngữ pháp TOPIK {level}</h2><p>Học các mẫu câu quan trọng, xem ví dụ và đánh dấu chủ điểm cần ôn tập.</p></div><div className="grammar-stats"><strong>0%</strong><span>Đã thuộc</span><strong>{entries.length}</strong><span>Đang hiển thị</span><strong>{demoGrammar.filter(item => item.level === level).length}</strong><span>Tổng mẫu</span></div></Panel>
    <div className="grammar-tools"><label className="grammar-search">⌕<input value={search} onChange={event => setSearch(event.target.value)} placeholder="Tìm điểm ngữ pháp, từ khóa..." aria-label="Tìm điểm ngữ pháp" /></label><button type="button" className={!knownOnly ? 'selected' : 'secondary'} onClick={() => setKnownOnly(false)}>Tất cả</button><button type="button" className={knownOnly ? 'selected' : 'secondary'} onClick={() => setKnownOnly(true)}>☆ Đã thuộc</button></div>
    <div className="grammar-filters">{categories.map(item => <button key={item} type="button" className={category === item ? 'selected' : ''} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
    <div className="grammar-grid">{entries.length ? entries.map(item => <Panel key={item.title} className="grammar-card"><div className="grammar-card-meta"><span>{item.category}</span><small>TOPIK {item.level}</small></div><h3>{item.title}</h3><div className="grammar-pattern"><small>MẪU CÂU</small><strong>{item.pattern}</strong></div><p lang="ko">{item.example}</p><button type="button" onClick={() => window.alert('Chi tiết ngữ pháp sẽ được nối API sau.')}>Chi tiết →</button></Panel>) : <Panel className="grammar-empty"><h2>Không có chủ điểm phù hợp</h2><p>Thử đổi cấp độ, bộ lọc hoặc từ khóa tìm kiếm.</p></Panel>}</div>
  </section>
}
