import { useEffect, useRef, useState } from 'react'
import { ConfirmModal, LinkButton, Page, Panel } from '../../shared/ui/UI.jsx'
import { useLandingLanguage, useText } from '../language-settings/index.js'
import { catalogKinds, initialData, statuses, youtubeVideoId } from './catalogFields.js'
import { changeItem, errorMessage, readCatalog, readItem } from './catalogApi.js'
import ExtendedCatalogEditor from './ExtendedCatalogEditor.jsx'
import { catalogData, catalogFilterOptions, catalogFilterValue, catalogPresentation, sortCatalogItems } from './catalogPresentation.js'
import { downloadPronunciationExport, parsePronunciationWorkbook } from './pronunciationExcel.js'
import { downloadSoundsExport, parseSoundsWorkbook } from './soundsExcel.js'
import { downloadLibraryExport, parseLibraryWorkbook } from './libraryExcel.js'
import { downloadReadingExport, parseReadingWorkbook } from './readingExcel.js'
import { downloadGrammarExport, parseGrammarWorkbook } from './grammarExcel.js'
import { accountRequest } from '../../shared/api/accountRequest.js'
import { getAuthSession } from '../authentication/index.js'
import './extended-content-management.css'

function areaPath(area) { return area === 'admin' ? '/admin' : '/manage' }

function podcastId(title) {
  const slug = title.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 55)
  return 'podcast-' + (slug || 'item') + '-' + crypto.randomUUID().slice(0, 8)
}

function generatedCode(prefix, title) {
  const slug = String(title).toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 45)
  return prefix + '-' + (slug || 'item') + '-' + crypto.randomUUID().slice(0, 8)
}

// Khi mo form sua tai lieu, chon du lieu theo trang thai ban nhap va ban cong bo.
function editorData(kind, record) {
  const draft = record.draft
  const published = record.published
  if (kind !== 'pronunciation' || !draft || !published) return initialData(kind, draft ?? published)
  const sounds = Array.isArray(draft.sounds) && draft.sounds.length ? draft.sounds : published.sounds
  return initialData(kind, { ...published, ...draft, sounds: sounds ?? [] })
}

export function ExtendedCatalogOverview({ area = 'manage' }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  const base = areaPath(area)
  return <Page title={t('Quản lý nội dung mở rộng')} description={t('Soạn bản nháp, công bố và ngừng công bố học liệu trên máy chủ.')}>
    <div className="extended-management">
      <nav className="extended-actions" aria-label={t('Danh mục gốc')}>
        <LinkButton to={base + '/catalog'} secondary>{t('Danh mục học liệu gốc')}</LinkButton>
        {['hangul', 'shadowing', 'topik'].map(kind => <LinkButton key={kind} to={base + '/catalog/' + kind} secondary>{kind === 'hangul' ? 'Hangul' : kind === 'shadowing' ? 'Shadowing' : 'TOPIK'}</LinkButton>)}
        <LinkButton to={base + '/community-shadowing'} secondary>{t('Duyệt Shadowing cộng đồng')}</LinkButton>
      </nav>
      <div className="extended-card-grid">{Object.entries(catalogKinds).map(([kind, section]) => <Panel key={kind} className="extended-card">
        <span className="eyebrow">{t('NỘI DUNG MỞ RỘNG')}</span><h2>{t(section.title)}</h2>
        <p>{t('Quản lý bản nháp và phiên bản công bố.')}</p>
        <LinkButton to={base + '/content/' + kind}>{t('Mở danh mục')}</LinkButton>
      </Panel>)}</div>
    </div>
  </Page>
}

export function ExtendedCatalogPage({ kind, area = 'manage' }) {
  if (!Object.hasOwn(catalogKinds, kind)) return <Page title="Không tìm thấy danh mục"><LinkButton to={areaPath(area) + '/content'}>Về danh mục mở rộng</LinkButton></Page>
  if (kind === 'tutors') return <TutorApplicationManagement area={area} />
  return <CatalogContent key={kind} kind={kind} area={area} />
}

