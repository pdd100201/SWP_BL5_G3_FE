import { useEffect, useId, useRef, useState } from 'react'
import { getAuthProviders, getGoogleSignInChallenge, loginWithGoogle } from '../api/authApi.js'
import { loadGoogleIdentity } from './googleIdentity.js'

const unavailable = 'Đăng nhập Google chưa sẵn sàng: máy chủ chưa cấu hình Google Client ID.'

function requestMessage(error) {
  if (error.status === 401) return 'Không xác thực được Google hoặc mật khẩu hiện tại. Hãy thực hiện lại đăng nhập Google.'
  if (error.status === 403) return 'Phiên yêu cầu đã hết hạn. Hãy thực hiện lại đăng nhập Google.'
  if (error.status === 400) return 'Thông tin xác thực không hợp lệ. Hãy thực hiện lại đăng nhập Google.'
  if (error.status === 429) return 'Quá nhiều yêu cầu. Vui lòng đợi rồi thử lại.'
  return 'Không xử lý được đăng nhập Google. Vui lòng thử lại.'
}

export default function GoogleSignIn({ apiEnabled = false, onGoogleLogin }) {
  const [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState('loading')
  const [notice, setNotice] = useState('')
  const [linkRequired, setLinkRequired] = useState(false)
  const buttonRef = useRef(null)
  const passwordRef = useRef('')
  const callbackRef = useRef(onGoogleLogin)
  const passwordId = useId()
  const enabled = apiEnabled && typeof onGoogleLogin === 'function'

  useEffect(() => { callbackRef.current = onGoogleLogin }, [onGoogleLogin])

  useEffect(() => {
    if (!enabled) return
    let active = true
    let consumed = false
    let timer
    let password = passwordRef.current
    passwordRef.current = ''
    const controller = new AbortController()
    const container = buttonRef.current
    container.replaceChildren()
    setPhase('loading')
    setNotice('Đang chuẩn bị đăng nhập Google…')

    async function prepare() {
      try {
        const providers = await getAuthProviders(controller.signal)
        if (!active) return
        if (!providers?.googleEnabled) {
          password = ''
          setPhase('disabled')
          setNotice(unavailable)
          return
        }
        const google = await loadGoogleIdentity()
        if (!active) return
        const startedAt = Date.now()
        const challenge = await getGoogleSignInChallenge(controller.signal)
        if (!active) return
        if (typeof challenge?.clientId !== 'string' || !challenge.clientId.trim()
          || typeof challenge.nonce !== 'string' || !challenge.nonce.trim()
          || !Number.isFinite(challenge.expiresInSeconds) || challenge.expiresInSeconds <= 0) {
          password = ''
          setPhase('disabled')
          setNotice(unavailable)
          return
        }
        const expiresAt = startedAt + Math.min(challenge.expiresInSeconds, 300) * 1000
        function expire() {
          consumed = true
          password = ''
          container.replaceChildren()
          setPhase('expired')
          setNotice('Lượt đăng nhập Google đã hết hạn. Vui lòng bắt đầu lại.')
        }
        if (Date.now() >= expiresAt) { expire(); return }
        google.initialize({
          client_id: challenge.clientId,
          nonce: challenge.nonce,
          auto_select: false,
          button_auto_select: false,
          ux_mode: 'popup',
          callback: async response => {
            if (!active || consumed) return
            if (Date.now() >= expiresAt) { expire(); return }
            consumed = true
            window.clearTimeout(timer)
            container.replaceChildren()
            setPhase('pending')
            setNotice('Đang xác thực Google…')
            let session
            try {
              if (!response?.credential) throw new Error('Missing Google credential')
              const request = loginWithGoogle(response.credential, password)
              password = ''
              session = await request
            } catch (error) {
              password = ''
              if (!active) return
              if (error.status === 409) {
                setLinkRequired(true)
                setPhase('link')
                setNotice('Email Google đã có tài khoản. Nhập mật khẩu hiện tại để xác nhận liên kết, rồi đăng nhập Google lần nữa.')
              } else {
                setPhase(error.status === 503 ? 'disabled' : 'error')
                setNotice(error.status === 503 ? unavailable : requestMessage(error))
              }
              return
            }
            if (!active) return
            setPhase('success')
            setNotice('Đăng nhập Google thành công.')
            try {
              await callbackRef.current(session)
            } catch {
              if (active) setNotice('Đã xác thực Google nhưng không cập nhật được giao diện. Vui lòng tải lại trang.')
            }
          },
        })
        google.renderButton(container, {
          type: 'standard', theme: 'outline', size: 'large', shape: 'rectangular',
          text: 'continue_with', locale: 'vi', width: Math.max(200, Math.min(container.parentElement.clientWidth || 280, 400)),
        })
        setPhase('ready')
        setNotice(password ? 'Tiếp tục với cùng tài khoản Google để xác minh mật khẩu và hoàn tất liên kết.' : '')
        timer = window.setTimeout(expire, Math.max(0, expiresAt - Date.now()))
      } catch (error) {
        password = ''
        consumed = true
        if (!active) return
        container.replaceChildren()
        window.clearTimeout(timer)
        setPhase(error.status === 503 ? 'disabled' : 'error')
        setNotice(error.status === 503 ? unavailable
          : error.message.startsWith('Không tải được Google') ? error.message : requestMessage(error))
      }
    }
    prepare()
    return () => {
      active = false
      consumed = true
      password = ''
      controller.abort()
      window.clearTimeout(timer)
      container.replaceChildren()
    }
  }, [enabled, attempt])

  function confirmLink(event) {
    event.preventDefault()
    const input = event.currentTarget.elements.currentPassword
    if (!input.value || new TextEncoder().encode(input.value).length > 72) {
      setNotice('Nhập mật khẩu hiện tại, tối đa 72 byte.')
      return
    }
    passwordRef.current = input.value
    event.currentTarget.reset()
    setPhase('loading')
    setAttempt(value => value + 1)
  }

  const needsPassword = enabled && linkRequired && ['link', 'error', 'expired'].includes(phase)
  return (
    <div className="auth-google">
      <p className="auth-google-divider">Hoặc tiếp tục với Google</p>
      <div ref={buttonRef} className="auth-google-button" hidden={!enabled || phase !== 'ready'} />
      <p className="auth-availability" role="status" aria-live="polite">
        {!enabled ? 'Đăng nhập Google hiện chưa khả dụng. Vui lòng dùng email và mật khẩu.' : notice}
      </p>
      {(!enabled || ['loading', 'pending', 'disabled'].includes(phase)) && (
        <button type="button" className="auth-google-unavailable" disabled>
          {!enabled ? 'Google chưa sẵn sàng' : phase === 'disabled' ? 'Google chưa được cấu hình' : 'Đang xử lý…'}
        </button>
      )}
      {needsPassword && <form className="auth-form auth-google-link" onSubmit={confirmLink}>
        <label htmlFor={passwordId}>Mật khẩu hiện tại của tài khoản Dami
          <input id={passwordId} name="currentPassword" type="password" autoComplete="current-password" maxLength={72} required />
        </label>
        <button type="submit">Xác nhận liên kết và đăng nhập Google lại</button>
      </form>}
      {enabled && !linkRequired && ['error', 'expired'].includes(phase) && (
        <button type="button" className="auth-google-retry" onClick={() => setAttempt(value => value + 1)}>Bắt đầu lại với Google</button>
      )}
      {enabled && linkRequired && !['pending', 'success', 'disabled'].includes(phase) && (
        <button type="button" className="auth-google-retry" onClick={() => {
          passwordRef.current = ''
          setLinkRequired(false)
          setAttempt(value => value + 1)
        }}>Hủy liên kết</button>
      )}
    </div>
  )
}
