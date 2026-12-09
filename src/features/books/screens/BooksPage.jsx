import { useState } from 'react'
import { Page } from '../../../shared/components/UI.jsx'
import BookCard from '../components/BookCard.jsx'
import { findBooks } from '../books.js'
import './books.css'

export default function BooksPage({ initialQuery = '', items }) {
  const [query, setQuery] = useState(initialQuery)
  const books = findBooks(query, items)

  return <Page title="Sách bản quyền" description="Giáo trình, sách đọc và tài liệu học tiếng Hàn.">
    <p className="books-notice">Xem giá, phiên bản và thông tin đặt mua trên trang của từng nhà bán.</p>
    <div className="books-search" role="search">
      <label htmlFor="books-query">Tìm sách</label>
      <input id="books-query" type="search" placeholder="Tìm theo tên sách, đơn vị phát hành hoặc nhà bán..."
        value={query} onChange={event => setQuery(event.target.value)} />
    </div>
    <p className="books-results" role="status">
      {books.length ? `${books.length} kết quả` : 'Không tìm thấy sách phù hợp. Hãy thử từ khóa khác.'}
    </p>
    <div className="books-grid">
      {books.map(book => <BookCard key={book.url} book={book} />)}
    </div>
  </Page>
}
