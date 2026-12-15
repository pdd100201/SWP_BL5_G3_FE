import { useEffect, useRef, useState } from 'react'
import { ConfirmModal } from '../../../shared/ui/UI.jsx'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { getJson } from '../../../shared/api/apiClient.js'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { useLandingLanguage } from '../../language-settings/index.js'
import './reward-management.css'

const english = {
  'Tài nguyên': 'Resources', 'Quản lý bộ sưu tập': 'Collection management',
  'Quản lý bưu thiếp và sticker trong cơ sở dữ liệu.': 'Manage postcards and stickers in the database.',
  'bưu thiếp': 'postcard', 'sticker': 'sticker', 'Bưu thiếp': 'Postcards', 'Sticker': 'Stickers',
  'Tìm bưu thiếp hoặc sticker': 'Search postcards or stickers', 'Tìm theo tên hoặc mã...': 'Search by name or code...',
  'Lọc trạng thái': 'Filter by status', 'Trạng thái: Tất cả': 'Status: All', 'Đang bật': 'Enabled',
  'Đã tắt': 'Disabled', 'Bản nháp': 'Draft', 'Đặt lại': 'Reset', 'Hiển thị': 'Showing',
  'Câu tiếng Hàn': 'Korean quote', 'Điều kiện': 'Requirement', 'Lượt mở khóa': 'Unlocks',
  'Trạng thái': 'Status', 'Thao tác': 'Actions', 'Sửa': 'Edit', 'Xóa': 'Delete',
  'Không có mục khớp bộ lọc.': 'No items match the filters.', 'Trang': 'Page', 'mục': 'items',
  'Trước': 'Previous', 'Sau': 'Next', 'Thiết lập nội dung và điều kiện mở khóa cho học viên.': 'Set content and unlock requirements for learners.',
  'Tên': 'Name', 'Tiếng Việt': 'Vietnamese', 'Câu trích dẫn tiếng Hàn': 'Korean quote',
  'Dịch nghĩa / Lời nhắn': 'Translation / Message', 'URL ảnh minh họa': 'Image URL',
  'Học viên cần làm gì?': 'What must learners do?', 'Cần hoàn thành bao nhiêu lượt?': 'Required completions',
  'Tháng áp dụng': 'Active month', 'Hiển thị cho học viên khi đã công bố': 'Show to learners after publishing',
  'XEM TRƯỚC HIỂN THỊ (HỌC VIÊN)': 'LEARNER PREVIEW', 'Chưa có ảnh': 'No image',
  'Lời nhắn sẽ hiển thị ở đây.': 'Message preview.', 'Đóng': 'Close', 'Hủy': 'Cancel',
  'Lưu bản nháp': 'Save draft', 'Đang lưu…': 'Saving…', 'Lưu thay đổi': 'Save changes',
  'Tặng khi học viên mở Nhật ký': 'Unlock when a learner opens the Journal',
  'Luyện viết chữ Hangul': 'Practice writing Hangul', 'Hoàn thành bài Đọc hiểu': 'Complete a Reading lesson',
  'Hoàn thành bài Shadowing': 'Complete a Shadowing lesson', 'Hoàn thành đề TOPIK': 'Complete a TOPIK test',
  'Hoàn thành bài Ngữ pháp': 'Complete a Grammar lesson', 'Hoàn thành bài Nhận diện': 'Complete a Recognition lesson',
  'Hoàn thành bài Phát âm': 'Complete a Pronunciation lesson',
  'Cần nhập tên bưu thiếp hoặc sticker.': 'Enter a postcard or sticker name.',
  'Số lượt cần đạt phải là số nguyên từ 1 trở lên.': 'Required completions must be a whole number of at least 1.',
  'Không lưu được. Hãy thử lại.': 'Could not save. Please try again.',
  'Đã có học viên mở khóa mục này. Hãy tắt hiển thị thay vì xóa.': 'A learner has unlocked this item. Disable it instead of deleting it.',
}

