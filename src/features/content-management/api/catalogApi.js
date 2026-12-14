import { getJson } from '../../../shared/api/apiClient.js'
import { getAuthSession } from '../../authentication/index.js'

const base = '/api/v1/learning-catalog'
const resources = { hangul: '/api/v1/hangul', shadowing: '/api/v1/video/lessons', topik: '/api/v1/topik/tests' }

function resource(kind) {
  if (!resources[kind]) throw new Error('Unknown learning module')
  return resources[kind]
}

export function getCatalogSession(signal) {
  return getAuthSession(signal)
}

export function getPublishedCatalog(kind, signal) {
  if (kind === 'recognition') return getJson(base + '/published/recognition', { signal, cache: 'no-store' })
  return getJson(resource(kind), { signal, cache: 'no-store' })
}

export function getStaffCatalog(kind, signal) {
  if (kind === 'recognition') return getJson(base + '/staff/recognition', { signal, cache: 'no-store' })
  return getJson(resource(kind) + '/management', { signal, cache: 'no-store' })
}

export function getCatalogGrants(signal) {
  return getJson(base + '/admin/manager-grants', { signal, cache: 'no-store' })
}

export function replaceCatalogGrants(session, modules) {
  return sendCatalogJson(session, '/admin/manager-grants', 'PUT', { modules })
}

export function saveCatalogItem(session, kind, id, body) {
  if (kind === 'recognition') return sendCatalogJson(session, base + '/staff/recognition/' + encodeURIComponent(id), 'PUT', body)
  return sendCatalogJson(session, resource(kind) + '/management/' + encodeURIComponent(id), 'PUT', body)
}

export function gradeCatalogTest(session, id, body) {
  return sendCatalogJson(session, resource('topik') + '/' + encodeURIComponent(id) + '/result', 'POST', body)
}

function sendCatalogJson(session, path, method, body) {
  return getJson(path.startsWith('/api/') ? path : base + path, {
    method,
    headers: { 'Content-Type': 'application/json', [session.csrfHeader]: session.csrfToken },
    body: JSON.stringify(body),
  })
}
