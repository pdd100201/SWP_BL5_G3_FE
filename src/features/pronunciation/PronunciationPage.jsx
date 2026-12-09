import { useState } from 'react'
import { Panel } from '../../shared/components/UI.jsx'
import './pronunciation.css'

// Temporary UI data. Replace this source with pronunciationApi when BE is ready.
const stages = [
  { number: 1, title: 'Phụ âm cơ bản', description: 'ㄱ, ㄴ, ㄷ, ㄹ và các âm đầu thường gặp.', learned: 0, total: 12, lessons: 4, unlocked: true },
  { number: 2, title: 'Nguyên âm đôi', description: 'ㅐ, ㅔ, ㅚ, ㅟ và cách phân biệt âm.', learned: 0, total: 10, lessons: 4, unlocked: false },
  { number: 3, title: 'Âm bật hơi', description: 'ㅋ, ㅌ, ㅍ, ㅊ và luyện nghe nhận diện.', learned: 0, total: 10, lessons: 4, unlocked: false },
  { number: 4, title: 'Âm căng', description: 'ㄲ, ㄸ, ㅃ, ㅆ, ㅉ trong từ và câu.', learned: 0, total: 12, lessons: 5, unlocked: false },
  { number: 5, title: 'Batchim cơ bản', description: 'Quy tắc phát âm phụ âm cuối trong tiếng Hàn.', learned: 0, total: 14, lessons: 5, unlocked: false },
  { number: 6, title: 'Nối âm và biến âm', description: 'Luyện phát âm tự nhiên trong câu hoàn chỉnh.', learned: 0, total: 14, lessons: 5, unlocked: false },
]

export default function PronunciationPage() {
  const [section, setSection] = useState('path')
  const [activeStage, setActiveStage] = useState(null)

  return <section className="pronunciation-page">
    <div className="pronunciation-heading"><div><p className="eyebrow">HANGUL · PHÁT ÂM</p><h1>Luyện phát âm</h1><p className="lede">Bảng âm tiếng Hàn và lộ trình ghép âm từ cơ bản đến nâng cao.</p></div><div className="pronunciation-mark" aria-hidden="true">♪</div></div>
    <>
    <div className="pronunciation-tabs" role="tablist" aria-label="Nội dung phát âm"><button type="button" className={section === 'path' ? 'selected' : ''} aria-selected={section === 'path'} onClick={() => setSection('path')}>♧ Lộ trình phát âm</button><button type="button" className={section === 'chart' ? 'selected' : ''} aria-selected={section === 'chart'} onClick={() => setSection('chart')}>▥ Bảng âm Hangul</button></div>
    {section === 'path' ? <>
      <p className="pronunciation-description">Học theo thứ tự từ âm cơ bản đến các quy tắc biến âm. Mỗi chặng gồm các bài nghe, nhận diện và luyện đọc.</p>
      <div className="pronunciation-stages">{stages.map(stage => <Panel key={stage.number} className={'pronunciation-stage' + (stage.unlocked ? ' unlocked' : ' locked')}><div className="pronunciation-stage-top"><div><span className="pronunciation-stage-number">Chặng {stage.number}</span><h2>{stage.title}</h2></div>{!stage.unlocked && <span aria-label="Đang khóa">🔒</span>}</div><p>{stage.description}</p><progress value={stage.learned} max={stage.total} aria-label={`Tiến độ ${stage.title}`} /><small>Đã học {stage.learned}/{stage.total} mục · {stage.lessons} bài</small><button type="button" disabled={!stage.unlocked} onClick={() => setActiveStage(stage.number)}>{stage.unlocked ? 'Bắt đầu' : 'Học chặng trước'}</button></Panel>)}</div>
    </> : <PronunciationChart />}</>
    {activeStage && <div className="pronunciation-notice" role="status">Chặng {activeStage} đang dùng dữ liệu mẫu. Màn luyện chi tiết sẽ nối API sau.</div>}
  </section>
}

function PronunciationChart() {
  const groups = [['Nguyên âm', ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ']], ['Phụ âm', ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ']], ['Âm bật hơi', ['ㅋ', 'ㅌ', 'ㅍ', 'ㅊ', 'ㅎ']]]
  return <div className="pronunciation-chart">{groups.map(([title, letters]) => <Panel key={title}><h2>{title}</h2><div>{letters.map(letter => <span key={letter} lang="ko">{letter}</span>)}</div></Panel>)}</div>
}
