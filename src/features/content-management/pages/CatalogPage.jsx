import { useState } from 'react'
import { LinkButton, Page, Panel } from '../../../shared/ui/UI.jsx'
import CatalogEditor from '../components/CatalogEditor.jsx'
import HangulBank from '../components/HangulBank.jsx'
import RecognitionBank from '../components/RecognitionBank.jsx'
import { catalogSections, updateCatalog } from '../catalog.js'
import './catalog.css'

const resourceStatus = {
  draft: 'Bản nháp',
  published: 'Đang công bố',
  revision: 'Có bản sửa nháp',
}

function statusOf(record) {
  return record.draft ? (record.published ? 'revision' : 'draft') : 'published'
}

export default function CatalogPage({ area, kind, catalog, editable, permitted, onChange, storageError, sample, canSwitchSource, extension }) {
  const [editing, setEditing] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const base = '/' + area + '/catalog'
  const sampleQuery = sample && canSwitchSource ? '?source=sample' : ''
  const sourceToggle = canSwitchSource && <LinkButton to={base + (kind ? '/' + kind : '') + (sample ? '' : '?source=sample')} secondary>
    {sample ? 'Học liệu máy chủ' : 'Dữ liệu quản lý mẫu'}
  </LinkButton>
  const sections = Object.entries(catalogSections).filter(([id]) => permitted.includes(id))
  const allRecords = sections.flatMap(([id]) => catalog[id] ?? [])

  const totalRecords = allRecords
  const publishedCount = totalRecords.filter(record => record.published).length
  const draftCount = totalRecords.filter(record => record.draft).length

  if (!kind) return <Page className="management-page" category={area === 'admin' ? 'KHÔNG GIAN ADMIN' : 'KHÔNG GIAN MANAGER'} title="Quản lý học liệu" description="Soạn nội dung, lưu bản nháp và công bố học liệu cho người học.">
    <div className="page-tools">{sourceToggle}</div>
    <div className="management-hero"><div><span className="eyebrow">TRUNG TÂM NỘI DUNG</span><h2>Nội dung tốt, hành trình học tốt hơn.</h2><p>Admin và Manager cùng quản lý học liệu. Admin có thêm quyền quản lý tài khoản.</p></div>{area === 'admin' && <LinkButton to="/accounts" secondary>Quản lý tài khoản →</LinkButton>}</div>
    <div className="management-stats"><Panel><span>Danh mục</span><strong>{sections.length}</strong></Panel><Panel><span>Tổng học liệu</span><strong>{totalRecords.length}</strong></Panel><Panel><span>Đang công bố</span><strong>{publishedCount}</strong></Panel><Panel><span>Bản nháp</span><strong>{draftCount}</strong></Panel></div>
    <h2 className="management-section-heading">Danh mục học liệu</h2>
    <div className="catalog-grid">
      {sections.map(([id, section]) => <Panel key={id} className="management-category">
        <span className="management-category-icon" aria-hidden="true">{({ hangul: '한', recognition: '◉', shadowing: '▷', topik: '▣' })[id]}</span>
        <h2>{section.title}</h2>
        <p>{(catalog[id] ?? []).filter(record => record.published).length} đang công bố · {(catalog[id] ?? []).filter(record => record.draft).length} bản nháp</p>
        <LinkButton to={base + '/' + id + sampleQuery}>Quản lý danh mục →</LinkButton>
      </Panel>)}
    </div>
    {!sections.length && <p>Bạn chưa được giao mô-đun học liệu nào.</p>}
    {extension}
  </Page>

  const section = catalogSections[kind]
  const records = catalog[kind] ?? []
  const selected = records.find(record => record.id === editing)
  const normalize = value => value.toLocaleLowerCase('vi').normalize('NFC')
  const visible = records.filter(record => {
    const item = record.draft ?? record.published
    return (!statusFilter || statusOf(record) === statusFilter)
      && normalize([item.title, item.text, item.word, item.meaning, item.level, item.author].filter(Boolean).join(' '))
      .includes(normalize(search.trim()))
  })

  async function apply(id, action, data) {
    if (!editable || saving) return false
    if (action === 'publish' && kind === 'hangul') {
      const letter = records.find(record => record.id === id)?.draft?.text
      if (records.some(record => record.id !== id && record.published?.text === letter)) {
        setNotice('Chữ này đã có trong ngân hàng đang công bố.')
        return false
      }
    }
    setSaving(true)
    try {
      await onChange(kind, id, action, data, updateCatalog(records, id, action, data))
      setNotice({ draft: 'Đã lưu bản nháp.', publish: sampleQuery ? 'Đã công bố trong danh mục mẫu.' : 'Đã công bố trên màn Student.', archive: 'Đã ngừng công bố. Bản nháp vẫn có thể chỉnh sửa.' }[action])
      return true
    } catch (error) {
      setNotice(error.status === 409 ? 'Danh mục đã thay đổi. Hãy sao lưu nội dung đang sửa rồi tải lại trang.'
        : error.status === 401 || error.status === 403 ? 'Phiên đăng nhập hoặc quyền quản lý không hợp lệ.'
          : error.status === 400 ? 'Máy chủ từ chối dữ liệu. Hãy kiểm tra thông tin học liệu.' : 'Không lưu được học liệu. Hãy thử lại.')
      return false
    } finally {
      setSaving(false)
    }
  }

  async function applyMany(ids, action) {
    if (!editable || saving || !ids.length) return false
    setSaving(true)
    let current = records
    let completed = 0
    try {
      for (const id of ids) {
        const record = current.find(item => item.id === id)
        if (!record || (action === 'publish' && !record.draft) || (action === 'archive' && !record.published)) continue
        if (action === 'publish' && current.some(item => item.id !== id && item.published?.text === record.draft.text)) {
          throw new Error(`Chữ ${record.draft.text} đã có trong ngân hàng đang công bố.`)
        }
        current = updateCatalog(current, id, action)
        await onChange(kind, id, action, undefined, current)
        completed += 1
      }
      setNotice(`Đã ${action === 'publish' ? 'công bố' : 'ngừng công bố'} ${completed} chữ.`)
      return true
    } catch (error) {
      setNotice(`${completed} chữ đã xử lý. ${error.status === 409 ? 'Danh mục đã thay đổi, hãy tải lại trang.' : error.message || 'Không thể hoàn tất thao tác hàng loạt.'}`)
      return false
    } finally {
      setSaving(false)
    }
  }

  if (kind === 'hangul') return <HangulBank area={area} records={records} sourceToggle={sourceToggle}
    studentPath={section.student + (sample ? '?source=sample' : '')} editable={editable} saving={saving}
    editing={editing} selected={selected} onEdit={setEditing} onCancel={() => setEditing('')}
    onSave={async data => { if (await apply(selected?.id ?? crypto.randomUUID(), 'draft', data)) setEditing('') }}
    onTransition={apply} onBulk={applyMany} storageError={storageError} notice={notice} />

  if (kind === 'recognition' && !editing) return <Page className="management-page" title={section.title}
    description="Soạn câu hỏi, kiểm tra đáp án rồi công bố cho học viên."
    breadcrumb={<ManagementBreadcrumb area={area} title={section.title} />}>
    <RecognitionBank records={records} sourceToggle={sourceToggle} sample={sample}
      editable={editable} saving={saving} editing={editing} onEdit={setEditing} onAdd={() => setEditing('new')}
      onTransition={apply} notice={notice} search={search} setSearch={setSearch} statusFilter={statusFilter} setStatusFilter={setStatusFilter} />
  </Page>

  return <Page className="management-page" title={section.title}
    description={sample ? 'Dữ liệu mẫu lưu trong phiên trình duyệt.' : editable ? 'Lưu bản nháp, kiểm tra nội dung rồi công bố.' : 'Xem trạng thái và nội dung học liệu.'}
    breadcrumb={<ManagementBreadcrumb area={area} title={section.title} />}>
    <div className="page-tools management-page-tools">
      {sourceToggle}
      {!sampleQuery && <LinkButton to={section.student + (!sample && kind === 'topik' ? '?source=published' : '')} secondary>Xem màn Student</LinkButton>}
      {editable && !editing && <button type="button" onClick={() => setEditing('new')}>Thêm {section.item}</button>}
    </div>
    {storageError ? <p role="alert">Trình duyệt không cho lưu phiên. Thay đổi hiện chỉ có trong ứng dụng đang mở.</p>
      : <p role="status">{notice}</p>}
    {editing ? <CatalogEditor key={editing} kind={kind} value={selected?.draft ?? selected?.published} saving={saving}
      onCancel={() => setEditing('')} onSave={async data => {
        if (await apply(selected?.id ?? crypto.randomUUID(), 'draft', data)) setEditing('')
      }} /> : <>
      <div className="catalog-filters">
        <label className="catalog-search">Tìm {section.item}
          <input type="search" value={search} onChange={event => setSearch(event.target.value)} />
        </label>
        <label className="catalog-search">Trạng thái
          <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
            <option value="">Tất cả</option>
            {Object.entries(resourceStatus).map(([id, label]) => <option value={id} key={id}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className="catalog-grid">
        {visible.map(record => {
          const item = record.draft ?? record.published
          const status = statusOf(record)
          return <Panel key={record.id} className="catalog-card">
            <span className={'badge' + (status === 'published' ? ' success' : '')}>{resourceStatus[status]}</span>
            <h2>{item.title ?? item.text}</h2>
            {kind === 'hangul' && <p>{item.word} · {item.meaning} · {item.paths.length} nét</p>}
            {kind === 'shadowing' && <p>{item.author} · {item.cues.length} mốc phụ đề</p>}
            {kind === 'topik' && <p>{item.level} · {item.questions.length} câu · {item.duration} phút</p>}
            {kind === 'recognition' && <p>{item.mode === 'LISTENING' ? 'Nghe âm' : 'Nhìn chữ'} · {item.options.length} lựa chọn</p>}
            {editable && <div className="catalog-actions">
              <button type="button" className="secondary" disabled={saving} onClick={() => setEditing(record.id)}>Chỉnh sửa</button>
              {record.draft && <button type="button" disabled={saving} onClick={() => apply(record.id, 'publish')}>Công bố</button>}
              {record.published && <button type="button" className="secondary" disabled={saving} onClick={() => apply(record.id, 'archive')}>Ngừng công bố</button>}
            </div>}
          </Panel>
        })}
      </div>
      {!visible.length && <p role="status">Không tìm thấy học liệu.</p>}
    </>}
  </Page>
}

function ManagementBreadcrumb({ area, title }) {
  return <nav className="management-breadcrumb" aria-label="Đường dẫn">
    <a href={'#/' + area + '/catalog'}>← Danh mục học liệu</a><span aria-hidden="true">/</span><strong>{title}</strong>
  </nav>
}
