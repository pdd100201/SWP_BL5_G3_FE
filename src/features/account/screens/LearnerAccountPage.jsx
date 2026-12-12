import { useEffect, useState } from 'react'
import { Page, Panel } from '../../../shared/components/UI.jsx'
import { accountRequest } from '../../auth/api/accountAuthApi.js'

export default function LearnerAccountPage({ session }) {
  const [profile, setProfile] = useState(null)
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const [passwordPending, setPasswordPending] = useState(false)
  const [passwordNotice, setPasswordNotice] = useState('')

  async function changePassword(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const currentPassword = String(values.get('currentPassword'))
    const newPassword = String(values.get('newPassword'))
    const confirmPassword = String(values.get('confirmPassword'))
    if (newPassword !== confirmPassword) {
      setPasswordNotice('Xác nhận mật khẩu chưa khớp.')
      return
    }
    if (newPassword === currentPassword) {
      setPasswordNotice('Mật khẩu mới phải khác mật khẩu hiện tại.')
      return
    }
    if (new TextEncoder().encode(newPassword).length > 72) {
      setPasswordNotice('Mật khẩu mới tối đa 72 byte UTF-8. Hãy dùng ít ký tự hơn.')
      return
    }
    setPasswordPending(true)
    setPasswordNotice('')
    try {
      await accountRequest('/me/password', session, 'PUT', { currentPassword, newPassword, confirmPassword })
      form.reset()
      setPasswordNotice('Đã đổi mật khẩu. Lần đăng nhập tiếp theo hãy dùng mật khẩu mới.')
    } catch (error) {
      setPasswordNotice(error.status === 400 ? 'Mật khẩu hiện tại chưa đúng hoặc mật khẩu mới không hợp lệ.'
        : error.status === 401 || error.status === 403 ? 'Phiên đăng nhập không hợp lệ. Hãy tải lại trang và đăng nhập lại.'
          : 'Không đổi được mật khẩu. Hãy thử lại.')
    } finally {
      setPasswordPending(false)
    }
  }
  useEffect(() => {
    let active = true
    accountRequest('/me', session).then(data => { if (active) setProfile(data) })
      .catch(() => { if (active) setNotice('Không tải được hồ sơ. Hãy tải lại trang.') })
    return () => { active = false }
  }, [session])
  return <Page title="Tài khoản" description="Cập nhật tên hiển thị và mật khẩu của bạn."><Panel>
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
      <button disabled={pending || passwordPending}>{pending ? 'Đang lưu…' : 'Lưu hồ sơ'}</button>
    </form>}
  </Panel>
    {profile && <Panel>
      <h2>Đổi mật khẩu</h2>
      <p>Mật khẩu mới từ 12 ký tự, tối đa 72 byte UTF-8.</p>
      {passwordNotice && <p role="status">{passwordNotice}</p>}
      <form className="form" onSubmit={changePassword}>
        <label>Mật khẩu hiện tại<input type="password" name="currentPassword" autoComplete="current-password" required maxLength={72} /></label>
        <label>Mật khẩu mới<input type="password" name="newPassword" autoComplete="new-password" required minLength={12} maxLength={72} /></label>
        <label>Xác nhận mật khẩu mới<input type="password" name="confirmPassword" autoComplete="new-password" required minLength={12} maxLength={72} /></label>
        <button disabled={passwordPending || pending}>{passwordPending ? 'Đang đổi…' : 'Đổi mật khẩu'}</button>
      </form>
    </Panel>}
  </Page>
}
