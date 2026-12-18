import { useEffect, useRef, useState } from 'react'
import * as XLSX from 'xlsx'
import { ConfirmModal, Panel } from '../../../shared/ui/UI.jsx'
import { useCatalogMessages } from '../catalogMessages.js'
import { parseRecognitionWorkbook } from '../recognitionExcel.js'

const pageSize = 8

function statusOf(record) {
  return record.draft ? (record.published ? 'revision' : 'draft') : 'published'
}

function RecognitionImportDialog({ preview, saving, error, onCancel, onConfirm }) {
  const dialog = useRef(null)
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [])
  return <dialog ref={dialog} className="recognition-import-dialog" onClick={event => { if (event.target === event.currentTarget && !saving) onCancel() }} onClose={onCancel} onCancel={event => { if (saving) event.preventDefault() }}>
    <div className="recognition-import-shell">
      <header className="recognition-import-header"><div><span>NHẬP DỮ LIỆU</span><h2>Xem trước nhập Excel</h2><p>Kiểm tra câu hỏi trước khi tạo bản nháp.</p></div><button type="button" className="recognition-import-close" onClick={onCancel} disabled={saving} aria-label="Đóng">×</button></header>
      <div className="recognition-import-stats" aria-live="polite"><div className="is-valid"><strong>{preview.items.length}</strong><span>Câu hợp lệ</span></div><div className={preview.errors.length ? 'is-error' : 'is-neutral'}><strong>{preview.errors.length}</strong><span>Lỗi cần sửa</span></div></div>
      {!!preview.errors.length && <div className="recognition-import-errors" role="alert"><strong>Cần sửa trước khi nhập</strong><ul>{preview.errors.slice(0, 8).map(error => <li key={`${error.row}-${error.message}`}>Dòng {error.row}: {error.message}</li>)}</ul>{preview.errors.length > 8 && <p>… và {preview.errors.length - 8} lỗi khác.</p>}</div>}
      {error && <div className="recognition-import-errors" role="alert"><strong>Nhập dữ liệu thất bại</strong><p>{error}</p></div>}
      {!!preview.items.length && <div className="recognition-import-preview"><div><strong>Dữ liệu sẽ được nhập</strong><span>Hiển thị tối đa 10 câu đầu tiên</span></div><div className="recognition-import-table-scroll"><table><thead><tr><th>Bản ghi</th><th>Tiêu đề</th><th>Kiểu</th><th>Nội dung</th><th>Số đáp án</th><th>Đáp án đúng</th></tr></thead><tbody>{preview.items.slice(0, 10).map((item, index) => <tr key={`${item.prompt}-${item.title}`}><td>{index + 1}</td><td>{item.title}</td><td>{item.mode === 'LISTENING' ? 'Nghe âm' : 'Nhìn chữ'}</td><td className="recognition-import-prompt" lang="ko">{item.prompt}</td><td>{item.options.length}</td><td>{item.correct + 1}</td></tr>)}</tbody></table></div></div>}
      <footer className="recognition-import-actions"><span>{preview.errors.length ? 'Sửa file Excel rồi nhập lại.' : 'Dữ liệu hợp lệ và sẵn sàng nhập.'}</span><div><button type="button" className="secondary" onClick={onCancel} disabled={saving}>Hủy</button><button type="button" onClick={onConfirm} disabled={saving || !preview.items.length || preview.errors.length}>Nhập dữ liệu</button></div></footer>
    </div>
  </dialog>
}

