import { useEffect, useRef, useState } from 'react'
import * as XLSX from 'xlsx'
import { ConfirmModal, LinkButton } from '../../../shared/ui/UI.jsx'
import { filterHangulBank, hangulStatus, hangulStrokeMismatch, hangulType, sortHangulBank } from '../hangulBank.js'
import CatalogEditor from './CatalogEditor.jsx'
import { practiceLetters } from '../../hangul/index.js'
import { useCatalogMessages } from '../catalogMessages.js'
import './hangul-bank.css'

const pageSize = 8
const statusLabels = { published: 'Đang công bố', revision: 'Có bản sửa nháp', draft: 'Bản nháp mới' }
const typeLabels = ['Nguyên âm cơ bản', 'Phụ âm đơn', 'Nguyên âm ghép', 'Chữ Hangul']

function EditorDialog({ value, saving, onSave, onCancel, copy }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    if (!element.open) element.showModal()
  }, [])
  function close() {
    if (!saving) onCancel()
  }
  return <dialog ref={dialog} className="hangul-bank-dialog" aria-label={value ? `${copy.common.edit} ${copy.sections.hangul.item} ${value.text}` : copy.hangul.add}
    onClick={event => { if (event.target === event.currentTarget) close() }}
    onClose={onCancel} onCancel={event => { if (saving) event.preventDefault() }}>
    <button type="button" className="hangul-bank-dialog-close" onClick={close} disabled={saving} aria-label={copy.common.cancel} title={copy.common.cancel}>×</button>
    <CatalogEditor kind="hangul" value={value} saving={saving} onSave={onSave} onCancel={onCancel} />
  </dialog>
}

function Status({ status, copy }) {
  return <span className={'hangul-bank-status is-' + status}><span aria-hidden="true" />{copy.common[status]}</span>
}

function RowActions({ record, status, editable, saving, onEdit, onTransition, onDelete, copy }) {
  if (!editable) return null
  return <div className="hangul-bank-row-actions">
    {record.draft && <button type="button" className={'hangul-bank-quick ' + (status === 'revision' ? 'is-revision' : '')}
      disabled={saving} onClick={() => onTransition(record.id, 'publish')}>{status === 'revision' ? copy.hangul.approveRevision : copy.common.publish}</button>}
    <button type="button" className="secondary" disabled={saving} onClick={() => onEdit(record.id)}>{copy.common.edit}</button>
    {record.published && <><button type="button" className="secondary" disabled={saving} onClick={() => onTransition(record.id, 'archive')}>{copy.common.archive}</button><button type="button" className="secondary hangul-bank-delete" disabled={saving} onClick={() => onDelete(record.id)}>{copy.common.archive === 'Unpublish' ? 'Delete' : 'Xóa'}</button></>}
  </div>
}

