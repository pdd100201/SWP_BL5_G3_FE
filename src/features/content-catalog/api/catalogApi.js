import { getJson } from '../../../shared/services/apiClient.js'

const base = '/api/v1/learning-catalog'

export function getCatalogSession(signal) {
  return getJson(base + '/session', { signal, cache: 'no-store' })
}

export function getPublishedCatalog(kind, signal) {
  return getJson(base + '/published/' + kind, { signal, cache: 'no-store' })
}

export function getStaffCatalog(kind, signal) {
  return getJson(base + '/staff/' + kind, { signal, cache: 'no-store' })
}

export function getCatalogGrants(signal) {
  return getJson(base + '/admin/manager-grants', { signal, cache: 'no-store' })
}

export function replaceCatalogGrants(session, modules) {
  return sendCatalogJson(session, '/admin/manager-grants', 'PUT', { modules })
}

export function loginCatalog(session, email, password) {
  return getJson(base + '/login', {
    method: 'POST',
    headers: { [session.csrfHeader]: session.csrfToken },
    body: new URLSearchParams({ username: email, password }),
  })
}

export function logoutCatalog(session) {
  return getJson(base + '/logout', { method: 'POST', headers: { [session.csrfHeader]: session.csrfToken } })
}

export function saveCatalogItem(session, kind, id, body) {
  return sendCatalogJson(session, '/staff/' + kind + '/' + encodeURIComponent(id), 'PUT', body)
}

export function gradeCatalogTest(session, id, body) {
  return sendCatalogJson(session, '/published/topik/' + encodeURIComponent(id) + '/result', 'POST', body)
}

function sendCatalogJson(session, path, method, body) {
  return getJson(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', [session.csrfHeader]: session.csrfToken },
    body: JSON.stringify(body),
  })
}
