export async function getJson(path, options = {}) {
  const response = await fetch(path, options)
  if (!response.ok) {
    const problem = await response.json().catch(() => null)
    const error = new Error(problem?.message || `Request failed (HTTP ${response.status})`)
    error.status = response.status
    error.code = problem?.code
    error.fieldErrors = problem?.fieldErrors ?? []
    const signingIn = /\/(?:auth\/(?:login|google)|learning-catalog\/login)(?:\?|$)/.test(path)
    if (!signingIn && (response.status === 401 || response.status === 403) && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('dami:session-changed'))
    }
    throw error
  }

  if (response.status === 204 || response.status === 205) return undefined
  const body = await response.text()
  return body.trim() ? JSON.parse(body) : undefined
}
