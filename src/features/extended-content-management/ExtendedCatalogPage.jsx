import { useEffect, useRef, useState } from 'react'
import { LinkButton, Page, Panel } from '../../shared/ui/UI.jsx'
import { catalogKinds, initialData, statuses } from './catalogFields.js'
import { changeItem, errorMessage, readCatalog, readItem } from './catalogApi.js'
import ExtendedCatalogEditor from './ExtendedCatalogEditor.jsx'
import './extended-content-management.css'

function areaPath(area) { return area === 'admin' ? '/admin' : '/manage' }

export function ExtendedCatalogOverview({ area = 'manage' }) {
  const base = areaPath(area)
  return <Page title="Quản lý nội dung mở rộng" description="Soạn bản nháp, công bố và ngừng công bố học liệu trên máy chủ.">
    <div className="extended-management">
      <nav className="extended-actions" aria-label="Danh mục gốc">
        <LinkButton to={base + '/catalog'} secondary>Danh mục học liệu gốc</LinkButton>
        {['hangul', 'shadowing', 'topik'].map(kind => <LinkButton key={kind} to={base + '/catalog/' + kind} secondary>{kind === 'hangul' ? 'Hangul' : kind === 'shadowing' ? 'Shadowing' : 'TOPIK'}</LinkButton>)}
        <LinkButton to={base + '/community-shadowing'} secondary>Duyệt Shadowing cộng đồng</LinkButton>
      </nav>
      <div className="extended-card-grid">{Object.entries(catalogKinds).map(([kind, section]) => <Panel key={kind} className="extended-card">
        <span className="eyebrow">NỘI DUNG MỞ RỘNG</span><h2>{section.title}</h2>
        <p>Quản lý bản nháp và phiên bản công bố.</p>
        <LinkButton to={base + '/content/' + kind}>Mở danh mục</LinkButton>
      </Panel>)}</div>
    </div>
  </Page>
}

export function ExtendedCatalogPage({ kind, area = 'manage' }) {
  if (!Object.hasOwn(catalogKinds, kind)) return <Page title="Không tìm thấy danh mục"><LinkButton to={areaPath(area) + '/content'}>Về danh mục mở rộng</LinkButton></Page>
  return <CatalogContent key={kind} kind={kind} area={area} />
}

function validateData(kind, data) {
  for (const [key, label, type] of catalogKinds[kind].fields) {
    if (type === 'required' && !String(data[key] ?? '').trim()) return 'Vui lòng nhập ' + label.toLowerCase() + '.'
  }
  if (kind === 'reading' && (!data.questions.length || data.questions.some(question =>
    !question.prompt.trim() || question.options.length < 2 || question.options.some(option => !option.trim())
    || !Number.isInteger(question.correct) || question.correct < 0 || question.correct >= question.options.length))) {
    return 'Bài đọc cần ít nhất một câu hỏi; mỗi câu cần hai lựa chọn trở lên và một đáp án đúng.'
  }
  if (kind === 'pronunciation' && (!data.soundCodes.length || data.soundCodes.some(code => !code.trim()))) return 'Bài phát âm cần ít nhất một mã âm hợp lệ.'
  if (kind === 'grammar' && data.examples.some(example => !example.korean.trim() || !example.translation.trim())) return 'Nhập tiếng Hàn và bản dịch cho mỗi ví dụ.'
  if (kind === 'blog' && data.activity && (!data.activity.path.trim() || !data.activity.label.trim())) return 'Nhập đường dẫn và nhãn cho hoạt động liên quan.'
  return ''
}