function TutorApplicationManagement({ area }) {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [selected, setSelected] = useState(null)
  const [editing, setEditing] = useState(false)
  async function load() { try { const session = await getAuthSession(); setItems(await accountRequest('/tutor-applications/management', session)) } catch { setError('Không tải được danh sách yêu cầu gia sư.') } }
  useEffect(() => { load() }, [])
  async function review(id, action) {
    setBusy(true); setError('')
    try { const session = await getAuthSession(); await accountRequest(`/tutor-applications/management/${id}/${action}`, session, 'PUT'); await load() }
    catch { setError('Không cập nhật được trạng thái yêu cầu.') } finally { setBusy(false) }
  }
  async function remove(id) {
    if (!window.confirm('Xóa đơn đăng ký gia sư này?')) return
    setBusy(true); setError('')
    try { const session = await getAuthSession(); await accountRequest(`/tutor-applications/management/${id}`, session, 'DELETE'); await load() }
    catch { setError('Không xóa được đơn đăng ký.') } finally { setBusy(false) }
  }
  async function saveEdit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    const payload = { ...data, locations: [data.location], subjects: [data.subject] }
    setBusy(true); setError('')
    try { const session = await getAuthSession(); await accountRequest(`/tutor-applications/management/${selected.id}`, session, 'PUT', payload); setEditing(false); setSelected(null); await load() }
    catch { setError('Không lưu được hồ sơ gia sư.') } finally { setBusy(false) }
  }
  return <Page title="Duyệt yêu cầu gia sư" description="Xem và duyệt các hồ sơ đăng ký làm gia sư.">
    <div className="extended-management extended-catalog-page"><div className="extended-table-wrap"><table className="extended-table"><thead><tr><th>Ứng viên</th><th>Hình thức &amp; chuyên môn</th><th>Giới thiệu</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>
      {items.map(item => <tr key={item.id}><td><strong>{item.displayName}</strong><small>{item.applicant}</small></td><td>{item.location} · {item.subject}</td><td>{item.description}</td><td><span className={'extended-status' + (item.status === 'APPROVED' ? ' is-published' : '')}>{item.status === 'PENDING' ? 'Chờ duyệt' : item.status === 'APPROVED' ? 'Đã duyệt' : 'Đã từ chối'}</span></td><td><span className="extended-row-actions"><button type="button" className="secondary" disabled={busy} onClick={() => { setSelected(item); setEditing(false) }}>Xem</button>{item.status === 'PENDING' ? <><button type="button" disabled={busy} onClick={() => review(item.id, 'approve')}>Duyệt</button><button type="button" className="secondary" disabled={busy} onClick={() => review(item.id, 'reject')}>Từ chối</button></> : item.status === 'APPROVED' ? <><button type="button" className="secondary" disabled={busy} onClick={() => { setSelected(item); setEditing(true) }}>Sửa</button><button type="button" className="secondary" disabled={busy} onClick={() => review(item.id, 'reject')}>Ngừng công bố</button></> : null}</span></td></tr>)}
    </tbody></table></div>{error && <p className="extended-error" role="alert">{error}</p>}{!items.length && !error && <p className="extended-empty">Chưa có yêu cầu đăng ký gia sư.</p>}</div>
    {selected && <ConfirmModal open className="tutor-detail-modal" title={editing ? 'Sửa hồ sơ gia sư' : 'Chi tiết đơn đăng ký'} confirmLabel="Đóng" onConfirm={() => { setSelected(null); setEditing(false) }} onCancel={() => { setSelected(null); setEditing(false) }}>
      {editing ? <form className="tutor-detail-edit-form" onSubmit={saveEdit}>{[['displayName','Tên hiển thị'],['initials','Tên viết tắt'],['credential','Chứng chỉ'],['phone','Số điện thoại'],['lesson','Tên lớp'],['format','Hình thức học'],['location','Khu vực'],['subject','Chuyên môn']].map(([name,label]) => <label key={name}>{label}<input name={name} defaultValue={name === 'location' ? selected.location : name === 'subject' ? selected.subject : selected[name] || ''} required={name !== 'phone'} /></label>)}<label>Giới thiệu lớp<textarea name="description" defaultValue={selected.description || ''} required /></label><button type="submit" disabled={busy}>Lưu thay đổi</button></form> : <>
      <div className="tutor-detail-grid">
        <div><span>Ứng viên</span><strong>{selected.displayName}</strong></div>
        <div><span>Tài khoản</span><strong>{selected.applicant}</strong></div>
        <div><span>Tên viết tắt</span><strong>{selected.initials || selected.displayName?.split(/\s+/).map(part => part[0]).join('').slice(0, 8).toUpperCase() || '—'}</strong></div>
        <div><span>Chứng chỉ</span><strong>{selected.credential || selected.subject || '—'}</strong></div>
        <div><span>File chứng chỉ</span>{selected.hasCertificate ? <a href={`/api/v1/tutor-applications/management/${selected.id}/certificate`}>Tải file chứng chỉ</a> : <strong>Chưa đính kèm</strong>}</div>
        <div><span>Số điện thoại</span><strong>{selected.phone || 'Chưa cập nhật'}</strong></div>
        <div><span>Tên lớp</span><strong>{selected.lesson || selected.description || selected.subject || '—'}</strong></div>
        <div><span>Hình thức học</span><strong>{selected.format || 'Chưa cập nhật'}</strong></div>
        <div><span>Khu vực</span><strong>{selected.locations?.join(' · ') || selected.location}</strong></div>
        <div><span>Chuyên môn</span><strong>{selected.subjects?.join(' · ') || selected.subject}</strong></div>
        <div className="tutor-detail-full"><span>Giới thiệu lớp</span><p>{selected.description || '—'}</p></div>
      </div>
      </>}
    </ConfirmModal>}
  </Page>
}

// Kiem tra truong du lieu theo loai noi dung truoc khi gui ban nhap.
function validateData(kind, data) {
  for (const [key, label, type] of catalogKinds[kind].fields) {
    if (type === 'required' && !String(data[key] ?? '').trim()) return 'Vui lòng nhập ' + label.toLowerCase() + '.'
  }
  if (kind === 'reading' && (!data.questions.length || data.questions.some(question => !question.prompt.trim() || question.options.length < 2 || question.options.some(option => !option.trim()) || !Number.isInteger(question.correct) || question.correct < 0 || question.correct >= question.options.length))) return 'Bài đọc cần ít nhất một câu hỏi; mỗi câu cần hai lựa chọn trở lên và một đáp án đúng.'
  if (kind === 'reading' && (!Number.isInteger(data.level) || data.level < 1 || data.level > 6)) return 'Vui lòng chọn cấp độ TOPIK từ 1 đến 6.'
  if (kind === 'pronunciation' && (!data.sounds?.length || data.sounds.some(sound => !sound.hangul?.trim()))) return 'Bài phát âm cần ít nhất một âm tiếng Hàn.'
  if (kind === 'pronunciation' && (!Number.isInteger(data.displayOrder) || data.displayOrder < 1 || data.displayOrder > 999)) return 'Vui lòng nhập số thứ tự chặng từ 1 đến 999.'
  if (kind === 'grammar' && data.examples.some(example => !example.korean.trim() || !example.translation.trim())) return 'Nhập tiếng Hàn và bản dịch cho mỗi ví dụ.'
  return ''
}

