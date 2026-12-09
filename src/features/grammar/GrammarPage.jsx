import { useState } from 'react'
import { Panel } from '../../shared/components/UI.jsx'
import ApiStatus from '../../shared/components/ApiStatus.jsx'
import { useApiData } from '../../shared/services/useApiData.js'
import { getCatalogSession } from '../content-catalog/api/catalogApi.js'
import { accountRequest } from '../auth/api/accountAuthApi.js'
import './grammar.css'

export default function GrammarPage() {
  const [level, setLevel] = useState(1)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [notice, setNotice] = useState('')
  const params = new URLSearchParams({ level, q: search, category, status })
  const list = useApiData('/api/v1/reading/grammar-topics?' + params)
  const stats = useApiData('/api/v1/reading/me/grammar-summary?level=' + level)
  return <section className="grammar-page">
    <h1>Ngữ pháp tiếng Hàn</h1><p className="lede">Tra cứu mẫu câu và đánh dấu chủ điểm cần ôn tập.</p>
    <div className="grammar-levels">{[1,2,3,4,5,6].map(value => <button key={value} aria-pressed={level === value} className={level === value ? 'selected' : ''} onClick={() => setLevel(value)}>TOPIK {value}</button>)}</div>
    {stats.data && <Panel className="grammar-overview"><h2>Sổ tay TOPIK {level}</h2><p>{stats.data.mastered}/{stats.data.total} chủ điểm đã thuộc · {stats.data.due} cần ôn</p></Panel>}
    <div className="grammar-tools"><input aria-label="Tìm ngữ pháp" placeholder="Tìm mẫu câu..." value={search} maxLength={200} onChange={event => setSearch(event.target.value)} />
      <select aria-label="Trạng thái học" value={status} onChange={event => setStatus(event.target.value)}><option value="">Tất cả</option><option value="MASTERED">Đã thuộc</option><option value="REVIEW">Cần ôn</option></select>
      <input aria-label="Phân loại" placeholder="Phân loại..." value={category} onChange={event => setCategory(event.target.value)} /></div>
    <ApiStatus error={list.error} loading={!list.data && !list.error} retry={list.retry} empty={list.data?.items.length === 0} />
    {notice && <p role="status">{notice}</p>}
    <div className="grammar-grid">{list.data?.items.map(item => <Panel key={item.code} className="grammar-card">
      <div className="grammar-card-meta"><span>{item.category}</span><small>TOPIK {item.level}</small></div>
      <h3>{item.title}</h3><div className="grammar-pattern"><small>MẪU CÂU</small><strong>{item.pattern}</strong></div>
      <details><summary>Chi tiết</summary><p>{item.explanation}</p>{item.examples?.map((example,index) => <p key={index}><span lang="ko">{example.korean}</span><br />{example.translation}</p>)}</details>
      <button onClick={async () => {
        try { await accountRequest('/reading/me/grammar-topics/' + encodeURIComponent(item.code) + '/state', await getCatalogSession(), 'PUT', { status: 'MASTERED' }); list.retry(); stats.retry(); setNotice('Đã đánh dấu thuộc.') }
        catch { setNotice('Không lưu được trạng thái.') }
      }}>Đánh dấu đã thuộc</button>
    </Panel>)}</div>
  </section>
}
