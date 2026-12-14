export function safeWebUrl(value) {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value)) return ''
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''
  } catch {
    return ''
  }
}

export function safeInternalPath(value) {
  return typeof value === 'string' && /^\/[A-Za-z0-9][A-Za-z0-9/_-]*$/.test(value) ? value : ''
}
