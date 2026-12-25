import { useEffect, useState } from 'react'
import { ConfirmModal, Page, Panel } from '../../shared/ui/UI.jsx'
import { getAuthSession } from '../authentication/index.js'
import { accountRequest } from '../../shared/api/accountRequest.js'
import './extended-content-management.css'

// Man hinh dung chung cho cac thao tac xem va duyet video cong dong.
export default function CommunityShadowingReviewPage({ area = 'manage' }) {
  const [items, setItems] = useState([])
  const [message, setMessage] = useState('Đang tải bài chờ duyệt…')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)
  const [notes, setNotes] = useState({})
  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [viewItem, setViewItem] = useState(null)
  const [deleteRequest, setDeleteRequest] = useState(null)

  // Quan ly Shadowing cong dong > Cho duyet / Dang cong bo / Da ngung cong bo / Da tu choi: Tai lai danh sach video cho man quan ly.
  async function load() {
    try {
      setError('')
      setItems(await accountRequest('/community/shadowing/management'))
    } catch (problem) { setError(problem.message) }
    finally { setMessage('') }
  }

  useEffect(() => { load() }, [])

  // Cong bo / Tu choi / Ngung cong bo / Xoa: Gui quyet dinh cua nguoi duyet theo ma video.
  async function review(id, action) {
    if (busy !== null) return
    const note = (notes[id] ?? '').trim()
    // Ly do tu choi: bat buoc nhap truoc khi gui quyet dinh tu choi.
    if (action === 'reject' && !note) { setError('Nhập lý do trước khi từ chối bài gửi.'); return }
    setBusy(id); setError(''); setMessage('')
    try {
      const session = await getAuthSession()
      if (!session.authenticated) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
      await accountRequest(action === 'delete' ? `/community/shadowing/management/${id}` : `/community/shadowing/management/${id}/${action}`, session, action === 'delete' ? 'DELETE' : 'PUT',
        action === 'reject' ? { note } : undefined)
      const status = { approve: 'PUBLISHED', reject: 'REJECTED', unpublish: 'HIDDEN', reopen: 'PUBLISHED' }[action]
      setItems(value => action === 'delete' ? value.filter(item => item.id !== id) : value.map(item => item.id === id ? { ...item, status, reviewNote: action === 'reject' ? note : '' } : item))
      setMessage({ approve: 'Đã duyệt và công bố video.', reject: 'Đã từ chối bài gửi.', unpublish: 'Đã ngừng công bố video.', reopen: 'Đã công bố lại video.', delete: 'Đã xóa video.' }[action])
    } catch (problem) { setError('Không thể xử lý bài gửi: ' + problem.message) }
    finally { setBusy(null) }
  }

  // Tim theo tieu de, nguoi gui: loc ca URL video va trang thai dang chon.
  const shown = items.filter(item => (filter === 'ALL' || item.status === filter)
    && `${item.title} ${item.author} ${item.videoUrl}`.toLocaleLowerCase('vi').includes(search.trim().toLocaleLowerCase('vi')))
  return <Page title="Quản lý Shadowing cộng đồng" description="Duyệt và quản lý video do cộng đồng gửi.">
    <div className="extended-management" aria-busy={busy !== null}>
    <div className="extended-filters"><label className="extended-field">Tìm video hoặc người gửi<input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Tìm theo tiêu đề, người gửi..." /></label><label className="extended-field">Trạng thái <select value={filter} onChange={event => setFilter(event.target.value)}><option value="ALL">Tất cả ({items.length})</option><option value="PENDING_REVIEW">Chờ duyệt</option><option value="PUBLISHED">Đang công bố</option><option value="HIDDEN">Đã ngừng công bố</option><option value="REJECTED">Đã từ chối</option></select></label></div>
    {message && <p role="status">{message}</p>}
    {error && <p className="extended-error" role="alert">{error}</p>}
    <div className="extended-table-wrap"><table className="extended-table"><thead><tr><th>Video</th><th>Người gửi</th><th>Phụ đề</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{shown.map(item => <tr key={item.id}>
      <td><strong>{item.title}</strong><br /><a href={item.videoUrl} target="_blank" rel="noreferrer">Mở video YouTube ↗</a></td><td>{item.author}</td><td>{item.cues.length} câu</td><td><span className={'extended-status ' + (item.status === 'PUBLISHED' ? 'is-published' : '')}>{({ PENDING_REVIEW: 'Chờ duyệt', PUBLISHED: 'Đang công bố', HIDDEN: 'Đã ngừng công bố', REJECTED: 'Đã từ chối' }[item.status] ?? item.status)}</span>{item.reviewNote && <small>{item.reviewNote}</small>}</td><td><div className="extended-actions extended-row-actions"><button type="button" className="secondary" disabled={busy !== null} onClick={() => setViewItem(item)}>Xem</button>{item.status === 'PENDING_REVIEW' && <><button type="button" disabled={busy !== null} onClick={() => review(item.id, 'approve')}>Công bố</button><button type="button" className="secondary" disabled={busy !== null} onClick={() => review(item.id, 'reject')}>Từ chối</button></>}{item.status === 'PUBLISHED' && <button type="button" className="secondary" disabled={busy !== null} onClick={() => review(item.id, 'unpublish')}>Ngừng công bố</button>}{item.status === 'HIDDEN' && <button type="button" disabled={busy !== null} onClick={() => review(item.id, 'reopen')}>Công bố</button>}{item.status === 'REJECTED' && <button type="button" disabled={busy !== null} onClick={() => review(item.id, 'reopen')}>Công bố</button>}<button type="button" className="secondary community-shadowing-delete" disabled={busy !== null} onClick={() => setDeleteRequest(item)}>Xóa</button></div>{item.status === 'PENDING_REVIEW' && <textarea rows={2} maxLength={500} placeholder="Lý do từ chối" value={notes[item.id] ?? ''} disabled={busy !== null} onChange={event => setNotes(value => ({ ...value, [item.id]: event.target.value }))} />}</td>
    </tr>)}</tbody></table></div>
    {!shown.length && !message && !error && <p>Không có video ở trạng thái này.</p>}
    {viewItem && <div className="extended-view-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) setViewItem(null) }}><Panel className="extended-view-modal"><div className="extended-view-heading"><h2>{viewItem.title}</h2><button type="button" className="secondary" onClick={() => setViewItem(null)}>×</button></div><p><strong>Người gửi:</strong> {viewItem.author}</p><p><strong>Trạng thái:</strong> {viewItem.status}</p><p><a href={viewItem.videoUrl} target="_blank" rel="noreferrer">Mở video YouTube ↗</a></p><h3>Phụ đề ({viewItem.cues.length} câu)</h3><ol>{viewItem.cues.map((cue, index) => <li key={index}><strong>{cue.korean}</strong>{cue.romanization && <span> · {cue.romanization}</span>}{cue.meaning && <small>{cue.meaning}</small>}</li>)}</ol></Panel></div>}
    <ConfirmModal open={Boolean(deleteRequest)} title="Xác nhận xóa video Shadowing" message={'Video “' + (deleteRequest?.title ?? '') + '” sẽ bị xóa khỏi hệ thống và không thể khôi phục.'} confirmLabel="Xóa" cancelLabel="Hủy" onCancel={() => setDeleteRequest(null)} onConfirm={async () => { const item = deleteRequest; setDeleteRequest(null); await review(item.id, 'delete') }} />
    </div>
  </Page>
}
