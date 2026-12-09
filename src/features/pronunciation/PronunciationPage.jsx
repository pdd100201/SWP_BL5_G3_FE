import { useState } from 'react'
import { Panel } from '../../shared/components/UI.jsx'
import ApiStatus from '../../shared/components/ApiStatus.jsx'
import { useApiData } from '../../shared/services/useApiData.js'
import { getCatalogSession } from '../content-catalog/api/catalogApi.js'
import { accountRequest } from '../auth/api/accountAuthApi.js'
import './pronunciation.css'

export default function PronunciationPage() {
  const [section, setSection] = useState('path')
  const [stage, setStage] = useState(null)
  const [active, setActive] = useState(null)
  const [notice, setNotice] = useState('')
  const stages = useApiData('/api/v1/pronunciation/stages')
  const sounds = useApiData(section === 'chart' ? '/api/v1/pronunciation/sounds' : null)
  const lessons = useApiData(stage ? '/api/v1/pronunciation/stages/' + encodeURIComponent(stage.code) + '/lessons' : null)
  const current = section === 'chart' ? sounds : stages
  function speak(sound) {
    if (!window.speechSynthesis) { setNotice('Thiết bị không hỗ trợ đọc mẫu.'); return }
    const phrase = new SpeechSynthesisUtterance(sound.hangul)
    phrase.lang = 'ko-KR'
    phrase.onerror = () => setNotice('Không phát được âm mẫu.')
    window.speechSynthesis.cancel(); window.speechSynthesis.speak(phrase)
  }
  return <section className="pronunciation-page">
    <h1>Luyện phát âm</h1><p className="lede">Lộ trình phát âm và bảng âm tiếng Hàn.</p>
    <div className="pronunciation-tabs">{[['path','Lộ trình phát âm'],['chart','Bảng âm Hangul']].map(([id,label]) => <button key={id} aria-pressed={section === id} className={section === id ? 'selected' : ''} onClick={() => setSection(id)}>{label}</button>)}</div>
    <ApiStatus error={current.error} retry={current.retry} loading={!current.data && !current.error} empty={section === 'path' ? stages.data?.items.length === 0 : sounds.data?.length === 0} />
    {section === 'chart' ? <div className="pronunciation-chart">{sounds.data?.map(sound => <Panel key={sound.code}><h2 lang="ko">{sound.hangul}</h2><p>{sound.guidance}</p>{sound.audioUrl ? <audio controls src={sound.audioUrl} /> : <button onClick={() => speak(sound)}>Nghe mẫu</button>}</Panel>)}</div>
      : <div className="pronunciation-stages">{stages.data?.items.map(item => <Panel key={item.code} className="pronunciation-stage"><h2>{item.title}</h2><p>{item.description}</p><button onClick={() => { setStage(item); setActive(null) }}>Mở chặng</button></Panel>)}</div>}
    {stage && section === 'path' && <><h2>{stage.title}</h2><ApiStatus error={lessons.error} retry={lessons.retry} loading={!lessons.data && !lessons.error} empty={lessons.data?.items.length === 0} />
      {lessons.data?.items.map(lesson => <Panel key={lesson.code}><h3>{lesson.title}</h3><button onClick={async () => {
        try { const session = await getCatalogSession(); const result = await accountRequest('/pronunciation/sessions', session, 'POST', { lessonCode: lesson.code }); setActive({ ...result, lesson, session }); setNotice('') }
        catch(error) { setNotice(error.status === 409 ? 'Hãy hoàn thành bài học trước.' : 'Không mở được phiên luyện.') }
      }}>Bắt đầu</button></Panel>)}</>}
    {active && <Panel><h2>{active.lesson.title}</h2>{active.lesson.sounds.map(sound => <div key={sound.code}><p lang="ko">{sound.hangul}</p><p>{sound.guidance}</p>{sound.audioUrl ? <audio controls src={sound.audioUrl} /> : <button onClick={() => speak(sound)}>Nghe mẫu</button>}</div>)}
      <button disabled={active.status === 'COMPLETED'} onClick={async () => {
        try { const result = await accountRequest('/pronunciation/sessions/' + active.id + '/submission', active.session, 'PUT', { completedSoundCodes: active.lesson.sounds.map(sound => sound.code) }); setActive({ ...active, ...result }); setNotice('Đã lưu phiên luyện.') }
        catch { setNotice('Không lưu được phiên luyện.') }
      }}>Xác nhận đã luyện các âm</button></Panel>}
    {notice && <p role="status">{notice}</p>}
  </section>
}
