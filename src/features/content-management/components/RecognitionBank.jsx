import { useState } from 'react'
import { Panel } from '../../../shared/ui/UI.jsx'

const pageSize = 8

const statusLabel = { draft: 'Bản nháp mới', published: 'Đang công bố', revision: 'Có bản sửa nháp' }

function statusOf(record) {
  return record.draft ? (record.published ? 'revision' : 'draft') : 'published'
}

export default function RecognitionBank({ records, sourceToggle, sample, editable, saving, editing, onEdit, onAdd, onTransition, notice, search, setSearch, statusFilter, setStatusFilter }) {
  const [page, setPage] = useState(0)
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
      {!sample && <a className="button secondary" href="#/recognize">Xem màn Student</a>}
      {editable && !editing && <button type="button" onClick={onAdd}>+ Thêm câu hỏi</button>}
    </div>
    {notice && <p role="status">{notice}</p>}
    <Panel className="recognition-toolbar">
      <label className="catalog-search">⌕ Tìm câu hỏi
        <input type="search" placeholder="Tìm chữ, âm hoặc nội dung..." value={search} onChange={event => changeSearch(event.target.value)} />
      </label>
      <label className="catalog-search">Trạng thái
        <select value={statusFilter} onChange={event => changeStatus(event.target.value)}>
          <option value="">Tất cả</option><option value="published">Đang công bố</option><option value="draft">Bản nháp</option><option value="revision">Có bản sửa nháp</option>
        </select>
      </label>
      <span className="recognition-result-count">Hiển thị {visible.length} / {records.length} câu</span>
    </Panel>
    <Panel className="recognition-table-panel">
      <div className="recognition-table-wrap"><table className="recognition-table"><thead><tr>
        <th>CÂU HỎI</th><th>KIỂU</th><th>NỘI DUNG</th><th>LỰA CHỌN</th><th>TRẠNG THÁI</th><th>THAO TÁC</th>
      </tr></thead><tbody>
        {pageRecords.map(record => {
          const item = record.draft ?? record.published
          const status = statusOf(record)
          return <tr key={record.id}>
            <td><strong>{item.title}</strong><small>{record.id}</small></td>
            <td><span className="recognition-type">{item.mode === 'LISTENING' ? 'Nghe âm' : 'Nhìn chữ'}</span></td>
            <td><strong className="recognition-prompt" lang="ko">{item.prompt}</strong><small>{item.explanation}</small></td>
            <td>{item.options?.length ?? 0} đáp án</td>
            <td><span className={'recognition-status ' + status}>{statusLabel[status]}</span></td>
            <td><div className="recognition-actions">
              {editable && <button type="button" className="secondary" disabled={saving} onClick={() => onEdit(record.id)}>Sửa</button>}
              {editable && record.draft && <button type="button" disabled={saving} onClick={() => onTransition(record.id, 'publish')}>Công bố</button>}
              {editable && record.published && <button type="button" className="secondary" disabled={saving} onClick={() => onTransition(record.id, 'archive')}>Ngừng</button>}
            </div></td>
          </tr>
        })}
      </tbody></table></div>
      {!visible.length && <p className="recognition-empty">Không tìm thấy câu hỏi.</p>}
      {!!visible.length && <nav className="recognition-pagination" aria-label="Phân trang câu hỏi nhận diện">
        <span>Trang <strong>{currentPage + 1}</strong> trên <strong>{pageCount}</strong> · Mỗi trang {pageSize} câu · {visible.length} kết quả</span>
        <div><button type="button" className="secondary" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>← Trước</button>
          {Array.from({ length: pageCount }, (_, index) => <button type="button" className="secondary" key={index} aria-current={index === currentPage ? 'page' : undefined} onClick={() => setPage(index)}>{index + 1}</button>)}
          <button type="button" className="secondary" disabled={currentPage + 1 >= pageCount} onClick={() => setPage(currentPage + 1)}>Sau →</button></div>
      </nav>}
    </Panel>
  </>
}