function CatalogContent({ kind, area }) {
  const [query, setQuery] = useState({ q: '', status: 'ALL', page: 0, size: 20 })
  const [search, setSearch] = useState('')
  const [reload, setReload] = useState(0)
  const [catalog, setCatalog] = useState(null)
  const [loading, setLoading] = useState(true)
  const [listError, setListError] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [conflict, setConflict] = useState(false)
  const [editor, setEditor] = useState(null)
  const [busy, setBusy] = useState(false)
  const active = useRef(false)
  const inFlight = useRef(false)
  const base = areaPath(area)

  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setListError('')
    readCatalog(kind, query, controller.signal).then(result => {
      if (controller.signal.aborted) return
      setCatalog(result)
      if (result.page > 0 && !result.items.length && result.total <= result.page * result.size) {
        setQuery(value => ({ ...value, page: Math.max(0, Math.ceil(result.total / result.size) - 1) }))
      }
    }).catch(problem => {
      if (!controller.signal.aborted) setListError(errorMessage(problem))
    }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [kind, query, reload])

  useEffect(() => {
    if (!editor?.dirty) return
    const warn = event => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [editor?.dirty])

  async function perform(task) {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setError('')
    setNotice('')
    try { await task() }
    catch (problem) {
      if (active.current) { setError(errorMessage(problem)); setConflict(problem.status === 409) }
    } finally {
      inFlight.current = false
      if (active.current) setBusy(false)
    }
  }

  function createDraft() {
    setError(''); setNotice(''); setConflict(false)
    setEditor({ id: '', isNew: true, version: catalog.version, data: initialData(kind), dirty: false })
  }

  function edit(record) {
    perform(async () => {
      const detail = await readItem(kind, record.id)
      if (!active.current) return
      setConflict(false)
      setEditor({ id: record.id, isNew: false, version: detail.version,
        data: initialData(kind, detail.item.draft ?? detail.item.published), dirty: false })
    })
  }

  function saveDraft() {
    const validation = validateData(kind, editor.data)
    if (validation) { setError(validation); return }
    perform(async () => {
      await changeItem(kind, editor.id, editor.isNew ? 'create' : 'draft', editor.version, editor.data)
      if (!active.current) return
      setEditor(null); setConflict(false); setNotice('Đã lưu bản nháp. Bản công bố cũ được giữ nguyên.')
      setReload(value => value + 1)
    })
  }

  function transition(record, action) {
    if (action === 'unpublication' && !window.confirm('Ngừng công bố học liệu này? Nội dung sẽ rời danh mục công khai; bản nháp được giữ lại.')) return
    perform(async () => {
      await changeItem(kind, record.id, action, catalog.version)
      if (!active.current) return
      setConflict(false)
      setNotice(action === 'publication' ? 'Đã công bố bản nháp.' : 'Đã ngừng công bố và giữ bản nháp.')
      setReload(value => value + 1)
    })
  }

  function refreshVersion() {
    perform(async () => {
      // Refreshing the version is explicit; the unsaved form never gets replaced by the server snapshot.
      const latest = editor && !editor.isNew ? await readItem(kind, editor.id) : await readCatalog(kind, { size: 1 })
      if (!active.current) return
      if (editor) setEditor(value => ({ ...value, version: latest.version }))
      setConflict(false)
      setNotice('Đã tải phiên bản mới và giữ nội dung đang sửa. Kiểm tra trước khi lưu; bản lưu sẽ thay bản nháp trên máy chủ. Nếu mã đã tồn tại, chọn mã khác.')
      setReload(value => value + 1)
    })
  }

  const disabled = busy || loading || !!listError || !catalog || !!editor || conflict
  return <Page title={catalogKinds[kind].title} description="Quản lý học liệu trên máy chủ. Lưu bản nháp rồi công bố khi nội dung sẵn sàng.">
    <div className="extended-management" aria-busy={busy || loading}>
      <div className="extended-actions">
        <LinkButton to={base + '/content'} secondary>Danh mục mở rộng</LinkButton>
        <LinkButton to={base + '/catalog'} secondary>Hangul · Shadowing · TOPIK</LinkButton>
        <button type="button" disabled={disabled} onClick={createDraft}>Tạo bản nháp</button>
      </div>
      {notice && <p className="extended-notice" role="status">{notice}</p>}
      {error && <p className="extended-error" role="alert">{error}</p>}
      {conflict && <button type="button" className="secondary" disabled={busy} onClick={refreshVersion}>Tải phiên bản mới, giữ nội dung đang sửa</button>}
      {editor && <ExtendedCatalogEditor kind={kind} editor={editor} onChange={setEditor} busy={busy} onSave={saveDraft} onCancel={() => {
        if (!editor.dirty || window.confirm('Đóng biểu mẫu và bỏ các thay đổi chưa lưu?')) { setEditor(null); setError(''); setConflict(false) }
      }} />}
      <form className="extended-filters" onSubmit={event => { event.preventDefault(); setQuery(value => ({ ...value, q: search.trim(), page: 0 })) }}>
        <label className="extended-field"><span>Tìm học liệu</span><input type="search" maxLength={200} value={search} disabled={busy || !!editor} onChange={event => setSearch(event.target.value)} /></label>
        <button type="submit" className="secondary" disabled={busy || !!editor}>Tìm kiếm</button>
        <label className="extended-field"><span>Trạng thái</span><select value={query.status} disabled={busy || !!editor} onChange={event => setQuery(value => ({ ...value, status: event.target.value, page: 0 }))}>
          {Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <label className="extended-field"><span>Số mục mỗi trang</span><select value={query.size} disabled={busy || !!editor} onChange={event => setQuery(value => ({ ...value, size: Number(event.target.value), page: 0 }))}>
          {[10, 20, 50].map(size => <option key={size} value={size}>{size}</option>)}
        </select></label>
      </form>
      {loading && <p role="status">Đang tải danh mục…</p>}
      {listError && <div className="extended-error" role="alert"><p>{listError}</p><button className="secondary" type="button" disabled={busy} onClick={() => setReload(value => value + 1)}>Thử tải lại</button></div>}
      {!loading && !listError && catalog && <>
        <p role="status">{catalog.total} học liệu · Trang {query.page + 1} / {Math.max(1, Math.ceil(catalog.total / query.size))}</p>
        <div className="extended-card-grid">{catalog.items.map(record => {
          const data = record.draft ?? record.published ?? {}
          return <Panel key={record.id} className="extended-card">
            <span className={'extended-status ' + (record.status === 'PUBLISHED' ? 'is-published' : '')}>{statuses[record.status] ?? record.status}</span>
            <h2>{data.title || data.name || data.hangul || record.id}</h2>
            <small>Mã: {record.id}</small>
            <p>{data.description || data.preview || data.pattern || data.guidance || data.credential || data.collectionTitle || data.romanization || 'Chưa có mô tả.'}</p>
            {record.published && record.draft && <p>Bản đang công bố được giữ trong khi chỉnh sửa.</p>}
            <div className="extended-actions">
              <button className="secondary" type="button" disabled={disabled} onClick={() => edit(record)}>Chỉnh sửa</button>
              {record.draft && <button type="button" disabled={disabled} onClick={() => transition(record, 'publication')}>Công bố</button>}
              {record.published && <button className="secondary" type="button" disabled={disabled} onClick={() => transition(record, 'unpublication')}>Ngừng công bố</button>}
            </div>
          </Panel>
        })}</div>
        {!catalog.items.length && <p role="status">Không có học liệu phù hợp. Thử đổi bộ lọc hoặc tạo bản nháp.</p>}
        <nav className="extended-actions extended-pagination" aria-label="Phân trang học liệu">
          <button className="secondary" type="button" disabled={disabled || query.page === 0} onClick={() => setQuery(value => ({ ...value, page: value.page - 1 }))}>Trang trước</button>
          <button className="secondary" type="button" disabled={disabled || (query.page + 1) * query.size >= catalog.total} onClick={() => setQuery(value => ({ ...value, page: value.page + 1 }))}>Trang sau</button>
        </nav>
      </>}
    </div>
  </Page>
}
