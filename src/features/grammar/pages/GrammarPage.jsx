import { useState } from 'react'
import { LinkButton, Panel } from '../../../shared/ui/UI.jsx'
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
  const params = new URLSearchParams({ level, q: search, category, status })
  const [demoProgress, saveDemoProgress] = useDemoSession('grammar-sample', {})
  const list = useApiData(apiEnabled ? '/api/v1/reading/grammar-topics?' + params : null)
  const stats = useApiData(apiEnabled ? '/api/v1/reading/me/grammar-summary?level=' + level : null)
  const levelTopics = grammarDemo.filter(item => item.level === level)
  const normalize = text => text.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
  const items = apiEnabled ? list.data?.items : levelTopics.filter(item =>
    (!status || demoProgress[item.code] === status)
    && normalize(item.category).includes(normalize(category))
    && normalize(item.title + ' ' + item.pattern + ' ' + item.explanation).includes(normalize(search)))
  const overview = apiEnabled ? stats.data : {
    total: levelTopics.length,
    mastered: levelTopics.filter(item => demoProgress[item.code] === 'MASTERED').length,
    due: levelTopics.filter(item => demoProgress[item.code] === 'REVIEW').length,
  }
  return <section className="grammar-page">
    <h1>Ngữ pháp tiếng Hàn</h1><p className="lede">Tra cứu mẫu câu và đánh dấu chủ điểm cần ôn tập.</p>
    <div className="page-tools">
      <LinkButton secondary to="/learn/reading">Đọc hiểu</LinkButton>
      {canSwitchSource && <LinkButton secondary to={apiEnabled ? '/grammar' : '/grammar?source=published'}>{apiEnabled ? 'Mẫu câu demo' : 'Chủ điểm đã công bố'}</LinkButton>}
    </div>
    <div className="grammar-levels">{[1,2,3,4,5,6].map(value => <button key={value} aria-pressed={level === value} className={level === value ? 'selected' : ''} onClick={() => setLevel(value)}>TOPIK {value}</button>)}</div>
    {overview && <Panel className="grammar-overview"><h2>Sổ tay TOPIK {level}</h2><p>{overview.mastered}/{overview.total} chủ điểm đã thuộc · {overview.due} cần ôn{!apiEnabled && ' · Dữ liệu mẫu'}</p></Panel>}
    <div className="grammar-tools"><input aria-label="Tìm ngữ pháp" placeholder="Tìm mẫu câu..." value={search} maxLength={200} onChange={event => setSearch(event.target.value)} />
      <select aria-label="Trạng thái học" value={status} onChange={event => setStatus(event.target.value)}><option value="">Tất cả</option><option value="MASTERED">Đã thuộc</option><option value="REVIEW">Cần ôn</option></select>
      <input aria-label="Phân loại" placeholder="Phân loại..." value={category} onChange={event => setCategory(event.target.value)} /></div>
    {apiEnabled ? <ApiStatus error={list.error} loading={!list.data && !list.error} retry={list.retry} empty={items?.length === 0} />
      : !items.length && <p>Không tìm thấy chủ điểm phù hợp.</p>}
    {notice && <p role="status">{notice}</p>}
    <div className="grammar-grid">{items?.map(item => <Panel key={item.code} className="grammar-card">
      <div className="grammar-card-meta"><span>{item.category}</span><small>TOPIK {item.level}</small></div>
      <h3>{item.title}</h3><div className="grammar-pattern"><small>MẪU CÂU</small><strong>{item.pattern}</strong></div>
      <details><summary>Chi tiết</summary><p>{item.explanation}</p>{item.examples?.map((example,index) => <p key={index}><span lang="ko">{example.korean}</span><br />{example.translation}</p>)}</details>
      <button disabled={!apiEnabled && demoProgress[item.code] === 'MASTERED'} onClick={async () => {
        if (!apiEnabled) { saveDemoProgress({ ...demoProgress, [item.code]: 'MASTERED' }); return }
        try { await accountRequest('/reading/me/grammar-topics/' + encodeURIComponent(item.code) + '/state', await getCatalogSession(), 'PUT', { status: 'MASTERED' }); list.retry(); stats.retry(); setNotice('Đã đánh dấu thuộc.') }
        catch { setNotice('Không lưu được trạng thái.') }
      }}>Đánh dấu đã thuộc</button>
      {!apiEnabled && <button className="secondary" disabled={demoProgress[item.code] === 'REVIEW'} onClick={() => saveDemoProgress({ ...demoProgress, [item.code]: 'REVIEW' })}>Đánh dấu cần ôn</button>}
    </Panel>)}</div>
  </section>
}
