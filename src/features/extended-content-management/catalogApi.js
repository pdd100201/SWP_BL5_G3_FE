import { getJson } from '../../shared/api/apiClient.js'
import { accountRequest } from '../../shared/api/accountRequest.js'
import { getAuthSession } from '../authentication/index.js'

const base = '/management/catalogs/'

export function readCatalog(kind, query = {}, signal) {
  const params = new URLSearchParams({ q: '', status: 'ALL', page: 0, size: 20, ...query })
  return getJson('/api/v1' + base + encodeURIComponent(kind) + '?' + params, {
    signal, cache: 'no-store', credentials: 'same-origin',
  })
}

export function readItem(kind, id, signal) {
  return getJson('/api/v1' + base + encodeURIComponent(kind) + '/' + encodeURIComponent(id), {
    signal, cache: 'no-store', credentials: 'same-origin',
  })
}

export async function changeItem(kind, id, action, version, data) {
  const session = await getAuthSession()
  if (!session.authenticated || !['MANAGER', 'ADMIN'].includes(String(session.role).toUpperCase())) {
    const error = new Error('Phiên đăng nhập không có quyền quản lý.')
    error.status = session.authenticated ? 403 : 401
    throw error
  }
  const path = base + encodeURIComponent(kind)
  if (action === 'create') return accountRequest(path, session, 'POST', { id, version, data })
  if (action === 'delete') return accountRequest(path + '/' + encodeURIComponent(id), session, 'DELETE', { version })
  return accountRequest(path + '/' + encodeURIComponent(id) + '/' + action, session,
    action === 'draft' ? 'PUT' : 'POST', action === 'draft' ? { version, data } : { version })
}

export function errorMessage(error) {
  if (error.status === 409) return 'Danh mục đã thay đổi hoặc mã đã tồn tại. Nội dung đang sửa vẫn được giữ. Tải phiên bản mới, kiểm tra rồi thử lại.'
  if (error.status === 401) return 'Phiên đăng nhập đã hết hạn. Đăng nhập lại rồi thử lại; nội dung đang sửa vẫn được giữ.'
  if (error.status === 403) return 'Không có quyền quản lý hoặc phiên CSRF đã hết hạn. Kiểm tra phiên đăng nhập rồi thử lại.'
  if (error.status === 400 || error.status === 422) return 'Máy chủ từ chối dữ liệu. Kiểm tra các trường, mã tham chiếu và liên kết rồi thử lại.'
  if (error.status === 404) return 'Không tìm thấy học liệu hoặc danh mục trên máy chủ. Nội dung đang sửa vẫn được giữ.'
  return 'Không kết nối được máy chủ. Nội dung đang sửa vẫn được giữ. Hãy thử lại.'
}

export async function uploadBlogImage(file) {
  const session = await getAuthSession()
  if (!session.authenticated || !['MANAGER', 'ADMIN'].includes(String(session.role).toUpperCase())) {
    const error = new Error('Phiên đăng nhập không có quyền quản lý.')
    error.status = session.authenticated ? 403 : 401
    throw error
  }
  const form = new FormData()
  form.append('file', file)
  const response = await fetch('/api/v1/management/media/images', {
    method: 'POST', credentials: 'same-origin', body: form,
    headers: session.csrfToken ? { [session.csrfHeader]: session.csrfToken } : {},
  })
  if (!response.ok) {
    const problem = await response.json().catch(() => null)
    const error = new Error(problem?.message || `Upload failed (HTTP ${response.status})`)
    error.status = response.status
    throw error
  }
  return response.json()
}
