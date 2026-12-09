import { modules } from '../../learning/modules.js'
import { LinkButton, Panel } from '../../../shared/components/UI.jsx'

export default function Home({ progress }) {
  const complete = modules.filter(({ id }) => progress[id]?.complete).length
  const next = modules.find(({ id }) => !progress[id]?.complete) ?? modules[0]

  return <>
    <section className="hero">
      <div>
        <p className="eyebrow">DAMI KOREAN</p>
        <h1>Tiếng Hàn mỗi ngày,<br />từng chút một.</h1>
        <p className="lede">Từ nét Hangul đầu tiên đến những đoạn hội thoại và đề thi TOPIK.</p>
        <LinkButton to={'/learn/' + next.id}>{complete ? 'Tiếp tục học' : 'Bắt đầu học'} <span aria-hidden="true">→</span></LinkButton>
      </div>
      <div className="hero-art" aria-hidden="true"><span lang="ko">한</span></div>
    </section>
    <div className="section-heading"><h2>Chọn nội dung luyện tập</h2><span>{complete}/{modules.length} bài mẫu hoàn thành</span></div>
    <div className="module-grid">
      {modules.map(module => <a className="module-link" key={module.id} href={'#/learn/' + module.id}>
        <Panel className="module-card">
          <span className={'module-icon ' + module.color} lang={module.id === 'topik' ? undefined : 'ko'}>{module.mark}</span>
          <div><p className="eyebrow">{module.category}</p><h3>{module.name}</h3><p>{module.description}</p></div>
          <span className="module-arrow" aria-hidden="true">↗</span>
        </Panel>
      </a>)}
    </div>
  </>
}