const conditions = [
  ['none', 'Tặng khi học viên mở Nhật ký'], ['writing', 'Luyện viết chữ Hangul'],
  ['reading', 'Hoàn thành bài Đọc hiểu'], ['shadowing', 'Hoàn thành bài Shadowing'],
  ['topik', 'Hoàn thành đề TOPIK'], ['grammar', 'Hoàn thành bài Ngữ pháp'],
  ['recognition', 'Hoàn thành bài Nhận diện'], ['pronunciation', 'Hoàn thành bài Phát âm'],
]
const initial = { code: '', title: '', koreanQuote: '', description: '', imageUrl: '', metric: 'none', target: 1, availableMonth: '', displayOrder: 0, enabled: true, draft: false }
const nameOf = (metric, tr) => tr(conditions.find(([id]) => id === metric)?.[1] ?? metric)
const missionOf = (metric, target, tr, en) => metric === 'none' ? nameOf(metric, tr) : `${nameOf(metric, tr)}: ${target} ${en ? 'times' : 'lượt'}`
function titleToCode(title) {
  return title.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70)
}

function missingPublicationField(item) {
  if (!item.title?.trim()) return 'title'
  if (!item.koreanQuote?.trim()) return 'koreanQuote'
  if (!item.description?.trim()) return 'description'
  if (!item.imageUrl?.trim()) return 'imageUrl'
  try {
    if (!['http:', 'https:'].includes(new URL(item.imageUrl).protocol)) return 'imageUrl'
  } catch { return 'imageUrl' }
  return null
}

