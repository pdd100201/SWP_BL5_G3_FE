import { useEffect, useState } from 'react'
import { Page, Panel } from '../../../shared/components/UI.jsx'
import { accountRequest } from '../../auth/api/accountAuthApi.js'

export default function LearnerAccountPage({ session }) {
  const [profile, setProfile] = useState(null)
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  useEffect(() => {
    let active = true
    accountRequest('/me', session).then(data => { if (active) setProfile(data) })
      .catch(() => { if (active) setNotice('Không tải được hồ sơ. Hãy tải lại trang.') })
    return () => { active = false }
  }, [session])
  return <Page title="Tài khoản" description="Thông tin cá nhân của bạn."><Panel>
    {notice && <p role="status">{notice}</p>}
    {!profile ? <p>Đang tải hồ sơ…</p> : <form className="form" onSubmit={async event => {
      event.preventDefault()
      const displayName = String(new FormData(event.currentTarget).get('displayName')).trim()
      if (!displayName) return
      setPending(true)
      try { setProfile(await accountRequest('/me', session, 'PATCH', { displayName })); setNotice('Đã lưu hồ sơ.') }
      catch { setNotice('Không lưu được hồ sơ. Hãy thử lại.') }
      finally { setPending(false) }
    }}>
      <p>{profile.email}</p>
      <label>Tên hiển thị<input name="displayName" defaultValue={profile.displayName} required maxLength={100} /></label>
      <button disabled={pending}>{pending ? 'Đang lưu…' : 'Lưu hồ sơ'}</button>
    </form>}
  </Panel></Page>
}
