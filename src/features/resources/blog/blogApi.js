import { getJson } from '../../../shared/api/apiClient.js'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { getAuthSession } from '../../authentication/index.js'

export function readComments(slug, signal) {
  return getJson('/api/v1/blog/articles/' + encodeURIComponent(slug) + '/comments', { signal, cache: 'no-store', credentials: 'same-origin' })
}

export async function createComment(slug, content) {
  const session = await getAuthSession()
  return accountRequest('/blog/articles/' + encodeURIComponent(slug) + '/comments', session, 'POST', { content })
}

export async function toggleCommentLike(slug, id, liked) {
  const session = await getAuthSession()
  return accountRequest('/blog/articles/' + encodeURIComponent(slug) + '/comments/' + id + '/like', session, liked ? 'DELETE' : 'POST')
}

export async function deleteComment(slug, id) {
  const session = await getAuthSession()
  return accountRequest('/blog/articles/' + encodeURIComponent(slug) + '/comments/' + id, session, 'DELETE')
}
