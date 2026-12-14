const SDK_URL = 'https://accounts.google.com/gsi/client'
let sdkPromise

export function loadGoogleIdentity() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id)
  if (sdkPromise) return sdkPromise
  sdkPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="' + SDK_URL + '"]')
    const script = existing || document.createElement('script')
    const timer = window.setTimeout(fail, 15000)
    function cleanup() {
      window.clearTimeout(timer)
      script.removeEventListener('load', loaded)
      script.removeEventListener('error', fail)
    }
    function fail() {
      cleanup()
      reject(new Error('Không tải được Google. Kiểm tra kết nối hoặc trình chặn nội dung rồi tải lại trang.'))
    }
    function loaded() {
      cleanup()
      if (window.google?.accounts?.id) resolve(window.google.accounts.id)
      else fail()
    }
    script.addEventListener('load', loaded)
    script.addEventListener('error', fail)
    if (!existing) {
      script.src = SDK_URL
      script.async = true
      script.defer = true
      document.head.append(script)
    }
  })
  return sdkPromise
}
