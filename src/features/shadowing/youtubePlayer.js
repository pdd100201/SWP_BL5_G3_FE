let apiPromise

// Dang tai video: Tai thu vien YouTube bat dong bo truoc khi khoi tao trinh phat.
export function loadYouTubePlayer() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  apiPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const previous = window.onYouTubeIframeAPIReady
    const timeout = window.setTimeout(fail, 12000)

    // Huy hen gio va khoi phuc ham bao san sang da co truoc khi tai thu vien.
    function finish() {
      window.clearTimeout(timeout)
      window.onYouTubeIframeAPIReady = previous
    }

    // Bao loi tai thu vien de giao dien co the xu ly khi YouTube khong san sang.
    function fail() {
      finish()
      script.remove()
      reject(new Error('YouTube IFrame API unavailable'))
    }

    window.onYouTubeIframeAPIReady = () => {
      finish()
      resolve(window.YT)
      previous?.()
    }
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = fail
    document.head.append(script)
  }).catch(error => {
    apiPromise = undefined
    throw error
  })
  return apiPromise
}
