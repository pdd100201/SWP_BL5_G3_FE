import { useState } from 'react'
import { Panel } from '../../../shared/ui/UI.jsx'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { getCatalogSession } from '../../content-management/index.js'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { useDemoSession } from '../../../shared/hooks/useDemoSession.js'
import { grammarDemo } from '../grammarDemo.js'
import './grammar.css'

export default function GrammarPage({ apiEnabled, canSwitchSource }) {
  const [level, setLevel] = useState(1)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [notice, setNotice] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const params = new URLSearchParams({ level, q: search, category, status: status === 'UNMASTERED' ? '' : status })
  const [demoProgress, saveDemoProgress] = useDemoSession('grammar-sample', {})
  const list = useApiData(apiEnabled ? '/api/v1/reading/grammar-topics?' + params : null)
  const stats = useApiData(apiEnabled ? '/api/v1/reading/me/grammar-summary?level=' + level : null)
  const levelTopics = grammarDemo.filter(item => item.level === level)
  const normalize = text => text.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
  const items = apiEnabled ? list.data?.items : levelTopics.filter(item =>
    (!status || (status === 'UNMASTERED' ? demoProgress[item.code] !== 'MASTERED' : demoProgress[item.code] === status))
    && normalize(item.category).includes(normalize(category))
    && normalize(item.title + ' ' + item.pattern + ' ' + item.explanation).includes(normalize(search)))
  const visibleItems = apiEnabled && status === 'UNMASTERED' ? items?.filter(item => item.status !== 'MASTERED') : items
  const totalItems = visibleItems?.length ?? 0
  const pageCount = Math.max(1, Math.ceil(totalItems / pageSize))
  const pagedItems = visibleItems?.slice((page - 1) * pageSize, page * pageSize) ?? []
  const changePageSize = value => { setPageSize(Number(value)); setPage(1) }
  const overview = apiEnabled ? stats.data : {
    total: levelTopics.length,
    mastered: levelTopics.filter(item => demoProgress[item.code] === 'MASTERED').length,
    due: levelTopics.filter(item => demoProgress[item.code] === 'REVIEW').length,
  }
  return <section className="grammar-page">
    <h1>Ngữ pháp tiếng Hàn</h1><p className="lede">Tra cứu mẫu câu và đánh dấu chủ điểm cần ôn tập.</p>
    <div className="grammar-levels">{[1,2,3,4,5,6].map(value => <button key={value} aria-pressed={level === value} className={level === value ? 'selected' : ''} onClick={() => { setLevel(value); setPage(1) }}>TOPIK {value}</button>)}</div>
    {overview && <Panel className="grammar-overview"><h2>Sổ tay TOPIK {level}</h2><p>{overview.mastered}/{overview.total} chủ điểm đã thuộc · {overview.due} cần ôn{!apiEnabled && ' · Dữ liệu mẫu'}</p></Panel>}
    <div className="grammar-tools"><input aria-label="Tìm ngữ pháp" placeholder="Tìm mẫu câu..." value={search} maxLength={200} onChange={event => { setSearch(event.target.value); setPage(1) }} />
      <select aria-label="Trạng thái học" value={status} onChange={event => { setStatus(event.target.value); setPage(1) }}><option value="">Tất cả</option><option value="MASTERED">Đã thuộc</option><option value="UNMASTERED">Chưa thuộc</option></select>
      <input aria-label="Phân loại" placeholder="Phân loại..." value={category} onChange={event => { setCategory(event.target.value); setPage(1) }} /></div>
    {apiEnabled ? <ApiStatus error={list.error} loading={!list.data && !list.error} retry={list.retry} empty={visibleItems?.length === 0} />
      : !visibleItems.length && <p>Không tìm thấy chủ điểm phù hợp.</p>}
    {notice && <p role="status">{notice}</p>}
    <div className="grammar-grid">{pagedItems.map(item => { const mastered = item.status === 'MASTERED' || (!apiEnabled && demoProgress[item.code] === 'MASTERED'); return <Panel key={item.code} className="grammar-card">
      <div className="grammar-card-meta"><span>{item.category}</span><small>TOPIK {item.level}</small></div>
      <h3>{item.title}</h3><div className="grammar-pattern"><small>MẪU CÂU</small><strong>{item.pattern}</strong></div>
      <details><summary>Chi tiết</summary><p>{item.explanation}</p>{item.examples?.map((example,index) => <p key={index}><span lang="ko">{example.korean}</span><br />{example.translation}</p>)}</details>
      <button disabled={mastered} onClick={async () => {
        if (!apiEnabled) { saveDemoProgress({ ...demoProgress, [item.code]: 'MASTERED' }); return }
        try { const result = await accountRequest('/reading/me/grammar-topics/' + encodeURIComponent(item.code) + '/state', await getCatalogSession(), 'PUT', { status: 'MASTERED' }); list.retry(); stats.retry(); setNotice(`Đã đánh dấu thuộc. +${result.xp ?? 0} XP`) }
        catch { setNotice('Không lưu được trạng thái.') }
      }}>{mastered ? 'Đã thuộc' : 'Đánh dấu đã thuộc'}</button>
    </Panel> })}</div><div className="grammar-pagination"><span>Hiển thị {pagedItems.length} trên {totalItems} chủ điểm · Trang {page} / {pageCount}</span><div className="grammar-pagination-controls"><button type="button" disabled={page === 1} onClick={() => setPage(value => value - 1)} aria-label="Trang trước">‹</button><button type="button" className="selected" aria-current="page">{page}</button><button type="button" disabled={page === pageCount} onClick={() => setPage(value => value + 1)} aria-label="Trang sau">›</button><select value={pageSize} onChange={event => changePageSize(event.target.value)} aria-label="Số chủ điểm mỗi trang"><option value="5">5 / trang</option><option value="10">10 / trang</option><option value="20">20 / trang</option></select></div></div>
  </section>
}
