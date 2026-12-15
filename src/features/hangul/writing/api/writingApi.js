import { accountRequest } from '../../../../shared/api/accountRequest.js'

export function completeHangulWriting(session, result) {
  return accountRequest('/progress/me/writing', session, 'POST', result)
}
