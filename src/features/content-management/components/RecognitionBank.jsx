import { useState } from 'react'
import { ConfirmModal, Panel } from '../../../shared/ui/UI.jsx'
import { useCatalogMessages } from '../catalogMessages.js'

const pageSize = 8

function statusOf(record) {
  return record.draft ? (record.published ? 'revision' : 'draft') : 'published'
}

export default function RecognitionBank({ records, sourceToggle, sample, editable, saving, editing, onEdit, onAdd, onTransition, notice, search, setSearch, statusFilter, setStatusFilter }) {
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
  return <>
    <div className="page-tools recognition-page-tools">
      {sourceToggle}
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