// Thu vien > Them tai lieu thu vien: Quan ly danh sach theo kind. Thu vien dung ma library de chon API va mau Excel.
function CatalogContent({ kind, area }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  const presentation = catalogPresentation(kind)
  const [query, setQuery] = useState({ q: '', status: 'ALL', page: 0, size: 10 })
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState({ column: '', direction: 'asc' })
  const [view, setView] = useState('table')
  const [reload, setReload] = useState(0)
  const [catalog, setCatalog] = useState(null)
  const [loading, setLoading] = useState(true)
  const [listError, setListError] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [conflict, setConflict] = useState(false)
  const [editor, setEditor] = useState(null)
  const [closeRequested, setCloseRequested] = useState(false)
  const [transitionRequest, setTransitionRequest] = useState(null)
  const [deleteRequest, setDeleteRequest] = useState(null)
  const [preview, setPreview] = useState(null)
  const [excelPreview, setExcelPreview] = useState(null)
  const [excelKind, setExcelKind] = useState(null)
  const [excelSaving, setExcelSaving] = useState(false)
  const [busy, setBusy] = useState(false)
  const searchInput = useRef(null)
  const active = useRef(false)
  const inFlight = useRef(false)
  const base = areaPath(area)

  useEffect(() => { active.current = true; return () => { active.current = false } }, [])
  useEffect(() => {
    // Thu vien > Tim theo ten tai lieu, chuyen muc, ma: Doi nguoi dung tam ngung go truoc khi tim kiem va dat lai trang dau.
    const timer = setTimeout(() => setQuery(value => ({ ...value, q: search.trim(), page: 0 })), 240)
    return () => clearTimeout(timer)
  }, [search])
  useEffect(() => {
    const onKeyDown = event => {
      const target = event.target
      const typing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement
      if ((event.key === '/' && !typing) || (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey))) {
        event.preventDefault(); searchInput.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setListError('')
    // Chi cap nhat danh sach neu yeu cau van con hieu luc khi nhan phan hoi.
    readCatalog(kind, query, controller.signal).then(result => {
      if (controller.signal.aborted) return
      setCatalog(result)
      setNotice(value => value === 'Đã xử lý yêu cầu xóa. Đang kiểm tra danh sách…' ? 'Đã cập nhật danh sách sau khi xóa.' : value)
      if (result.page > 0 && !result.items.length && result.total <= result.page * result.size) setQuery(value => ({ ...value, page: Math.max(0, Math.ceil(result.total / result.size) - 1) }))
    }).catch(problem => { if (!controller.signal.aborted) { setListError(errorMessage(problem)); setNotice('') } })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [kind, query, reload])
  useEffect(() => {
    if (!editor?.dirty) return undefined
    const warn = event => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [editor?.dirty])

  // Dung chung trang thai dang xu ly va bao loi cho cac thao tac quan ly.
  async function perform(task) {
    if (inFlight.current) return
    inFlight.current = true; setBusy(true); setError(''); setNotice('')
    try { await task() } catch (problem) {
      if (active.current) { setError(errorMessage(problem)); setConflict(problem.status === 409) }
    } finally { inFlight.current = false; if (active.current) setBusy(false) }
  }
  // Khoi tao form moi voi phien ban danh muc hien tai.
  function createDraft() { setError(''); setNotice(''); setConflict(false); setEditor({ id: '', isNew: true, version: catalog.version, data: initialData(kind), dirty: false }) }
  // Thu vien > Chinh sua: Nap chi tiet tu API nhung khong ghi de neu nguoi dung da sua form hoac chon muc khac.
  function edit(record) {
    setError(''); setConflict(false)
    setEditor({ id: record.id, isNew: false, version: record.version ?? catalog?.version, data: editorData(kind, record), dirty: false })
    perform(async () => {
      const detail = await readItem(kind, record.id)
      if (!active.current) return
      setEditor(current => current?.id !== record.id || current.dirty ? current : { id: record.id, isNew: false, version: detail.version, data: editorData(kind, detail.item), dirty: false })
    })
  }
  //tao ma cho chang, chuan bi du lieu va kiem tra cac truong --> du lieu hop le thi goi changeItem
  // Thu vien > Luu ban nhap: dung ma tai lieu de phan biet tao moi va sua.
  function saveDraft() {
    const id = editor.isNew && (kind === 'reading' || kind === 'pronunciation' || kind === 'sounds') ? generatedCode(kind, editor.data.title || editor.data.hangul)
      : editor.isNew && kind === 'podcasts' ? podcastId(editor.data.title)
      : editor.isNew && kind === 'blog' ? generatedCode('blog', editor.data.title) : editor.id
    if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) { setError(t('Mã học liệu chỉ được dùng chữ Latin, số, dấu gạch ngang hoặc gạch dưới.')); return }
    const readingData = kind === 'reading' ? {
      title: editor.data.title,
      collectionCode: `reading-topik-${editor.data.level}`,
      collectionTitle: `Đọc hiểu TOPIK ${editor.data.level}`,
      korean: editor.data.korean,
      translation: editor.data.translation ?? '',
      questions: (editor.data.questions ?? []).map(question => ({
        prompt: question.prompt, options: question.options, correct: question.correct,
        explanation: question.explanation ?? '',
      })),
      grammarCode: editor.data.grammarCode ?? '',
      grammarCodes: editor.data.grammarCodes ?? [],
      grammarItems: editor.data.grammarItems ?? [],
      grammarNote: editor.data.grammarNote ?? '',
      level: editor.data.level,
    } : kind === 'pronunciation' ? {
      ...editor.data,
      collectionCode: editor.data.collectionCode || generatedCode('pronunciation-set', editor.data.title),
      collectionTitle: editor.data.title,
      sounds: (editor.data.sounds ?? []).map(sound => ({
        hangul: sound?.hangul ?? '', romanization: sound?.romanization ?? '', guidance: sound?.guidance ?? '',
      })),
    } : editor.data
    const validation = validateData(kind, readingData)
    if (validation) { setError(validation); return }
    const data = kind === 'grammar' ? { hangul: editor.data.title ?? '', level: editor.data.level, category: editor.data.category ?? '', pattern: editor.data.pattern ?? '', explanation: editor.data.explanation ?? '', romanization: editor.data.romanization ?? '', audioUrl: editor.data.audioUrl ?? '', examples: editor.data.examples ?? [] }
      : kind === 'sounds' ? { hangul: editor.data.hangul ?? '', meaning: editor.data.meaning ?? '', group: editor.data.group ?? '', romanization: editor.data.romanization ?? '', audioUrl: editor.data.audioUrl ?? '', examples: editor.data.examples ?? [] }
      : kind === 'podcasts' ? { ...editor.data, publishedAt: editor.data.publishedAt ?? null, videoId: youtubeVideoId(editor.data.url) }
      : kind === 'blog' ? { title: editor.data.title, category: editor.data.category ?? '', preview: editor.data.preview ?? '', cover: editor.data.cover ?? [], coverImage: editor.data.coverImage ?? '', sections: editor.data.sections ?? [], activity: editor.data.activity ?? null, publishedAt: editor.data.publishedAt ?? null } : readingData
    perform(async () => { await changeItem(kind, id, editor.isNew ? 'create' : 'draft', editor.version, data); if (!active.current) return; setEditor(null); setConflict(false); setNotice(t('Đã lưu bản nháp. Bản công bố cũ được giữ nguyên.')); setReload(value => value + 1) })
  }
  // Luu thao tac chuyen trang thai de nguoi quan ly xac nhan.
  function transition(record, action) {
    setTransitionRequest({ record, action })
  }
  // Giu lai dong can xoa cho den khi nguoi dung xac nhan.
  function remove(record) {
    setDeleteRequest(record)
  }
  // Thu vien > Xoa: Kiem tra phien ban cua muc can xoa truoc khi gui yeu cau.
  function confirmDelete() {
    if (!deleteRequest) return
    const record = deleteRequest
    setDeleteRequest(null)
    perform(async () => {
      // The list can be stale when another tab/import changed the catalog.
      // Read the current catalog version before destructive mutations so a
      // valid delete is not blocked by an old page snapshot.
      const latest = await readCatalog(kind, { status: 'ALL', page: 0, size: 100 })
      const current = latest.items.find(item => item.id === record.id)
      if (!current) {
        setConflict(false)
        setNotice('Mục này đã được xóa hoặc không còn tồn tại.')
        setReload(value => value + 1)
        return
      }
      await changeItem(kind, record.id, 'delete', latest.version)
      setConflict(false)
      if (!active.current) return
      setNotice('Đã xử lý yêu cầu xóa. Đang kiểm tra danh sách…')
      setReload(value => value + 1)
    })
  }
  // Thu vien > Cong bo / Ngung cong bo: Gui hanh dong da xac nhan cung phien ban de phat hien xung dot.
  function confirmTransition() {
    if (!transitionRequest) return
    const { record, action } = transitionRequest
    setTransitionRequest(null)
    perform(async () => { await changeItem(kind, record.id, action, catalog.version); if (!active.current) return; setConflict(false); setNotice(action === 'publication' ? t('Đã công bố bản nháp.') : t('Đã ngừng công bố và giữ bản nháp.')); setReload(value => value + 1) })
  }
  // Sao chep lien ket de mo noi dung tu ben ngoai trang quan ly.
  async function copyLink(record) {
    const data = catalogData(record)
    const value = data.url || data.path || record.id
    try { await navigator.clipboard.writeText(value); setNotice(t('Đã sao chép liên kết/mã') + ' ' + record.id + '.') }
    catch { setError('Không sao chép được liên kết. Mã học liệu: ' + record.id) }
  }
  // Nap lai phien ban danh muc khi du lieu tren may chu da thay doi.
  function refreshVersion() { perform(async () => { const latest = editor && !editor.isNew ? await readItem(kind, editor.id) : await readCatalog(kind, { size: 1 }); if (!active.current) return; if (editor) setEditor(value => ({ ...value, version: latest.version })); setConflict(false); setNotice(t('Đã tải phiên bản mới và giữ nội dung đang sửa.')); setReload(value => value + 1) }) }

  // Thu vien > Nhap Excel: Doc tep va chon bo phan tich theo danh muc. Buoc nay chi tao ban xem truoc.
  async function handleExcelImport(event, importKind) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      // Backend giới hạn size tối đa là 100. File nhập chỉ cần snapshot để kiểm tra version và mã trùng.
      const requests = [readCatalog(importKind, { status: 'ALL', page: 0, size: 100 })]
      if (importKind === 'pronunciation') requests.push(readCatalog('sounds', { status: 'PUBLISHED', page: 0, size: 100 }))
      const [allRecords, sounds] = await Promise.all(requests)
      const parsed = importKind === 'grammar'
        ? parseGrammarWorkbook(await file.arrayBuffer(), allRecords.items ?? [])
        : importKind === 'pronunciation'
        ? parsePronunciationWorkbook(await file.arrayBuffer(), allRecords.items ?? [], sounds?.items ?? [])
        : importKind === 'sounds'
          ? parseSoundsWorkbook(await file.arrayBuffer(), allRecords.items ?? [])
          : importKind === 'library'
            ? parseLibraryWorkbook(await file.arrayBuffer(), allRecords.items ?? [])
            : parseReadingWorkbook(await file.arrayBuffer(), allRecords.items ?? [])
      setExcelKind(importKind)
      setExcelPreview(parsed)
      setError('')
    } catch (problem) {
      setError(problem.message || 'Không thể đọc file Excel.')
    }
  }

  // Thu vien > Nhap du lieu: Neu con dong loi thi dung. Moi lan tao nhap thanh cong se tra phien ban cho dong tiep theo.
  async function confirmExcelImport() {
    if (!excelPreview?.items.length || excelPreview.errors.length) return
    setExcelSaving(true); setError(''); setNotice('')
    try {
      let version = catalog.version
      for (const item of excelPreview.items) {
        // `id` belongs to the request envelope. The extended-content validator
        // rejects it when it is duplicated inside `data`.
        const { id, title, ...rest } = item
        const data = excelKind === 'grammar' ? rest : { title, ...rest }
        const result = await changeItem(excelKind, id, 'create', version, data)
        version = result.version
      }
      setExcelPreview(null); setExcelKind(null)
      setNotice(`Đã nhập ${excelPreview.items.length} chặng ở trạng thái bản nháp.`)
      setReload(value => value + 1)
    } catch (problem) {
      setError(errorMessage(problem) + ' Nếu một phần dữ liệu đã được lưu, hãy kiểm tra lại danh sách trước khi nhập lại.')
    } finally {
      setExcelSaving(false)
    }
  }

  const rawItems = catalog?.items ?? []
  const filterOptions = kind === 'pronunciation' ? [] : catalogFilterOptions(kind, rawItems)
  const filteredItems = sortCatalogItems(kind, rawItems.filter(record => kind === 'pronunciation' || !filter || catalogFilterValue(kind, record) === filter), sort)
  // A stale catalog version is handled per mutation; it must not disable the
  // row actions, especially Delete, before the action can refresh its version.
  const disabled = busy || loading || !!listError || !catalog || !!editor
  const pages = Math.max(1, Math.ceil((catalog?.total ?? 0) / query.size))
  const activeFilters = [query.q && ['Từ khóa', query.q, () => { setSearch(''); setQuery(value => ({ ...value, q: '', page: 0 })) }], query.status !== 'ALL' && ['Trạng thái', statuses[query.status], () => setQuery(value => ({ ...value, status: 'ALL', page: 0 }))], kind !== 'pronunciation' && filter && [presentation.filter, filter, () => setFilter('')]].filter(Boolean)
  // Doi thu tu sap xep khi bam lai tieu de cot dang chon.
  function updateSort(column) { setSort(previous => previous.column === column ? { column, direction: previous.direction === 'asc' ? 'desc' : 'asc' } : { column, direction: 'asc' }) }

  return <section className="extended-management extended-catalog-page" aria-busy={busy || loading}>
    <nav className="extended-breadcrumb" aria-label={t('Đường dẫn')}><a href={'#' + base + '/content'}>← {t('Nội dung mở rộng')}</a><span aria-hidden="true">/</span><strong>{t(presentation.title)}</strong></nav>
    <div className="extended-heading"><div><h1>{t(presentation.title)} <span className="extended-count">{catalog?.total ?? '—'} {t(presentation.noun)}</span></h1><p>{t(presentation.description)}</p></div><div className="extended-heading-actions">{(kind === 'grammar' || kind === 'pronunciation' || kind === 'sounds' || kind === 'library' || kind === 'reading') && <>{<button type="button" className="secondary" disabled={!catalog || loading} onClick={() => kind === 'grammar' ? downloadGrammarExport(filteredItems) : kind === 'pronunciation' ? downloadPronunciationExport(filteredItems) : kind === 'sounds' ? downloadSoundsExport(filteredItems) : kind === 'library' ? downloadLibraryExport(filteredItems) : downloadReadingExport(filteredItems)}>⇩ Tải Excel</button>}<label className="secondary extended-file-button">⇧ Nhập Excel<input type="file" accept=".xlsx,.xls" hidden disabled={busy} onChange={event => handleExcelImport(event, kind)} /></label></>}{kind !== 'pronunciation' && kind !== 'sounds' && kind !== 'library' && kind !== 'reading' && kind !== 'grammar' && kind !== 'tutors' && <button type="button" className="secondary" disabled={!catalog || loading} onClick={() => exportCatalog(kind, filteredItems)}>⇩ {t('Xuất dữ liệu')}</button>}{kind !== 'tutors' && <button type="button" disabled={disabled} onClick={createDraft}>＋ {t('Thêm ' + presentation.action)}</button>}</div></div>
    {notice && <p className="extended-notice" role="status">{notice}</p>}{error && <p className="extended-error" role="alert">{error}</p>}{conflict && <button type="button" className="secondary" disabled={busy} onClick={refreshVersion}>Tải phiên bản mới, giữ nội dung đang sửa</button>}
    {editor && <EditorModal busy={busy} onCancel={() => { if (editor.dirty) setCloseRequested(true); else { setEditor(null); setError(''); setConflict(false) } }}>
      {() => <ExtendedCatalogEditor kind={kind} editor={editor} onChange={value => { setEditor(value); setError('') }} busy={busy} error={error} onSave={saveDraft} />}
    </EditorModal>}
    <ConfirmModal open={closeRequested} title={t('Có thay đổi chưa lưu')} message={t('Đóng biểu mẫu và bỏ các thay đổi chưa lưu?')} confirmLabel={t('Bỏ thay đổi')} cancelLabel={t('Tiếp tục chỉnh sửa')} onCancel={() => setCloseRequested(false)} onConfirm={() => { setCloseRequested(false); setEditor(null); setError(''); setConflict(false) }} />
    <ConfirmModal open={Boolean(transitionRequest)} title={t(transitionRequest?.action === 'publication' ? 'Công bố bản nháp này?' : 'Ngừng công bố học liệu này?')} message={t(transitionRequest?.action === 'publication' ? 'Học viên sẽ thấy nội dung sau khi công bố.' : 'Nội dung sẽ rời danh mục công khai; bản nháp được giữ lại.')} confirmLabel={t(transitionRequest?.action === 'publication' ? 'Công bố' : 'Ngừng công bố')} cancelLabel={t('Hủy')} onCancel={() => setTransitionRequest(null)} onConfirm={confirmTransition} />
    <ConfirmModal open={Boolean(deleteRequest)} title={t(kind === 'pronunciation' ? 'Xóa chặng này?' : kind === 'grammar' ? 'Xóa chủ điểm ngữ pháp này?' : 'Xóa âm này?')} message={t(kind === 'pronunciation' ? 'Chặng sẽ bị gỡ khỏi lộ trình và danh sách quản lý. Các âm trong Bảng âm vẫn được giữ.' : kind === 'grammar' ? 'Chủ điểm ngữ pháp và bản nháp liên quan sẽ bị xóa khỏi danh sách quản lý.' : 'Dữ liệu đã xóa không thể khôi phục. Các liên kết đến âm này trong bài phát âm cũng sẽ bị xóa.')} confirmLabel={t('Xóa')} cancelLabel={t('Hủy')} onCancel={() => setDeleteRequest(null)} onConfirm={confirmDelete} />
    <div className="extended-toolbar"><label className="extended-search"><span className="sr-only">{t('Tìm')} {t(presentation.title)}</span><span aria-hidden="true">⌕</span><input ref={searchInput} type="search" maxLength={200} value={search} disabled={busy || !!editor} placeholder={t(presentation.search)} aria-keyshortcuts="/ Control+K" onChange={event => setSearch(event.target.value)} /></label><label className="sr-only" htmlFor="extended-status">{t('Trạng thái')}</label><select id="extended-status" value={query.status} disabled={busy || !!editor} onChange={event => setQuery(value => ({ ...value, status: event.target.value, page: 0 }))}>{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{t('Trạng thái') + ': ' + t(label)}</option>)}</select>{filterOptions.length > 0 && <><label className="sr-only" htmlFor="extended-filter">{t(presentation.filter)}</label><select id="extended-filter" value={filter} disabled={busy || !!editor} onChange={event => { setFilter(event.target.value); setQuery(value => ({ ...value, page: 0 })) }}><option value="">{t(presentation.filter)}: {t('Tất cả')}</option>{filterOptions.map(option => <option key={option}>{option}</option>)}</select></>}<div className="extended-view-toggle" role="group" aria-label={t('Kiểu hiển thị')}><button type="button" className={view === 'table' ? 'selected' : 'secondary'} aria-pressed={view === 'table'} onClick={() => setView('table')}>▤ {t('Dạng bảng')}</button><button type="button" className={view === 'grid' ? 'selected' : 'secondary'} aria-pressed={view === 'grid'} onClick={() => setView('grid')}>▦ {t('Lưới gọn 3 cột')}</button></div></div>
    {!!activeFilters.length && <div className="extended-filter-chips" aria-label="Bộ lọc đang áp dụng">{activeFilters.map(([label, value, clear]) => <button type="button" key={label} onClick={clear}>{label}: <strong>{value}</strong> ×</button>)}</div>}
    {loading && <p role="status">Đang tải danh mục…</p>}{listError && <div className="extended-error" role="alert"><p>{listError}</p><button className="secondary" type="button" disabled={busy} onClick={() => setReload(value => value + 1)}>Thử tải lại</button></div>}
    {!loading && !listError && catalog && <>{view === 'table' ? <CatalogTable kind={kind} items={filteredItems} columns={presentation.columns} sort={sort} onSort={updateSort} disabled={disabled} onEdit={edit} onPreview={setPreview} onCopy={copyLink} onTransition={transition} onDelete={kind !== 'tutors' ? remove : undefined} /> : <CatalogGrid kind={kind} items={filteredItems} disabled={disabled} onEdit={edit} onPreview={setPreview} onCopy={copyLink} onTransition={transition} onDelete={kind !== 'tutors' ? remove : undefined} />}{!filteredItems.length && <p className="extended-empty" role="status">Không có {presentation.noun} phù hợp. Thử đổi từ khóa hoặc bộ lọc.</p>}<footer className="extended-footer"><span>Hiển thị {filteredItems.length} trên {catalog.total} {presentation.noun} · Trang {query.page + 1} / {pages}</span><div><button className="secondary" type="button" disabled={disabled || query.page === 0} onClick={() => setQuery(value => ({ ...value, page: value.page - 1 }))}>‹</button>{Array.from({ length: Math.min(pages, 5) }, (_, index) => <button className={index === query.page ? '' : 'secondary'} type="button" key={index} aria-current={index === query.page ? 'page' : undefined} disabled={disabled} onClick={() => setQuery(value => ({ ...value, page: index }))}>{index + 1}</button>)}<button className="secondary" type="button" disabled={disabled || query.page + 1 >= pages} onClick={() => setQuery(value => ({ ...value, page: query.page + 1 }))}>›</button><select aria-label="Số mục mỗi trang" value={query.size} disabled={disabled} onChange={event => setQuery(value => ({ ...value, size: Number(event.target.value), page: 0 }))}>{[10, 20, 50].map(size => <option key={size} value={size}>{size} / trang</option>)}</select></div></footer></>}
    {preview && <PreviewDialog kind={kind} record={preview} onClose={() => setPreview(null)} />}
    {(kind === 'grammar' || kind === 'pronunciation' || kind === 'sounds' || kind === 'library' || kind === 'reading') && excelPreview && <ExcelImportDialog kind={excelKind} preview={excelPreview} saving={excelSaving} onCancel={() => { setExcelPreview(null); setExcelKind(null) }} onConfirm={confirmExcelImport} />}
  </section>
}

