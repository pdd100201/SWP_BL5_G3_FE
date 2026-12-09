export const demoRoles = {
  learner: { label: 'Student', home: '/study' },
  expert: { label: 'Expert', home: '/workspace' },
  manager: { label: 'Manager', home: '/review' },
  admin: { label: 'Admin', home: '/accounts' },
}

export function activeDemoRole(savedRole, demoEnabled) {
  return demoEnabled && Object.hasOwn(demoRoles, savedRole) ? savedRole : 'learner'
}

export function canOpenManagement(role, area, moduleId, grants, demoEnabled) {
  if (!demoEnabled) return false
  const required = { workspace: 'expert', review: 'manager', accounts: 'admin' }[area]
  return Boolean(required && role === required && (!moduleId || grants[role]?.includes(moduleId)))
}
