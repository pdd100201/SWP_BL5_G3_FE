export default function LibrarySearch({ query, onQueryChange }) {
  return <div className="library-search" role="search">
    <label htmlFor="library-query">Tìm tài liệu</label>
    <input id="library-query" type="search" maxLength={200} value={query} onChange={event => onQueryChange(event.target.value)}
      placeholder="Tìm theo tên, mô tả hoặc chủ đề..." />
  </div>
}
