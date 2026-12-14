import { useEffect, useRef, useState } from 'react'
import { LinkButton } from '../../../shared/ui/UI.jsx'
import { filterHangulBank, hangulStatus, hangulStrokeMismatch, hangulType, sortHangulBank } from '../hangulBank.js'
import CatalogEditor from './CatalogEditor.jsx'
import './hangul-bank.css'

const pageSize = 8
const statusLabels = { published: 'Đang công bố', revision: 'Có bản sửa nháp', draft: 'Bản nháp mới' }
const typeLabels = ['Nguyên âm cơ bản', 'Phụ âm đơn', 'Nguyên âm ghép', 'Chữ Hangul']

function EditorDialog({ value, saving, onSave, onCancel }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    if (!element.open) element.showModal()
  }, [])
  return <dialog ref={dialog} className="hangul-bank-dialog" aria-label={value ? `Chỉnh sửa chữ ${value.text}` : 'Thêm chữ Hangul'}
    onClose={onCancel} onCancel={event => { if (saving) event.preventDefault() }}>
    <CatalogEditor kind="hangul" value={value} saving={saving} onSave={onSave} onCancel={onCancel} />
  </dialog>
}

function Status({ status }) {
  return <span className={'hangul-bank-status is-' + status}><span aria-hidden="true" />{statusLabels[status]}</span>
}

function RowActions({ record, status, editable, saving, onEdit, onTransition }) {
  const [menuPosition, setMenuPosition] = useState(null)
  if (!editable) return null
  return <div className="hangul-bank-row-actions">
    {record.draft && <button type="button" className={'hangul-bank-quick ' + (status === 'revision' ? 'is-revision' : '')}
      disabled={saving} onClick={() => onTransition(record.id, 'publish')}>{status === 'revision' ? 'Duyệt sửa' : 'Công bố'}</button>}
    <button type="button" className="secondary" disabled={saving} onClick={() => onEdit(record.id)}>Sửa</button>
    {record.published && <details className="hangul-bank-menu">
      <summary aria-label={`Thao tác khác cho chữ ${(record.draft ?? record.published).text}`} title="Thao tác khác" onClick={event => {
        const bounds = event.currentTarget.getBoundingClientRect()
        setMenuPosition({ top: bounds.bottom + 42 < window.innerHeight ? bounds.bottom + 4 : bounds.top - 42,
          left: Math.max(8, Math.min(bounds.left, window.innerWidth - 150)) })
      }}>•••</summary>
      <div style={menuPosition ?? undefined}><button type="button" disabled={saving} onClick={() => onTransition(record.id, 'archive')}>Ngừng công bố</button></div>
    </details>}
  </div>
}

