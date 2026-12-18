import { useEffect, useState } from 'react'
import { getJson } from '../api/apiClient.js'

export function useApiData(path) {
  //sau khi truyen URL vao path, code tao bien 
  const [state, setState] = useState({ path: null, data: null, error: null })
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    //getJson goi fetch(path, options), voi fetch khong co method thi trinh duyet mac dinh dung GET
    getJson(path, { signal: controller.signal, cache: 'no-store' })
      .then(data => setState({ path, data, error: null }))
      .catch(error => { if (!controller.signal.aborted) setState({ path, data: null, error }) })
    return () => controller.abort()
  }, [path, revision])
  return {
    data: state.path === path ? state.data : null,
    error: state.path === path ? state.error : null,
    retry: () => { setState({ path: null, data: null, error: null }); setRevision(value => value + 1) },
  }
}
