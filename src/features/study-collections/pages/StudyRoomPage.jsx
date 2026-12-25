import { useEffect, useRef, useState } from 'react'
import { LinkButton, Panel } from '../../../shared/ui/UI.jsx'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { useLandingLanguage, useText } from '../../language-settings/index.js'
import { readingSamples } from '../../reading/index.js'
import { demoStages } from '../../pronunciation/index.js'
import { getCatalogSession, gradeCatalogTest } from '../../content-management/index.js'
import './study-room.css'

// Goc hoc > Ban hoc > Phat am / Giao trinh Han ngu / Luyen TOPIK / Doc hieu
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

// Nhom dang chon quyet dinh bo bai can tai. Ma bo bai dung de lay danh sach bai hoc.
export default function StudyRoomPage({ name, apiEnabled }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  const [section, setSection] = useState('PRONUNCIATION')
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('')
  // Goc hoc > Ban hoc: Doi tab se tai lai danh sach bo bai theo section. Chi tai bai hoc khi da chon mot bo.
  const collections = useApiData(apiEnabled ? '/api/v1/study-room/collections?section=' + section : null)
  const lessons = useApiData(apiEnabled && selected ? '/api/v1/study-room/collections/' + encodeURIComponent(selected.code) + '/lessons' : null)
  // Goc hoc > Luyen TOPIK: Chi dong bo ket qua TOPIK da luu trong phien mot lan khi vao tab TOPIK.
  const syncedTopik = useRef(false)
  useEffect(() => {
    if (!apiEnabled || section !== 'TOPIK' || syncedTopik.current) return
    syncedTopik.current = true
    const prefix = 'dami:foundation:v1:topik-api:'
    const saved = Object.keys(sessionStorage).filter(key => key.startsWith(prefix)).flatMap(key => {
      try {
        const attempt = JSON.parse(sessionStorage.getItem(key))
        const testId = key.slice(prefix.length).replace(/:(true|false)$/, '')
        return attempt?.result && attempt.revision ? [{ testId, attempt }] : []
      } catch { return [] }
    })
    if (!saved.length) return
    getCatalogSession().then(session => Promise.allSettled(saved.map(({ testId, attempt }) =>
      gradeCatalogTest(session, testId, { revision: attempt.revision, answers: attempt.answers })
    ))).then(() => { collections.retry(); lessons.retry() }).catch(() => {})
  }, [apiEnabled, section])
  const cards = section === 'TEXTBOOK' ? textbooks : section === 'TOPIK' ? topik : readingSamples.map(item =>
    [item.pattern, item.title, item.translation, '/learn/reading/practice?lesson=' + encodeURIComponent(item.id)])
  // Tao the phat am mau cho nhanh hien thi khi API bi tat.
  const pronunciationCards = demoStages.map(stage => ({ ...stage, learned: 0 }))
  const activePronunciation = selected ?? pronunciationCards[3]

  return <section className="study-room-page">
    <nav className="study-room-breadcrumb" aria-label={t('Đường dẫn')}><a href="#/">{t('Trang chủ')}</a><span>/</span><a href="#/achievements">{t('Không gian & Tiến độ')}</a><span>/</span><strong>{t('Góc học')}</strong></nav>
    <h1>{t('Góc học')}</h1>
    <div className="study-room-section-heading">
      <div><h2>{t('Bàn học')} <em>{t('của')} {name || t('bạn')}</em></h2><p>{t('Chọn bài để luyện phát âm, ôn chữ hoặc đọc tiếng Hàn.')}</p></div>
    </div>
    {/* Bo loc > Tat ca / Chua hoc: chon tab va loc bai tren man Goc hoc. */}
    <div className="study-room-nav-row"><nav className="study-room-nav" aria-label={t('Nội dung góc học')}>{tabs.map(([id,label]) => <button key={id} className={section === id ? 'selected' : ''} aria-pressed={section === id} onClick={() => { setSection(id); setSelected(null) }}>{t(label)}</button>)}</nav><label className="study-room-filter"><span aria-hidden="true">⌕</span><span>{t('Bộ lọc')}: </span><select value={filter} onChange={event => setFilter(event.target.value)}><option value="">{t('Tất cả')}</option><option value="new">{t('Chưa học')}</option></select></label></div>
    {!apiEnabled ? section === 'PRONUNCIATION' ? <>
      <div className="study-room-category-grid">{pronunciationCards.filter(item => !filter || item.learned === 0).map(item => <button type="button" key={item.code} className={'study-room-category' + (activePronunciation.code === item.code ? ' selected' : '')} onClick={() => setSelected(item)}><span className="study-room-category-icon" lang="ko">{item.sounds[0]?.hangul ?? '가'}</span><span><strong>{t(item.title)}</strong><small>{item.sounds.length} {t('bài học')} · {item.learned}/{item.sounds.length} {t('mục đã học')}</small></span></button>)}</div>
      <div className="study-room-detail-heading"><div><h2>{t(activePronunciation.title)}</h2><p>{t(activePronunciation.description)}</p></div><small>{activePronunciation.sounds.length} {t('bài học')} · {activePronunciation.learned}/{activePronunciation.sounds.length} {t('mục đã học')}</small></div>
      <div className="study-room-lesson-list">{activePronunciation.sounds.map(sound => <Panel className="study-room-wide-lesson" key={sound.code}><div><strong lang="ko">{sound.hangul} <span className="study-room-lesson-name">· {t(activePronunciation.title)}</span></strong><p>{t(sound.guidance || activePronunciation.description)}</p><small>♧ {t('Luyện nghe')} · ◷ 15 {t('phút')} · ◉ {t('Độ khó')}: {t('Cơ bản')}</small></div><div className="study-room-lesson-action"><span>{t('Tiến độ')}: 0%</span><progress value="0" max="100" /><LinkButton to="/pronunciation" secondary>{t('Bắt đầu học')} →</LinkButton></div></Panel>)}</div>
    </> : <div className="study-room-lessons">
      {cards.map(([label, title, description, route]) => <Panel className="study-room-lesson" key={route}>
        <small>{t(label)}</small><h3>{t(title)}</h3><p>{t(description)}</p><LinkButton to={route} secondary>{t('Mở bài')} →</LinkButton>
      </Panel>)}
    </div> : section === 'TEXTBOOK' ? <div className="study-room-lessons">
      {cards.map(([label, title, description, route]) => <Panel className="study-room-lesson" key={route}>
        <small>{t(label)}</small><h3>{t(title)}</h3><p>{t(description)}</p><LinkButton to={route} secondary>{t('Mở bài')} →</LinkButton>
      </Panel>)}
    </div> : <>
    <ApiStatus error={collections.error} retry={collections.retry} loading={!collections.data && !collections.error} empty={collections.data?.items.length === 0} />
    <div className="study-room-lessons study-room-api-categories">{collections.data?.items.map(item => <button key={item.code} className="secondary" onClick={() => setSelected(item)}>{item.title}</button>)}</div>
    {selected && <><h2>{selected.title}</h2><ApiStatus error={lessons.error} retry={lessons.retry} loading={!lessons.data && !lessons.error} empty={lessons.data?.items.length === 0} />
      <div className="study-room-lesson-list">{lessons.data?.items.filter(item => !filter || !item.learnedCount).map(item => {
        // Bat dau hoc / Mo bai: chon duong dan theo nhom bai va ma bai hoc.
        const route = section === 'PRONUNCIATION' ? '/pronunciation'
          : section === 'TOPIK' ? '/learn/topik'
            : section === 'READING' ? '/learn/reading/practice?lesson=' + encodeURIComponent(item.sourceCode || item.code)
              : '/practise'
        // Tien do: uu tien phan tram tu API, neu thieu thi tinh theo so muc da hoc.
        const percent = item.progressPercent ?? (item.wordCount ? Math.round(100 * item.learnedCount / item.wordCount) : 0)
        return <Panel key={item.code} className="study-room-wide-lesson"><div><h3>{item.title}</h3><p>{item.learnedCount}/{item.wordCount} {t('mục đã học')}</p></div><div className="study-room-lesson-action"><span>{t('Tiến độ')}: {percent}%</span><progress value={percent} max="100" /><LinkButton to={route} secondary>{t('Bắt đầu học')} →</LinkButton></div></Panel>
      })}</div></>}
    </>}
  </section>
}
