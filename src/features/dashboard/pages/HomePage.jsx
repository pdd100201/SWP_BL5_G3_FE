import { useState } from 'react'
import { learningPaths, modules as learningModules } from '../../../shared/lib/learningModules.js'
import { avatars } from '../../learning-settings/index.js'
import { useLandingLanguage, useText } from '../../language-settings/index.js'
import { LinkButton, Panel } from '../../../shared/ui/UI.jsx'
import './Home.css'

export default function Home({ progress, settings, lettersToday, published }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  const [query, setQuery] = useState('')
  const modules = learningModules.map(module => {
    const entry = published?.[module.id]
    return entry?.status === 'published' ? { ...module, title: entry.title, description: entry.description, published: true } : module
  })
  const completed = modules.filter(module => progress[module.id]?.complete).length
  const next = modules.find(module => !progress[module.id]?.complete) ?? modules[0]
  const [now] = useState(() => new Date())
  const hour = now.getHours()
  const greeting = t(hour < 12 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối')
  const normalized = query.trim().toLocaleLowerCase('vi').normalize('NFC')
  const visible = modules.filter(module =>
    [module.name, module.title, module.description, module.mark].join(' ').toLocaleLowerCase('vi').normalize('NFC').includes(normalized))
  return <div className="study-home">
    <header className="study-welcome">
      <p className="eyebrow">{t('HÔM NAY CÙNG DAMI')}</p>
      <h1>{settings.companion && <span aria-hidden="true">{avatars[settings.avatar]} </span>}{greeting}, <span>{settings.name || t('bạn ơi')}.</span></h1>
      <p>{now.toLocaleDateString(language === 'en' ? 'en-US' : 'vi-VN', { weekday: 'long', day: 'numeric', month: 'long' })} · {t('Mỗi lần luyện tập là một bước tiến.')}</p>
      <div className="study-summary"><span>{completed}/{modules.length} {t('bài mẫu hoàn thành')}</span><span>{lettersToday}/{settings.goal} {t('chữ Hangul hôm nay')}</span><a href="#/progress">{t('Xem tiến độ')} →</a></div>
    </header>

    <div className="study-opening">
      <Panel className="study-first">
        <p className="eyebrow">{t('BẮT ĐẦU TỪ MỘT NÉT CHỮ')}</p>
        <h2>{completed ? t('Tiếp tục một điều bạn muốn học') : t('Bài học đầu tiên đang chờ bạn')}</h2>
        <div className="study-letter"><span aria-hidden="true">{next.mark}</span><div><h3>{next.name}</h3><p>{next.title}</p></div></div>
        <p>{next.description}</p>
        <LinkButton to={learningPaths[next.id]}>{completed === modules.length ? t('Ôn lại') : completed ? t('Tiếp tục học') : t('Bắt đầu học')} <span aria-hidden="true">→</span></LinkButton>
      </Panel>
      <Panel className="study-suggestion">
        <p className="eyebrow">{t('MỘT CÂU CHO HÔM NAY')}</p>
        <p className="study-korean" lang="ko">안녕하세요.</p>
        <h2>{t('Bắt đầu bằng một lời chào')}</h2>
        <p>{t('Xin chào. Nghe câu mẫu, nhắc lại thành tiếng và làm quen với nhịp điệu tiếng Hàn.')}</p>
        <LinkButton to={learningPaths.shadowing} secondary>{t('Chọn video luyện nói')} →</LinkButton>
      </Panel>
    </div>

    <section aria-labelledby="study-library-title">
      <div className="section-heading"><h2 id="study-library-title">{t('Bạn muốn học gì hôm nay?')}</h2><label className="study-search">{t('Tìm bài mẫu')}<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={t('Hangul, đọc hiểu, TOPIK…')} /></label></div>
      <p className="study-search-count" role="status">{visible.length} {t('bài mẫu phù hợp')}</p>
      <div className="module-grid">
        {visible.map(module => <a className="module-link" key={module.id} href={'#' + learningPaths[module.id]}>
          <Panel className="module-card">
            <span className={'module-icon ' + module.color} lang={module.id === 'topik' ? undefined : 'ko'}>{module.mark}</span>
            <div><p className="eyebrow">{module.category}</p><h3>{module.name}</h3><p>{module.title}</p>{module.published && <p>{module.description}</p>}<span className={'badge' + (progress[module.id]?.complete ? ' success' : '')}>{progress[module.id]?.complete ? t('Đã hoàn thành') : progress[module.id]?.step ? t('Đang học') : t('Chưa bắt đầu')}</span></div>
            <span className="module-arrow" aria-hidden="true">↗</span>
          </Panel>
        </a>)}
      </div>
      {visible.length === 0 && <p>{t('Chưa tìm thấy bài mẫu. Hãy thử tên kỹ năng khác.')}</p>}
    </section>
    <Panel className="study-progress"><div><h2>{t('Tiến độ của bạn')}</h2><p>{t('Bài mẫu trong phiên trình duyệt hiện tại')}</p></div><progress value={completed} max={modules.length} aria-label={t('Số bài mẫu đã hoàn thành')} /><strong>{completed}/{modules.length}</strong><LinkButton to="/progress" secondary>{t('Xem lại hành trình')} →</LinkButton></Panel>
  </div>
}
