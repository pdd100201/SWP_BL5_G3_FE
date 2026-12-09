import { useState } from 'react'
import { LinkButton, Panel } from '../../shared/components/UI.jsx'
import ApiStatus from '../../shared/components/ApiStatus.jsx'
import { useApiData } from '../../shared/services/useApiData.js'
import WritingJournal from './components/WritingJournal.jsx'
import './journal.css'

export default function JournalPage({ apiEnabled, session }) {
  const [tab, setTab] = useState('postcards')
  const path = tab === 'postcards' || tab === 'stickers' ? '/api/v1/journal/me/' + tab : null
  const list = useApiData(path)
  return <section className="journal-page">
    <h1>Nhật ký</h1><p className="lede">Những dấu mốc trong hành trình học tiếng Hàn.</p>
    <div className="journal-tabs">{[['postcards','Postcards'],['stickers','Sticker'],['writing','Nhật ký viết'],['garden','Khu vườn']].map(([id,label]) => <button key={id} className={tab === id ? 'selected' : ''} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>)}</div>
    {path && <><ApiStatus error={list.error} retry={list.retry} loading={!list.data && !list.error} empty={list.data?.items.length === 0} />
      <div className="journal-card-grid">{list.data?.items.map(item => <Panel key={item.code} className={'journal-card' + (item.unlocked ? '' : ' locked')}>
        <div className="journal-card-art">{item.imageUrl ? <img src={item.imageUrl} alt={item.title} style={{ maxWidth: '100%', maxHeight: 120 }} /> : item.unlocked ? '✦' : '🔒'}</div>
        <h3>{item.title}</h3><p>{item.requirement}</p><small>{item.unlocked ? 'Đã mở khóa' : 'Chưa mở khóa'}</small>
      </Panel>)}</div></>}
    {tab === 'writing' && (apiEnabled && session?.authenticated && session.role === 'learner'
      ? <WritingJournal session={session} />
      : <Panel><p>Đăng nhập bằng tài khoản học viên để mở nhật ký viết.</p><LinkButton to="/login">Đăng nhập</LinkButton></Panel>)}
    {tab === 'garden' && <Panel><h2>Khu vườn</h2><p>Theo dõi những phần thưởng đã mở trong hành trình học.</p><LinkButton to="/achievements">Xem hành trình</LinkButton></Panel>}
  </section>
}
