import { useState } from 'react'
import { LinkButton, Page, Panel } from '../../../shared/components/UI.jsx'
import { useDemoSession } from '../../../shared/services/session.js'
import { locations, subjects } from '../tutors.js'
import './tutors.css'

export default function TutorApplicationPage() {
  const [draft, saveDraft, storageError] = useDemoSession('tutor-application', null)
  const [status, setStatus] = useState('')

  function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = data.get('name').trim()
    const description = data.get('description').trim()
    if (!name || !description) {
      setStatus('invalid')
      return
    }
    saveDraft({ name, description, location: data.get('location'), subject: data.get('subject') })
    setStatus('saved')
  }

  return <Page title="Đăng ký làm gia sư" description="Tạo bản nháp hồ sơ dạy tiếng Hàn trong phiên trình duyệt này.">
    <div className="tutors-application">
      <LinkButton to="/tutors" secondary>← Về Gia sư &amp; Lớp học</LinkButton>
      <Panel>
        <form onSubmit={submit}>
          <label>Tên hiển thị<input name="name" required maxLength={60} defaultValue={draft?.name} /></label>
          <label>Hình thức hoặc khu vực<select name="location" defaultValue={draft?.location ?? 'Online'}>
            {locations.map(location => <option key={location}>{location}</option>)}
          </select></label>
          <label>Chuyên môn chính<select name="subject" defaultValue={draft?.subject ?? 'Hangul'}>
            {subjects.map(subject => <option key={subject}>{subject}</option>)}
          </select></label>
          <label>Giới thiệu lớp<textarea name="description" required maxLength={300} rows={4} defaultValue={draft?.description} /></label>
          <button type="submit">Lưu bản nháp</button>
          {status === 'invalid' && <p role="alert">Hãy nhập tên hiển thị và phần giới thiệu lớp.</p>}
          {status === 'saved' && <p role="status">{storageError
            ? 'Trình duyệt không cho lưu bản nháp. Nội dung chỉ có trên màn đang mở.'
            : 'Đã lưu bản nháp trong phiên này.'}</p>}
        </form>
      </Panel>
    </div>
  </Page>
}
