import { useEffect, useRef, useState } from 'react'
import { ConfirmModal } from '../../../shared/ui/UI.jsx'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { getJson } from '../../../shared/api/apiClient.js'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { useLandingLanguage } from '../../language-settings/index.js'
import { uploadBlogImage } from '../../extended-content-management/catalogApi.js'
import './reward-management.css'
import * as XLSX from 'xlsx'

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
// Tra ten dieu kien theo ma metric, giu ma goc neu khong tim thay.
const nameOf = (metric, tr) => tr(conditions.find(([id]) => id === metric)?.[1] ?? metric)
// Dieu kien none khong kem so luot. Cac dieu kien khac hien them muc tieu.
const missionOf = (metric, target, tr, en) => metric === 'none' ? nameOf(metric, tr) : `${nameOf(metric, tr)}: ${target} ${en ? 'times' : 'lượt'}`
// Tao ma tu tieu de de dien san khi them phan thuong.
function titleToCode(title) {
  return title.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70)
}

// Chuyen loi tu API thanh thong bao tieng Viet cho nguoi quan ly.
function rewardErrorMessage(error, fallback = 'Không thể thực hiện thao tác. Vui lòng thử lại.') {
  const message = String(error?.message || '').toLowerCase()
  if (message.includes('reward code already exists')) return 'Mã phần thưởng đã tồn tại. Vui lòng đổi mã khác.'
  if (message.includes('invalid code')) return 'Mã phần thưởng không hợp lệ. Chỉ dùng chữ thường, số, dấu gạch ngang hoặc gạch dưới.'
  if (message.includes('invalid imageurl')) return 'URL ảnh không hợp lệ. Vui lòng nhập URL bắt đầu bằng http:// hoặc https://.'
  if (message.includes('missing title')) return 'Vui lòng nhập tên phần thưởng.'
  if (message.includes('missing koreanquote')) return 'Vui lòng nhập câu tiếng Hàn.'
  if (message.includes('missing description')) return 'Vui lòng nhập lời nhắn hoặc mô tả.'
  if (message.includes('invalid unlock condition')) return 'Điều kiện mở khóa không hợp lệ.'
  if (message.includes('invalid display order')) return 'Thứ tự hiển thị không hợp lệ.'
  if (message.includes('reward has learner unlocks')) return 'Đã có học viên mở khóa mục này. Hãy tắt hiển thị thay vì xóa.'
  if (message.includes('invalid reward type')) return 'Loại phần thưởng không hợp lệ.'
  if (message.includes('condition must be')) return 'Điều kiện mở khóa không đúng định dạng.'
  if (message.includes('invalid page')) return 'Thông tin phân trang không hợp lệ.'
  return fallback
}

// Kiem tra cac truong bat buoc truoc khi cho cong bo muc dang nhap.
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

