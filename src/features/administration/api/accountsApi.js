import { accountRequest } from '../../../shared/api/accountRequest.js'
import { getAuthSession } from '../../authentication/index.js'

export async function updateAccount(id, changes) {
  return accountRequest('/admin/accounts/' + encodeURIComponent(id), await getAuthSession(), 'PUT', changes)
}

export async function createAccount(input) {
  return accountRequest('/admin/accounts', await getAuthSession(), 'POST', input)
}