// Form dung chung giu thao tac dong va luu trong cung hop thoai.
function EditorModal({ children, busy, onCancel }) {
  const ref = useRef(null)
  const [language] = useLandingLanguage()
  const t = useText(language)
  useEffect(() => {
    const dialog = ref.current
    const previousOverflow = document.body.style.overflow
    if (!dialog.open) dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
    }
  }, [])
  // Khong dong form trong luc dang gui yeu cau.
  const close = () => { if (!busy) onCancel() }
  const closeOnBackdrop = event => { if (event.target === ref.current) close() }
  return <dialog ref={ref} className="extended-editor-modal" aria-label={t('Chỉnh sửa học liệu')} onClick={closeOnBackdrop} onCancel={event => { event.preventDefault(); close() }}>
    <button type="button" className="extended-editor-close" aria-label={t('Đóng biểu mẫu')} title={t('Đóng biểu mẫu')} disabled={busy} onClick={close}>×</button>
    <div className="extended-editor-modal-body">{children(close)}</div>
  </dialog>
}

// Che do bang dung chung du lieu va thao tac voi che do luoi.
function CatalogTable({ kind, items, columns, sort, onSort, disabled, onEdit, onPreview, onCopy, onTransition, onDelete }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  return <div className="extended-table-wrap"><table className={`extended-table extended-table-${kind}`}><thead><tr>{columns.map(([id, label]) => <SortableHeader key={id} column={id} label={label} sort={sort} onSort={onSort} />)}<th>{t('Trạng thái')}</th><th>{t('Thao tác')}</th></tr></thead><tbody>{items.map(record => <tr key={record.id}>{columns.map(([id]) => <td key={id}>{renderCell(kind, id, record)}</td>)}<td><Status status={record.status} /></td><td><RowActions record={record} disabled={disabled} onEdit={onEdit} onPreview={onPreview} onCopy={onCopy} onTransition={onTransition} onDelete={onDelete} /></td></tr>)}</tbody></table></div>
}

