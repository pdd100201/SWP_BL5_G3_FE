import { Page, Panel } from '../../../shared/components/UI.jsx'

export default function AuthPage({ register }) {
  const title = register ? 'Đăng ký' : 'Đăng nhập'

  return <Page title={title}>
    <Panel className="exercise">
      <p id="auth-status">Đây là giao diện xem trước. Biểu mẫu sẽ mở khi API xác thực sẵn sàng.</p>
      <form className="form" aria-describedby="auth-status" onSubmit={event => event.preventDefault()}>
        <fieldset className="form auth-fields" disabled>
          {register && <label>Tên hiển thị
            <input name="displayName" autoComplete="nickname" maxLength={100} required />
          </label>}
          <label>Email
            <input name="email" type="email" autoComplete="email" maxLength={254} required />
          </label>
          <label>Mật khẩu
            <input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} required />
          </label>
          <div><button type="submit">{title}</button></div>
        </fieldset>
      </form>
      <p>{register ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}{' '}
        <a href={register ? '#/login' : '#/register'}>{register ? 'Đăng nhập' : 'Đăng ký'}</a>
      </p>
    </Panel>
  </Page>
}
