export function PublicCatalogStatus({ catalog, count, empty = 'Không tìm thấy nội dung phù hợp.' }) {
  if (catalog?.error) return <div role="alert">
    <p>Không tải được dữ liệu từ máy chủ. Hãy thử lại.</p>
    <button type="button" onClick={catalog.retry}>Thử lại</button>
  </div>
  if (catalog?.loading) return <p role="status">Đang tải…</p>
  return <p role="status">{count ? `${count} kết quả${catalog ? ' trên trang này' : ''}` : empty}</p>
}

export function PublicCatalogPagination({ catalog }) {
  if (!catalog) return null
  return <nav className="page-tools" aria-label="Phân trang danh mục">
    <button type="button" className="secondary" disabled={catalog.loading || catalog.page === 0}
      onClick={() => catalog.setPage(catalog.page - 1)}>Trang trước</button>
    <span aria-live="polite">Trang {catalog.page + 1}</span>
    <button type="button" className="secondary" disabled={catalog.loading || Boolean(catalog.error) || !catalog.hasNext}
      onClick={() => catalog.setPage(catalog.page + 1)}>Trang sau</button>
  </nav>
}
