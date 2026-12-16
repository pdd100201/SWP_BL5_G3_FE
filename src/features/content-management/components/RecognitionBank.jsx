import { useState } from 'react'
import * as XLSX from 'xlsx'
import { ConfirmModal, Panel } from '../../../shared/ui/UI.jsx'
import { useCatalogMessages } from '../catalogMessages.js'

const pageSize = 8

function statusOf(record) {
  return record.draft ? (record.published ? 'revision' : 'draft') : 'published'
}

export default function RecognitionBank({ records, sourceToggle, sample, editable, saving, editing, onEdit, onAdd, onImport, onTransition, notice, search, setSearch, statusFilter, setStatusFilter }) {
  const { copy } = useCatalogMessages()
  const [page, setPage] = useState(0)
  const [pendingDelete, setPendingDelete] = useState(null)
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
      return { title: item.title ?? '', mode: item.mode ?? 'MEANING', prompt: item.prompt ?? '', explanation: item.explanation ?? '', option1: item.options?.[0] ?? '', option2: item.options?.[1] ?? '', option3: item.options?.[2] ?? '', option4: item.options?.[3] ?? '', correct: Number(item.correct ?? 0) + 1 }
    })
    const sheet = XLSX.utils.json_to_sheet(rows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, sheet, 'Cau hoi nhan dien')
    XLSX.writeFile(workbook, 'cau-hoi-nhan-dien.xlsx')
  }
  function downloadTemplate() {
    const sheet = XLSX.utils.json_to_sheet([{ title: 'Nhận diện chữ ㅏ', mode: 'MEANING', prompt: 'ㅏ', explanation: 'ㅏ phát âm là a.', option1: 'a', option2: 'o', option3: 'u', option4: 'e', correct: 1 }])
    const workbook = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(workbook, sheet, 'Mau cau hoi'); XLSX.writeFile(workbook, 'mau-cau-hoi-nhan-dien.xlsx')
  }
  async function importExcel(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !onImport) return
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' })
      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: '' })
      const normalized = rows.map((row, index) => {
        const get = names => { const key = Object.keys(row).find(value => names.includes(value.trim().toLowerCase())); return key ? String(row[key]).trim() : '' }
        const options = [1, 2, 3, 4, 5, 6].map(index => get([`option${index}`, `đáp án ${index}`, `đáp án${index}`, `answer${index}`])).filter(Boolean)
        return { title: get(['title', 'tiêu đề', 'câu hỏi']), mode: get(['mode', 'kiểu']) || 'MEANING', prompt: get(['prompt', 'nội dung', 'chữ']), explanation: get(['explanation', 'giải thích']), options, correct: (Number(get(['correct', 'đáp án đúng'])) || 1) - 1, row: index + 2 }
      }).filter(item => item.title && item.prompt && item.options.length >= 2)
      const invalid = normalized.find(item => !['MEANING', 'LISTENING'].includes(item.mode) || !item.explanation || item.options.length > 6 || item.correct < 0 || item.correct >= item.options.length)
      if (invalid) throw new Error(`Dòng ${invalid.row}: mode phải là MEANING/LISTENING, cần Giải thích, 2–6 lựa chọn và đáp án đúng hợp lệ.`)
      if (!normalized.length) throw new Error('Không tìm thấy câu hỏi hợp lệ trong file Excel.')
      await onImport(normalized)
    } catch (error) {
      window.alert(error.message || 'Không thể đọc file Excel.')
    }
  }
  return <>
    <div className="page-tools recognition-page-tools">
      {sourceToggle}
      {editable && <><input id="recognition-import" type="file" accept=".xlsx,.xls" hidden onChange={importExcel} /><button type="button" className="secondary" disabled={saving} onClick={downloadTemplate}>↓ Tải mẫu Excel</button><button type="button" className="secondary" disabled={saving} onClick={exportExcel}>⇩ Xuất Excel</button><button type="button" className="secondary" disabled={saving} onClick={() => document.getElementById('recognition-import')?.click()}>⇧ Nhập Excel</button></>}
      {editable && !editing && <button type="button" onClick={onAdd}>+ {copy.recognition.add}</button>}
    </div>
    {notice && <p role="status">{notice}</p>}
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
