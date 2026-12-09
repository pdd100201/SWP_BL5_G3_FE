import { useEffect, useState } from 'react'
import { accountRequest } from '../../auth/api/accountAuthApi.js'
import { Panel } from '../../../shared/components/UI.jsx'

export default function WritingJournal({ session }) {
  const [entries, setEntries] = useState(null)
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const [reload, setReload] = useState(0)
  useEffect(() => {
    let active = true
    accountRequest('/journal/me/entries', session).then(data => { if (active) setEntries(data.items) })
      .catch(() => { if (active) setNotice('Không tải được nhật ký.') })
    return () => { active = false }
  }, [session, reload])
  return <div>
    <Panel><h2>Viết nhật ký</h2><form className="form" onSubmit={async event => {
      event.preventDefault()
      const form = event.currentTarget
      const fields = new FormData(form)
      setPending(true); setNotice('')
      try {
        await accountRequest('/journal/me/entries', session, 'POST', Object.fromEntries(fields))
        form.reset(); setReload(value => value + 1); setNotice('Đã lưu nhật ký.')
      } catch { setNotice('Không lưu được nhật ký. Hãy kiểm tra thông tin.') }
      finally { setPending(false) }
    }}>
      <label>Tiêu đề<input name="title" required maxLength={150} /></label>
      <label>Ngày<input name="date" type="date" required /></label>
      <label>Nội dung<textarea name="content" required maxLength={10000} rows={5} /></label>
      <button disabled={pending}>{pending ? 'Đang lưu…' : 'Lưu nhật ký'}</button>
    </form></Panel>
    {notice && <p role="status">{notice}</p>}
    {entries === null ? <p>Đang tải…</p> : entries.length === 0 ? <p>Chưa có bài viết.</p> : entries.map(entry => <Panel key={entry.id}>
      <h3>{entry.title}</h3><small>{entry.date}</small><p className="preserve-lines">{entry.content}</p>
      <button type="button" className="secondary" disabled={pending} onClick={async () => {
        if (!window.confirm('Xóa bài nhật ký này?')) return
        setPending(true)
        try { await accountRequest('/journal/me/entries/' + encodeURIComponent(entry.id), session, 'DELETE'); setReload(value => value + 1) }
        catch { setNotice('Không xóa được nhật ký.') }
        finally { setPending(false) }
      }}>Xóa</button>
    </Panel>)}
  </div>
}
