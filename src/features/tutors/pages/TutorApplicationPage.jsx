import { useEffect, useState } from 'react'
import { LinkButton, Page, Panel } from '../../../shared/ui/UI.jsx'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { getAuthSession } from '../../authentication/index.js'
import './tutors.css'

export default function TutorApplicationPage() {
  const [status, setStatus] = useState('')
  const [locations, setLocations] = useState([''])
  const [subjects, setSubjects] = useState([''])

  useEffect(() => {
    getAuthSession().then(session => accountRequest('/tutor-applications/mine', session)).then(items => {
      if (items?.some(item => item.status === 'PENDING' || item.status === 'APPROVED')) window.location.hash = '/tutors'
    }).catch(() => {})
  }, [])

  async function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = data.get('name').trim()
    const description = data.get('description').trim()
    const selectedLocations = locations.map(value => value.trim()).filter(Boolean)
    const selectedSubjects = subjects.map(value => value.trim()).filter(Boolean)
    if (!name || !description || !selectedLocations.length || !selectedSubjects.length) {
      setStatus('invalid')
      return
    }
    const payload = { displayName: name, description, location: selectedLocations[0], subject: selectedSubjects[0], locations: selectedLocations, subjects: selectedSubjects, initials: data.get('initials').trim(), credential: data.get('credential').trim(), phone: data.get('phone').trim(), lesson: data.get('lesson').trim(), format: data.get('format').trim() }
    try {
      const session = await getAuthSession()
      const result = await accountRequest('/tutor-applications', session, 'POST', payload)
      if (result?.status !== 'PENDING') throw new Error('Đơn chưa chuyển sang trạng thái chờ duyệt.')
      window.location.hash = '/tutors'
    } catch (problem) {
      setStatus(problem?.status === 401 ? 'auth-error' : problem?.status === 409 ? 'duplicate' : 'error')
    }
  }

  return <Page title="Đăng ký làm gia sư" description="Gửi hồ sơ đăng ký để quản lý xem xét và duyệt.">
    <div className="tutors-application">
      <LinkButton to="/tutors" secondary>← Quay lại danh sách</LinkButton>
      <Panel>
        <form onSubmit={submit}>
          <label>Tên hiển thị<input name="name" required maxLength={60} /></label>
          <label>Tên viết tắt<input name="initials" required maxLength={8} /></label>
          <label>Chứng chỉ<input name="credential" required maxLength={200} /></label>
          <label>Số điện thoại<input name="phone" required maxLength={20} pattern="0[0-9 ]{8,19}" inputMode="tel" placeholder="0901 234 567" /></label>
          <label>Tên lớp<input name="lesson" required maxLength={200} /></label>
          <label>Giới thiệu lớp<textarea name="description" required maxLength={300} rows={4} /></label>
          <label>Hình thức học<input name="format" required maxLength={200} placeholder="Online · 60 phút" /></label>
          <fieldset className="tutor-application-rows"><legend>Khu vực</legend>{locations.map((value, index) => <div className="tutor-application-row" key={index}><label htmlFor={`tutor-location-${index}`}>Khu vực {index + 1}</label><input id={`tutor-location-${index}`} required value={value} maxLength={80} onChange={event => setLocations(items => items.map((item, at) => at === index ? event.target.value : item))} /><button type="button" className="secondary" disabled={locations.length === 1} onClick={() => setLocations(items => items.filter((_, at) => at !== index))}>Xóa</button></div>)}<button type="button" className="secondary" onClick={() => setLocations(items => [...items, ''])}>Thêm khu vực</button></fieldset>
          <fieldset className="tutor-application-rows"><legend>Chuyên môn</legend>{subjects.map((value, index) => <div className="tutor-application-row" key={index}><label htmlFor={`tutor-subject-${index}`}>Chuyên môn {index + 1}</label><input id={`tutor-subject-${index}`} required value={value} maxLength={80} onChange={event => setSubjects(items => items.map((item, at) => at === index ? event.target.value : item))} /><button type="button" className="secondary" disabled={subjects.length === 1} onClick={() => setSubjects(items => items.filter((_, at) => at !== index))}>Xóa</button></div>)}<button type="button" className="secondary" onClick={() => setSubjects(items => [...items, ''])}>Thêm chuyên môn</button></fieldset>
          <button type="submit">Gửi yêu cầu đăng ký</button>
          {status === 'invalid' && <p role="alert">Hãy nhập tên hiển thị và phần giới thiệu lớp.</p>}
          {status === 'submitted' && <p role="status">Đã gửi yêu cầu đăng ký. Hồ sơ đang chờ quản lý duyệt.</p>}
          {status === 'error' && <p role="alert">Không gửi được yêu cầu. Hãy đăng nhập lại rồi thử lại.</p>}
          {status === 'duplicate' && <p role="alert">Tài khoản đang có đơn chờ duyệt hoặc đã được duyệt.</p>}
          {status === 'auth-error' && <p role="alert">Phiên đăng nhập đã hết hạn hoặc máy chủ chưa sẵn sàng. Hãy tải lại trang rồi thử lại.</p>}
        </form>
      </Panel>
    </div>
  </Page>
}
