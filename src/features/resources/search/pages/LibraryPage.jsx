import { Page } from '../../../../shared/ui/UI.jsx'
import LibrarySearch from '../components/LibrarySearch.jsx'
import ResourceCard from '../components/ResourceCard.jsx'
import { usePublicCatalog } from '../../hooks/usePublicCatalog.js'
import { PublicCatalogPagination, PublicCatalogStatus } from '../../components/PublicCatalog.jsx'
import './library.css'
import { useState } from 'react'

const savedKey = 'dami-library-saved-resources'

// Thu vien > Kho tai nguyen tham khao: Trang Thu vien nhan tu khoa va danh sach tu cung mot hook de dong bo ket qua khi doi trang.
export default function LibraryPage({ apiEnabled = true }) {
  // Dung danh muc library de tai ket qua tim kiem va phan trang tu API khi duoc bat.
  const catalog = usePublicCatalog('library', { apiEnabled })
  const { query, setQuery } = catalog
  const [saved, setSaved] = useState(() => {
    try { const items = JSON.parse(localStorage.getItem(savedKey) || '[]'); return Array.isArray(items) ? items : [] } catch { return [] }
  })
  const [view, setView] = useState('all')
  const term = query.trim().toLocaleLowerCase('vi')
  // Tat ca tai lieu / Da luu: danh sach da luu duoc loc ngay tren trinh duyet.
  const results = view === 'saved' ? saved.filter(item => [item.title, item.description, item.category].some(value => String(value ?? '').toLocaleLowerCase('vi').includes(term))) : catalog.items
  // Luu tai lieu / Bo luu: Them hoac bo danh dau tai lieu trong localStorage cua trinh duyet.
  function toggleSaved(resource) {
    const next = saved.some(item => item.code === resource.code) ? saved.filter(item => item.code !== resource.code) : [...saved, resource]
    try { localStorage.setItem(savedKey, JSON.stringify(next)); setSaved(next) } catch { window.alert('Không thể lưu tài liệu trên trình duyệt này.') }
  }

  return <Page category="TÀI NGUYÊN & CỘNG ĐỒNG" title="Kho tài nguyên tham khảo" description="Tìm và lưu tài liệu để tham khảo trong quá trình học tiếng Hàn.">
    <div className="library-content">
      <LibrarySearch query={query} onQueryChange={setQuery} />
      <div className="page-tools"><button type="button" className={view === 'all' ? '' : 'secondary'} aria-pressed={view === 'all'} onClick={() => setView('all')}>Tất cả tài liệu</button><button type="button" className={view === 'saved' ? '' : 'secondary'} aria-pressed={view === 'saved'} onClick={() => setView('saved')}>Đã lưu ({saved.length})</button></div>
      {view === 'saved' && <p>Tài liệu được lưu trên trình duyệt này.</p>}
      <div className="library-meta"><PublicCatalogStatus catalog={view === 'all' && apiEnabled ? catalog : null} count={results.length}
        empty="Không tìm thấy tài liệu phù hợp. Hãy thử từ khóa khác." /></div>
      <div className="library-grid" aria-busy={apiEnabled && catalog.loading}>
        {results.map(resource => <ResourceCard key={resource.code ?? resource.path ?? resource.url} resource={resource} saved={saved.some(item => item.code === resource.code)} onToggleSaved={() => toggleSaved(resource)} />)}
      </div>
      <PublicCatalogPagination catalog={view === 'all' && apiEnabled ? catalog : null} />
    </div>
  </Page>
}
