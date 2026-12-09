let apiPromise

export function loadYouTubePlayer() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  apiPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const previous = window.onYouTubeIframeAPIReady
    const timeout = window.setTimeout(fail, 12000)

    function finish() {
      window.clearTimeout(timeout)
      window.onYouTubeIframeAPIReady = previous
    }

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
