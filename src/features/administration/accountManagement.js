export const accountRoles = { LEARNER: 'Học viên', MANAGER: 'Manager', ADMIN: 'Admin' }
export const accountStatuses = { ACTIVE: 'Hoạt động', LOCKED: 'Tạm khóa', PENDING: 'Chờ kích hoạt' }

export function accountInitials(account) {
  const words = String(account.displayName || account.email || '?').trim().split(/\s+/).filter(Boolean)
  return words.slice(-2).map(word => word[0]).join('').toUpperCase() || '?'
}

export function filterAccounts(accounts, { query = '', role = '', status = '' } = {}) {
  const term = query.trim().toLocaleLowerCase('vi')
  return accounts.filter(account => (!term || [account.displayName, account.email, accountRoles[account.role] ?? account.role].some(value => String(value ?? '').toLocaleLowerCase('vi').includes(term)))
    && (!role || account.role === role) && (!status || account.status === status))
}

export function sortAccounts(accounts, { column = '', direction = 'asc' } = {}) {
  if (!column) return accounts
  const sign = direction === 'desc' ? -1 : 1
  const value = account => column === 'displayName' ? account.displayName : column === 'role' ? accountRoles[account.role] ?? account.role : account.status
  return [...accounts].sort((left, right) => String(value(left)).localeCompare(String(value(right)), 'vi', { numeric: true }) * sign)
}
