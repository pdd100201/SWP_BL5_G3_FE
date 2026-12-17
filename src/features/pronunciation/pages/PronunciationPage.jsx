import { useState } from 'react'
import { Panel } from '../../../shared/ui/UI.jsx'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { getCatalogSession } from '../../content-management/index.js'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { useDemoSession } from '../../../shared/hooks/useDemoSession.js'
import { demoSounds, demoStages } from '../pronunciationDemo.js'
import { useLandingLanguage, useText } from '../../language-settings/index.js'
import './pronunciation.css'

export default function PronunciationPage({ apiEnabled, embedded = false }) {
  const [language] = useLandingLanguage(); const t = useText(language)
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
    if (!window.speechSynthesis) { setNotice(t('Thiết bị không hỗ trợ đọc mẫu.')); return }
    const phrase = new SpeechSynthesisUtterance(sound.hangul)
    phrase.lang = 'ko-KR'
    phrase.onerror = () => setNotice(t('Không phát được âm mẫu.'))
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
      setNotice(error.status === 409 ? t('Hãy hoàn thành bài học trước.') : t('Không mở được phiên luyện.'))
    }
  }

  async function completeLesson() {
    if (!apiEnabled) {
      if (!completed.includes(stage.code)) setCompleted([...completed, stage.code])
      setActive({ ...active, status: 'COMPLETED' })
      setNotice(t('Đã hoàn thành bài luyện mẫu.'))
      return
    }
    try {
      const result = await accountRequest('/pronunciation/sessions/' + active.id + '/submission', active.session, 'PUT', { completedSoundCodes: active.lesson.sounds.map(sound => sound.code) })
      setActive({ ...active, ...result })
      setNotice(`${t('Đã lưu phiên luyện.')}${result.xp > 0 ? ` +${result.xp} XP` : ''}`)
    } catch { setNotice(t('Không lưu được phiên luyện.')) }
  }

  const showStageList = section === 'path' && !stage
  const showStageDetail = section === 'path' && stage && !active
  const showLesson = section === 'path' && active

  return <section className="pronunciation-page">
    {!embedded && <><h1>{t('Luyện phát âm')}</h1><p className="lede">{t('Lộ trình phát âm và bảng âm tiếng Hàn.')}</p><h2 className="pronunciation-study-title">{t('Bàn học')} <em>{t('của bạn')}</em></h2><p className="pronunciation-study-copy">{t('Luyện từng nhóm âm, nghe mẫu và ghi nhớ cách phát âm tiếng Hàn theo từng chặng.')}</p></>}
    <div className="pronunciation-tabs">{[['path','Lộ trình phát âm'],['chart','Bảng âm Hangul']].map(([id,label]) => <button key={id} aria-pressed={section === id} className={section === id ? 'selected' : ''} onClick={() => { setSection(id); setStage(null); setActive(null); setNotice('') }}>{t(label)}</button>)}</div>
    {section === 'path' && <p className="pronunciation-path-copy">{t('Các chặng được sắp theo thứ tự từ nền tảng đến quy tắc phát âm trong câu.')}</p>}
    {apiEnabled ? <ApiStatus error={current.error} retry={current.retry} loading={!current.data && !current.error} empty={section === 'path' ? stageItems?.length === 0 : soundItems?.length === 0} /> : <p>{t('Dữ liệu mẫu')} · {completed.length}/{demoStages.length} {t('chặng đã luyện')}</p>}
    {section === 'chart' && <div className="pronunciation-chart">{soundItems?.map(sound => <Panel key={sound.code}><h2 lang="ko">{sound.hangul}</h2><p>{t(sound.guidance)}</p>{sound.audioUrl ? <audio controls src={sound.audioUrl} /> : <button onClick={() => speak(sound)}>{t('Nghe mẫu')}</button>}</Panel>)}</div>}
    {showStageList && <div className="pronunciation-stages">{stageItems?.map((item, index) => <Panel key={item.code} className="pronunciation-stage">
      <div className="pronunciation-stage-top"><div><span className="pronunciation-stage-number">{t('Chặng')} {index + 1}</span><h2>{t(item.title)}</h2></div></div>
      <p>{t(item.description)}</p>
      {!apiEnabled && <><progress aria-label={t('Tiến độ chặng ') + (index + 1)} value={Number(completed.includes(item.code))} max={1} /><small>{completed.includes(item.code) ? t('Đã luyện') : t('Chưa luyện')}</small></>}
      <button onClick={() => { setStage(item); setNotice('') }}>{t('Mở chặng')}</button>
    </Panel>)}</div>}
    {showStageDetail && <div className="pronunciation-stage-detail">
      <button className="pronunciation-back" onClick={() => { setStage(null); setNotice('') }}>← {t('Về lộ trình')}</button>
      <Panel className="pronunciation-stage-summary"><h2>{t(stage.title)}</h2><p>{t('Chặng này có')} {lessonItems?.length || 0} {t('bài luyện')}. {t('Hãy hoàn thành từng bài để ghi nhớ cách phát âm tiếng Hàn.')}</p><button onClick={() => lessonItems?.[0] && startLesson(lessonItems[0])}>{t('Học bài 1')}</button></Panel>
      <Panel><h2>{t('Các bài trong chặng')}</h2><div className="pronunciation-lesson-grid">{lessonItems?.map((lesson, index) => <button key={lesson.code} className="pronunciation-lesson-card" onClick={() => startLesson(lesson)}><strong>{index + 1}</strong><small>{lesson.sounds?.length || 0} {t('âm')}</small></button>)}</div></Panel>
      {apiEnabled && <ApiStatus error={lessons.error} retry={lessons.retry} loading={!lessons.data && !lessons.error} empty={lessonItems?.length === 0} />}
    </div>}
    {showLesson && <div className="pronunciation-lesson-detail">
      <button className="pronunciation-back" onClick={() => { setActive(null); setNotice('') }}>← {t('Về danh sách bài')}</button>
      <p className="pronunciation-lesson-progress">{t(stage.title)} · {t('Bài luyện')}</p>
      <Panel><h2>{t(active.lesson.title)}</h2>{active.lesson.sounds.map(sound => <div className="pronunciation-sound-row" key={sound.code}><p lang="ko">{sound.hangul}</p><p>{t(sound.guidance)}</p>{sound.audioUrl ? <audio controls src={sound.audioUrl} /> : <button onClick={() => speak(sound)}>{t('Nghe mẫu')}</button>}</div>)}<button disabled={active.status === 'COMPLETED'} onClick={completeLesson}>{active.status === 'COMPLETED' ? t('Đã hoàn thành') : t('Xác nhận đã luyện các âm')}</button></Panel>
    </div>}
    {notice && <p role="status">{notice}</p>}
  </section>
}
