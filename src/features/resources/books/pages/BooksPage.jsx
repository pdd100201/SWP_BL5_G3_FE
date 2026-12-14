import { Page } from '../../../../shared/ui/UI.jsx'
import BookCard from '../components/BookCard.jsx'
import { findBooks } from '../books.js'
import { usePublicCatalog } from '../../hooks/usePublicCatalog.js'
import { PublicCatalogPagination, PublicCatalogStatus } from '../../components/PublicCatalog.jsx'
import './books.css'

export default function BooksPage({ initialQuery = '', items, apiEnabled = true }) {
  const catalog = usePublicCatalog('books', { apiEnabled, initialQuery })
  const { query, setQuery } = catalog
  const books = apiEnabled ? catalog.items : findBooks(query, items)

  return <Page title="Sách bản quyền" description="Giáo trình, sách đọc và tài liệu học tiếng Hàn.">
    <p className="books-notice">Xem giá, phiên bản và thông tin đặt mua trên trang của từng nhà bán.</p>
    <div className="books-search" role="search">
      <label htmlFor="books-query">Tìm sách</label>
      <input id="books-query" type="search" maxLength={200} placeholder="Tìm theo tên sách, đơn vị phát hành hoặc nhà bán..."
        value={query} onChange={event => setQuery(event.target.value)} />
    </div>
    <PublicCatalogStatus catalog={apiEnabled ? catalog : null} count={books.length}
      empty="Không tìm thấy sách phù hợp. Hãy thử từ khóa khác." />
    <div className="books-grid" aria-busy={apiEnabled && catalog.loading}>
      {books.map(book => <BookCard key={book.code ?? book.url} book={book} />)}
    </div>
    <PublicCatalogPagination catalog={apiEnabled ? catalog : null} />
  </Page>
}
