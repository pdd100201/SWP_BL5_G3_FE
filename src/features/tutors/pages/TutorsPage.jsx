import { useEffect, useRef, useState } from 'react'
import { LinkButton, Panel } from '../../../shared/ui/UI.jsx'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { getAuthSession } from '../../authentication/index.js'
import { findTutors, locations, subjects, tutors } from '../tutors.js'
import './tutors.css'

function Filter({ label, allLabel, items, value, onChange }) {
  return <fieldset className="tutors-filter">
    <legend>{label}</legend>
    <div className="tutors-filter-options">
      {['', ...items].map(item => <button key={item} type="button" className="secondary"
        aria-pressed={item === value} onClick={() => onChange(item)}>{item || allLabel}</button>)}
    </div>
  </fieldset>
}

function TutorCard({ tutor }) {
  return <article className="panel tutor-card">
    <div className="tutor-card-heading">
      <span className="tutor-avatar" aria-hidden="true">{tutor.initials}</span>
      <div><h2>{tutor.name}</h2><p>{tutor.credential} · Hồ sơ mẫu</p></div>
    </div>
    <h3>{tutor.lesson}</h3>
    <p>{tutor.locations.join(' · ')}</p>
    <p>SĐT: {tutor.phone || 'Chưa cập nhật'}</p>
    <ul className="tutor-tags" aria-label="Chuyên môn">
      {tutor.subjects.map(subject => <li key={subject} className="badge">{subject}</li>)}
    </ul>
    <details>
      <summary>Xem nội dung lớp</summary>
      <p>{tutor.description}</p>
      <p>{tutor.format}</p>
    </details>
  </article>
}

export default function TutorsPage({ items = tutors, apiEnabled = false }) {
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [subject, setSubject] = useState('')
  const [applications, setApplications] = useState([])
  const [applicationsError, setApplicationsError] = useState('')
  const applicationsDialog = useRef(null)
  const tutorCatalog = useApiData(apiEnabled ? '/api/v1/tutors?page=0&size=50' : null)
  const approvedTutors = applications.filter(application => application.status === 'APPROVED').map(application => ({
    id: `application-${application.id}`,
    name: application.displayName,
    initials: application.initials || application.displayName?.slice(0, 2).toUpperCase(),
    credential: application.credential,
    phone: application.phone,
    lesson: application.lesson || application.subject,
    locations: application.locations?.length ? application.locations : [application.location],
    subjects: application.subjects?.length ? application.subjects : [application.subject],
    description: application.description,
    format: application.format,
  }))
  const catalogItems = apiEnabled && Array.isArray(tutorCatalog.data?.items) ? tutorCatalog.data.items : items
  const results = findTutors({ query, location, subject }, [...approvedTutors, ...catalogItems])

  useEffect(() => {
    let active = true
    async function loadApplications() {
      try {
        const session = await getAuthSession()
        const result = await accountRequest('/tutor-applications/mine', session)
        if (active) setApplications(Array.isArray(result) ? result : [])
      } catch {
        if (active) setApplicationsError('Không kiểm tra được trạng thái đơn đăng ký.')
      }
    }
    loadApplications()
    return () => { active = false }
  }, [])

  function resetFilters() {
    setQuery('')
    setLocation('')
    setSubject('')
  }

  return <section className="tutors-page">
    <Panel className="tutors-overview">
      <div className="tutors-title">
        <div>
          <h1>Gia sư &amp; Lớp học tiếng Hàn</h1>
          <p className="lede">Khám phá hình thức học kèm và lớp nhóm theo mục tiêu của bạn.</p>
        </div>
        <div className="tutors-title-actions">
          {!applicationsError && (applications.length === 0 || applications.every(application => application.status === 'REJECTED')) && <LinkButton to="/tutors/apply">{applications.length ? 'Đăng ký lại làm gia sư' : 'Đăng ký làm gia sư'}</LinkButton>}
          {!applicationsError && applications.length > 0 && <button type="button" className="secondary" onClick={() => applicationsDialog.current?.showModal()}>Đơn đăng ký của bạn</button>}
        </div>
      </div>
    </Panel>
    <Panel className="tutors-search">
      <label htmlFor="tutors-query">Tìm gia sư hoặc lớp học</label>
      <input id="tutors-query" type="search" value={query} placeholder="Tên, chứng chỉ, lớp học hoặc chuyên môn…"
        onChange={event => setQuery(event.target.value)} />
      <Filter label="Khu vực" allLabel="Tất cả khu vực" items={locations} value={location} onChange={setLocation} />
      <Filter label="Chuyên môn" allLabel="Tất cả chuyên môn" items={subjects} value={subject} onChange={setSubject} />
    </Panel>
    <p className="tutors-results" role="status">
      {results.length ? `${results.length} hồ sơ mẫu` : 'Không tìm thấy hồ sơ phù hợp.'}
    </p>
    <dialog ref={applicationsDialog} className="tutor-applications-modal" aria-labelledby="tutor-applications-title">
      <div className="tutor-applications-modal-heading"><h2 id="tutor-applications-title">Đơn đăng ký của bạn</h2><button type="button" className="secondary" onClick={() => applicationsDialog.current?.close()} aria-label="Đóng">Đóng</button></div>
      <div className="tutor-applications-list">
        {applications.map(application => <article className="panel tutor-application-status" key={application.id}>
          <div><h3>{application.lesson || application.subject}</h3><p>{application.location}</p></div>
          <span className={'badge tutor-application-status-' + String(application.status || '').toLowerCase()}>{({ PENDING: 'Chờ duyệt', APPROVED: 'Đã duyệt', REJECTED: 'Từ chối' })[application.status] || application.status}</span>
        </article>)}
      </div>
    </dialog>
    {applicationsError && <p role="alert">{applicationsError} Vui lòng tải lại trang sau khi máy chủ ổn định.</p>}
    {results.length ? <div className="tutors-grid">
      {results.map(tutor => <TutorCard key={tutor.id} tutor={tutor} />)}
    </div> : <button className="secondary" type="button" onClick={resetFilters}>Xóa bộ lọc</button>}
  </section>
}
