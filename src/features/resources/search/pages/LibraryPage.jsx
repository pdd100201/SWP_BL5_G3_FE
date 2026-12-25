import { Page } from '../../../../shared/ui/UI.jsx'
import LibrarySearch from '../components/LibrarySearch.jsx'
import ResourceCard from '../components/ResourceCard.jsx'
import { usePublicCatalog } from '../../hooks/usePublicCatalog.js'
import { PublicCatalogPagination, PublicCatalogStatus } from '../../components/PublicCatalog.jsx'
import './library.css'

// Trang Thu vien nhan tu khoa va danh sach tu cung mot hook de dong bo ket qua khi doi trang.
export default function LibraryPage({ apiEnabled = true }) {
  // Dung danh muc library de tai ket qua tim kiem va phan trang tu API khi duoc bat.
  const catalog = usePublicCatalog('library', { apiEnabled })
  const { query, setQuery } = catalog
  const results = catalog.items

  return <Page category="TÀI NGUYÊN & CỘNG ĐỒNG" title="Thư viện" description="Tài liệu tham khảo và bài học tiếng Hàn.">
    <div className="library-content">
      <LibrarySearch query={query} onQueryChange={setQuery} />
      <div className="library-meta"><PublicCatalogStatus catalog={apiEnabled ? catalog : null} count={results.length}
        empty="Không tìm thấy tài liệu phù hợp. Hãy thử từ khóa khác." /></div>
      <div className="library-grid" aria-busy={apiEnabled && catalog.loading}>
        {results.map(resource => <ResourceCard key={resource.code ?? resource.path ?? resource.url} resource={resource} />)}
      </div>
      <PublicCatalogPagination catalog={apiEnabled ? catalog : null} />
    </div>
  </Page>
}