// Moi the trong luoi dai dien cho mot muc cua danh muc hien tai.
function CatalogGrid({ kind, items, disabled, onEdit, onPreview, onCopy, onTransition, onDelete }) {
  return <div className="extended-grid">{items.map(record => { const data = catalogData(record); return <article className="extended-grid-card" key={record.id}><Status status={record.status} /><h2 lang={kind === 'sounds' ? 'ko' : undefined}>{data.title ?? data.name ?? data.hangul ?? record.id}</h2><p>{data.korean || data.description || data.guidance || data.explanation || data.preview || data.category || '—'}</p><code>{record.id}</code><RowActions record={record} disabled={disabled} onEdit={onEdit} onPreview={onPreview} onCopy={onCopy} onTransition={onTransition} onDelete={onDelete} /></article> })}</div>
}

// Chuyen su kien bam tieu de cot cho ham sap xep cua trang.
function SortableHeader({ column, label, sort, onSort }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  const active = sort.column === column
  return <th aria-sort={active ? sort.direction === 'asc' ? 'ascending' : 'descending' : 'none'}><button type="button" className="extended-sort" onClick={() => onSort(column)} title={t('Sắp xếp theo') + ' ' + t(label)}>{t(label)} <span aria-hidden="true">{active ? sort.direction === 'asc' ? '↑' : '↓' : '↕'}</span></button></th>
}

