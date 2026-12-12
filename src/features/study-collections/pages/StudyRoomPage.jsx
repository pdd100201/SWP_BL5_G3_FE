import { useState } from 'react'
import { LinkButton, Panel } from '../../../shared/ui/UI.jsx'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { PronunciationPage } from '../../pronunciation/index.jsx'
import { readingSamples } from '../../reading/index.js'
import './study-room.css'

const tabs = [['PRONUNCIATION','Phát âm'],['TEXTBOOK','Giáo trình Hàn ngữ'],['TOPIK','Luyện TOPIK'],['READING','Đọc hiểu']]
const textbooks = [
  ['한글', 'Làm quen với Hangul', 'Tập phân biệt nguyên âm và luyện thứ tự nét.', '/practise'],
  ['단어', 'Từ vựng đầu tiên', 'Ôn từ theo mặt chữ hoặc qua âm đọc.', '/recognize'],
  ['문법', 'Mẫu câu cơ bản', 'Học trợ từ và cách nối câu qua ví dụ song ngữ.', '/grammar'],
]
const topik = [
  ['TOPIK I', 'Ôn đề sơ cấp', 'Làm quen với câu hỏi nghe và đọc.', '/learn/topik?level=I'],
  ['TOPIK II', 'Ôn đề trung cấp', 'Luyện nghe và đọc với đoạn dài hơn.', '/learn/topik?level=II'],
]

export default function StudyRoomPage({ name, apiEnabled, canSwitchSource }) {
  const [section, setSection] = useState('PRONUNCIATION')
  const [selected, setSelected] = useState(null)
  const collections = useApiData(apiEnabled ? '/api/v1/study-room/collections?section=' + section : null)
  const lessons = useApiData(apiEnabled && selected ? '/api/v1/study-room/collections/' + encodeURIComponent(selected.code) + '/lessons' : null)
  const cards = section === 'TEXTBOOK' ? textbooks : section === 'TOPIK' ? topik : readingSamples.map(item =>
    [item.pattern, item.title, item.translation, '/learn/reading/practice?lesson=' + encodeURIComponent(item.id)])

  return <section className="study-room-page">
    <h1>Góc học</h1>
    <div className="study-room-section-heading">
      <div><h2>Bàn học <em>của {name || 'bạn'}</em></h2><p>Chọn bài để luyện phát âm, ôn chữ hoặc đọc tiếng Hàn.</p></div>
      {canSwitchSource && <LinkButton to={apiEnabled ? '/study-room' : '/study-room?source=published'} secondary>{apiEnabled ? 'Góc học mẫu' : 'Học liệu đã công bố'}</LinkButton>}
    </div>
    <nav className="study-room-nav" aria-label="Nội dung góc học">{tabs.map(([id,label]) => <button key={id} className={section === id ? 'selected' : ''} aria-pressed={section === id} onClick={() => { setSection(id); setSelected(null) }}>{label}</button>)}</nav>
    {!apiEnabled ? section === 'PRONUNCIATION' ? <PronunciationPage embedded /> : <div className="study-room-lessons">
      {cards.map(([label, title, description, route]) => <Panel className="study-room-lesson" key={route}>
        <small>{label}</small><h3>{title}</h3><p>{description}</p><LinkButton to={route} secondary>Mở bài →</LinkButton>
      </Panel>)}
    </div> : <>
    <ApiStatus error={collections.error} retry={collections.retry} loading={!collections.data && !collections.error} empty={collections.data?.items.length === 0} />
    <div className="study-room-lessons">{collections.data?.items.map(item => <button key={item.code} className="secondary" onClick={() => setSelected(item)}>{item.title}</button>)}</div>
    {selected && <><h2>{selected.title}</h2><ApiStatus error={lessons.error} retry={lessons.retry} loading={!lessons.data && !lessons.error} empty={lessons.data?.items.length === 0} />
      <div className="study-room-lessons">{lessons.data?.items.map(item => <Panel key={item.code} className="study-room-lesson"><h3>{item.title}</h3><p>{item.learnedCount}/{item.wordCount} mục đã học</p></Panel>)}</div></>}
    </>}
  </section>
}
