import { useState } from 'react'
import { Panel } from '../../../shared/ui/UI.jsx'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { getCatalogSession } from '../../content-management/index.js'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { useDemoSession } from '../../../shared/hooks/useDemoSession.js'
import { demoSounds, demoStages } from '../pronunciationDemo.js'
import './pronunciation.css'

export default function PronunciationPage({ apiEnabled, embedded = false }) {
  const [section, setSection] = useState('path')
  const [stage, setStage] = useState(null)
  const [active, setActive] = useState(null)
  const [notice, setNotice] = useState('')
  const [completed, setCompleted] = useDemoSession('pronunciation-sample', [])
  const stages = useApiData(apiEnabled ? '/api/v1/pronunciation/stages' : null)
  const sounds = useApiData(apiEnabled && section === 'chart' ? '/api/v1/pronunciation/sounds' : null)
  const lessons = useApiData(apiEnabled && stage ? '/api/v1/pronunciation/stages/' + encodeURIComponent(stage.code) + '/lessons' : null)
  const stageItems = apiEnabled ? stages.data?.items : demoStages
  const soundItems = apiEnabled ? sounds.data : demoSounds
  const lessonItems = apiEnabled ? lessons.data?.items : stage?.lessons
  const current = section === 'chart' ? sounds : stages
  function speak(sound) {
    if (!window.speechSynthesis) { setNotice('Thiết bị không hỗ trợ đọc mẫu.'); return }
    const phrase = new SpeechSynthesisUtterance(sound.hangul)
    phrase.lang = 'ko-KR'
    phrase.onerror = () => setNotice('Không phát được âm mẫu.')
    window.speechSynthesis.cancel(); window.speechSynthesis.speak(phrase)
  }
  async function startLesson(lesson) {
    if (!apiEnabled) { setActive({ lesson }); return }
    try {
      const session = await getCatalogSession()
      const result = await accountRequest('/pronunciation/sessions', session, 'POST', { lessonCode: lesson.code })
      setActive({ ...result, lesson, session })
      setNotice('')
    } catch (error) {
      setNotice(error.status === 409 ? 'Hãy hoàn thành bài học trước.' : 'Không mở được phiên luyện.')
    }
  }

  async function completeLesson() {
    if (!apiEnabled) {
      if (!completed.includes(stage.code)) setCompleted([...completed, stage.code])
      setActive({ ...active, status: 'COMPLETED' })
      setNotice('Đã hoàn thành bài luyện mẫu.')
      return
    }
    try {
      const result = await accountRequest('/pronunciation/sessions/' + active.id + '/submission', active.session, 'PUT', { completedSoundCodes: active.lesson.sounds.map(sound => sound.code) })
      setActive({ ...active, ...result })
      setNotice('Đã lưu phiên luyện.')
    } catch { setNotice('Không lưu được phiên luyện.') }
  }

  const showStageList = section === 'path' && !stage
  const showStageDetail = section === 'path' && stage && !active
  const showLesson = section === 'path' && active

  return <section className="pronunciation-page">
    {!embedded && <><h1>Luyện phát âm</h1><p className="lede">Lộ trình phát âm và bảng âm tiếng Hàn.</p><h2 className="pronunciation-study-title">Bàn học <em>của bạn</em></h2><p className="pronunciation-study-copy">Luyện từng nhóm âm, nghe mẫu và ghi nhớ cách phát âm tiếng Hàn theo từng chặng.</p></>}
    <div className="pronunciation-tabs">{[['path','Lộ trình phát âm'],['chart','Bảng âm Hangul']].map(([id,label]) => <button key={id} aria-pressed={section === id} className={section === id ? 'selected' : ''} onClick={() => { setSection(id); setStage(null); setActive(null) }}>{label}</button>)}</div>
    {section === 'path' && <p className="pronunciation-path-copy">Các chặng được sắp theo thứ tự từ nền tảng đến quy tắc phát âm trong câu.</p>}
    {apiEnabled ? <ApiStatus error={current.error} retry={current.retry} loading={!current.data && !current.error} empty={section === 'path' ? stageItems?.length === 0 : soundItems?.length === 0} /> : <p>Dữ liệu mẫu · {completed.length}/{demoStages.length} chặng đã luyện</p>}
    {section === 'chart' && <div className="pronunciation-chart">{soundItems?.map(sound => <Panel key={sound.code}><h2 lang="ko">{sound.hangul}</h2><p>{sound.guidance}</p>{sound.audioUrl ? <audio controls src={sound.audioUrl} /> : <button onClick={() => speak(sound)}>Nghe mẫu</button>}</Panel>)}</div>}
    {showStageList && <div className="pronunciation-stages">{stageItems?.map((item, index) => <Panel key={item.code} className="pronunciation-stage">
      <div className="pronunciation-stage-top"><div><span className="pronunciation-stage-number">Chặng {index + 1}</span><h2>{item.title}</h2></div></div>
      <p>{item.description}</p>
      {!apiEnabled && <><progress aria-label={'Tiến độ chặng ' + (index + 1)} value={Number(completed.includes(item.code))} max={1} /><small>{completed.includes(item.code) ? 'Đã luyện' : 'Chưa luyện'}</small></>}
      <button onClick={() => { setStage(item); setNotice('') }}>Mở chặng</button>
    </Panel>)}</div>}
    {showStageDetail && <div className="pronunciation-stage-detail">
      <button className="pronunciation-back" onClick={() => setStage(null)}>← Về lộ trình</button>
      <Panel className="pronunciation-stage-summary"><h2>{stage.title}</h2><p>Chặng này có {lessonItems?.length || 0} bài luyện. Hãy hoàn thành từng bài để ghi nhớ cách phát âm tiếng Hàn.</p><button onClick={() => lessonItems?.[0] && startLesson(lessonItems[0])}>Học bài 1</button></Panel>
      <Panel><h2>Các bài trong chặng</h2><div className="pronunciation-lesson-grid">{lessonItems?.map((lesson, index) => <button key={lesson.code} className="pronunciation-lesson-card" onClick={() => startLesson(lesson)}><strong>{index + 1}</strong><small>{lesson.sounds?.length || 0} âm</small></button>)}</div></Panel>
      {apiEnabled && <ApiStatus error={lessons.error} retry={lessons.retry} loading={!lessons.data && !lessons.error} empty={lessonItems?.length === 0} />}
    </div>}
    {showLesson && <div className="pronunciation-lesson-detail">
      <button className="pronunciation-back" onClick={() => setActive(null)}>← Về danh sách bài</button>
      <p className="pronunciation-lesson-progress">{stage.title} · Bài luyện</p>
      <Panel><h2>{active.lesson.title}</h2>{active.lesson.sounds.map(sound => <div className="pronunciation-sound-row" key={sound.code}><p lang="ko">{sound.hangul}</p><p>{sound.guidance}</p>{sound.audioUrl ? <audio controls src={sound.audioUrl} /> : <button onClick={() => speak(sound)}>Nghe mẫu</button>}</div>)}<button disabled={active.status === 'COMPLETED'} onClick={completeLesson}>{active.status === 'COMPLETED' ? 'Đã hoàn thành' : 'Xác nhận đã luyện các âm'}</button></Panel>
    </div>}
    {notice && <p role="status">{notice}</p>}
  </section>
}
