import { useState } from 'react'
import { Panel } from '../../shared/components/UI.jsx'
import ApiStatus from '../../shared/components/ApiStatus.jsx'
import { useApiData } from '../../shared/services/useApiData.js'
import './study-room.css'

const tabs = [['PRONUNCIATION','Lộ trình phát âm'],['TEXTBOOK','Giáo trình Hàn ngữ'],['TOPIK','TOPIK'],['READING','Đọc hiểu']]
export default function StudyRoomPage() {
  const [section, setSection] = useState('PRONUNCIATION')
  const [selected, setSelected] = useState(null)
  const collections = useApiData('/api/v1/study-room/collections?section=' + section)
  const lessons = useApiData(selected ? '/api/v1/study-room/collections/' + encodeURIComponent(selected.code) + '/lessons' : null)
  return <section className="pronunciation-page">
    <h1>Góc học</h1><p className="lede">Các bộ học và bài học tiếng Hàn của bạn.</p>
    <nav className="study-room-nav" aria-label="Nội dung góc học">{tabs.map(([id,label]) => <button key={id} className={section === id ? 'selected' : ''} aria-pressed={section === id} onClick={() => { setSection(id); setSelected(null) }}>{label}</button>)}</nav>
    <ApiStatus error={collections.error} retry={collections.retry} loading={!collections.data && !collections.error} empty={collections.data?.items.length === 0} />
    <div className="study-room-lessons">{collections.data?.items.map(item => <button key={item.code} className="secondary" onClick={() => setSelected(item)}>{item.title}</button>)}</div>
    {selected && <><h2>{selected.title}</h2><ApiStatus error={lessons.error} retry={lessons.retry} loading={!lessons.data && !lessons.error} empty={lessons.data?.items.length === 0} />
      <div className="study-room-lessons">{lessons.data?.items.map(item => <Panel key={item.code} className="study-room-lesson"><h3>{item.title}</h3><p>{item.learnedCount}/{item.wordCount} mục đã học</p></Panel>)}</div></>}
  </section>
}
