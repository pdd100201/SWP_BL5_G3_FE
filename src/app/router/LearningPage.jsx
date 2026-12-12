import { LinkButton, Page, Panel } from '../../shared/ui/UI.jsx'
import { ReadingExercise as Reading } from '../../features/reading/index.jsx'

export default function Learn({ module, lesson, saved, onSave, sampleId }) {
  const complete = () => onSave({ complete: true })
  return <Page category={module.category} title={lesson && module.id !== 'reading' ? module.title : module.name} description={module.description}>
    {!lesson ? <Panel className="exercise">
      <span className={'module-icon ' + module.color} aria-hidden="true">{module.mark}</span>
      <h2>{module.title}</h2><p>{saved?.complete ? 'Đã hoàn thành' : saved?.step ? 'Đang học' : 'Bài luyện mẫu cho người mới bắt đầu.'}</p>
      <LinkButton to={'/learn/' + module.id + '/practice'}>{saved?.complete ? 'Xem lại bài' : 'Mở bài luyện'}</LinkButton>
      {module.id === 'hangul' && <p><a href="/hangul">Mở danh mục Hangul từ máy chủ</a></p>}
    </Panel> : <>
      <div className="page-tools">
        <LinkButton to={'/learn/' + module.id} secondary>← Về thư viện</LinkButton>
        {saved?.complete && <span className="badge success" role="status">Đã hoàn thành</span>}
      </div>
      {module.id === 'reading' && <Reading sampleId={sampleId} onComplete={complete} />}
    </>}
  </Page>
}
