import { useState } from 'react'
import { LinkButton, Panel } from '../../../shared/components/UI.jsx'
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

export default function TutorsPage({ items = tutors }) {
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [subject, setSubject] = useState('')
  const results = findTutors({ query, location, subject }, items)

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
        <LinkButton to="/tutors/apply">Đăng ký làm gia sư</LinkButton>
      </div>
      <dl className="tutors-stats">
        <div><dt>Hồ sơ mẫu</dt><dd>{items.length}</dd></div>
        <div><dt>Có hình thức online</dt><dd>{findTutors({ location: 'Online' }, items).length}</dd></div>
        <div><dt>Chuyên môn</dt><dd>{subjects.length}</dd></div>
      </dl>
      <ol className="tutors-steps" aria-label="Các bước tìm lớp">
        <li><strong>Chọn nhu cầu học</strong><p>Lọc theo khu vực hoặc kỹ năng muốn luyện.</p></li>
        <li><strong>So sánh hồ sơ</strong><p>Xem chứng chỉ và nội dung các lớp mẫu.</p></li>
        <li><strong>Xem hình thức học</strong><p>Mở từng thẻ để xem lớp nhóm, học kèm và thời lượng.</p></li>
      </ol>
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
    {results.length ? <div className="tutors-grid">
      {results.map(tutor => <TutorCard key={tutor.id} tutor={tutor} />)}
    </div> : <button className="secondary" type="button" onClick={resetFilters}>Xóa bộ lọc</button>}
  </section>
}
