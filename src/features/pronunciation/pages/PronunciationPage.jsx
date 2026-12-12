import { useState } from 'react'
import { LinkButton, Panel } from '../../../shared/ui/UI.jsx'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { getCatalogSession } from '../../content-management/index.js'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { useDemoSession } from '../../../shared/hooks/useDemoSession.js'
import { demoSounds, demoStages } from '../pronunciationDemo.js'
import './pronunciation.css'

export default function PronunciationPage({ apiEnabled, canSwitchSource, embedded = false }) {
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
  return <section className="pronunciation-page">
    {!embedded && <><h1>Luyện phát âm</h1><p className="lede">Lộ trình phát âm và bảng âm tiếng Hàn.</p></>}
    {canSwitchSource && <div className="page-tools"><LinkButton secondary to={apiEnabled ? '/pronunciation' : '/pronunciation?source=published'}>{apiEnabled ? 'Lộ trình mẫu' : 'Bài đã công bố'}</LinkButton></div>}
    <div className="pronunciation-tabs">{[['path','Lộ trình phát âm'],['chart','Bảng âm Hangul']].map(([id,label]) => <button key={id} aria-pressed={section === id} className={section === id ? 'selected' : ''} onClick={() => setSection(id)}>{label}</button>)}</div>
    {apiEnabled ? <ApiStatus error={current.error} retry={current.retry} loading={!current.data && !current.error} empty={section === 'path' ? stageItems?.length === 0 : soundItems?.length === 0} /> : <p>Dữ liệu mẫu · {completed.length}/{demoStages.length} chặng đã luyện</p>}
    {section === 'chart' ? <div className="pronunciation-chart">{soundItems?.map(sound => <Panel key={sound.code}><h2 lang="ko">{sound.hangul}</h2><p>{sound.guidance}</p>{sound.audioUrl ? <audio controls src={sound.audioUrl} /> : <button onClick={() => speak(sound)}>Nghe mẫu</button>}</Panel>)}</div>
      : <div className="pronunciation-stages">{stageItems?.map((item, index) => <Panel key={item.code} className="pronunciation-stage">
        <div className="pronunciation-stage-top"><div><span className="pronunciation-stage-number">Chặng {index + 1}</span><h2>{item.title}</h2></div></div>
        <p>{item.description}</p>
        {!apiEnabled && <><progress aria-label={'Tiến độ chặng ' + (index + 1)} value={Number(completed.includes(item.code))} max={1} /><small>{completed.includes(item.code) ? 'Đã luyện' : 'Chưa luyện'}</small></>}
        <button onClick={() => { setStage(item); setActive(null); setNotice('') }}>Mở chặng</button>
      </Panel>)}</div>}
    {stage && section === 'path' && <><h2>{stage.title}</h2>{apiEnabled && <ApiStatus error={lessons.error} retry={lessons.retry} loading={!lessons.data && !lessons.error} empty={lessonItems?.length === 0} />}
      {lessonItems?.map(lesson => <Panel key={lesson.code}><h3>{lesson.title}</h3><button onClick={async () => {
        if (!apiEnabled) { setActive({ lesson }); setNotice(''); return }
        try { const session = await getCatalogSession(); const result = await accountRequest('/pronunciation/sessions', session, 'POST', { lessonCode: lesson.code }); setActive({ ...result, lesson, session }); setNotice('') }
        catch(error) { setNotice(error.status === 409 ? 'Hãy hoàn thành bài học trước.' : 'Không mở được phiên luyện.') }
      }}>Bắt đầu</button></Panel>)}</>}
    {active && section === 'path' && <Panel><h2>{active.lesson.title}</h2>{active.lesson.sounds.map(sound => <div key={sound.code}><p lang="ko">{sound.hangul}</p><p>{sound.guidance}</p>{sound.audioUrl ? <audio controls src={sound.audioUrl} /> : <button onClick={() => speak(sound)}>Nghe mẫu</button>}</div>)}
      <button disabled={active.status === 'COMPLETED'} onClick={async () => {
        if (!apiEnabled) {
          if (!completed.includes(stage.code)) setCompleted([...completed, stage.code])
          setActive({ ...active, status: 'COMPLETED' })
          setNotice('Đã hoàn thành chặng mẫu.')
          return
        }
        try { const result = await accountRequest('/pronunciation/sessions/' + active.id + '/submission', active.session, 'PUT', { completedSoundCodes: active.lesson.sounds.map(sound => sound.code) }); setActive({ ...active, ...result }); setNotice('Đã lưu phiên luyện.') }
        catch { setNotice('Không lưu được phiên luyện.') }
      }}>Xác nhận đã luyện các âm</button></Panel>}
    {notice && <p role="status">{notice}</p>}
  </section>
}
