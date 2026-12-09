import { useState } from 'react'
import { modules as learningModules } from '../../learning/modules.js'
import { avatars } from '../../settings/settings.js'
import { LinkButton, Panel } from '../../../shared/components/UI.jsx'
import './Home.css'

export default function Home({ progress, settings, lettersToday, published }) {
  const [query, setQuery] = useState('')
  const modules = learningModules.map(module => {
    const entry = published?.[module.id]
    return entry?.status === 'published' ? { ...module, title: entry.title, description: entry.description, published: true } : module
  })
  const completed = modules.filter(module => progress[module.id]?.complete).length
  const next = modules.find(module => !progress[module.id]?.complete) ?? modules[0]
  const [now] = useState(() => new Date())
  const hour = now.getHours()
  const greeting = hour < 12 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'
  const normalized = query.trim().toLocaleLowerCase('vi').normalize('NFC')
  const visible = modules.filter(module =>
    [module.name, module.title, module.description, module.mark].join(' ').toLocaleLowerCase('vi').normalize('NFC').includes(normalized))
  return <div className="study-home">
    <header className="study-welcome">
      <p className="eyebrow">HÔM NAY CÙNG DAMI</p>
      <h1>{settings.companion && <span aria-hidden="true">{avatars[settings.avatar]} </span>}{greeting}, <span>{settings.name || 'bạn ơi'}.</span></h1>
      <p>{now.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' })} · Mỗi lần luyện tập là một bước tiến.</p>
      <div className="study-summary"><span>{completed}/{modules.length} bài mẫu hoàn thành</span><span>{lettersToday}/{settings.goal} chữ Hangul hôm nay</span><a href="#/progress">Xem tiến độ →</a></div>
    </header>

    <div className="study-opening">
      <Panel className="study-first">
        <p className="eyebrow">BẮT ĐẦU TỪ MỘT NÉT CHỮ</p>
        <h2>{completed ? 'Tiếp tục một điều bạn muốn học' : 'Bài học đầu tiên đang chờ bạn'}</h2>
        <div className="study-letter"><span lang="ko">ㅏ</span><div><h3>Nguyên âm đầu tiên</h3><p lang="ko">아기</p><p>Em bé · Bài mẫu Hangul</p></div></div>
        <p>Làm quen với mặt chữ, nghe âm mẫu và thử viết ngay trên màn hình. Bạn cũng có thể tập trên giấy.</p>
        <LinkButton to={'/learn/' + next.id + '/practice'}>{completed ? 'Tiếp tục bài mẫu' : 'Bắt đầu học'} <span aria-hidden="true">→</span></LinkButton>
      </Panel>
      <Panel className="study-suggestion">
        <p className="eyebrow">MỘT CÂU CHO HÔM NAY</p>
        <p className="study-korean" lang="ko">안녕하세요.</p>
        <h2>Bắt đầu bằng một lời chào</h2>
        <p>Xin chào. Nghe câu mẫu, nhắc lại thành tiếng và làm quen với nhịp điệu tiếng Hàn.</p>
        <LinkButton to="/learn/shadowing/practice" secondary>Luyện câu chào hỏi →</LinkButton>
      </Panel>
    </div>

    <section aria-labelledby="study-library-title">
      <div className="section-heading"><h2 id="study-library-title">Bạn muốn học gì hôm nay?</h2><label className="study-search">Tìm bài mẫu<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Hangul, đọc hiểu, TOPIK…" /></label></div>
      <p className="study-search-count" role="status">{visible.length} bài mẫu phù hợp</p>
      <div className="module-grid">
        {visible.map(module => <a className="module-link" key={module.id} href={'#/learn/' + module.id}>
          <Panel className="module-card">
            <span className={'module-icon ' + module.color} lang={module.id === 'topik' ? undefined : 'ko'}>{module.mark}</span>
            <div><p className="eyebrow">{module.category}</p><h3>{module.name}</h3><p>{module.title}</p>{module.published && <p>{module.description}</p>}<span className={'badge' + (progress[module.id]?.complete ? ' success' : '')}>{progress[module.id]?.complete ? 'Đã hoàn thành' : progress[module.id]?.step ? 'Đang học' : 'Chưa bắt đầu'}</span></div>
            <span className="module-arrow" aria-hidden="true">↗</span>
          </Panel>
        </a>)}
      </div>
      {visible.length === 0 && <p>Chưa tìm thấy bài mẫu. Hãy thử tên kỹ năng khác.</p>}
    </section>
    <Panel className="study-progress"><div><h2>Tiến độ của bạn</h2><p>Bài mẫu trong phiên trình duyệt hiện tại</p></div><progress value={completed} max={modules.length} aria-label="Số bài mẫu đã hoàn thành" /><strong>{completed}/{modules.length}</strong><LinkButton to="/progress" secondary>Xem lại hành trình →</LinkButton></Panel>
  </div>
}
