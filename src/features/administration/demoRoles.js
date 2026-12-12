export const demoRoles = {
  learner: { label: 'Student', home: '/study' },
  manager: { label: 'Manager', home: '/manage/catalog' },
  admin: { label: 'Admin', home: '/admin/catalog' },
}

export function activeDemoRole(savedRole, demoEnabled) {
  return demoEnabled && Object.hasOwn(demoRoles, savedRole) ? savedRole : 'learner'
}

export function canOpenManagement(role, area, moduleId, grants, demoEnabled) {
  if (!demoEnabled) return false
  if (area === 'accounts') return role === 'admin'
  if (role === 'admin') return true
  if (role === 'manager' && ['workspace', 'review'].includes(area)) return true
  const required = { workspace: 'manager', review: 'manager', accounts: 'admin' }[area]
  return Boolean(required && role === required && (!moduleId || grants[role]?.includes(moduleId)))
}
