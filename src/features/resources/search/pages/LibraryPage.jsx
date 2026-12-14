import { Page } from '../../../../shared/ui/UI.jsx'
import LibrarySearch from '../components/LibrarySearch.jsx'
import ResourceCard from '../components/ResourceCard.jsx'
import { usePublicCatalog } from '../../hooks/usePublicCatalog.js'
import { PublicCatalogPagination, PublicCatalogStatus } from '../../components/PublicCatalog.jsx'
import './library.css'

const resources = [
  { path: '/hangul', category: 'Nền tảng', title: 'Bảng chữ cái Hangul', description: 'Tra cứu nguyên âm, phụ âm và cách viết từng chữ cái tiếng Hàn.' },
  { path: '/grammar', category: 'Ngữ pháp', title: 'Ngữ pháp tiếng Hàn', description: 'Xem cấu trúc, cách dùng và ví dụ cho các mẫu câu tiếng Hàn.' },
  { path: '/learn/reading', category: 'Đọc hiểu', title: 'Một ngày ở thư viện', description: 'Đọc đoạn văn ngắn và học mẫu câu qua ngữ cảnh.' },
  { path: '/learn/topik', category: 'Luyện thi', title: 'Đề thi thử TOPIK', description: 'Khám phá các bộ đề theo cấp độ TOPIK I và TOPIK II.' },
  { path: '/pronunciation', category: 'Phát âm', title: 'Luyện phát âm tiếng Hàn', description: 'Luyện cách đọc âm tiếng Hàn với các ví dụ có sẵn.' },
  { path: '/learn/shadowing', category: 'Nghe nói', title: 'Shadowing · Chào hỏi lần đầu', description: 'Nghe từng câu, đọc phụ đề và nhắc lại theo mẫu.' },
  { path: '/practise', category: 'Luyện viết', title: 'Luyện viết chữ Hangul', description: 'Chọn chữ cái và thực hành viết theo mẫu.' },
  { path: '/recognize', category: 'Nhận diện', title: 'Nhận diện chữ Hangul', description: 'Nhìn chữ để chọn nghĩa hoặc nghe âm để chọn chữ tương ứng.' },
]

function searchText(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
}

export default function LibraryPage({ items = resources, apiEnabled = true }) {
  const catalog = usePublicCatalog('library', { apiEnabled })
  const { query, setQuery } = catalog
  const keyword = searchText(query.trim())
  const results = apiEnabled ? catalog.items : items.filter(({ title, description, category }) =>
    searchText([title, description, category].join(' ')).includes(keyword),
  )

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
