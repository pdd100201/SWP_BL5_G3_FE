export async function getJson(path, options = {}) {
  const response = await fetch(path, options)
  if (!response.ok) {
    const error = new Error(`Request failed (HTTP ${response.status})`)
    error.status = response.status
    throw error
  }

  return response.status === 204 ? undefined : response.json()
}
