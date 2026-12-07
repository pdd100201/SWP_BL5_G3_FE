export async function getJson(path, { signal } = {}) {
  const response = await fetch(path, { signal })
  if (!response.ok) throw new Error(`Request failed (HTTP ${response.status})`)

  return response.json()
}