// Chon cach hien thi gia tri o theo cot va loai noi dung.
function renderCell(kind, column, record) {
  const data = catalogData(record)
  if (column === 'id') return <code className="extended-code">{record.id}</code>
  if (column === 'sound') return <strong lang="ko" className="kr-text">{data.hangul || '—'}</strong>
  if (column === 'meaning') return <span className="extended-clamp">{data.meaning || data.meaningVi || '—'}</span>
  if (column === 'pronunciation') return <>{data.romanization || '—'} {data.audioUrl && <audio controls preload="none" src={data.audioUrl} aria-label={'Nghe ' + data.hangul} />}</>
  if (column === 'group' || column === 'category' || column === 'topic') return <span className="extended-tag">{data.group || data.category || data.collectionTitle || '—'}</span>
  if (column === 'guidance' || column === 'description') return <span className="extended-clamp">{data.guidance || data.explanation || data.description || data.preview || '—'}</span>
  if (column === 'title') return <><strong>{data.title || data.name || data.hangul || record.id}</strong>{data.korean && <small lang="ko" className="kr-text">{data.korean}</small>}</>
  if (column === 'author') return <>{data.publisher || data.channel || 'Admin Dami'}<small>{data.seller || data.publishedAt || '—'}</small></>
  if (column === 'content') return data.sounds ? `${data.sounds.length} âm` : data.soundCodes ? `${data.soundCodes.length} âm` : data.questions ? `${data.korean?.length ?? 0} chữ · ${data.questions.length} câu hỏi` : data.sections ? `${data.sections.length} phần` : data.videoId || data.description?.slice(0, 40) || '—'
  if (column === 'level') return <span className="extended-tag">{data.level ? `TOPIK ${data.level}` : '—'}</span>
  if (column === 'pattern') return <span className="extended-clamp">{data.pattern || '—'}</span>
  if (column === 'order') return <span className="extended-tag">{data.displayOrder != null ? '#' + data.displayOrder : '—'}</span>
  return '—'
}

