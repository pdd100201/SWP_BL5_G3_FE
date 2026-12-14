import { useEffect, useState } from 'react'
import { LinkButton, Page, Panel } from '../../shared/ui/UI.jsx'
import { getAuthSession } from '../authentication/api/authApi.js'
import { accountRequest } from '../../shared/api/accountRequest.js'
import './extended-content-management.css'

export default function CommunityShadowingReviewPage({ area = 'manage' }) {
  const [items, setItems] = useState([])
  const [message, setMessage] = useState('Đang tải bài chờ duyệt…')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)
  const [notes, setNotes] = useState({})

  async function load() {
    try {
      setError('')
      setItems(await accountRequest('/community/shadowing/management'))
    } catch (problem) { setError(problem.message) }
    finally { setMessage('') }
  }

  useEffect(() => { load() }, [])

  async function review(id, action) {
    if (busy !== null) return
    const note = (notes[id] ?? '').trim()
    if (action === 'reject' && !note) { setError('Nhập lý do trước khi từ chối bài gửi.'); return }
    setBusy(id); setError(''); setMessage('')
    try {
      const session = await getAuthSession()
      if (!session.authenticated) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
      await accountRequest(`/community/shadowing/management/${id}/${action}`, session, 'PUT',
        action === 'reject' ? { note } : undefined)
      setItems(value => value.filter(item => item.id !== id))
      setMessage(action === 'approve' ? 'Đã duyệt. Video đã xuất hiện trong cộng đồng.' : 'Đã từ chối bài gửi.')
    } catch (problem) { setError('Không thể xử lý bài gửi: ' + problem.message) }
    finally { setBusy(null) }
  }

  return <Page title="Duyệt Shadowing cộng đồng" description="Kiểm tra video người dùng gửi trước khi công bố.">
    <div className="extended-management" aria-busy={busy !== null}>
    <div className="extended-actions"><LinkButton to={`/${area}/content`} secondary>Quản lý học liệu</LinkButton></div>
    {message && <p role="status">{message}</p>}
    {error && <p className="extended-error" role="alert">{error}</p>}
    <div className="extended-card-grid">{items.map(item => <Panel key={item.id} className="extended-card">
      <span className="eyebrow">CHỜ DUYỆT · {item.author}</span>
      <h2>{item.title}</h2>
      <p><a href={item.videoUrl} target="_blank" rel="noreferrer">Mở video YouTube ↗</a></p>
      <p>{item.cues.length} câu phụ đề</p>
      <label className="extended-field">Lý do từ chối (nếu có)
        <textarea rows={2} maxLength={500} value={notes[item.id] ?? ''} disabled={busy !== null}
          onChange={event => setNotes(value => ({ ...value, [item.id]: event.target.value }))} />
      </label>
      <div className="extended-actions"><button type="button" disabled={busy !== null} onClick={() => review(item.id, 'approve')}>{busy === item.id ? 'Đang xử lý…' : 'Duyệt công bố'}</button>
        <button type="button" className="secondary" disabled={busy !== null} onClick={() => review(item.id, 'reject')}>Từ chối</button></div>
    </Panel>)}</div>
    {!items.length && !message && !error && <p>Không có bài gửi nào đang chờ duyệt.</p>}
    </div>
  </Page>
}
