import { useState } from 'react'
import { LinkButton, Page, Panel } from '../../../shared/components/UI.jsx'
import { modules } from '../../learning/modules.js'
import { changeDraft, initialDraft } from '../../learning/learningState.js'
import './workspace.css'

const states = { draft: 'Bản nháp', pending: 'Chờ duyệt', changes: 'Yêu cầu chỉnh sửa', published: 'Đã công bố' }

function Editor({ module, role, entry, onSave, listPath }) {
  const [title, setTitle] = useState(entry.title)
  const [description, setDescription] = useState(entry.description)
  const [reason, setReason] = useState('')
  const [feedback, setFeedback] = useState('')
  const editable = role === 'manager' && ['draft', 'changes'].includes(entry.status)
  const reviewing = role === 'manager' && entry.status === 'pending'

  function apply(action) {
    const next = changeDraft(entry, role, action, { title, description, reason })
    if (next === entry) {
      setFeedback('Hãy điền đầy đủ thông tin bắt buộc.')
      return
    }
    onSave(next)
    setReason('')
    setFeedback(action === 'save' ? 'Đã lưu bản nháp.' : '')
  }

  return <Page category={module.name} title="Chi tiết nội dung" description="Dữ liệu thử nghiệm dùng trong phiên trình duyệt.">
    <div className="page-tools"><LinkButton secondary to={listPath}>← Danh sách nội dung</LinkButton><span className="badge" role="status">{states[entry.status]}</span></div>
    <Panel className="exercise">
      {entry.reason && <p><strong>Lý do trả sửa</strong> · {entry.reason}</p>}
      {editable ? <form className="form" onSubmit={event => { event.preventDefault(); apply(event.nativeEvent.submitter?.value ?? 'submit') }}>
        <label>Tên bài<input required maxLength={120} value={title} onChange={event => setTitle(event.target.value)} /></label>
        <label>Nội dung<textarea rows={5} maxLength={4000} value={description} onChange={event => setDescription(event.target.value)} /></label>
        <details><summary>Xem trước bài</summary><h2>{title || 'Chưa đặt tên'}</h2><p className="preserve-lines">{description || 'Chưa có nội dung.'}</p></details>
        <div className="actions"><button value="save" className="secondary">Lưu nháp</button><button value="submit">Gửi duyệt</button></div>
      </form> : <><h2>{entry.title}</h2><p className="preserve-lines">{entry.description || 'Chưa có nội dung.'}</p></>}
      {reviewing && <form className="form" onSubmit={event => { event.preventDefault(); apply('return') }}>
        <label>Lý do trả sửa<textarea required maxLength={1000} rows={3} value={reason} onChange={event => setReason(event.target.value)} /></label>
        <div className="actions"><button className="secondary">Trả sửa</button><button type="button" onClick={() => apply('approve')}>Duyệt và công bố</button></div>
      </form>}
      {feedback && <p role="status">{feedback}</p>}
    </Panel>
  </Page>
}

export default function Workspace({ role, module, drafts, saveDrafts, moduleIds, storageError, area = 'workspace' }) {
  const manager = area === 'review'
  const listPath = manager ? '/review' : '/workspace'
  const [status, setStatus] = useState(manager ? 'pending' : '')
  const entries = modules.filter(item => moduleIds.includes(item.id)).map(item => ({
    ...item, entry: drafts[item.id] ?? initialDraft(item.title),
  })).filter(item => !manager || item.entry.status !== 'draft')
  const options = Object.entries(states).filter(([id]) => !manager || id !== 'draft')
  const visible = entries.filter(item => !status || item.entry.status === status)

  return <>
    {storageError && <p role="status">Không lưu được thay đổi trong phiên trình duyệt.</p>}
    {module ? <Editor key={module.id} module={module} role={role} listPath={listPath}
      entry={drafts[module.id] ?? initialDraft(module.title)}
      onSave={entry => saveDrafts({ ...drafts, [module.id]: entry })} /> :
      <Page title={manager ? 'Kiểm duyệt nội dung' : 'Nội dung của tôi'}
        description={manager ? 'Duyệt các nội dung đã gửi trong mô-đun được giao.' : 'Soạn bài, xem trước và gửi duyệt theo mô-đun được giao.'}>
        <div className="workspace-filters" role="group" aria-label="Lọc trạng thái">
          {[['', 'Tất cả'], ...options].map(([id, label]) => <button key={id} type="button" className="secondary"
            aria-pressed={status === id} onClick={() => setStatus(id)}>
            {label} · {id ? entries.filter(item => item.entry.status === id).length : entries.length}
          </button>)}
        </div>
        <div className="module-grid">
          {visible.map(item => <Panel key={item.id} className="workspace-card">
            <span className={'badge' + (item.entry.status === 'published' ? ' success' : '')}>{states[item.entry.status]}</span>
            <h2>{item.entry.title}</h2>
            <p>{item.name}</p>
            <LinkButton to={listPath + '/' + item.id} secondary>{manager ? 'Xem bản gửi' : 'Mở nội dung'}</LinkButton>
          </Panel>)}
        </div>
        {visible.length === 0 && <p role="status">{moduleIds.length ? 'Không có nội dung trong mục này.' : 'Bạn chưa được giao mô-đun nào.'}</p>}
      </Page>}
  </>
}
