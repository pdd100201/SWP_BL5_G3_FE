export async function getJson(path, options = {}) {
  //10. fetch la lenh gui yeu cau toi BE, o day path = URL
  //20. trinh duyet da nhan phan hoi tu BE nen await fetch. bien response chua phan hoi HTTP.
  // Fetch endpoint voi cac tuy chon request do hook danh muc truyen vao.
  const response = await fetch(path, options)
  //21 kiem tra phan hoi co thanh cong khong. Neu BE tra ve 200 --> response.ok = true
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
//22 tra du lieu ve useApiData
  return response.status === 204 ? undefined : response.json()
}
