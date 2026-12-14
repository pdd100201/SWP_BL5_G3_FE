import { useEffect, useState } from 'react'
import { LinkButton, Page, Panel } from '../../shared/ui/UI.jsx'

export default function CommunityShadowingReviewPage({ area = 'manage' }) {
  const [items, setItems] = useState([])
  const [message, setMessage] = useState('Đang tải bài chờ duyệt…')

  async function load() {
    const response = await fetch('/api/v1/community/shadowing/management', { credentials: 'same-origin' })
    if (!response.ok) { setMessage('Bạn không có quyền quản lý bài gửi cộng đồng.'); return }
    setItems(await response.json()); setMessage('')
  }

  useEffect(() => { load() }, [])

  async function review(id, action) {
    const response = await fetch(`/api/v1/community/shadowing/management/${id}/${action}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
      body: action === 'reject' ? JSON.stringify({ note: 'Nội dung chưa phù hợp.' }) : undefined
    })
    if (response.ok) setItems(value => value.filter(item => item.id !== id))
  }

  return <Page title="Duyệt Shadowing cộng đồng" description="Kiểm tra video người dùng gửi trước khi công bố.">
    <div className="extended-actions"><LinkButton to={`/${area}/content`} secondary>Quản lý học liệu</LinkButton></div>
    {message && <p role="status">{message}</p>}
    <div className="extended-card-grid">{items.map(item => <Panel key={item.id} className="extended-card">
      <span className="eyebrow">CHỜ DUYỆT · {item.author}</span>
      <h2>{item.title}</h2>
      <p><a href={item.videoUrl} target="_blank" rel="noreferrer">Mở video YouTube ↗</a></p>
      <p>{item.cues.length} câu phụ đề</p>
      <div className="extended-actions"><button type="button" onClick={() => review(item.id, 'approve')}>Duyệt công bố</button>
        <button type="button" className="secondary" onClick={() => review(item.id, 'reject')}>Từ chối</button></div>
    </Panel>)}</div>
    {!items.length && !message && <p>Không có bài gửi nào đang chờ duyệt.</p>}
  </Page>
}
