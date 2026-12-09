import { getJson } from '../../../shared/services/apiClient.js'

export function accountRequest(path, session, method = 'GET', body) {
  return getJson('/api/v1' + path, {
    method,
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(session?.csrfToken ? { [session.csrfHeader]: session.csrfToken } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
}
