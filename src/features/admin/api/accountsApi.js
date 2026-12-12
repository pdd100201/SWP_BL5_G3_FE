import { accountRequest } from '../../auth/api/accountAuthApi.js'
import { getAuthSession } from '../../auth/api/authApi.js'

export async function updateAccount(id, changes) {
  return accountRequest('/admin/accounts/' + encodeURIComponent(id), await getAuthSession(), 'PUT', changes)
}
