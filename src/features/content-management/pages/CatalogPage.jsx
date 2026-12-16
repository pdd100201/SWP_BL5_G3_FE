import { useState } from 'react'
import { ConfirmModal, LinkButton, Page, Panel } from '../../../shared/ui/UI.jsx'
import CatalogEditor from '../components/CatalogEditor.jsx'
import HangulBank from '../components/HangulBank.jsx'
import RecognitionBank from '../components/RecognitionBank.jsx'
import { catalogSections, updateCatalog } from '../catalog.js'
import { translateCatalogLabel, useCatalogMessages } from '../catalogMessages.js'
import './catalog.css'

function statusKey(record) {
  return record.status?.toUpperCase() ?? (record.draft ? (record.published ? 'REVISION' : 'DRAFT') : 'PUBLISHED')
}

function statusOf(record) {
  return { PUBLISHED: 'published', DRAFT: 'draft', REVISION: 'revision' }[statusKey(record)] ?? 'draft'
}

function statusLabel(record, copy) {
  return { PUBLISHED: copy.common.published, DRAFT: copy.common.draft, REVISION: copy.common.revision }[statusKey(record)] ?? statusKey(record)
}

export default function CatalogPage({ area, kind, recognitionMode, catalog, editable, permitted, onChange, storageError, sample, canSwitchSource, extension }) {
  const { language, copy } = useCatalogMessages()
  const t = value => translateCatalogLabel(value, language)
  const [editing, setEditing] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [pendingUpdate, setPendingUpdate] = useState(null)
  const [topikTab, setTopikTab] = useState('all')
  const [topikSort, setTopikSort] = useState('newest')
  const [topikPage, setTopikPage] = useState(1)
  const base = '/' + area + '/catalog'
  const sampleQuery = sample && canSwitchSource ? '?source=sample' : ''
  const sourceToggle = null
  const sections = Object.entries(catalogSections).filter(([id]) => permitted.includes(id))
  const allRecords = sections.flatMap(([id]) => catalog[id] ?? [])

  const totalRecords = allRecords
  const publishedCount = totalRecords.filter(record => record.published).length
  const draftCount = totalRecords.filter(record => record.draft).length

  if (!kind) return <Page className="management-page" category={area === 'admin' ? t('KHÔNG GIAN ADMIN') : t('KHÔNG GIAN MANAGER')} title={t('Quản lý học liệu')} description={t('Soạn nội dung, lưu bản nháp và công bố học liệu cho người học.')}>
    <div className="page-tools">{sourceToggle}</div>
    <div className="management-hero"><div><span className="eyebrow">{t('TRUNG TÂM NỘI DUNG')}</span><h2>{t('Nội dung tốt, hành trình học tốt hơn.')}</h2><p>{t('Admin và Manager cùng quản lý học liệu. Admin có thêm quyền quản lý tài khoản.')}</p></div>{area === 'admin' && <LinkButton to="/accounts" secondary>{t('Quản lý tài khoản →')}</LinkButton>}</div>
    <div className="management-stats"><Panel><span>{t('Danh mục')}</span><strong>{sections.length}</strong></Panel><Panel><span>{t('Tổng học liệu')}</span><strong>{totalRecords.length}</strong></Panel><Panel><span>{t('Đang công bố')}</span><strong>{publishedCount}</strong></Panel><Panel><span>{t('Bản nháp')}</span><strong>{draftCount}</strong></Panel></div>
    <h2 className="management-section-heading">{t('Danh mục học liệu')}</h2>
    <div className="catalog-grid">
      {sections.map(([id]) => <Panel key={id} className="management-category">
        <span className="management-category-icon" aria-hidden="true">{({ hangul: '한', recognition: '◉', shadowing: '▷', topik: '▣' })[id]}</span>
        <h2>{copy.sections[id].title}</h2>
        <p>{(catalog[id] ?? []).filter(record => record.published).length} {t('đang công bố')} · {(catalog[id] ?? []).filter(record => record.draft).length} {t('bản nháp')}</p>
        {id === 'recognition' ? <div className="catalog-actions"><LinkButton to={base + '/recognition/meaning' + sampleQuery} secondary>{copy.editor.meaningMode}</LinkButton><LinkButton to={base + '/recognition/listening' + sampleQuery} secondary>{copy.editor.listeningMode}</LinkButton></div>
          : <LinkButton to={base + '/' + id + sampleQuery}>{t('Quản lý danh mục →')}</LinkButton>}
      </Panel>)}
    </div>
    {!sections.length && <p>{t('Bạn chưa được giao mô-đun học liệu nào.')}</p>}
    {extension}
  </Page>

  const section = catalogSections[kind]
  const records = catalog[kind] ?? []
  const sectionRecords = kind === 'recognition' && recognitionMode
    ? records.filter(record => (record.draft ?? record.published)?.mode === recognitionMode) : records
  const selected = records.find(record => record.id === editing)
  const normalize = value => value.toLocaleLowerCase('vi').normalize('NFC')
  const visible = records.filter(record => {
    const item = record.draft ?? record.published
    return (!statusFilter || statusOf(record) === statusFilter)
      && normalize([item.title, item.text, item.word, item.meaning, item.level, item.author].filter(Boolean).join(' '))
      .includes(normalize(search.trim()))
  })
  const topikPageSize = 6
  const topikPublished = records.filter(record => !record.draft && record.published)
  const topikDrafts = records.filter(record => record.draft)
  const topikFiltered = kind === 'topik' ? records.filter(record => {
    const item = record.draft ?? record.published ?? {}
    const matchesTab = topikTab === 'all' || (topikTab === 'published' && record.published && !record.draft)
      || (topikTab === 'draft' && record.draft) || (topikTab === 'level1' && item.level === 'TOPIK I')
      || (topikTab === 'level2' && item.level === 'TOPIK II')
    const text = normalize([item.title, item.level].filter(Boolean).join(' '))
    const matchesStatus = !statusFilter || statusOf(record) === statusFilter
    return matchesTab && matchesStatus && text.includes(normalize(search.trim()))
  }).sort((left, right) => {
    if (topikSort === 'title') return (left.draft ?? left.published).title.localeCompare((right.draft ?? right.published).title, 'vi')
    return right.id.localeCompare(left.id)
  }) : []
  const topikPages = Math.max(1, Math.ceil(topikFiltered.length / topikPageSize))
  const topikPageRecords = topikFiltered.slice((topikPage - 1) * topikPageSize, topikPage * topikPageSize)

  async function apply(id, action, data) {
    if (!editable || saving) return false
    const currentRecord = records.find(record => record.id === id)
    const transitionData = data ?? (action === 'publish' ? currentRecord?.draft : currentRecord?.published)
    if (action === 'publish' && kind === 'hangul') {
      const letter = records.find(record => record.id === id)?.draft?.text
      if (records.some(record => record.id !== id && record.published?.text === letter)) {
        setNotice(copy.common.duplicate)
        return false
      }
    }
    setSaving(true)
    try {
      await onChange(kind, id, action, transitionData, updateCatalog(records, id, action, transitionData))
      setNotice({ draft: copy.common.saved, publish: sampleQuery ? copy.common.publishedSample : copy.common.publishedStudent, archive: copy.common.archived, delete: copy.recognition.deleted }[action])
      return true
    } catch (error) {
      setNotice(error.status === 409 ? copy.common.changed
        : error.status === 401 || error.status === 403 ? copy.common.permission
          : error.status === 400 ? copy.common.rejected : copy.common.saveFailed)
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

  if (kind === 'recognition' && !editing) return <Page className="management-page" title={recognitionMode === 'LISTENING' ? copy.editor.listeningMode : copy.editor.meaningMode}
    description={t('Soạn câu hỏi, kiểm tra đáp án rồi công bố cho học viên.')}
    breadcrumb={<ManagementBreadcrumb area={area} title={recognitionMode === 'LISTENING' ? copy.editor.listeningMode : copy.editor.meaningMode} copy={copy} />}>
    <RecognitionBank records={sectionRecords} sourceToggle={sourceToggle} sample={sample}
      editable={editable} saving={saving} editing={editing} onEdit={setEditing} onAdd={() => setEditing('new')}
      onTransition={apply} notice={notice} search={search} setSearch={setSearch} statusFilter={statusFilter} setStatusFilter={setStatusFilter} />
  </Page>

  if (kind === 'shadowing' && !editing) {
    const shadowingItems = records.filter(record => {
      const item = record.draft ?? record.published ?? {}
      const level = item.level ?? (item.author?.toLocaleLowerCase().includes('intermediate') ? 'Trung cấp' : 'Sơ cấp')
      const matchesTab = topikTab === 'all' || (topikTab === 'draft' && record.draft) || (topikTab === 'beginner' && level === 'Sơ cấp') || (topikTab === 'intermediate' && level === 'Trung cấp')
      const matchesStatus = !statusFilter || statusOf(record) === statusFilter
      return matchesTab && matchesStatus && normalize([item.title, item.author, level].filter(Boolean).join(' ')).includes(normalize(search.trim()))
    }).sort((left, right) => topikSort === 'title' ? (left.draft ?? left.published).title.localeCompare((right.draft ?? right.published).title, 'vi') : right.id.localeCompare(left.id))
    const pages = Math.max(1, Math.ceil(shadowingItems.length / topikPageSize))
    const pageItems = shadowingItems.slice((topikPage - 1) * topikPageSize, topikPage * topikPageSize)
    const published = records.filter(record => !record.draft && record.published)
    const drafts = records.filter(record => record.draft)
    const cues = records.reduce((sum, record) => sum + ((record.draft ?? record.published)?.cues?.length ?? 0), 0)
    return <Page className="management-page topik-management-page" title={copy.sections[kind].title} description={t('Lưu bản nháp, kiểm tra nội dung rồi công bố.')} breadcrumb={<ManagementBreadcrumb area={area} title={copy.sections[kind].title} copy={copy} />}>
      {storageError ? <p role="alert">{t('Trình duyệt không cho lưu phiên. Thay đổi hiện chỉ có trong ứng dụng đang mở.')}</p> : <p role="status">{notice}</p>}
      <div className="topik-page-heading"><div /><button type="button" onClick={() => setEditing('new')}>{copy.common.addVerb} video</button></div>
      <div className="topik-overview"><Panel><span>{t('Tổng số video')}</span><strong>{records.length}</strong><small>{t('Đang quản lý')}</small></Panel><Panel><span>{t('Đã công bố')}</span><strong>{published.length}</strong><small>{records.length ? Math.round(published.length / records.length * 100) : 0}%</small></Panel><Panel><span>{t('Bản nháp')}</span><strong>{drafts.length}</strong><small>{t('Cần kiểm tra')}</small></Panel><Panel><span>{t('Tổng mốc phụ đề')}</span><strong>{cues}</strong><small>{t('Mốc phụ đề')}</small></Panel></div>
      <nav className="topik-tabs" aria-label={t('Lọc video')}><button type="button" className={topikTab === 'all' ? 'active' : ''} onClick={() => { setTopikTab('all'); setTopikPage(1) }}>{t('Tất cả')} ({records.length})</button><button type="button" className={topikTab === 'beginner' ? 'active' : ''} onClick={() => { setTopikTab('beginner'); setTopikPage(1) }}>{t('Sơ cấp')}</button><button type="button" className={topikTab === 'intermediate' ? 'active' : ''} onClick={() => { setTopikTab('intermediate'); setTopikPage(1) }}>{t('Trung cấp')}</button><button type="button" className={topikTab === 'draft' ? 'active' : ''} onClick={() => { setTopikTab('draft'); setTopikPage(1) }}>{t('Bản nháp')} ({drafts.length})</button></nav>
      <div className="topik-toolbar"><label className="catalog-search"><span>{t('Tìm video')}</span><input type="search" value={search} onChange={event => { setSearch(event.target.value); setTopikPage(1) }} placeholder={t('Tìm video...')} /></label><label className="catalog-search"><span>{t('Trạng thái')}</span><select value={statusFilter} onChange={event => { setStatusFilter(event.target.value); setTopikPage(1) }}><option value="">{t('Tất cả')}</option><option value="draft">{t('Bản nháp')}</option><option value="published">{t('Đã công bố')}</option></select></label><label className="catalog-search"><span>{t('Sắp xếp')}</span><select value={topikSort} onChange={event => setTopikSort(event.target.value)}><option value="newest">{t('Mới nhất')}</option><option value="title">{t('Tên video')}</option></select></label></div>
      <div className="topik-card-grid">{pageItems.map(record => { const item = record.draft ?? record.published; const draft = Boolean(record.draft); const level = item.level ?? 'Sơ cấp'; return <Panel key={record.id} className="topik-card"><span className={'badge ' + (draft ? '' : 'success')}>{draft ? 'Bản nháp' : 'Đang công bố'}</span><h2>{item.title}</h2><p>{item.author} · {item.cues?.length ?? 0} mốc phụ đề · {level}</p><small>{draft ? 'Chưa công bố · Đầu bản nháp' : 'Đang sử dụng cho học viên'}</small>{editable && <div className="catalog-actions"><button type="button" disabled={saving} onClick={() => setEditing(record.id)}>Chỉnh sửa</button>{draft && <button type="button" disabled={saving} onClick={() => apply(record.id, 'publish')}>Công bố</button>}{record.published && <button type="button" className="secondary" disabled={saving} onClick={() => apply(record.id, 'archive')}>Ngừng công bố</button>}</div>}</Panel> })}</div>
      <div className="topik-pagination"><span>Hiển thị {shadowingItems.length ? (topikPage - 1) * topikPageSize + 1 : 0}–{Math.min(topikPage * topikPageSize, shadowingItems.length)} trong {shadowingItems.length} video</span><div><button type="button" disabled={topikPage === 1} onClick={() => setTopikPage(page => page - 1)}>‹</button>{Array.from({ length: pages }, (_, index) => index + 1).map(page => <button key={page} type="button" className={page === topikPage ? 'active' : ''} onClick={() => setTopikPage(page)}>{page}</button>)}<button type="button" disabled={topikPage === pages} onClick={() => setTopikPage(page => page + 1)}>›</button></div></div>
    </Page>
  }

  if (kind === 'topik' && !editing) return <Page className="management-page topik-management-page" title={copy.sections[kind].title}
    description={t('Lưu bản nháp, kiểm tra nội dung rồi công bố.')}
    breadcrumb={<ManagementBreadcrumb area={area} title={copy.sections[kind].title} copy={copy} />}>
    {storageError ? <p role="alert">{t('Trình duyệt không cho lưu phiên. Thay đổi hiện chỉ có trong ứng dụng đang mở.')}</p> : <p role="status">{notice}</p>}
    <div className="topik-page-heading"><div /><button type="button" onClick={() => setEditing('new')}>{copy.common.addVerb} {copy.sections[kind].item}</button></div>
    <div className="topik-overview">
      <Panel><span>{t('Tổng số bộ đề')}</span><strong>{records.length}</strong><small>{t('Đang quản lý')}</small></Panel>
      <Panel><span>{t('Đã công bố')}</span><strong>{topikPublished.length}</strong><small>{records.length ? Math.round(topikPublished.length / records.length * 100) : 0}%</small></Panel>
      <Panel><span>{t('Bản nháp')}</span><strong>{topikDrafts.length}</strong><small>{t('Cần kiểm tra')}</small></Panel>
      <Panel><span>{t('Tổng số câu hỏi')}</span><strong>{records.reduce((sum, record) => sum + ((record.draft ?? record.published)?.questions?.length ?? 0), 0)}</strong><small>{t('Trong các bộ đề')}</small></Panel>
    </div>
    <nav className="topik-tabs" aria-label="Lọc bộ đề">
      {[['all', `${t('Tất cả')} (${records.length})`], ['level1', 'TOPIK I'], ['level2', 'TOPIK II'], ['draft', `${t('Bản nháp')} (${topikDrafts.length})`]].map(([value, label]) => <button key={value} type="button" className={topikTab === value ? 'active' : ''} onClick={() => { setTopikTab(value); setTopikPage(1) }}>{label}</button>)}
    </nav>
    <div className="topik-toolbar"><label className="catalog-search"><span>{t('Tìm bộ đề')}</span><input type="search" value={search} onChange={event => { setSearch(event.target.value); setTopikPage(1) }} placeholder={t('Tìm bộ đề...')} /></label><label className="catalog-search"><span>{t('Trạng thái')}</span><select value={statusFilter} onChange={event => { setStatusFilter(event.target.value); setTopikPage(1) }}><option value="">{t('Tất cả')}</option><option value="draft">{t('Bản nháp')}</option><option value="published">{t('Đã công bố')}</option></select></label><label className="catalog-search"><span>{t('Sắp xếp')}</span><select value={topikSort} onChange={event => setTopikSort(event.target.value)}><option value="newest">{t('Mới nhất')}</option><option value="title">{t('Tên đề')}</option></select></label></div>
    <div className="topik-card-grid">{topikPageRecords.map(record => { const item = record.draft ?? record.published; return <Panel key={record.id} className="topik-card"><span className={'badge ' + (statusKey(record) === 'PUBLISHED' ? 'success' : '')}>{statusLabel(record, copy)}</span><h2>{item.title}</h2><p>{item.level} · {item.questions?.length ?? 0} {t('câu')} · {item.duration} {t('phút')}</p><small>ID: {record.id}</small>{editable && <div className="catalog-actions"><button type="button" disabled={saving} onClick={() => setEditing(record.id)}>{t('Chỉnh sửa')}</button>{record.draft && <button type="button" disabled={saving} onClick={() => apply(record.id, 'publish')}>{t('Công bố')}</button>}{record.published && <button type="button" className="secondary" disabled={saving} onClick={() => apply(record.id, 'archive')}>{t('Ngừng công bố')}</button>}</div>}</Panel> })}</div>
    {!topikPageRecords.length && <p role="status">{t('Không tìm thấy học liệu.')}</p>}
    <div className="topik-pagination"><span>Hiển thị {topikFiltered.length ? (topikPage - 1) * topikPageSize + 1 : 0}–{Math.min(topikPage * topikPageSize, topikFiltered.length)} trong {topikFiltered.length} bộ đề</span><div><button type="button" disabled={topikPage === 1} onClick={() => setTopikPage(page => page - 1)}>‹</button>{Array.from({ length: topikPages }, (_, index) => index + 1).map(page => <button key={page} type="button" className={page === topikPage ? 'active' : ''} onClick={() => setTopikPage(page)}>{page}</button>)}<button type="button" disabled={topikPage === topikPages} onClick={() => setTopikPage(page => page + 1)}>›</button></div></div>
  </Page>

  return <Page className="management-page" title={copy.sections[kind].title}
    description={sample ? t('Dữ liệu mẫu lưu trong phiên trình duyệt.') : editable ? t('Lưu bản nháp, kiểm tra nội dung rồi công bố.') : t('Xem trạng thái và nội dung học liệu.')}
    breadcrumb={<ManagementBreadcrumb area={area} title={copy.sections[kind].title} copy={copy} />}>
    <div className="page-tools management-page-tools">
      {kind !== 'topik' && sourceToggle}
      {kind !== 'topik' && kind !== 'recognition' && !sampleQuery && <LinkButton to={section.student + (!sample ? '?source=published' : '')} secondary>{t('Xem màn Student')}</LinkButton>}
      {editable && !editing && <button type="button" onClick={() => setEditing('new')}>{copy.common.addVerb} {copy.sections[kind].item}</button>}
    </div>
    {storageError ? <p role="alert">{t('Trình duyệt không cho lưu phiên. Thay đổi hiện chỉ có trong ứng dụng đang mở.')}</p>
      : <p role="status">{notice}</p>}
    {editing ? <CatalogEditor key={editing} kind={kind} recognitionMode={recognitionMode} value={selected?.draft ?? selected?.published} saving={saving}
      onCancel={() => setEditing('')} onSave={async data => {
        if (selected) { setPendingUpdate(data); return }
        if (await apply(crypto.randomUUID(), 'draft', data)) setEditing('')
      }} /> : <>
      <div className="catalog-filters">
        <label className="catalog-search">{t('Tìm')} {copy.sections[kind].item}
          <input type="search" value={search} onChange={event => setSearch(event.target.value)} />
        </label>
        <label className="catalog-search">{t('Trạng thái')}
          <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
            <option value="">{t('Tất cả')}</option>
            {['draft', 'published', 'revision'].map(id => <option value={id} key={id}>{copy.common[id]}</option>)}
          </select>
        </label>
      </div>
      <div className="catalog-grid">
        {visible.map(record => {
          const item = record.draft ?? record.published
          const status = statusOf(record)
          return <Panel key={record.id} className="catalog-card">
            <span className={'badge' + (status === 'published' ? ' success' : '')}>{statusLabel(record, copy)}</span>
            <h2>{item.title ?? item.text}</h2>
            {kind === 'hangul' && <p>{item.word} · {item.meaning} · {item.paths.length} {t('nét')}</p>}
            {kind === 'shadowing' && <p>{item.author} · {item.cues.length} {t('mốc phụ đề')}</p>}
            {kind === 'topik' && <p>{item.level} · {item.questions.length} {t('câu')} · {item.duration} {t('phút')}</p>}
            {kind === 'recognition' && <p>{item.mode === 'LISTENING' ? t('Nghe âm') : t('Nhìn chữ')} · {item.options.length} {t('lựa chọn')}</p>}
            {editable && <div className="catalog-actions">
              <button type="button" className="secondary" disabled={saving} onClick={() => setEditing(record.id)}>{t('Chỉnh sửa')}</button>
              {record.draft && <button type="button" disabled={saving} onClick={() => apply(record.id, 'publish')}>{t('Công bố')}</button>}
              {record.published && <button type="button" className="secondary" disabled={saving} onClick={() => apply(record.id, 'archive')}>{t('Ngừng công bố')}</button>}
            </div>}
          </Panel>
        })}
      </div>
      {!visible.length && <p role="status">{t('Không tìm thấy học liệu.')}</p>}
    </>}
    <ConfirmModal open={Boolean(pendingUpdate)} title={t('Xác nhận cập nhật')} message={t('Bạn có chắc muốn cập nhật học liệu này?')} confirmLabel={t('Cập nhật')} cancelLabel={t('Hủy')} onCancel={() => setPendingUpdate(null)} onConfirm={async () => { if (await apply(selected?.id, 'draft', pendingUpdate)) { setPendingUpdate(null); setEditing('') } }} />
  </Page>
}

function ManagementBreadcrumb({ area, title, copy }) {
  return <nav className="management-breadcrumb" aria-label={copy.common.breadcrumb}>
    <a href={'#/' + area + '/catalog'}>← {copy.common.catalog}</a><span aria-hidden="true">/</span><strong>{title}</strong>
  </nav>
}