export default function HangulBank({ area, records, sourceToggle, studentPath, editable, saving, editing, selected,
  onEdit, onSave, onTransition, onBulk, onImport, onCancel, storageError, notice }) {
  const { copy } = useCatalogMessages()
  const typeLabel = value => ({ 'Nguyên âm cơ bản': copy.hangul.vowel, 'Phụ âm đơn': copy.hangul.consonant, 'Nguyên âm ghép': copy.hangul.combinedVowel, 'Chữ Hangul': copy.hangul.other })[value] ?? value
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [type, setType] = useState('')
  const [view, setView] = useState('table')
  const [sort, setSort] = useState({ sortBy: '', direction: 'asc' })
  const [page, setPage] = useState(0)
  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [pendingUpdate, setPendingUpdate] = useState(null)
  const searchInput = useRef(null)
  const importInput = useRef(null)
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
  async function handleImport(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !onImport) return
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' })
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' })
      const pick = (row, names) => {
        const key = Object.keys(row).find(value => names.includes(value.trim().toLowerCase()))
        return key ? String(row[key]).trim() : ''
      }
      const items = rows.map((row, index) => ({
        text: pick(row, ['chữ cái', 'chữ', 'hangul', 'text']),
        sound: pick(row, ['âm', 'âm đọc', 'sound', 'pronunciation']),
        word: pick(row, ['từ vựng', 'từ', 'word']),
        meaning: pick(row, ['nghĩa', 'meaning']),
        note: pick(row, ['ghi chú', 'mô tả', 'note', 'description']),
        row: index + 2,
      })).filter(item => item.text)
      const invalid = items.find(item => !item.sound || !item.word || !item.meaning || !item.note || !practiceLetters.find(letter => letter.text === item.text))
      if (invalid) throw new Error(`Dòng ${invalid.row}: cần Chữ cái hợp lệ trong bảng Hangul, Âm, Từ vựng, Nghĩa và Ghi chú.`)
      items.forEach(item => { item.paths = practiceLetters.find(letter => letter.text === item.text)?.paths ?? [] })
      if (!items.length) throw new Error('Không tìm thấy dòng dữ liệu hợp lệ trong file Excel.')
      await onImport(items)
    } catch (error) {
      window.alert(error.message || 'Không thể đọc file Excel.')
    }
  }
  function downloadTemplate() {
    const sheet = XLSX.utils.json_to_sheet([{ 'Chữ cái': 'ㅏ', 'Âm': '아', 'Từ vựng': '아기', 'Nghĩa': 'Em bé', 'Ghi chú': 'Nguyên âm cơ bản.' }])
    const workbook = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(workbook, sheet, 'Mau Hangul'); XLSX.writeFile(workbook, 'mau-ngan-hang-hangul.xlsx')
  }
  const activeFilters = [
    search && [copy.hangul.keyword, search, () => updateFilter(setSearch, '')],
    status && [copy.common.status, copy.common[status], () => updateFilter(setStatus, '')],
    type && [copy.hangul.type, typeLabel(type), () => updateFilter(setType, '')],
  ].filter(Boolean)

  return <section className="hangul-bank-page" aria-busy={saving}>
    <nav className="hangul-bank-breadcrumb" aria-label={copy.common.breadcrumb}><a href={'#/' + area + '/catalog'}>← {copy.common.catalog}</a><span aria-hidden="true">/</span><strong>{copy.sections.hangul.title}</strong></nav>
    <div className="hangul-bank-heading">
      <div><h1>{copy.sections.hangul.title}</h1><p>{copy.hangul.description}</p></div>
      <div className="hangul-bank-heading-actions">
        <LinkButton to={studentPath} secondary>◉ {copy.common.student}</LinkButton>
        {sourceToggle}
        {editable && <><input ref={importInput} type="file" accept=".xlsx,.xls" hidden onChange={handleImport} /><button type="button" className="secondary" disabled={saving} onClick={downloadTemplate}>↓ Tải mẫu Excel</button><button type="button" className="secondary" disabled={saving} onClick={() => importInput.current?.click()}>⇧ Nhập Excel</button></>}
        {editable && <button type="button" disabled={saving} onClick={() => onEdit('new')}>＋ {copy.hangul.add}</button>}
      </div>
    </div>
    {storageError && <p className="hangul-bank-alert" role="alert">{copy.common.storageError}</p>}
    {notice && <p className="hangul-bank-notice" role="status">{notice}</p>}
    <div className="hangul-bank-toolbar">
      <label className="hangul-bank-search"><span className="sr-only">{copy.hangul.search}</span><span aria-hidden="true">⌕</span>
        <input ref={searchInput} type="search" value={search} onChange={event => updateFilter(setSearch, event.target.value)} placeholder={copy.hangul.search} aria-keyshortcuts="/ Control+K" />
      </label>
      <label className="sr-only" htmlFor="hangul-bank-status">{copy.common.status}</label>
      <select id="hangul-bank-status" value={status} onChange={event => updateFilter(setStatus, event.target.value)}>
        <option value="">{copy.hangul.allStatus}</option>{Object.keys(statusLabels).map(id => <option key={id} value={id}>{copy.common[id]}</option>)}
      </select>
      <label className="sr-only" htmlFor="hangul-bank-type">{copy.hangul.type}</label>
      <select id="hangul-bank-type" value={type} onChange={event => updateFilter(setType, event.target.value)}>
        <option value="">{copy.hangul.allType}</option>{types.map(label => <option key={label} value={label}>{typeLabel(label)}</option>)}
      </select>
      <span className="hangul-bank-count">{copy.common.showing} <strong>{filtered.length} / {records.length}</strong> {copy.sections.hangul.item}</span>
      <div className="hangul-bank-view" role="group" aria-label={copy.hangul.list}>
        <button type="button" aria-pressed={view === 'table'} onClick={() => setView('table')} title={copy.hangul.list} aria-label={copy.hangul.list}>☰</button>
        <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')} title={copy.hangul.grid} aria-label={copy.hangul.grid}>▦</button>
      </div>
    </div>
    {!!activeFilters.length && <div className="hangul-bank-filter-chips" aria-label={copy.hangul.activeFilters}>
      {activeFilters.map(([label, value, clear]) => <button type="button" className="hangul-bank-filter-chip" key={label} onClick={clear}>{label}: <strong>{value}</strong> ×</button>)}
      <button type="button" className="hangul-bank-filter-clear" onClick={clearFilters}>{copy.hangul.clearFilters}</button>
    </div>}
    {!!selectedIds.size && <div className="hangul-bank-bulk" role="group" aria-label={copy.hangul.bulk}>
      <strong>{copy.hangul.selected} {selectedIds.size} {copy.sections.hangul.item}</strong>
      {!!draftIds.length && <button type="button" disabled={saving} onClick={() => bulk(draftIds, 'publish')}>{copy.common.publish} {draftIds.length} {copy.sections.hangul.item}</button>}
      {!!publishedIds.length && <button type="button" className="secondary" disabled={saving} onClick={() => bulk(publishedIds, 'archive')}>{copy.common.archive} {publishedIds.length} {copy.sections.hangul.item}</button>}
      <button type="button" className="secondary" disabled={saving} onClick={() => setSelectedIds(new Set())}>{copy.hangul.clearSelection}</button>
    </div>}
    {view === 'table' ? <div className="hangul-bank-table-wrap"><div className="hangul-bank-table-scroll"><table className="hangul-bank-table">
      <thead><tr><th scope="col"><input type="checkbox" checked={allOnPage} disabled={!editable || !pageRecords.length || saving} onChange={togglePage} aria-label={copy.hangul.selectPage} /></th>
        <SortHeader label={copy.hangul.character} sortBy="text" sort={sort} onSort={updateSort} />
        <SortHeader label={copy.hangul.category} sortBy="type" sort={sort} onSort={updateSort} />
        <SortHeader label={copy.hangul.example} sortBy="word" sort={sort} onSort={updateSort} />
        <SortHeader label={copy.hangul.strokes} sortBy="strokes" sort={sort} onSort={updateSort} />
        <SortHeader label={copy.common.status} sortBy="status" sort={sort} onSort={updateSort} />
        <th scope="col">{copy.common.actions}</th></tr></thead>
      <tbody>{pageRecords.map(record => {
        const data = record.draft ?? record.published ?? {}
        const currentStatus = hangulStatus(record)
        return <tr key={record.id} className={selectedIds.has(record.id) ? 'is-selected' : undefined}>
          <td><input type="checkbox" checked={selectedIds.has(record.id)} disabled={!editable || saving} onChange={() => toggle(record.id)} aria-label={`${copy.hangul.selected} ${data.text}`} /></td>
          <td><button type="button" className="hangul-bank-glyph" lang="ko" disabled={!editable || saving} onClick={() => onEdit(record.id)} aria-label={`${copy.common.edit} ${data.text}`}>{data.text}</button></td>
          <td><span className="hangul-bank-type">{typeLabel(hangulType(data.text))}</span></td>
          <td><strong lang="ko">{data.word || '—'}</strong><small>{data.meaning || copy.common.emptyMeaning}</small></td>
          <td><StrokeCount item={data} copy={copy} /></td>
          <td><Status status={currentStatus} copy={copy} /></td>
          <td><RowActions record={record} status={currentStatus} editable={editable} saving={saving} onEdit={onEdit} onTransition={onTransition} onDelete={setConfirmDelete} copy={copy} /></td>
        </tr>
      })}</tbody>
    </table></div>
      {!filtered.length && <p className="hangul-bank-empty" role="status">{copy.hangul.noResults}</p>}
      <Pagination page={currentPage} pageCount={pageCount} total={filtered.length} onPage={setPage} copy={copy} />
    </div> : <><div className="hangul-bank-grid">{pageRecords.map(record => {
      const data = record.draft ?? record.published ?? {}
      return <article className="hangul-bank-grid-card" key={record.id}>
        <div><button type="button" className="hangul-bank-glyph" lang="ko" disabled={!editable || saving} onClick={() => onEdit(record.id)} aria-label={`${copy.common.edit} ${data.text}`}>{data.text}</button><Status status={hangulStatus(record)} copy={copy} /></div>
        <p>{typeLabel(hangulType(data.text))} · <StrokeCount item={data} copy={copy} /></p><strong lang="ko">{data.word || '—'}</strong><small>{data.meaning || copy.common.emptyMeaning}</small>
        <RowActions record={record} status={hangulStatus(record)} editable={editable} saving={saving} onEdit={onEdit} onTransition={onTransition} onDelete={setConfirmDelete} copy={copy} />
      </article>
    })}</div>
      {!filtered.length && <p className="hangul-bank-empty" role="status">{copy.hangul.noResults}</p>}
      <Pagination page={currentPage} pageCount={pageCount} total={filtered.length} onPage={setPage} copy={copy} />
    </>}
    {editing && <EditorDialog value={selected?.draft ?? selected?.published} saving={saving} onSave={data => selected ? setPendingUpdate(data) : onSave(data)} onCancel={onCancel} copy={copy} />}
    <ConfirmModal open={Boolean(confirmDelete)} title={copy.common.archive === 'Unpublish' ? 'Confirm deletion' : 'Xác nhận xóa'} message={copy.common.archive === 'Unpublish' ? 'Delete this character?' : 'Bạn có chắc muốn xóa chữ này?'} confirmLabel={copy.common.archive === 'Unpublish' ? 'Delete' : 'Xóa'} cancelLabel={copy.common.cancel} onCancel={() => setConfirmDelete(null)} onConfirm={() => { onTransition(confirmDelete, 'delete'); setConfirmDelete(null) }} />
    <ConfirmModal open={Boolean(pendingUpdate)} title={copy.common.archive === 'Unpublish' ? 'Confirm update' : 'Xác nhận cập nhật'} message={copy.common.archive === 'Unpublish' ? 'Update this learning material?' : 'Bạn có chắc muốn cập nhật học liệu này?'} confirmLabel={copy.common.archive === 'Unpublish' ? 'Update' : 'Cập nhật'} cancelLabel={copy.common.cancel} onCancel={() => setPendingUpdate(null)} onConfirm={() => { onSave(pendingUpdate); setPendingUpdate(null) }} />
  </section>
}

