import { useEffect, useRef, useState } from 'react'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { ConfirmModal } from '../../../shared/ui/UI.jsx'
import { useJournalText } from '../journalText.js'

const moods = [
  ['calm', '😌', 'Trầm lắng'],
  ['happy', '✨', 'Vui vẻ'],
  ['determined', '🔥', 'Quyết tâm'],
  ['peaceful', '🌿', 'Thư thái'],
  ['sad', '💧', 'Buồn'],
]
// Khoi tao ngay theo trinh duyet moi lan tao ghi chu moi.
const blankEntry = () => ({ title: '', date: new Date().toLocaleDateString('en-CA'), content: '', mood: '', koreanText: '' })

// Dem cac doan co noi dung giua cac dau ket cau, khong kiem tra ngon ngu.
function koreanSentenceCount(value) {
  return value.trim() ? value.trim().split(/[.!?。！？]+/).filter(part => part.trim()).length || 1 : 0
}

// Nhat ky > Ghi chu tay: Tach tu khoa dang go khoi tu khoa gui API de tranh tai lai theo tung phim.
export default function WritingJournal({ session }) {
  const { language, t } = useJournalText()
  const dialog = useRef(null)
  const [entries, setEntries] = useState(null)
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [month, setMonth] = useState('')
  const [mood, setMood] = useState('')
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(blankEntry)
  const [confirmSave, setConfirmSave] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    // Tim kiem nhat ky: Doi 250 ms sau lan go cuoi de giam so yeu cau tim kiem va quay ve trang dau.
    const timer = window.setTimeout(() => { setSearch(query); setPage(0) }, 250)
    return () => window.clearTimeout(timer)
  }, [query])

  useEffect(() => {
    let active = true
    // Loc theo thang / Loc theo cam xuc / Tat ca cam xuc: Gui tu khoa, thang va cam xuc cung luc. Bo qua ket qua cu khi bo loc da doi.
    const params = new URLSearchParams({ q: search, month, mood, page: String(page), size: '4' })
    accountRequest('/journal/me/entries?' + params, session).then(data => {
      if (active) { setEntries(data.items); setTotal(data.total ?? data.items.length) }
    }).catch(() => { if (active) { setEntries([]); setNotice('Không tải được nhật ký.') } })
    return () => { active = false }
  }, [session, search, month, mood, page, reload])

  useEffect(() => { if (editing && dialog.current && !dialog.current.open) dialog.current.showModal() }, [editing])

  // Tao nhat ky moi / Sua: Nut Sua dung du lieu tren the. Nut Tao truyen null de mo form trong.
  function open(entry) {
    setForm(entry ? { title: entry.title, date: entry.date, content: entry.content, mood: entry.mood ?? '', koreanText: entry.koreanText ?? '' } : blankEntry())
    setEditing(entry ?? 'new')
    setNotice('')
  }

  // Luu nhat ky / Luu thay doi: Chan bam luu lap trong khi cho phan hoi, sau do tai lai trang dau.
  async function save() {
    if (pending || !editing) return
    setPending(true); setNotice('')
    try {
      // Dung chung form. Tao moi gui POST, sua gui PUT kem ma ghi chu sau khi xac nhan.
      const creating = editing === 'new'
      await accountRequest('/journal/me/entries' + (creating ? '' : '/' + encodeURIComponent(editing.id)), session, creating ? 'POST' : 'PUT', form)
      setConfirmSave(false); setEditing(null); setPage(0); setReload(value => value + 1)
      setNotice(creating ? 'Đã lưu nhật ký.' : 'Đã cập nhật nhật ký.')
    } catch { setConfirmSave(false); setNotice('Không lưu được nhật ký. Hãy kiểm tra thông tin.') }
    finally { setPending(false) }
  }

  // Xoa bai nhat ky nay?: Neu khong co ban ghi dang cho xac nhan thi khong gui lenh xoa.
  async function remove() {
    if (!deleting || pending) return
    setPending(true)
    try {
      // Chi gui DELETE sau khi xac nhan. Neu xoa het trang hien tai thi lui mot trang.
      await accountRequest('/journal/me/entries/' + encodeURIComponent(deleting.id), session, 'DELETE')
      setDeleting(null); setReload(value => value + 1)
      if (entries.length === 1 && page > 0) setPage(page - 1)
      setNotice('Đã xóa nhật ký.')
    } catch { setDeleting(null); setNotice('Không xóa được nhật ký.') }
    finally { setPending(false) }
  }

  // Trang truoc / Trang sau: tinh so trang theo tong ket qua sau khi loc.
  const pageCount = Math.max(1, Math.ceil(total / 4))
  return <div className="writing-journal">
    <div className="writing-journal-filters">
      <label className="writing-journal-search"><span aria-hidden="true">⌕</span><input aria-label={t('Tìm kiếm nhật ký')} placeholder={t('Tìm kiếm nhật ký...')} value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label className="writing-journal-filter"><span>{t('Tháng')}</span><input aria-label={t('Lọc theo tháng')} type="month" value={month} onChange={event => { setMonth(event.target.value); setPage(0) }} /></label>
      <select aria-label={t('Lọc theo cảm xúc')} value={mood} onChange={event => { setMood(event.target.value); setPage(0) }}><option value="">{t('Tất cả cảm xúc')}</option>{moods.map(([id, icon, name]) => <option key={id} value={id}>{icon} {t(name)}</option>)}</select>
      <button type="button" onClick={() => open(null)}>+ {t('Tạo nhật ký mới')}</button>
    </div>

    {notice && <p role="status" className="writing-journal-notice">{t(notice)}</p>}
    {entries === null ? <p>{t('Đang tải…')}</p> : entries.length === 0 ? <p className="writing-journal-empty">{t('Chưa có bài viết.')}</p> : <div className="writing-journal-grid">{entries.map(entry => {
      const selectedMood = moods.find(([id]) => id === entry.mood)
      // Dem tu va cau ngay tren giao dien, khong luu hai gia tri nay vao bang nhat ky.
      const wordCount = entry.content.trim().split(/\s+/).filter(Boolean).length
      const sentences = koreanSentenceCount(entry.koreanText ?? '')
      return <article className="writing-journal-card" key={entry.id}>
        <div className="writing-journal-card-top"><time dateTime={entry.date}>{new Date(entry.date + 'T00:00:00').toLocaleDateString(language === 'en' ? 'en-GB' : 'vi-VN')}</time>{selectedMood && <span className={'writing-journal-mood mood-' + entry.mood}>{selectedMood[1]} {t(selectedMood[2])}</span>}{entry.date === new Date().toLocaleDateString('en-CA') && <span className="writing-journal-today">{t('Hôm nay')}</span>}</div>
        <h3>{entry.title}</h3><p className="writing-journal-content">{entry.content}</p>
        {entry.koreanText && <p className="writing-journal-korean" lang="ko">{entry.koreanText}</p>}
        <div className="writing-journal-card-bottom"><small>{wordCount} {t('từ')} · {sentences} {t('câu tiếng Hàn')}</small><div><button className="secondary" type="button" onClick={() => open(entry)}>{t('Sửa')}</button><button className="secondary" type="button" onClick={() => setDeleting(entry)}>{t('Xóa')}</button></div></div>
      </article>
    })}</div>}
    {total > 0 && <div className="writing-journal-pagination"><small>{t('Hiển thị')} {page * 4 + 1}–{Math.min((page + 1) * 4, total)} {t('trên tổng số')} {total} {t('nhật ký')}</small><div><button type="button" className="secondary" disabled={page === 0} onClick={() => setPage(page - 1)} aria-label={t('Trang trước')}>‹</button>{Array.from({ length: pageCount }, (_, index) => <button key={index} type="button" className={page === index ? 'selected' : 'secondary'} onClick={() => setPage(index)}>{index + 1}</button>)}<button type="button" className="secondary" disabled={page + 1 >= pageCount} onClick={() => setPage(page + 1)} aria-label={t('Trang sau')}>›</button></div></div>}

    {/* Tao nhat ky moi / Chinh sua nhat ky: tao moi luu ngay, chinh sua can xac nhan. */}
    {editing && <dialog ref={dialog} className="writing-journal-dialog" onClose={() => setEditing(null)}><form onSubmit={event => { event.preventDefault(); if (editing === 'new') save(); else setConfirmSave(true) }}>
      <header><div><h2>{t(editing === 'new' ? 'Tạo nhật ký mới' : 'Chỉnh sửa nhật ký')}</h2><p>{t('Ghi lại một dấu mốc trong hành trình học tiếng Hàn.')}</p></div><button type="button" className="secondary" onClick={() => setEditing(null)} aria-label={t('Đóng')}>×</button></header>
      <div className="writing-journal-fields"><label>{t('Tiêu đề')}<input required maxLength={150} value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} /></label><div className="writing-journal-field-row"><label>{t('Ngày')}<input required type="date" value={form.date} onChange={event => setForm({ ...form, date: event.target.value })} /></label><label>{t('Cảm xúc')}<select value={form.mood} onChange={event => setForm({ ...form, mood: event.target.value })}><option value="">{t('Chọn cảm xúc')}</option>{moods.map(([id, icon, name]) => <option key={id} value={id}>{icon} {t(name)}</option>)}</select></label></div><label>{t('Nội dung')}<textarea required maxLength={10000} rows={7} value={form.content} onChange={event => setForm({ ...form, content: event.target.value })} /></label><label>{t('Câu tiếng Hàn')}<textarea maxLength={1000} rows={3} lang="ko" value={form.koreanText} onChange={event => setForm({ ...form, koreanText: event.target.value })} /></label></div>
      {notice && <p role="alert" className="writing-journal-form-error">{t(notice)}</p>}
      {/* Huy / Luu nhat ky / Luu thay doi: Huy dong form, nut luu kich hoat onSubmit. */}
      <footer><button type="button" className="secondary" onClick={() => setEditing(null)}>{t('Hủy')}</button><button type="submit" disabled={pending}>{t(pending ? 'Đang lưu…' : editing === 'new' ? 'Lưu nhật ký' : 'Lưu thay đổi')}</button></footer>
    </form></dialog>}
    {/* Xac nhan cap nhat: chi goi save khi dong y luu thay doi. */}
    <ConfirmModal open={confirmSave} title={t('Xác nhận cập nhật')} message={t('Lưu thay đổi cho bài nhật ký này?')} confirmLabel={t('Lưu thay đổi')} cancelLabel={t('Hủy')} onCancel={() => setConfirmSave(false)} onConfirm={save} />
    <ConfirmModal open={Boolean(deleting)} title={t('Xóa bài nhật ký này?')} message={deleting?.title ?? ''} confirmLabel={t('Xóa')} cancelLabel={t('Hủy')} onCancel={() => setDeleting(null)} onConfirm={remove} />
  </div>
}