// Doi ma trang thai cua ban ghi thanh nhan hien thi.
function Status({ status }) { const [language] = useLandingLanguage(); const t = useText(language); const label = status === 'PUBLISHED' ? 'Đang công bố' : status === 'DRAFT' ? 'Bản nháp' : status === 'REVISION' ? 'Có bản sửa nháp' : statuses[status] ?? status; return <span className={'extended-status ' + (status === 'PUBLISHED' ? 'is-published' : '')}><span aria-hidden="true" />{t(label)}</span> }

// Gom cac nut thao tac cua mot ban ghi de dung lai tren bang va luoi.
function RowActions({ record, disabled, onEdit, onPreview, onTransition, onDelete }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  return <div className="extended-row-actions"><button type="button" className="secondary" disabled={disabled} onClick={() => onPreview(record)}>{t('Xem')}</button><button type="button" className="secondary" disabled={disabled} onClick={() => onEdit(record)}>{t('Chỉnh sửa')}</button>{record.draft ? <button type="button" disabled={disabled} onClick={() => onTransition(record, 'publication')}>{t('Công bố')}</button> : record.published && <button type="button" className="secondary" disabled={disabled} onClick={() => onTransition(record, 'unpublication')}>{t('Ngừng công bố')}</button>}{onDelete && <button type="button" className="secondary" disabled={disabled} onClick={() => onDelete(record)}>{t('Xóa')}</button>}</div>
}

