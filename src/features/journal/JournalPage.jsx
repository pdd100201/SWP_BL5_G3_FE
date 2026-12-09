import { useState } from 'react'
import { LinkButton, Panel } from '../../shared/components/UI.jsx'
import WritingJournal from './components/WritingJournal.jsx'
import './journal.css'

// Temporary UI data. Replace this source with journalApi when BE is ready.
const postcards = [
  { title: 'Mùa xuân đầu tiên', requirement: 'Viết chữ đầu tiên', progress: '0/1 chữ', unlocked: true },
  { title: 'Cơn mưa chiều', requirement: 'Viết 3 chữ', progress: '0/3 chữ', unlocked: true },
  { title: 'Đèn lồng ngõ nhỏ', requirement: 'Viết 6 chữ', progress: '0/6 chữ', unlocked: true },
  { title: 'Tách trà chiều', requirement: 'Viết 10 chữ', progress: '0/10 chữ', unlocked: true },
]
const comingSoon = [
  { title: 'Trăng tròn', requirement: 'Viết 15 chữ', progress: '0/15 chữ' },
  { title: 'Đêm tuyết đầu', requirement: 'Streak 15 ngày', progress: '0/15 ngày' },
  { title: 'Hoa anh đào', requirement: 'Hoàn thành TOPIK 1', progress: 'TOPIK 1' },
  { title: 'Trưa hè về sau', requirement: 'Viết 50 chữ', progress: '0/50 chữ' },
]

export default function JournalPage({ apiEnabled, session }) {
  const [tab, setTab] = useState('postcards')
  const [search, setSearch] = useState('')
  const visiblePostcards = postcards.filter(item => !search || item.title.toLocaleLowerCase().includes(search.toLocaleLowerCase()))

  return <section className="journal-page">
    <div className="journal-heading"><div><p className="eyebrow">KHÔNG GIAN & TIẾN ĐỘ</p><h1>Nhật ký</h1><p className="lede">Những trang học tập và dấu mốc bạn đã tạo trong hành trình tiếng Hàn.</p></div><div className="journal-mark" aria-hidden="true">▤</div></div>
    <div className="journal-tabs" role="tablist" aria-label="Nội dung nhật ký">{[['postcards', 'Postcards · 0/8'], ['stickers', 'Sticker · 0/20'], ['writing', 'Nhật ký viết'], ['garden', '☘ Khu vườn']].map(([id, label]) => <button key={id} type="button" className={tab === id ? 'selected' : ''} aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>)}</div>
    {tab === 'postcards' ? <>
      <div className="journal-board-heading"><div><h2>Hành trình bằng <em>postcard & sticker</em></h2><p>Hoàn thành các cột mốc nhỏ để mở thêm những khung cảnh trong nhật ký.</p></div><strong>Tháng 12 · 2026</strong></div>
      <div className="journal-board"><div className="journal-board-column"><h3>Đang học</h3><div className="journal-card-grid">{visiblePostcards.map(item => <JournalCard key={item.title} item={item} />)}</div></div><div className="journal-board-column locked-column"><h3>Sắp mở...</h3><div className="journal-card-grid">{comingSoon.map(item => <JournalCard key={item.title} item={{ ...item, unlocked: false }} />)}</div></div></div>
    </> : tab === 'writing' && apiEnabled
      ? session?.authenticated && session.role === 'learner'
        ? <WritingJournal session={session} />
        : <Panel><p>Đăng nhập bằng tài khoản học viên để mở nhật ký viết.</p><LinkButton to="/login">Đăng nhập</LinkButton></Panel>
      : <JournalPlaceholder tab={tab} />}
    {tab === 'postcards' && <div className="journal-search"><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Tìm postcard..." aria-label="Tìm postcard" /></div>}
  </section>
}

function JournalCard({ item }) {
  return <Panel className={'journal-card' + (item.unlocked ? '' : ' locked')}><div className="journal-card-art" aria-hidden="true">{item.unlocked ? '✦' : '🔒'}</div><h3>“{item.title}”</h3><p>{item.progress}</p><small>{item.requirement}</small></Panel>
}

function JournalPlaceholder({ tab }) {
  const labels = { stickers: 'Sticker', writing: 'Nhật ký viết', garden: 'Khu vườn' }
  return <Panel className="journal-placeholder"><span className="journal-placeholder-icon" aria-hidden="true">{tab === 'garden' ? '☘' : '✎'}</span><h2>{labels[tab]}</h2><p>Nội dung {labels[tab].toLocaleLowerCase()} sẽ được tải từ API khi tính năng này được triển khai.</p></Panel>
}