export default function HangulBank({ area, records, sourceToggle, studentPath, editable, saving, editing, selected,
  onEdit, onSave, onCancel, onTransition, onBulk, storageError, notice }) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [type, setType] = useState('')
  const [view, setView] = useState('table')
  const [sort, setSort] = useState({ sortBy: '', direction: 'asc' })
  const [page, setPage] = useState(0)
  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const searchInput = useRef(null)
  const filtered = sortHangulBank(filterHangulBank(records, { search, status, type }), sort)
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount - 1)
  const pageRecords = filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize)
  const selectedRecords = records.filter(record => selectedIds.has(record.id))
  const draftIds = selectedRecords.filter(record => record.draft).map(record => record.id)
  const publishedIds = selectedRecords.filter(record => record.published).map(record => record.id)
  const allOnPage = pageRecords.length > 0 && pageRecords.every(record => selectedIds.has(record.id))
  const types = typeLabels.filter(label => records.some(record => hangulType((record.draft ?? record.published)?.text) === label))

  useEffect(() => {
    const onKeyDown = event => {
      const target = event.target
      const typing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement
      if ((event.key === '/' && !typing) || (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey))) {
        event.preventDefault()
        searchInput.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function updateFilter(setter, value) { setter(value); setPage(0) }
  function toggle(id) {
    setSelectedIds(previous => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }
  function togglePage() {
    setSelectedIds(previous => {
      const next = new Set(previous)
      pageRecords.forEach(record => { if (allOnPage) next.delete(record.id); else next.add(record.id) })
      return next
    })
  }
  async function bulk(ids, action) {
    if (await onBulk(ids, action)) setSelectedIds(new Set())
  }
  function updateSort(sortBy) {
    setSort(previous => previous.sortBy === sortBy
      ? { sortBy, direction: previous.direction === 'asc' ? 'desc' : 'asc' }
      : { sortBy, direction: 'asc' })
    setPage(0)
  }
  function clearFilters() {
    setSearch('')
    setStatus('')
    setType('')
    setPage(0)
  }
  const activeFilters = [
    search && ['Từ khóa', search, () => updateFilter(setSearch, '')],
    status && ['Trạng thái', statusLabels[status], () => updateFilter(setStatus, '')],
    type && ['Loại chữ', type, () => updateFilter(setType, '')],
  ].filter(Boolean)

  return <section className="hangul-bank-page" aria-busy={saving}>
    <nav className="hangul-bank-breadcrumb" aria-label="Đường dẫn"><a href={'#/' + area + '/catalog'}>← Danh mục học liệu</a><span aria-hidden="true">/</span><strong>Ngân hàng chữ Hangul</strong></nav>
    <div className="hangul-bank-heading">
      <div><h1>Ngân hàng chữ Hangul</h1><p>Lưu bản nháp, kiểm tra thứ tự nét viết và từ vựng minh họa trước khi công bố cho học viên.</p></div>
      <div className="hangul-bank-heading-actions">
        <LinkButton to={studentPath} secondary>◉ Xem màn Student</LinkButton>
        {sourceToggle}
        {editable && <button type="button" disabled={saving} onClick={() => onEdit('new')}>＋ Thêm chữ</button>}
      </div>
    </div>
    {storageError && <p className="hangul-bank-alert" role="alert">Trình duyệt không cho lưu phiên. Thay đổi hiện chỉ có trong ứng dụng đang mở.</p>}
    {notice && <p className="hangul-bank-notice" role="status">{notice}</p>}
    <div className="hangul-bank-toolbar">
      <label className="hangul-bank-search"><span className="sr-only">Tìm chữ Hangul, từ vựng hoặc nghĩa</span><span aria-hidden="true">⌕</span>
        <input ref={searchInput} type="search" value={search} onChange={event => updateFilter(setSearch, event.target.value)} placeholder="Tìm chữ Hangul, từ vựng hoặc nghĩa..." aria-keyshortcuts="/ Control+K" />
      </label>
      <label className="sr-only" htmlFor="hangul-bank-status">Trạng thái</label>
      <select id="hangul-bank-status" value={status} onChange={event => updateFilter(setStatus, event.target.value)}>
        <option value="">Trạng thái: Tất cả</option>{Object.entries(statusLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
      <label className="sr-only" htmlFor="hangul-bank-type">Loại chữ</label>
      <select id="hangul-bank-type" value={type} onChange={event => updateFilter(setType, event.target.value)}>
        <option value="">Loại chữ: Tất cả</option>{types.map(label => <option key={label}>{label}</option>)}
      </select>
      <span className="hangul-bank-count">Hiển thị <strong>{filtered.length} / {records.length}</strong> chữ</span>
      <div className="hangul-bank-view" role="group" aria-label="Kiểu hiển thị">
        <button type="button" aria-pressed={view === 'table'} onClick={() => setView('table')} title="Dạng bảng" aria-label="Dạng bảng">☰</button>
        <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')} title="Dạng lưới" aria-label="Dạng lưới">▦</button>
      </div>
    </div>
    {!!activeFilters.length && <div className="hangul-bank-filter-chips" aria-label="Bộ lọc đang áp dụng">
      {activeFilters.map(([label, value, clear]) => <button type="button" className="hangul-bank-filter-chip" key={label} onClick={clear}>{label}: <strong>{value}</strong> ×</button>)}
      <button type="button" className="hangul-bank-filter-clear" onClick={clearFilters}>Xóa bộ lọc</button>
    </div>}
    {!!selectedIds.size && <div className="hangul-bank-bulk" role="group" aria-label="Thao tác hàng loạt">
      <strong>Đã chọn {selectedIds.size} chữ</strong>
      {!!draftIds.length && <button type="button" disabled={saving} onClick={() => bulk(draftIds, 'publish')}>Công bố {draftIds.length} chữ</button>}
      {!!publishedIds.length && <button type="button" className="secondary" disabled={saving} onClick={() => bulk(publishedIds, 'archive')}>Ngừng công bố {publishedIds.length} chữ</button>}
      <button type="button" className="secondary" disabled={saving} onClick={() => setSelectedIds(new Set())}>Bỏ chọn</button>
    </div>}
    {view === 'table' ? <div className="hangul-bank-table-wrap"><div className="hangul-bank-table-scroll"><table className="hangul-bank-table">
      <thead><tr><th scope="col"><input type="checkbox" checked={allOnPage} disabled={!editable || !pageRecords.length || saving} onChange={togglePage} aria-label="Chọn tất cả chữ trên trang" /></th>
        <SortHeader label="Chữ cái" sortBy="text" sort={sort} onSort={updateSort} />
        <SortHeader label="Phân loại" sortBy="type" sort={sort} onSort={updateSort} />
        <SortHeader label="Từ vựng minh họa" sortBy="word" sort={sort} onSort={updateSort} />
        <SortHeader label="Số nét" sortBy="strokes" sort={sort} onSort={updateSort} />
        <SortHeader label="Trạng thái" sortBy="status" sort={sort} onSort={updateSort} />
        <th scope="col">Thao tác</th></tr></thead>
      <tbody>{pageRecords.map(record => {
        const data = record.draft ?? record.published ?? {}
        const currentStatus = hangulStatus(record)
        return <tr key={record.id} className={selectedIds.has(record.id) ? 'is-selected' : undefined}>
          <td><input type="checkbox" checked={selectedIds.has(record.id)} disabled={!editable || saving} onChange={() => toggle(record.id)} aria-label={`Chọn chữ ${data.text}`} /></td>
          <td><button type="button" className="hangul-bank-glyph" lang="ko" disabled={!editable || saving} onClick={() => onEdit(record.id)} aria-label={`Sửa chữ ${data.text}`}>{data.text}</button></td>
          <td><span className="hangul-bank-type">{hangulType(data.text)}</span></td>
          <td><strong lang="ko">{data.word || '—'}</strong><small>{data.meaning || 'Chưa có nghĩa'}</small></td>
          <td><StrokeCount item={data} /></td>
          <td><Status status={currentStatus} /></td>
          <td><RowActions record={record} status={currentStatus} editable={editable} saving={saving} onEdit={onEdit} onTransition={onTransition} /></td>
        </tr>
      })}</tbody>
    </table></div>
      {!filtered.length && <p className="hangul-bank-empty" role="status">Không tìm thấy chữ phù hợp. Hãy đổi từ khóa hoặc bộ lọc.</p>}
      <Pagination page={currentPage} pageCount={pageCount} total={filtered.length} onPage={setPage} />
    </div> : <><div className="hangul-bank-grid">{pageRecords.map(record => {
      const data = record.draft ?? record.published ?? {}
      return <article className="hangul-bank-grid-card" key={record.id}>
        <div><button type="button" className="hangul-bank-glyph" lang="ko" disabled={!editable || saving} onClick={() => onEdit(record.id)} aria-label={`Sửa chữ ${data.text}`}>{data.text}</button><Status status={hangulStatus(record)} /></div>
        <p>{hangulType(data.text)} · <StrokeCount item={data} /></p><strong lang="ko">{data.word || '—'}</strong><small>{data.meaning || 'Chưa có nghĩa'}</small>
        <RowActions record={record} status={hangulStatus(record)} editable={editable} saving={saving} onEdit={onEdit} onTransition={onTransition} />
      </article>
    })}</div>
      {!filtered.length && <p className="hangul-bank-empty" role="status">Không tìm thấy chữ phù hợp. Hãy đổi từ khóa hoặc bộ lọc.</p>}
      <Pagination page={currentPage} pageCount={pageCount} total={filtered.length} onPage={setPage} />
    </>}
    {editing && <EditorDialog value={selected?.draft ?? selected?.published} saving={saving} onSave={onSave} onCancel={onCancel} />}
  </section>
}

function StrokeCount({ item }) {
  const mismatch = hangulStrokeMismatch(item)
  return <span className={mismatch ? 'hangul-bank-stroke-warning' : 'hangul-bank-stroke-count'} title={mismatch ? `Mẫu ${item.text} cần ${mismatch.expected} nét` : undefined}>
    {mismatch ? `${mismatch.actual}/${mismatch.expected} nét · cần sửa` : `${item.paths?.length ?? 0} nét`}
  </span>
}

function SortHeader({ label, sortBy, sort, onSort }) {
  const active = sort.sortBy === sortBy
  return <th scope="col" aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}>
    <button type="button" className="hangul-bank-sort" onClick={() => onSort(sortBy)}>{label}<span aria-hidden="true">{active ? (sort.direction === 'asc' ? ' ↑' : ' ↓') : ' ↕'}</span></button>
  </th>
}

function Pagination({ page, pageCount, total, onPage }) {
  return <nav className="hangul-bank-pagination" aria-label="Phân trang chữ Hangul">
    <span>Trang <strong>{page + 1}</strong> trên <strong>{pageCount}</strong> · Mỗi trang {pageSize} chữ · {total} kết quả</span>
    <div><button type="button" className="secondary" disabled={page === 0} onClick={() => onPage(page - 1)}>← Trước</button>
      {Array.from({ length: pageCount }, (_, index) => <button type="button" key={index} className="secondary" aria-current={index === page ? 'page' : undefined} onClick={() => onPage(index)} aria-label={`Trang ${index + 1}`}>{index + 1}</button>)}
      <button type="button" className="secondary" disabled={page + 1 >= pageCount} onClick={() => onPage(page + 1)}>Sau →</button></div>
  </nav>
}