export default function RewardManagementPage({ session }) {
  const [language] = useLandingLanguage()
  const en = language === 'en'
  const tr = text => en ? english[text] ?? text : text
  const publicationError = field => ({
    title: en ? 'Enter a name before publishing.' : 'Cần nhập tên trước khi công bố.',
    koreanQuote: en ? 'Enter a Korean quote before publishing.' : 'Cần nhập câu tiếng Hàn trước khi công bố.',
    description: en ? 'Enter a message before publishing.' : 'Cần nhập lời nhắn trước khi công bố.',
    imageUrl: en ? 'Enter a valid image URL before publishing.' : 'Cần nhập URL ảnh hợp lệ trước khi công bố.',
  })[field]
  const dialog = useRef(null)
  const [type, setType] = useState('POSTCARD')
  const [page, setPage] = useState(0)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(initial)
  const [deleting, setDeleting] = useState(null)
  const [changing, setChanging] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const list = useApiData('/api/v1/management/rewards?type=' + type + '&page=' + page + '&size=20')
  const rows = list.data?.items ?? []
  const visible = rows.filter(row => (status === 'all' || (status === 'draft' ? row.draft : row.enabled === (status === 'enabled') && !row.draft)) &&
    (row.title.toLocaleLowerCase().includes(query.toLocaleLowerCase()) || row.code.toLocaleLowerCase().includes(query.toLocaleLowerCase())))
  const label = tr(type === 'POSTCARD' ? 'bưu thiếp' : 'sticker')

  useEffect(() => { if (editing && dialog.current && !dialog.current.open) dialog.current.showModal() }, [editing])

  function open(row) {
    setEditing(row ?? 'new')
    setForm(row ? { ...row, metric: row.condition?.metric ?? 'none', target: Number(row.condition?.target ?? 1) } : { ...initial })
    setNotice('')
  }

  async function send(method, id, body) {
    return getJson('/api/v1/management/rewards' + (id ? '/' + id : ''), {
      method, headers: { 'Content-Type': 'application/json', [session.csrfHeader]: session.csrfToken },
      ...(body ? { body: JSON.stringify(body) } : {}),
    })
  }

  async function save(draft) {
    if (!form.title.trim() || !form.code.trim()) { setNotice(tr('Cần nhập tên bưu thiếp hoặc sticker.')); return }
    if (!draft && (form.draft || form.enabled)) {
      const missing = missingPublicationField(form)
      if (missing) { setNotice(publicationError(missing)); return }
    }
    if (form.metric !== 'none' && (!Number.isInteger(Number(form.target)) || Number(form.target) < 1)) {
      setNotice(tr('Số lượt cần đạt phải là số nguyên từ 1 trở lên.')); return
    }
    setBusy(true); setNotice('')
    try {
      await send(editing === 'new' ? 'POST' : 'PUT', editing === 'new' ? null : editing.id, {
        ...form, type, draft, enabled: draft ? false : form.draft ? true : form.enabled, condition: { metric: form.metric, target: form.metric === 'none' ? 0 : Number(form.target) },
        displayOrder: Number(form.displayOrder),
      })
      setEditing(null); list.retry(); setNotice(en ? `Saved ${label}.` : 'Đã lưu ' + label + '.')
    } catch (error) { setNotice(error.message || tr('Không lưu được. Hãy thử lại.')) }
    finally { setBusy(false) }
  }

  async function remove() {
    setBusy(true); setNotice('')
    try { await send('DELETE', deleting.id); setDeleting(null); list.retry(); setNotice(en ? `Deleted ${label}.` : 'Đã xóa ' + label + '.') }
    catch (error) { setDeleting(null); setNotice(error.status === 409 ? tr('Đã có học viên mở khóa mục này. Hãy tắt hiển thị thay vì xóa.') : error.message) }
    finally { setBusy(false) }
  }

  async function changeStatus() {
    if (!changing || busy) return
    const row = changing
    const nextEnabled = row.draft || !row.enabled
    if (nextEnabled) {
      const missing = missingPublicationField(row)
      if (missing) {
        setChanging(null)
        open(row)
        setNotice(publicationError(missing))
        return
      }
    }
    setBusy(true); setNotice('')
    try {
      await send('PUT', row.id, { ...row, enabled: nextEnabled, draft: false })
      setChanging(null); list.retry()
      setNotice(en ? (row.draft ? 'Published.' : nextEnabled ? 'Enabled.' : 'Disabled.') : row.draft ? 'Đã công bố.' : nextEnabled ? 'Đã bật.' : 'Đã tắt.')
    } catch (error) { setChanging(null); setNotice(error.message || tr('Không lưu được. Hãy thử lại.')) }
    finally { setBusy(false) }
  }

  return <section className="reward-management-page">
    <nav className="reward-breadcrumb"><a href="#/admin/catalog">{tr('Tài nguyên')}</a><span>/</span><strong>{tr('Quản lý bộ sưu tập')}</strong></nav>
    <header className="reward-header"><div><h1>{tr('Quản lý bộ sưu tập')}</h1><p>{tr('Quản lý bưu thiếp và sticker trong cơ sở dữ liệu.')}</p></div><button onClick={() => open(null)}>+ {en ? 'Add' : 'Thêm'} {label}</button></header>
    <div className="reward-tabs"><button className={type === 'POSTCARD' ? 'selected' : ''} onClick={() => { setType('POSTCARD'); setPage(0) }}>{tr('Bưu thiếp')}</button><button className={type === 'STICKER' ? 'selected' : ''} onClick={() => { setType('STICKER'); setPage(0) }}>{tr('Sticker')}</button></div>
    <div className="reward-filters"><label className="reward-search"><span aria-hidden="true">⌕</span><input aria-label={tr('Tìm bưu thiếp hoặc sticker')} placeholder={tr('Tìm theo tên hoặc mã...')} value={query} onChange={event => setQuery(event.target.value)} /></label><select aria-label={tr('Lọc trạng thái')} value={status} onChange={event => setStatus(event.target.value)}><option value="all">{tr('Trạng thái: Tất cả')}</option><option value="enabled">{tr('Đang bật')}</option><option value="disabled">{tr('Đã tắt')}</option><option value="draft">{tr('Bản nháp')}</option></select>{(query || status !== 'all') && <button type="button" className="reward-filter-reset" onClick={() => { setQuery(''); setStatus('all') }}>{tr('Đặt lại')}</button>}<span className="reward-filter-count">{tr('Hiển thị')} <strong>{visible.length}</strong> / {list.data?.total ?? 0} {label}</span></div>
    {!editing && notice && <p role="status" className="reward-notice">{notice}</p>}
    <ApiStatus error={list.error} retry={list.retry} loading={!list.data && !list.error} />
    <div className="reward-table-wrap"><table className="reward-table"><thead><tr><th>{tr(type === 'POSTCARD' ? 'Bưu thiếp' : 'Sticker')}</th><th>{tr('Câu tiếng Hàn')}</th><th>{tr('Điều kiện')}</th><th>{tr('Lượt mở khóa')}</th><th>{tr('Trạng thái')}</th><th>{tr('Thao tác')}</th></tr></thead><tbody>{visible.map(row => <tr key={row.id}><td><div className="reward-identity">{row.imageUrl ? <img src={row.imageUrl} alt="" /> : <span className="reward-placeholder">▧</span>}<span><strong>{row.title}</strong><small>{row.code}</small></span></div></td><td>{row.koreanQuote || '—'}</td><td>{nameOf(row.condition?.metric, tr)}{row.condition?.metric !== 'none' && row.condition?.target ? ' · ' + row.condition.target : ''}</td><td>{row.unlockCount}</td><td><span className={row.enabled && !row.draft ? 'reward-enabled' : 'reward-disabled'}>{tr(row.draft ? 'Bản nháp' : row.enabled ? 'Đang bật' : 'Đã tắt')}</span></td><td><div className="reward-actions"><button type="button" className="secondary" disabled={busy} onClick={() => setChanging(row)}>{row.draft ? en ? 'Publish' : 'Công bố' : row.enabled ? en ? 'Disable' : 'Tắt' : en ? 'Enable' : 'Bật'}</button><button type="button" className="secondary" onClick={() => open(row)}>{tr('Sửa')}</button><button type="button" className="secondary" onClick={() => setDeleting(row)}>{tr('Xóa')}</button></div></td></tr>)}</tbody></table>{list.data && !visible.length && <p className="reward-empty">{rows.length ? tr('Không có mục khớp bộ lọc.') : en ? `No ${label}s in the database yet.` : 'Chưa có ' + label + ' trong database.'}</p>}</div>
    {list.data && list.data.total > 20 && <div className="reward-pagination"><span>{tr('Trang')} {page + 1} · {list.data.total} {tr('mục')}</span><button className="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>← {tr('Trước')}</button><button className="secondary" disabled={(page + 1) * 20 >= list.data.total} onClick={() => setPage(page + 1)}>{tr('Sau')} →</button></div>}
    {editing && <dialog ref={dialog} className="reward-dialog" onClose={() => setEditing(null)} onCancel={event => { if (busy) event.preventDefault() }}>
      <div className="reward-editor">
        <header className="reward-editor-head"><div><h2>{editing === 'new' ? en ? `Create new ${label}` : 'Tạo ' + label + ' mới' : en ? `Edit ${label}` : 'Chỉnh sửa ' + label}</h2><p>{tr('Thiết lập nội dung và điều kiện mở khóa cho học viên.')}</p></div><button type="button" className="secondary" onClick={() => setEditing(null)} aria-label={tr('Đóng')}>×</button></header>
        <div className="reward-editor-content"><div className="reward-fields"><h3>{en ? `${label.toUpperCase()} DETAILS` : `THÔNG TIN ${label.toLocaleUpperCase('vi')}`}</h3>
          <label>{tr('Tên')} {label} ({tr('Tiếng Việt')})<input required maxLength="150" value={form.title} onChange={event => setForm({ ...form, title: event.target.value, code: editing === 'new' ? (type === 'POSTCARD' ? 'postcard-' : 'sticker-') + titleToCode(event.target.value) : form.code })} /></label>
          <label>{tr('Câu trích dẫn tiếng Hàn')}<input maxLength="150" lang="ko" value={form.koreanQuote} onChange={event => setForm({ ...form, koreanQuote: event.target.value })} /></label>
          <label>{tr('Dịch nghĩa / Lời nhắn')}<textarea value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} /></label>
          <label>{tr('URL ảnh minh họa')}<input type="url" maxLength="1000" placeholder="https://..." value={form.imageUrl} onChange={event => setForm({ ...form, imageUrl: event.target.value })} /></label>
          <div className="reward-condition-row"><label>{tr('Học viên cần làm gì?')}<select value={form.metric} onChange={event => setForm({ ...form, metric: event.target.value })}>{conditions.map(([id, name]) => <option key={id} value={id}>{tr(name)}</option>)}</select></label>{form.metric !== 'none' && <label>{tr('Cần hoàn thành bao nhiêu lượt?')}<input type="number" min="1" step="1" value={form.target} onChange={event => setForm({ ...form, target: event.target.value })} /></label>}</div>
          <label>{tr('Tháng áp dụng')}<input type="month" value={form.availableMonth} onChange={event => setForm({ ...form, availableMonth: event.target.value })} /></label>
          <label className="reward-checkbox"><input type="checkbox" checked={form.enabled} onChange={event => setForm({ ...form, enabled: event.target.checked })} /> {tr('Hiển thị cho học viên khi đã công bố')}</label>
        </div><aside className="reward-preview"><h3>{tr('XEM TRƯỚC HIỂN THỊ (HỌC VIÊN)')}</h3><div className="reward-preview-card">{form.imageUrl ? <img src={form.imageUrl} alt="" /> : <div className="reward-preview-placeholder">{tr('Chưa có ảnh')}</div>}<strong>{form.title || tr('Tên') + ' ' + label}</strong><span lang="ko">{form.koreanQuote}</span><p>{form.description || tr('Lời nhắn sẽ hiển thị ở đây.')}</p><small>{missionOf(form.metric, form.target, tr, en)}</small></div></aside></div>
        {notice && <p role="alert" className="reward-editor-error">{notice}</p>}
        <footer className="reward-editor-actions"><button type="button" className="secondary" onClick={() => setEditing(null)}>{tr('Hủy')}</button><div><button type="button" className="secondary" disabled={busy} onClick={() => save(true)}>{tr('Lưu bản nháp')}</button><button type="button" disabled={busy} onClick={() => save(false)}>{busy ? tr('Đang lưu…') : editing === 'new' ? en ? `Create ${label}` : 'Tạo ' + label : tr('Lưu thay đổi')}</button></div></footer>
      </div>
    </dialog>}
    <ConfirmModal open={Boolean(deleting)} title={en ? `Delete ${label}?` : 'Xóa ' + label + '?'} message={en ? `Delete “${deleting?.title ?? ''}” from the database?` : 'Xóa “' + (deleting?.title ?? '') + '” khỏi database?'} confirmLabel={tr('Xóa')} cancelLabel={tr('Hủy')} onCancel={() => setDeleting(null)} onConfirm={remove} />
    <ConfirmModal open={Boolean(changing)} title={en ? changing?.draft ? 'Publish item?' : changing?.enabled ? 'Disable item?' : 'Enable item?' : changing?.draft ? 'Công bố mục này?' : changing?.enabled ? 'Tắt mục này?' : 'Bật mục này?'} message={en ? `Update “${changing?.title ?? ''}”?` : `Cập nhật “${changing?.title ?? ''}”?`} confirmLabel={en ? changing?.draft ? 'Publish' : changing?.enabled ? 'Disable' : 'Enable' : changing?.draft ? 'Công bố' : changing?.enabled ? 'Tắt' : 'Bật'} cancelLabel={tr('Hủy')} onCancel={() => setChanging(null)} onConfirm={changeStatus} />
  </section>
}
