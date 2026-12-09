import { useState } from 'react'
import { LinkButton, Page, Panel } from '../../shared/components/UI.jsx'
import { useDemoSession } from '../../shared/services/session.js'
import { modules } from '../learning/modules.js'
import { changeDraft, initialDraft } from '../learning/learningState.js'

const states = { draft: 'Bản nháp', pending: 'Chờ duyệt', changes: 'Yêu cầu chỉnh sửa', published: 'Đã công bố' }

function Editor({ module, role, entry, onSave }) {
  const [title, setTitle] = useState(entry.title)
  const [description, setDescription] = useState(entry.description)
  const [reason, setReason] = useState('')
  const [feedback, setFeedback] = useState('')
  const editable = role === 'expert' && ['draft', 'changes'].includes(entry.status)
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
    <div className="page-tools"><LinkButton secondary to="/workspace">← Danh sách nội dung</LinkButton><span className="badge" role="status">{states[entry.status]}</span></div>
    <Panel className="exercise">
      {entry.reason && <p><strong>Lý do trả sửa</strong> · {entry.reason}</p>}
      {editable ? <form className="form" onSubmit={event => { event.preventDefault(); apply(event.nativeEvent.submitter?.value ?? 'submit') }}>
        <label>Tên bài<input required value={title} onChange={event => setTitle(event.target.value)} /></label>
        <label>Nội dung<textarea rows={5} value={description} onChange={event => setDescription(event.target.value)} /></label>
        <div className="actions"><button value="save" className="secondary">Lưu nháp</button><button value="submit">Gửi duyệt</button></div>
      </form> : <><h2>{entry.title}</h2><p className="preserve-lines">{entry.description || 'Chưa có nội dung.'}</p></>}
      {reviewing && <form className="form" onSubmit={event => { event.preventDefault(); apply('return') }}>
        <label>Lý do trả sửa<textarea required rows={3} value={reason} onChange={event => setReason(event.target.value)} /></label>
        <div className="actions"><button className="secondary">Trả sửa</button><button type="button" onClick={() => apply('approve')}>Duyệt và công bố</button></div>
      </form>}
      {feedback && <p role="status">{feedback}</p>}
    </Panel>
  </Page>
}

export default function Workspace({ role, module }) {
  const [drafts, setDrafts, storageError] = useDemoSession('drafts', {})
  return <>
    {storageError && <p role="status">Không lưu được thay đổi trong phiên trình duyệt.</p>}
    {module ? <Editor key={module.id + role} module={module} role={role} entry={drafts[module.id] ?? initialDraft(module.title)} onSave={entry => setDrafts({ ...drafts, [module.id]: entry })} /> :
      <Page title={role === 'manager' ? 'Kiểm duyệt nội dung' : 'Biên soạn nội dung'} description="Bốn mô-đun có bản nháp và trạng thái duyệt riêng.">
        <div className="module-grid">{modules.map(item => <Panel key={item.id}>
          <span className="badge">{states[drafts[item.id]?.status ?? 'draft']}</span>
          <h2>{drafts[item.id]?.title ?? item.title}</h2><p>{item.name}</p>
          <LinkButton to={'/workspace/' + item.id} secondary>Mở nội dung</LinkButton>
        </Panel>)}</div>
      </Page>}
  </>
}