function StrokeCount({ item, copy }) {
  const mismatch = hangulStrokeMismatch(item)
  return <span className={mismatch ? 'hangul-bank-stroke-warning' : 'hangul-bank-stroke-count'} title={mismatch ? `${item.text}: ${mismatch.expected} ${copy.hangul.strokesUnit}` : undefined}>
    {mismatch ? `${mismatch.actual}/${mismatch.expected} ${copy.hangul.strokesUnit} · ${copy.hangul.needsEdit}` : `${item.paths?.length ?? 0} ${copy.hangul.strokesUnit}`}
  </span>
}

function SortHeader({ label, sortBy, sort, onSort }) {
  const active = sort.sortBy === sortBy
  return <th scope="col" aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}>
    <button type="button" className="hangul-bank-sort" onClick={() => onSort(sortBy)}>{label}<span aria-hidden="true">{active ? (sort.direction === 'asc' ? ' ↑' : ' ↓') : ' ↕'}</span></button>
  </th>
}

function Pagination({ page, pageCount, total, onPage, copy }) {
  return <nav className="hangul-bank-pagination" aria-label={copy.hangul.pagination}>
    <span>{copy.common.page} <strong>{page + 1}</strong> {copy.common.of} <strong>{pageCount}</strong> · {copy.common.perPage} {pageSize} {copy.sections.hangul.item} · {total} {copy.common.results}</span>
    <div><button type="button" className="secondary" disabled={page === 0} onClick={() => onPage(page - 1)}>← {copy.common.previous}</button>
      {Array.from({ length: pageCount }, (_, index) => <button type="button" key={index} className="secondary" aria-current={index === page ? 'page' : undefined} onClick={() => onPage(index)} aria-label={`${copy.common.page} ${index + 1}`}>{index + 1}</button>)}
      <button type="button" className="secondary" disabled={page + 1 >= pageCount} onClick={() => onPage(page + 1)}>{copy.common.next} →</button></div>
  </nav>
}
