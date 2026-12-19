import { useEffect, useState } from 'react'
import { getJson } from '../api/apiClient.js'

export function useApiData(path) {
  //5. sau khi truyen URL vao path, code tao bien state de giu ket qua
  //6. URL vua truyen vao nam o bien path chua luu vao state
  const [state, setState] = useState({ path: null, data: null, error: null })
  //7. tao revision de thu lai
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    //8. goi ham getJson va truyen URL vao
    //9. getJson goi fetch(path, options), voi fetch khong co method thi trinh duyet mac dinh dung GET
    getJson(path, { signal: controller.signal, cache: 'no-store' })
        //23. getJson tra du lieu thanh cong -> .then : da la du lieu phan hoi tu BE, setState luu lai no, error: null nghi la lan lay du lieu nay k loi
      .then(data => setState({ path, data, error: null }))
      .catch(error => { if (!controller.signal.aborted) setState({ path, data: null, error }) })
    return () => controller.abort()
  }, [path, revision])
  return {
    // 24. setstate da luu. nen hooks tra state.data ra ngoai -->
    data: state.path === path ? state.data : null,
    error: state.path === path ? state.error : null,
    retry: () => { setState({ path: null, data: null, error: null }); setRevision(value => value + 1) },
  }
}
