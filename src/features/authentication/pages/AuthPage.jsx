import { useState } from 'react'
import { modules } from '../../../shared/lib/learningModules.js'
import GoogleSignIn from '../components/GoogleSignIn.jsx'
import './auth.css'

export default function AuthPage({ register, onLogin, onRegister, onGoogleLogin, apiEnabled = false }) {
  const [showPassword, setShowPassword] = useState(false)
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const title = register ? 'Tạo tài khoản Dami' : 'Chào mừng trở lại'

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    const handle = register ? onRegister : onLogin
    if (handle) {
      setPending(true)
      try {
        const email = String(fields.get('email')).trim()
        const password = String(fields.get('password'))
        if (register) {
          await onRegister({ email, password, displayName: String(fields.get('displayName')).trim() })
          setNotice('Đã tiếp nhận yêu cầu. Bạn có thể thử đăng nhập bằng thông tin vừa nhập.')
        } else await onLogin(email, password)
      } catch (error) {
        setNotice(error.status === 409 && register ? 'Email này đã được đăng ký. Vui lòng đăng nhập.'
          : error.status === 401 ? 'Email hoặc mật khẩu không đúng, hoặc tài khoản không được phép đăng nhập.'
          : error.status === 400 ? (register ? 'Kiểm tra lại thông tin. Mật khẩu cần từ 12 ký tự và tối đa 72 byte.' : 'Kiểm tra email và mật khẩu đã nhập.')
          : error.status === 403 ? 'Phiên yêu cầu đã hết hạn. Hãy thử lại.'
            : 'Không xử lý được yêu cầu. Hãy thử lại.')
      } finally {
        setPending(false)
      }
      return
    }
    if (register && !String(fields.get('displayName')).trim()) {
      setNotice('Vui lòng nhập tên hiển thị.')
      return
    }
    setNotice('Tính năng tài khoản đang được chuẩn bị. Bạn có thể học bài mẫu ngay trong không gian học.')
  }

  return (
    <div className="auth-page">
      <header className="auth-header">
        <a className="auth-brand" href="#/"><span lang="ko">다</span>Dami</a>
        <a href="#/">Về trang chủ <span aria-hidden="true">↗</span></a>
      </header>
      <main className="auth-card">
        <aside className="auth-intro" aria-labelledby="auth-intro-title">
          <p className="eyebrow">TỪNG CHÚT TIẾNG HÀN, MỖI NGÀY</p>
          <h2 id="auth-intro-title">Một khởi đầu nhỏ.<br />Một hành trình của bạn.</h2>
          <p>Khám phá tiếng Hàn từ những nét chữ đầu tiên đến những câu chuyện đời thường.</p>
          <ul>
            {modules.map(module => (
              <li key={module.id}>
                <span className={'module-icon ' + module.color} aria-hidden="true">{module.mark}</span>
                <div><h3>{module.name}</h3><p>{module.description}</p></div>
              </li>
            ))}
          </ul>
          <a className="auth-guest" href="#/study">Khám phá bài học mẫu <span aria-hidden="true">→</span></a>
        </aside>
        <section className="auth-panel" aria-labelledby="auth-title">
          <div className="auth-tabs" aria-label="Tài khoản">
            <a href="#/login" aria-current={register ? undefined : 'page'}>Đăng nhập</a>
            <a href="#/register" aria-current={register ? 'page' : undefined}>Đăng ký</a>
          </div>
          <h1 id="auth-title">{title}</h1>
          <p className="auth-description">{register ? 'Bắt đầu hành trình học tiếng Hàn của bạn.' : 'Tiếp tục hành trình cùng tiếng Hàn.'}</p>
          <form className="auth-form" onSubmit={submit} onChange={() => setNotice('')}>
            {register && <label htmlFor="auth-name">Tên hiển thị
              <input id="auth-name" name="displayName" autoComplete="nickname" maxLength={100} placeholder="Tên bạn muốn sử dụng" required />
            </label>}
            <label htmlFor="auth-email">Email
              <input id="auth-email" name="email" type="email" autoComplete="email" maxLength={254} placeholder="ban@example.com" required />
            </label>
            <label htmlFor="auth-password">Mật khẩu</label>
            <div className="auth-password">
              <input id="auth-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete={register ? 'new-password' : 'current-password'} placeholder="Nhập mật khẩu" minLength={register && onRegister ? 12 : undefined} maxLength={72} required />
              <button type="button" className="auth-toggle" aria-controls="auth-password" aria-pressed={showPassword} aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Ẩn' : 'Hiện'}</button>
            </div>
            {!(register ? onRegister : onLogin) && <p className="auth-availability">Biểu mẫu hiện ở chế độ xem trước. Tính năng tài khoản sẽ mở khi dịch vụ xác thực sẵn sàng.</p>}
            {notice && <p className="auth-notice" role="status">{notice}</p>}
            <button className="auth-submit" type="submit" disabled={pending}>{pending ? 'Đang xử lý…' : register ? 'Tạo tài khoản' : 'Đăng nhập'} <span aria-hidden="true">→</span></button>
          </form>
          <GoogleSignIn apiEnabled={apiEnabled} onGoogleLogin={onGoogleLogin} />
          <p className="auth-switch">{register ? 'Đã có tài khoản?' : 'Lần đầu đến với Dami?'}{' '}<a href={register ? '#/login' : '#/register'}>{register ? 'Đăng nhập' : 'Tạo tài khoản'}</a></p>
        </section>
      </main>
      <footer className="auth-footer">Dami · Học tiếng Hàn theo nhịp của bạn.</footer>
    </div>
  )
}
