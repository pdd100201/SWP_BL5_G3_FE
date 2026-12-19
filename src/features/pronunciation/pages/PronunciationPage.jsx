import { useState } from 'react'
import { Panel } from '../../../shared/ui/UI.jsx'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { getCatalogSession } from '../../content-management/index.js'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import Listen from '../../../shared/ui/Listen.jsx'
import { useLandingLanguage, useText } from '../../language-settings/index.js'
import './pronunciation.css'

//Neu apiEnable = true: useApiData nhan URL va goi BE de lay chang tu DB --- = false thì useApiData nhan null nen khong goi BE
export default function PronunciationPage({ apiEnabled, embedded = false }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  //code dat trang thai ban dau
  //1. path la chon tab lo trinh phat am, vi vay khi mo /pronunciation, tab nay dc chon san
  const [section, setSection] = useState('path')

  //2. tiep theo code dat bien stage la chang ma learner dang mo? ban dau la null nghia la chua mo chang nao, nen man hinh se hen danh sach chang
  const [stage, setStage] = useState(null)

  //3. active la phien luyen bai dang mo, ban dau la null tuc learner chua vao bai luyen nao
  const [active, setActive] = useState(null)
  const [topic, setTopic] = useState(null)
  const [topicFilter, setTopicFilter] = useState('')
  const [search, setSearch] = useState('')
  const [topicPage, setTopicPage] = useState(1)
  const [itemPage, setItemPage] = useState(1)
  const [stagePage, setStagePage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [notice, setNotice] = useState('')

  //4. Tiep theo PronunciationPage chuan bi lay danh sach chang
  //O day useApiData la ham phu trach lay du lieu, no nhan dai chi API lay chang khi apiEnabled duoc bat
  //useApiData nhan dia chi /api/v1/pronunciation/stages va gui yeu cau GET toi BE de lay du lieu
  //code dat ten kt qua hook la stages
  const stages = useApiData(apiEnabled ? '/api/v1/pronunciation/stages' : null)
  const sounds = useApiData(apiEnabled && section === 'chart' ? '/api/v1/pronunciation/sounds' : null)
  const lessons = useApiData(apiEnabled && stage ? '/api/v1/pronunciation/stages/' + encodeURIComponent(stage.code) + '/lessons' : null)
  //Be tra 1 object co truong items, neu stages.data da co, stageItems nhan mang day, neu chua stageItems tam la []
  const stageItems = stages.data?.items ?? []
  const soundItems = sounds.data ?? []
  const lessonItems = lessons.data?.items ?? []
  const current = section === 'chart' ? sounds : stages
  async function startLesson(lesson) {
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
    try {
      const result = await accountRequest('/pronunciation/sessions/' + active.id + '/submission', active.session, 'PUT', { completedSoundCodes: active.lesson.sounds.map(sound => sound.code) })
      setActive({ ...active, ...result })
      setNotice(`${t('Đã lưu phiên luyện.')}${result.xp > 0 ? ` +${result.xp} XP` : ''}`)
    } catch { setNotice(t('Không lưu được phiên luyện.')) }
  }

  //3. khi chay lai pronunciationPage thi dong nay tinh lai, vua roi setStage(item) da lam stage co gia tri nen !stage la false ->danh sach chang k con hien thi
  const showStageList = section === 'path' && !stage
  //4. luc nay tab dang la path, stage chua chang vua chon/ luc nay active van la null
  const showStageDetail = section === 'path' && stage && !active
  const showLesson = section === 'path' && active
  const topics = Object.entries((soundItems ?? []).reduce((groups, sound) => { const name = sound.group || sound.category || t('Khác'); (groups[name] ??= []).push(sound); return groups }, {}))
  const visibleTopics = topics.map(([name, items]) => [name, items.filter(sound => !search.trim() || [sound.korean, sound.hangul, sound.meaning, sound.meaningVi, sound.romanization].some(value => String(value ?? '').toLocaleLowerCase('vi').includes(search.trim().toLocaleLowerCase('vi'))))]).filter(([name, items]) => (!topicFilter || name === topicFilter) && items.length)
  const topicPageSize = pageSize
  const itemPageSize = pageSize
  const topicPages = Math.max(1, Math.ceil(visibleTopics.length / topicPageSize))
  const pagedTopics = visibleTopics.slice((topicPage - 1) * topicPageSize, topicPage * topicPageSize)
  const selectedTopic = visibleTopics.find(([name]) => name === topic)
  const selectedItems = selectedTopic?.[1] ?? []
  const itemPages = Math.max(1, Math.ceil(selectedItems.length / itemPageSize))
  const stagePages = Math.max(1, Math.ceil((stageItems ?? []).length / pageSize))
  const pagedStages = (stageItems ?? []).slice((stagePage - 1) * pageSize, stagePage * pageSize)
  const pagedItems = selectedItems.slice((itemPage - 1) * itemPageSize, itemPage * itemPageSize)
  const getExamples = sound => {
    const examples = sound.examples ?? sound.examplesJson ?? []
    return Array.isArray(examples) ? examples : []
  }
  const changeSearch = value => { setSearch(value); setTopicPage(1); setTopic(null) }
  const changeTopicFilter = value => { setTopicFilter(value); setTopicPage(1); setTopic(null) }
  const changePageSize = value => { setPageSize(Number(value)); setTopicPage(1); setItemPage(1) }
  const openTopic = name => { setTopic(name); setItemPage(1) }

  return <section className="pronunciation-page">
    {!embedded && <><h1>{t('Luyện phát âm')}</h1><p className="lede">{t('Lộ trình phát âm và luyện từ vựng theo chủ đề.')}</p><h2 className="pronunciation-study-title">{t('Bàn học')} <em>{t('của bạn')}</em></h2><p className="pronunciation-study-copy">{t('Luyện từng nhóm âm, nghe mẫu và ghi nhớ cách phát âm tiếng Hàn theo từng chặng.')}</p></>}
    <div className="pronunciation-tabs">{[['path','Lộ trình phát âm'],['chart','Luyện phát âm']].map(([id,label]) => <button key={id} aria-pressed={section === id} className={section === id ? 'selected' : ''} onClick={() => { setSection(id); setStage(null); setActive(null); setTopic(null); setStagePage(1); setTopicPage(1); setItemPage(1); setNotice('') }}>{t(label)}</button>)}</div>
    {section === 'path' && <p className="pronunciation-path-copy">{t('Các chặng được sắp theo thứ tự từ nền tảng đến quy tắc phát âm trong câu.')}</p>}
    <ApiStatus error={current.error} retry={current.retry} loading={!current.data && !current.error} empty={section === 'path' ? stageItems.length === 0 : soundItems.length === 0} />
    {section === 'chart' && <><div className="pronunciation-topic-filters"><input type="search" value={search} placeholder={t('Tìm từ vựng hoặc chủ đề')} onChange={event => changeSearch(event.target.value)} /><select value={topicFilter} onChange={event => changeTopicFilter(event.target.value)}><option value="">{t('Tất cả chủ đề')}</option>{topics.map(([name]) => <option key={name} value={name}>{name}</option>)}</select></div><div className="pronunciation-chart">{topic === null ? pagedTopics.map(([name, items]) => <button type="button" className="pronunciation-topic-card" key={name} onClick={() => openTopic(name)}><strong>{name}</strong><span>{items.length} {t('từ vựng')}</span></button>) : selectedTopic && <section aria-labelledby={`pronunciation-topic-${topic}`}><button type="button" className="pronunciation-back" onClick={() => setTopic(null)}>← {t('Về chủ đề')}</button><h2 id={`pronunciation-topic-${topic}`}>{topic}</h2><div className="pronunciation-vocab-list">{pagedItems.map(sound => <Panel key={sound.code}><h3 lang="ko">{sound.korean ?? sound.hangul}</h3><p>{sound.romanization}</p><p>{sound.meaning ?? sound.meaningVi ?? sound.guidance}</p>{getExamples(sound).map((example, index) => <div className="pronunciation-example" key={`${sound.code}-example-${index}`}><strong>{example.korean ?? example.koreanText ?? example.text ?? ''}</strong><span>{example.meaning ?? example.meaningVi ?? example.translation ?? ''}</span></div>)}{sound.audioUrl ? <audio controls src={sound.audioUrl} /> : <Listen phrase={sound.korean ?? sound.hangul} label={t('Nghe mẫu')} />}</Panel>)}</div></section>}</div><div className="pronunciation-pagination"><span>{t('Hiển thị')} {topic === null ? pagedTopics.length : pagedItems.length} {t('trên')} {topic === null ? visibleTopics.length : selectedItems.length} {topic === null ? t('chủ đề') : t('từ vựng')} · {t('Trang')} {topic === null ? topicPage : itemPage} / {topic === null ? topicPages : itemPages}</span><div className="pronunciation-pagination-controls"><button type="button" aria-label={t('Trang trước')} disabled={(topic === null ? topicPage : itemPage) === 1} onClick={() => topic === null ? setTopicPage(page => page - 1) : setItemPage(page => page - 1)}>‹</button><button type="button" className="selected" aria-current="page">{topic === null ? topicPage : itemPage}</button><button type="button" aria-label={t('Trang sau')} disabled={(topic === null ? topicPage : itemPage) === (topic === null ? topicPages : itemPages)} onClick={() => topic === null ? setTopicPage(page => page + 1) : setItemPage(page => page + 1)}>›</button><select value={pageSize} onChange={event => changePageSize(event.target.value)} aria-label={t('Số mục mỗi trang')}><option value="5">5 / trang</option><option value="10">10 / trang</option><option value="20">20 / trang</option></select></div></div></>}
    {showStageList && <><div className="pronunciation-stages">{pagedStages.map((item, index) => <Panel key={item.code} className="pronunciation-stage">
      <div className="pronunciation-stage-top"><div><span className="pronunciation-stage-number">{t('Chặng')} {(stagePage - 1) * pageSize + index + 1}</span><h2>{t(item.title)}</h2></div></div>
      <p>{t(item.description)}</p>
      //1. Mo chang - chay setStage(item) - item la chang cu nut vua bam
      //2. setStage(item) luu chang do vao state, react thay state doi laij thi chya lai pronunciationPage de xac dinh man nao can hien thi
      <button onClick={() => { setStage(item); setNotice('') }}>{t('Mở chặng')}</button>
    </Panel>)}</div><div className="pronunciation-pagination"><span>{t('Hiển thị')} {pagedStages.length} {t('trên')} {stageItems?.length ?? 0} {t('chặng')} · {t('Trang')} {stagePage} / {stagePages}</span><div className="pronunciation-pagination-controls"><button type="button" aria-label={t('Trang trước')} disabled={stagePage === 1} onClick={() => setStagePage(page => page - 1)}>‹</button><button type="button" className="selected" aria-current="page">{stagePage}</button><button type="button" aria-label={t('Trang sau')} disabled={stagePage === stagePages} onClick={() => setStagePage(page => page + 1)}>›</button><select value={pageSize} onChange={event => changePageSize(event.target.value)} aria-label={t('Số chặng mỗi trang')}><option value="5">5 / trang</option><option value="10">10 / trang</option><option value="20">20 / trang</option></select></div></div></>}
    {showStageDetail && <div className="pronunciation-stage-detail">
      <button className="pronunciation-back" onClick={() => { setStage(null); setNotice('') }}>← {t('Về lộ trình')}</button>
      <Panel className="pronunciation-stage-summary"><h2>{t(stage.title)}</h2><p>{t('Chặng này có')} {lessonItems?.length || 0} {t('bài luyện')}. {t('Hãy hoàn thành từng bài để ghi nhớ cách phát âm tiếng Hàn.')}</p><button onClick={() => lessonItems?.[0] && startLesson(lessonItems[0])}>{t('Học bài 1')}</button></Panel>
      <Panel><h2>{t('Các bài trong chặng')}</h2><div className="pronunciation-lesson-grid">{lessonItems?.map((lesson, index) => <button key={lesson.code} className="pronunciation-lesson-card" onClick={() => startLesson(lesson)}><strong>{index + 1}</strong><small>{lesson.sounds?.length || 0} {t('âm')}</small></button>)}</div></Panel>
      <ApiStatus error={lessons.error} retry={lessons.retry} loading={!lessons.data && !lessons.error} empty={lessonItems.length === 0} />
    </div>}
    {showLesson && <div className="pronunciation-lesson-detail">
      <button className="pronunciation-back" onClick={() => { setActive(null); setNotice('') }}>← {t('Về danh sách bài')}</button>
      <p className="pronunciation-lesson-progress">{t(stage.title)} · {t('Bài luyện')}</p>
      <Panel><h2>{t(active.lesson.title)}</h2>{active.lesson.sounds.map(sound => <div className="pronunciation-sound-row" key={sound.code}><p lang="ko">{sound.hangul}</p><p>{t(sound.guidance)}</p>{sound.audioUrl ? <audio controls src={sound.audioUrl} /> : <Listen phrase={sound.hangul} label={t('Nghe mẫu')} />}</div>)}<button disabled={active.status === 'COMPLETED'} onClick={completeLesson}>{active.status === 'COMPLETED' ? t('Đã hoàn thành') : t('Xác nhận đã luyện các âm')}</button></Panel>
    </div>}
    {notice && <p role="status">{notice}</p>}
  </section>
}