// Quan ly bo suu tap > Huy hieu / Buu thiep / Sticker: Tab dang chon quyet dinh loai phan thuong khi tai danh sach va nhap Excel.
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
  const [type, setType] = useState('BADGE')
  const [page, setPage] = useState(0)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(initial)
  const [deleting, setDeleting] = useState(null)
  const [bulkDeleting, setBulkDeleting] = useState(false)
  const [selectedIds, setSelectedIds] = useState([])
  const [changing, setChanging] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const list = useApiData('/api/v1/management/rewards?type=' + type + '&page=' + page + '&size=20')
  const rows = list.data?.items ?? []
  // Tim theo ten hoac ma / Trang thai: loc trong cac dong cua trang dang mo.
  const visible = rows.filter(row => (status === 'all' || (status === 'draft' ? row.draft : row.enabled === (status === 'enabled') && !row.draft)) &&
    (row.title.toLocaleLowerCase().includes(query.toLocaleLowerCase()) || row.code.toLocaleLowerCase().includes(query.toLocaleLowerCase())))
  const label = tr(type === 'BADGE' ? 'huy hiệu' : type === 'POSTCARD' ? 'bưu thiếp' : 'sticker')
  const typeLabel = type === 'BADGE' ? 'Huy hiệu' : type === 'POSTCARD' ? tr('Bưu thiếp') : tr('Sticker')
  const allVisibleSelected = visible.length > 0 && visible.every(row => selectedIds.includes(row.id))

  useEffect(() => { if (editing && dialog.current && !dialog.current.open) dialog.current.showModal() }, [editing])

  // Them huy hieu / Them buu thiep / Them sticker / Sua: Mo form trong khi tao moi hoac dien lai du lieu cua dong dang sua.
  function open(row) {
    setEditing(row ?? 'new')
    setForm(row ? { ...row, metric: row.condition?.metric ?? 'none', target: Number(row.condition?.target ?? 1) } : { ...initial })
    setNotice('')
  }

  // Dung chung duong dan quan ly, chi noi them ma khi thao tac tren mot muc da co.
  async function send(method, id, body) {
    return getJson('/api/v1/management/rewards' + (id ? '/' + id : ''), {
      method, headers: { 'Content-Type': 'application/json', [session.csrfHeader]: session.csrfToken },
      ...(body ? { body: JSON.stringify(body) } : {}),
    })
  }

  // Luu ban nhap / Luu thay doi: Tao moi dung POST, sua dung PUT. Luu nhap se tat hien thi cho hoc vien.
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
    } catch (error) { setNotice(rewardErrorMessage(error, tr('Không lưu được. Hãy thử lại.'))) }
    finally { setBusy(false) }
  }

  // Quan ly bo suu tap > Xoa: Gui lenh xoa mot muc sau buoc xac nhan, sau do tai lai danh sach.
  async function remove() {
    setBusy(true); setNotice('')
    try { await send('DELETE', deleting.id); setDeleting(null); list.retry(); setNotice(en ? `Deleted ${label}.` : 'Đã xóa ' + label + '.') }
    catch (error) { setDeleting(null); setNotice(rewardErrorMessage(error)) }
    finally { setBusy(false) }
  }

  // Xoa da chon: Moi ma da chon tao mot yeu cau xoa rieng, co the thanh cong tung phan.
  async function removeSelected() {
    if (!selectedIds.length || busy) return
    setBusy(true); setNotice('')
    try {
      await Promise.all(selectedIds.map(id => send('DELETE', id)))
      const count = selectedIds.length
      setSelectedIds([]); setBulkDeleting(false); list.retry()
      setNotice(`Đã xóa ${count} ${label}.`)
    } catch (error) { setBulkDeleting(false); setNotice(rewardErrorMessage(error)) }
    finally { setBusy(false) }
  }

  // Bam lai mot dong da chon de bo ma khoi danh sach xoa.
  function toggleSelected(id) {
    setSelectedIds(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id])
  }

  // Chon tat ca: Chi thay doi lua chon cua cac dong dang hien thi sau khi loc.
  function toggleAllVisible() {
    setSelectedIds(current => allVisibleSelected
      ? current.filter(id => !visible.some(row => row.id === id))
      : [...new Set([...current, ...visible.map(row => row.id)])])
  }

  // Bat / Tat / Cong bo: Cong bo ban nhap hoac dao trang thai bat tat. Neu thieu thong tin thi mo form sua.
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
    } catch (error) { setChanging(null); setNotice(rewardErrorMessage(error, tr('Không lưu được. Hãy thử lại.'))) }
    finally { setBusy(false) }
  }

  // Anh minh hoa: Tai anh len truoc, chi ghi duong dan vao phan thuong khi luu form.
  async function uploadRewardImage(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true); setNotice('')
    try {
      const result = await uploadBlogImage(file)
      setForm(current => ({ ...current, imageUrl: result.url }))
      setNotice('Đã tải ảnh lên. Hãy lưu phần thưởng để hoàn tất.')
    } catch (error) {
      setNotice(error.message || 'Không thể tải ảnh lên. Vui lòng thử lại.')
    } finally { setBusy(false) }
  }

  // Quan ly bo suu tap > Xuat Excel: Xuat cac dong da tai cua trang hien tai.
  function exportExcel() {
    const exportRows = rows.map(row => ({
      'Mã': row.code, 'Loại': row.type, 'Tên': row.title, 'Câu tiếng Hàn': row.koreanQuote,
      'Mô tả': row.description, 'URL ảnh': row.imageUrl, 'Điều kiện': row.condition?.metric ?? 'none',
      'Số lượt': row.condition?.target ?? 0, 'Tháng áp dụng': row.availableMonth,
      'Thứ tự': row.displayOrder, 'Bật': row.enabled ? 'Có' : 'Không', 'Bản nháp': row.draft ? 'Có' : 'Không',
    }))
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(exportRows), 'Bộ sưu tập')
    XLSX.writeFile(workbook, 'bo-suu-tap-dami.xlsx')
  }

  // Quan ly bo suu tap > Nhap Excel: Doc trang tinh dau tien va gui tung dong theo loai cua tab dang chon. Dong da luu van con neu dong sau loi.
  async function importExcel(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true); setNotice('')
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' })
      const rowsToImport = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: '' })
      if (!rowsToImport.length) throw new Error('File Excel không có dữ liệu.')
      for (const row of rowsToImport) {
        const metric = String(row['Điều kiện'] || 'none').trim() || 'none'
        await send('POST', null, {
          type, code: String(row['Mã'] || '').trim(), title: String(row['Tên'] || '').trim(),
          koreanQuote: String(row['Câu tiếng Hàn'] || '').trim(), description: String(row['Mô tả'] || '').trim(),
          imageUrl: String(row['URL ảnh'] || '').trim(), availableMonth: String(row['Tháng áp dụng'] || '').trim(),
          displayOrder: Number(row['Thứ tự'] || 0), enabled: String(row['Bật']).toLowerCase() !== 'không',
          draft: String(row['Bản nháp']).toLowerCase() === 'có', condition: { metric, target: metric === 'none' ? 0 : Number(row['Số lượt'] || 1) },
        })
      }
      list.retry(); setNotice(`Đã nhập ${rowsToImport.length} ${label}.`)
    } catch (error) { setNotice(rewardErrorMessage(error, 'Không đọc được file Excel. Vui lòng kiểm tra lại dữ liệu.')) }
    finally { setBusy(false) }
  }

  return <section className="reward-management-page">
    <nav className="reward-breadcrumb"><a href="#/admin/catalog">{tr('Tài nguyên')}</a><span>/</span><strong>{tr('Quản lý bộ sưu tập')}</strong></nav>
    <header className="reward-header"><div><h1>{tr('Quản lý bộ sưu tập')}</h1><p>{tr('Quản lý bưu thiếp, sticker và huy hiệu trong cơ sở dữ liệu.')}</p></div><div className="reward-header-actions"><input id="reward-excel-input" type="file" accept=".xlsx,.xls,.csv" hidden onChange={importExcel} /><button type="button" className="secondary" disabled={busy} onClick={() => document.getElementById('reward-excel-input')?.click()}>Nhập Excel</button><button type="button" className="secondary" disabled={!rows.length || busy} onClick={exportExcel}>Xuất Excel</button><button type="button" className="secondary" disabled={!selectedIds.length || busy} onClick={() => setBulkDeleting(true)}>Xóa đã chọn ({selectedIds.length})</button><button onClick={() => open(null)}>+ {en ? 'Add' : 'Thêm'} {label}</button></div></header>
    <div className="reward-tabs"><button className={type === 'BADGE' ? 'selected' : ''} onClick={() => { setType('BADGE'); setPage(0) }}>Huy hiệu</button><button className={type === 'POSTCARD' ? 'selected' : ''} onClick={() => { setType('POSTCARD'); setPage(0) }}>{tr('Bưu thiếp')}</button><button className={type === 'STICKER' ? 'selected' : ''} onClick={() => { setType('STICKER'); setPage(0) }}>{tr('Sticker')}</button></div>
    <div className="reward-filters"><label className="reward-search"><span aria-hidden="true">⌕</span><input aria-label={`Tìm ${label}`} placeholder={tr('Tìm theo tên hoặc mã...')} value={query} onChange={event => setQuery(event.target.value)} /></label><select aria-label={tr('Lọc trạng thái')} value={status} onChange={event => setStatus(event.target.value)}><option value="all">{tr('Trạng thái: Tất cả')}</option><option value="enabled">{tr('Đang bật')}</option><option value="disabled">{tr('Đã tắt')}</option><option value="draft">{tr('Bản nháp')}</option></select>{(query || status !== 'all') && <button type="button" className="reward-filter-reset" onClick={() => { setQuery(''); setStatus('all') }}>{tr('Đặt lại')}</button>}<span className="reward-filter-count">{tr('Hiển thị')} <strong>{visible.length}</strong> / {list.data?.total ?? 0} {label}</span></div>
    {!editing && notice && <p role="status" className="reward-notice">{notice}</p>}
    <ApiStatus error={list.error} retry={list.retry} loading={!list.data && !list.error} />
    <div className="reward-table-wrap"><table className="reward-table"><thead><tr><th><input type="checkbox" aria-label="Chọn tất cả" checked={allVisibleSelected} onChange={toggleAllVisible} /></th><th>{typeLabel}</th><th>{tr('Câu tiếng Hàn')}</th><th>{tr('Điều kiện')}</th><th>{tr('Lượt mở khóa')}</th><th>{tr('Trạng thái')}</th><th>{tr('Thao tác')}</th></tr></thead><tbody>{visible.map(row => <tr key={row.id}><td><input type="checkbox" aria-label={'Chọn ' + row.title} checked={selectedIds.includes(row.id)} onChange={() => toggleSelected(row.id)} /></td><td><div className="reward-identity">{row.imageUrl ? <img src={row.imageUrl} alt="" /> : <span className="reward-placeholder">▧</span>}<span><strong>{row.title}</strong><small>{row.code}</small></span></div></td><td>{row.koreanQuote || '—'}</td><td>{nameOf(row.condition?.metric, tr)}{row.condition?.metric !== 'none' && row.condition?.target ? ' · ' + row.condition.target : ''}</td><td>{row.unlockCount}</td><td><span className={row.enabled && !row.draft ? 'reward-enabled' : 'reward-disabled'}>{tr(row.draft ? 'Bản nháp' : row.enabled ? 'Đang bật' : 'Đã tắt')}</span></td><td><div className="reward-actions"><button type="button" className="secondary" disabled={busy} onClick={() => setChanging(row)}>{row.draft ? en ? 'Publish' : 'Công bố' : row.enabled ? en ? 'Disable' : 'Tắt' : en ? 'Enable' : 'Bật'}</button><button type="button" className="secondary" onClick={() => open(row)}>{tr('Sửa')}</button><button type="button" className="secondary" onClick={() => setDeleting(row)}>{tr('Xóa')}</button></div></td></tr>)}</tbody></table>{list.data && !visible.length && <p className="reward-empty">{rows.length ? tr('Không có mục khớp bộ lọc.') : en ? `No ${label}s in the database yet.` : 'Chưa có ' + label + ' trong database.'}</p>}</div>
    {list.data && list.data.total > 20 && <div className="reward-pagination"><span>{tr('Trang')} {page + 1} · {list.data.total} {tr('mục')}</span><button className="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>← {tr('Trước')}</button><button className="secondary" disabled={(page + 1) * 20 >= list.data.total} onClick={() => setPage(page + 1)}>{tr('Sau')} →</button></div>}
    {editing && <dialog ref={dialog} className="reward-dialog" onClose={() => setEditing(null)} onCancel={event => { if (busy) event.preventDefault() }}>
      <div className="reward-editor">
        <header className="reward-editor-head"><div><h2>{editing === 'new' ? en ? `Create new ${label}` : 'Tạo ' + label + ' mới' : en ? `Edit ${label}` : 'Chỉnh sửa ' + label}</h2><p>{tr('Thiết lập nội dung và điều kiện mở khóa cho học viên.')}</p></div><button type="button" className="secondary" onClick={() => setEditing(null)} aria-label={tr('Đóng')}>×</button></header>
        <div className="reward-editor-content"><div className="reward-fields"><h3>{en ? `${label.toUpperCase()} DETAILS` : `THÔNG TIN ${label.toLocaleUpperCase('vi')}`}</h3>
          <label>{tr('Tên')} {label} ({tr('Tiếng Việt')})<input required maxLength="150" value={form.title} onChange={event => setForm({ ...form, title: event.target.value, code: editing === 'new' ? (type === 'BADGE' ? 'badge-' : type === 'POSTCARD' ? 'postcard-' : 'sticker-') + titleToCode(event.target.value) : form.code })} /></label>
          <label>{tr('Câu trích dẫn tiếng Hàn')}<input maxLength="150" lang="ko" value={form.koreanQuote} onChange={event => setForm({ ...form, koreanQuote: event.target.value })} /></label>
          <label>{tr('Dịch nghĩa / Lời nhắn')}<textarea value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} /></label>
          <label>Ảnh minh họa<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={uploadRewardImage} disabled={busy} /><small>{form.imageUrl ? 'Đã có ảnh tải lên.' : 'Chọn ảnh PNG, JPG, WEBP hoặc GIF, tối đa 10MB.'}</small></label>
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
    <ConfirmModal open={bulkDeleting} title="Xóa các mục đã chọn?" message={`Bạn có chắc muốn xóa ${selectedIds.length} ${label} đã chọn không?`} confirmLabel="Xóa" cancelLabel="Hủy" onCancel={() => setBulkDeleting(false)} onConfirm={removeSelected} />
  </section>
}
