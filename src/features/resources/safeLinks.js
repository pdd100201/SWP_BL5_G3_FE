export function safeWebUrl(value) {
  // Chi chap nhan dia chi web HTTP hoac HTTPS; tu choi URL sai dinh dang.
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value)) return ''
  try {
    const url = new URL(value)
    // Khong cho phep giao thuc khac hoac URL co thong tin dang nhap kem theo.
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''
  } catch {
    return ''
  }
}

export function safeInternalPath(value) {
  return typeof value === 'string' && /^\/[A-Za-z0-9][A-Za-z0-9/_-]*$/.test(value) ? value : ''
}
