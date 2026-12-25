import { useEffect, useState } from 'react'
import { getJson } from '../../../shared/api/apiClient.js'

const endpoints = {
  library: '/api/v1/resources/library',
  books: '/api/v1/resources/books',
  podcasts: '/api/v1/resources/podcasts',
  blog: '/api/v1/blog/articles',
  tutors: '/api/v1/tutors',
}

// Thu vien > Thu lai: Tang revision de thu lai cung duong dan ma khong dung ket qua cu.
export function usePublicRequest(path, validate) {
  const [revision, setRevision] = useState(0)
  const [state, setState] = useState(null)
  const requestKey = path ? `${path}:${revision}` : null

  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    let active = true
    // Gui request danh muc va huy request cu neu bo loc thay doi truoc khi nhan xong.
    getJson(path, { signal: controller.signal, cache: 'no-store' })
      .then(data => {
        if (validate && !validate(data)) throw new Error('Invalid public API response')
        if (active) setState({ requestKey, data, error: null })
      })
      .catch(error => {
        if (active) setState({ requestKey, data: null, error })
      })
    // Huy yeu cau cu khi doi bo loc de phan hoi cham khong ghi de trang moi.
    return () => {
      active = false
      controller.abort()
    }
  }, [path, requestKey, validate])

  const current = path && state?.requestKey === requestKey ? state : null
  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: Boolean(path && !current),
    retry: () => setRevision(value => value + 1),
  }
}

// Kiem tra danh sach va thong tin phan trang truoc khi hien thi du lieu API.
function isCatalogPage(data) {
  return data && Array.isArray(data.items) && Number.isInteger(data.page) && data.page >= 0
    && Number.isInteger(data.size) && data.size > 0 && typeof data.hasNext === 'boolean'
}

// Tao duong dan tu loai danh muc, tu khoa va trang. Thu vien dung khoa library.
export function usePublicCatalog(kind, { apiEnabled = true, initialQuery = '', size = 12 } = {}) {
  const [filters, setFilters] = useState({ q: initialQuery, category: '', location: '', subject: '', order: 'newest', page: 0, size })
  // Dong goi tu khoa va phan trang; Podcast gui them tieu chi sap xep.
  const params = new URLSearchParams({ q: filters.q, page: filters.page, size: filters.size })
  if (kind === 'podcasts') params.set('order', filters.order)
  if (kind === 'blog') params.set('category', filters.category)
  if (kind === 'tutors') {
    params.set('location', filters.location)
    params.set('subject', filters.subject)
  }
  // Tao URL API theo loai danh muc va bo loc hien tai.
  // Thu vien > Tim tai lieu: ghep tu khoa va so trang vao duong dan danh muc.
  const path = apiEnabled && endpoints[kind] ? `${endpoints[kind]}?${params}` : null
  const request = usePublicRequest(path, isCatalogPage)
  // Moi lan doi bo loc thi quay lai trang dau de lay ket qua tu khoa moi.
  const update = patch => setFilters(previous => ({ ...previous, ...patch, page: 0 }))

  return {
    ...request,
    items: request.data?.items ?? [],
    page: request.data?.page ?? filters.page,
    size: request.data?.size ?? filters.size,
    hasNext: request.data?.hasNext ?? false,
    query: filters.q,
    category: filters.category,
    location: filters.location,
    subject: filters.subject,
    order: filters.order,
    // Cap nhat tu khoa tim kiem thong qua ham cap nhat bo loc chung.
    setQuery: q => update({ q }),
    setCategory: category => update({ category }),
    setLocation: location => update({ location }),
    setSubject: subject => update({ subject }),
    setOrder: order => update({ order }),
    setPage: page => setFilters(previous => ({ ...previous, page: Math.max(0, page) })),
    setSize: size => update({ size }),
    reset: () => update({ q: '', category: '', location: '', subject: '', order: 'newest' }),
  }
}