// Cho phep doc noi dung truoc khi quyet dinh sua hoac cong bo.
function PreviewDialog({ kind, record, onClose }) {
  const ref = useRef(null); const data = catalogData(record); const presentation = catalogPresentation(kind)
  useEffect(() => { if (ref.current && !ref.current.open) ref.current.showModal() }, [])
  return <dialog ref={ref} className="extended-preview" onClose={onClose}><button type="button" className="extended-preview-close secondary" onClick={onClose}>Đóng</button><span className="eyebrow">XEM TRƯỚC {presentation.title.toUpperCase()}</span><h2>{data.title || data.name || data.hangul || record.id}</h2><p>{data.korean || data.description || data.guidance || data.explanation || data.preview || 'Chưa có mô tả.'}</p><dl><dt>Mã hệ thống</dt><dd><code>{record.id}</code></dd><dt>Trạng thái</dt><dd><Status status={record.status} /></dd></dl></dialog>
}

// Hien rieng cac dong hop le va loi de nguoi dung sua tep truoc khi nhap.
function ExcelImportDialog({ kind, preview, saving, onCancel, onConfirm }) {
  const ref = useRef(null)
  useEffect(() => { if (ref.current && !ref.current.open) ref.current.showModal() }, [])
  return <dialog ref={ref} className="extended-import-dialog" onClose={onCancel}>
    <button type="button" className="extended-preview-close secondary" onClick={onCancel} disabled={saving}>Đóng</button>
    <span className="eyebrow">NHẬP DỮ LIỆU</span>
    <h2>Xem trước nhập Excel</h2>
    <p>Kiểm tra dữ liệu trước khi tạo bản nháp trong {kind === 'sounds' ? 'Bảng âm' : kind === 'library' ? 'Thư viện' : kind === 'reading' ? 'Bài đọc hiểu' : 'lộ trình phát âm'}.</p>
    <div className="extended-import-summary"><strong>{preview.items.length}</strong><span>dòng hợp lệ</span><strong className={preview.errors.length ? 'has-errors' : ''}>{preview.errors.length}</strong><span>dòng lỗi</span></div>
    {preview.errors.length > 0 && <div className="extended-error"><strong>Không thể nhập dữ liệu:</strong><ul>{preview.errors.slice(0, 12).map((error, index) => <li key={index}>Dòng {error.row}{error.column ? ` · ${error.column}` : ''}: {error.message}</li>)}{preview.errors.length > 12 && <li>… và {preview.errors.length - 12} lỗi khác.</li>}</ul></div>}
    <div className="extended-import-table-wrap"><table className="extended-table"><thead><tr>{kind === 'sounds' ? <><th>Dòng</th><th>ID</th><th>Hangul</th><th>Nhóm âm</th><th>Phiên âm</th><th>Audio</th></> : kind === 'library' ? <><th>Dòng</th><th>ID</th><th>Tên tài liệu</th><th>Chuyên mục</th><th>Nguồn</th></> : kind === 'reading' ? <><th>Dòng</th><th>ID</th><th>Tiêu đề</th><th>Cấp độ</th><th>Số chữ</th><th>Số câu</th></> : <><th>Dòng</th><th>ID</th><th>Tên chặng</th><th>Chuyên đề</th><th>Thứ tự</th><th>Số âm</th></>}</tr></thead><tbody>{preview.items.slice(0, 10).map((item, index) => kind === 'sounds' ? <tr key={item.id}><td>✓ {index + 2}</td><td><code>{item.id}</code></td><td className="kr-text">{item.hangul}</td><td>{item.group}</td><td>{item.romanization || '—'}</td><td>{item.audioUrl ? 'Có' : '—'}</td></tr> : kind === 'library' ? <tr key={item.id}><td>✓ {index + 2}</td><td><code>{item.id}</code></td><td>{item.title}</td><td>{item.category || '—'}</td><td>{item.path || item.url}</td></tr> : kind === 'reading' ? <tr key={item.id}><td>✓ {index + 2}</td><td><code>{item.id}</code></td><td>{item.title}</td><td>TOPIK {item.level}</td><td>{item.korean.length}</td><td>{item.questions.length}</td></tr> : <tr key={item.id}><td>✓ {index + 2}</td><td><code>{item.id}</code></td><td>{item.title}</td><td>{item.collectionTitle}</td><td>{item.displayOrder}</td><td>{item.sounds?.length ?? 0} âm</td></tr>)}</tbody></table></div>
    <footer className="extended-import-actions"><span>{preview.errors.length ? 'Sửa file Excel rồi nhập lại.' : 'Dữ liệu hợp lệ và sẽ được tạo dưới dạng bản nháp.'}</span><div><button type="button" className="secondary" onClick={onCancel} disabled={saving}>Hủy</button><button type="button" onClick={onConfirm} disabled={saving || !preview.items.length || preview.errors.length}>Nhập dữ liệu</button></div></footer>
  </dialog>
}

// Thu vien > Tai Excel: Chon mau xuat Excel theo loai danh muc dang quan ly.
function exportCatalog(kind, records) {
  const lines = [['kind', 'id', 'title', 'status'], ...records.map(record => { const data = catalogData(record); return [kind, record.id, data.title || data.name || data.hangul || '', record.status] })]
  const csv = lines.map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\n')
  const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); link.download = kind + '-catalog.csv'; link.click(); URL.revokeObjectURL(link.href)
}