export default function RecognitionBank({ records, sourceToggle, sample, editable, saving, editing, onEdit, onAdd, onImport, onTransition, notice, search, setSearch, statusFilter, setStatusFilter }) {
  const { copy } = useCatalogMessages()
  const [page, setPage] = useState(0)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [importPreview, setImportPreview] = useState(null)
  const [importError, setImportError] = useState('')
  const visible = records.filter(record => {
    const item = record.draft ?? record.published
    const haystack = [item.title, item.prompt, item.explanation, ...(item.options ?? [])].filter(Boolean).join(' ').toLocaleLowerCase('vi')
    return (!statusFilter || statusOf(record) === statusFilter) && haystack.includes(search.trim().toLocaleLowerCase('vi'))
  })
  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize))
  const currentPage = Math.min(page, pageCount - 1)
  const pageRecords = visible.slice(currentPage * pageSize, (currentPage + 1) * pageSize)
  function changeSearch(value) { setSearch(value); setPage(0) }
  function changeStatus(value) { setStatusFilter(value); setPage(0) }
  function exportExcel() {
    const rows = records.map(record => {
      const item = record.draft ?? record.published ?? {}
      return { id: record.id, title: item.title ?? '', mode: item.mode ?? 'MEANING', prompt: item.prompt ?? '', explanation: item.explanation ?? '', option1: item.options?.[0] ?? '', option2: item.options?.[1] ?? '', option3: item.options?.[2] ?? '', option4: item.options?.[3] ?? '', option5: item.options?.[4] ?? '', option6: item.options?.[5] ?? '', correct: Number(item.correct ?? 0) + 1 }
    })
    const sheet = XLSX.utils.json_to_sheet(rows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, sheet, 'Cau hoi nhan dien')
    XLSX.writeFile(workbook, 'cau-hoi-nhan-dien.xlsx')
  }
  async function importExcel(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !onImport) return
    try {
      setImportPreview(parseRecognitionWorkbook(await file.arrayBuffer(), records))
    } catch (error) {
      window.alert(error.message || 'Không thể đọc file Excel.')
    }
  }
  return <>
    <div className="page-tools recognition-page-tools">
      {sourceToggle}
      {editable && <><input id="recognition-import" type="file" accept=".xlsx,.xls" hidden onChange={importExcel} /><button type="button" className="secondary" disabled={saving} onClick={exportExcel}>⇩ Tải Excel</button><button type="button" className="secondary" disabled={saving} onClick={() => document.getElementById('recognition-import')?.click()}>⇧ Nhập Excel</button></>}
      {editable && !editing && <button type="button" onClick={onAdd}>+ {copy.recognition.add}</button>}
    </div>
    {notice && <p role="status">{notice}</p>}
    {importPreview && <RecognitionImportDialog preview={importPreview} saving={saving} error={importError} onCancel={() => { if (!saving) { setImportError(''); setImportPreview(null) } }} onConfirm={async () => {
      setImportError('')
      const imported = await onImport(importPreview.items)
      if (imported !== true) setImportError(typeof imported === 'string' ? imported : 'Không thể nhập dữ liệu Excel.')
      else setImportPreview(null)
    }} />}
    <Panel className="recognition-toolbar">
      <label className="catalog-search">⌕ {copy.recognition.search}
        <input type="search" placeholder={copy.recognition.placeholder} value={search} onChange={event => changeSearch(event.target.value)} />
      </label>
      <label className="catalog-search">{copy.common.status}
        <select value={statusFilter} onChange={event => changeStatus(event.target.value)}>
          <option value="">{copy.common.all}</option><option value="published">{copy.common.published}</option><option value="draft">{copy.common.draft}</option><option value="revision">{copy.common.revision}</option>
        </select>
      </label>
      <span className="recognition-result-count">{copy.common.showing} {visible.length} / {records.length} {copy.recognition.questions}</span>
    </Panel>
    <Panel className="recognition-table-panel">
      <div className="recognition-table-wrap"><table className="recognition-table"><thead><tr>
        <th>{copy.recognition.question}</th><th>{copy.recognition.mode}</th><th>{copy.recognition.content}</th><th>{copy.recognition.options}</th><th>{copy.common.status.toUpperCase()}</th><th>{copy.common.actions.toUpperCase()}</th>
      </tr></thead><tbody>
        {pageRecords.map(record => {
          const item = record.draft ?? record.published
          const status = statusOf(record)
          return <tr key={record.id}>
            <td><strong>{item.title}</strong></td>
            <td><span className="recognition-type">{item.mode === 'LISTENING' ? copy.recognition.listen : copy.recognition.look}</span></td>
            <td><strong className="recognition-prompt" lang="ko">{item.prompt}</strong><small>{item.explanation}</small></td>
            <td>{item.options?.length ?? 0} {copy.recognition.answers}</td>
            <td><span className={'recognition-status ' + status}>{copy.common[status]}</span></td>
            <td><div className="recognition-actions">
              {editable && <button type="button" className="secondary" disabled={saving} onClick={() => onEdit(record.id)}>{copy.common.edit}</button>}
              {editable && record.draft && <button type="button" disabled={saving} onClick={() => onTransition(record.id, 'publish')}>{copy.common.publish}</button>}
              {editable && record.published && <button type="button" className="secondary" disabled={saving} onClick={() => onTransition(record.id, 'archive')}>{copy.recognition.stop}</button>}
              {editable && <button type="button" className="secondary" disabled={saving} onClick={() => setPendingDelete(record)}>{copy.recognition.delete}</button>}
            </div></td>
          </tr>
        })}
      </tbody></table></div>
      {!visible.length && <p className="recognition-empty">{copy.recognition.noResults}</p>}
      {!!visible.length && <nav className="recognition-pagination" aria-label={copy.recognition.pagination}>
        <span>{copy.common.page} <strong>{currentPage + 1}</strong> {copy.common.of} <strong>{pageCount}</strong> · {copy.common.perPage} {pageSize} {copy.recognition.questions} · {visible.length} {copy.common.results}</span>
        <div><button type="button" className="secondary" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>← {copy.common.previous}</button>
          {Array.from({ length: pageCount }, (_, index) => <button type="button" className="secondary" key={index} aria-current={index === currentPage ? 'page' : undefined} onClick={() => setPage(index)}>{index + 1}</button>)}
          <button type="button" className="secondary" disabled={currentPage + 1 >= pageCount} onClick={() => setPage(currentPage + 1)}>{copy.common.next} →</button></div>
      </nav>}
    </Panel>
    <ConfirmModal open={Boolean(pendingDelete)} title={copy.recognition.deleteTitle}
      message={pendingDelete ? `${copy.recognition.deleteConfirm} “${(pendingDelete.draft ?? pendingDelete.published)?.title}”?` : ''}
      confirmLabel={copy.recognition.delete} cancelLabel={copy.common.cancel}
      onCancel={() => setPendingDelete(null)} onConfirm={async () => {
        if (pendingDelete && await onTransition(pendingDelete.id, 'delete')) setPendingDelete(null)
      }} />
  </>
}
