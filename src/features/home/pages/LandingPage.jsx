import { useLandingLanguage } from '../../language-settings/index.js'
import { useEffect, useState } from 'react'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { LinkButton } from '../../../shared/ui/UI.jsx'
import './landing.css'

const content = {
  vi: {
    brand: 'HỌC TIẾNG HÀN', nav: ['Tính năng', 'Mới cập nhật', 'Tiến độ', 'Không gian học', 'Bắt đầu'],
    login: 'Đăng nhập', register: 'Đăng ký', title: 'Một chút tiếng Hàn.', subtitle: 'Mỗi ngày, gần hơn.',
    description: 'Bắt đầu từ nét chữ Hangul, đọc những câu đầu tiên và luyện nghe, nói theo nhịp của bạn.',
    try: 'Thử bài học đầu tiên', explore: 'Vào không gian học', baby: 'Em bé',
    features: 'Chọn kỹ năng bạn muốn luyện', sample: 'Xem bài mẫu',
    modules: [
      ['Hangul & Từ vựng', 'Nhận diện mặt chữ, luyện nét và ghi nhớ từ mới.'],
      ['Đọc hiểu & Ngữ pháp', 'Đọc đoạn văn ngắn và học mẫu câu qua ngữ cảnh.'],
      ['Thi thử TOPIK', 'Làm bài nghe và đọc có giới hạn thời gian.'],
      ['Video Shadowing', 'Nghe từng câu, đọc phụ đề và nhắc lại theo mẫu.'],
    ],
    sections: [
      ['Nội dung đang có', 'Khám phá bài học mẫu', 'Bốn bài mẫu giúp bạn thử luyện chữ, đọc hiểu, TOPIK và nhắc lại câu tiếng Hàn.'],
      ['Theo dõi từng bước nhỏ', 'Nhìn lại điều bạn đã học', 'Trang tiến độ hiển thị các bài mẫu đã hoàn thành trong phiên trình duyệt hiện tại.'],
      ['Không gian của bạn', 'Học theo nhịp riêng', 'Giao diện nhẹ, nội dung ngắn và bốn lối vào độc lập để bạn chọn điều muốn luyện.'],
      ['Bắt đầu hôm nay', 'Thử một bài ngắn trước nhé?', 'Mở bài Hangul đầu tiên hoặc khám phá các bài mẫu trong không gian học.'],
    ],
    progress: 'Xem tiến độ', note: 'Bài mẫu học ngay · Tiến độ lưu trong phiên trình duyệt', footer: 'Từng chút tiếng Hàn, mỗi ngày.',
  },
  en: {
    brand: 'LEARN KOREAN', nav: ['Features', 'What’s new', 'Progress', 'Learning space', 'Get started'],
    login: 'Log in', register: 'Sign up', title: 'A little Korean.', subtitle: 'A little closer, every day.',
    description: 'Start with Hangul, read your first sentences, and practise listening and speaking at your own pace.',
    try: 'Try your first lesson', explore: 'Open learning space', baby: 'Baby',
    features: 'Choose a skill to practise', sample: 'Explore sample',
    modules: [
      ['Hangul & Vocabulary', 'Recognise letters, practise strokes and learn new words.'],
      ['Reading & Grammar', 'Read short passages and explore grammar in context.'],
      ['TOPIK Practice', 'Try timed listening and reading questions.'],
      ['Video Shadowing', 'Listen to sentences and repeat with subtitles.'],
    ],
    sections: [
      ['Available now', 'Explore the sample lessons', 'Four samples introduce writing, reading, TOPIK and repeating Korean sentences.'],
      ['Every step counts', 'Look back at what you learned', 'The progress page shows the sample lessons completed in your current browser session.'],
      ['Your learning space', 'Learn at your own pace', 'A calm interface, short activities and four independent paths help you choose what to practise.'],
      ['Start today', 'How about one short lesson?', 'Try your first Hangul lesson or explore the samples in the learning space.'],
    ],
    progress: 'View progress', note: 'Try samples right away · Progress stays in this browser session', footer: 'A little Korean, every day.',
  },
}
const sections = ['landing-updates', 'landing-progress', 'landing-space', 'landing-start']
const moduleIds = ['hangul', 'reading', 'topik', 'shadowing']
const marks = ['한', '문', '01', '말']

export default function LandingPage({ session, sessionLoading = false, home = '/study' }) {
  const [profile, setProfile] = useState(null)
  useEffect(() => {
    let active = true
    setProfile(null)
    if (session?.authenticated) accountRequest('/me').then(value => {
      if (active) setProfile(value)
    }).catch(() => {})
    return () => { active = false }
  }, [session])
  const displayName = profile?.displayName || profile?.email || ''
  const initials = displayName.trim().split(/\s+/).filter(Boolean).slice(-2).map(word => Array.from(word)[0]).join('').toUpperCase()
  const [language, changeLanguage] = useLandingLanguage()
  const t = content[language]
  function jump(id) {
    const target = document.getElementById(id)
    const reduced = document.documentElement.hasAttribute('data-dami-reduce-motion')
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
    target?.focus({ preventScroll: true })
  }
  return <div className="landing" lang={language}>
    <header className="landing-header">
      <a href="#/" className="landing-brand"><span lang="ko">다</span><div>Dami<small>{t.brand}</small></div></a>
      <nav aria-label={language === 'vi' ? 'Điều hướng trang chủ' : 'Homepage navigation'}>
        {['landing-features', ...sections].map((id, i) => <button type="button" key={id} onClick={() => jump(id)}>{t.nav[i]}</button>)}
      </nav>
      <div className="landing-account">
        {sessionLoading ? <span role="status">{language === 'vi' ? 'Đang tải tài khoản…' : 'Loading account…'}</span>
          : session?.authenticated ? <>
            <a href="#/account" className="landing-profile" aria-label={language === 'vi' ? 'Mở hồ sơ cá nhân' : 'Open profile'}>
              <span className="landing-profile-avatar" aria-hidden="true">{initials || '…'}</span>
              <span className="landing-profile-name">{displayName || (language === 'vi' ? 'Đang tải hồ sơ…' : 'Loading profile…')}</span>
            </a>
            <LinkButton to={home}>{language === 'vi' ? 'Vào không gian của bạn' : 'Open your workspace'}</LinkButton>
          </> : <>
            <LinkButton to="/login" secondary>{t.login}</LinkButton>
            <LinkButton to="/register">{t.register}</LinkButton>
          </>}
        <div className="landing-languages" role="group" aria-label={language === 'vi' ? 'Ngôn ngữ' : 'Language'}>
          {['vi', 'en'].map(value => <button type="button" key={value} aria-pressed={language === value} onClick={() => changeLanguage(value)}>{value.toUpperCase()}</button>)}
        </div>
      </div>
    </header>
    <main>
      <section className="landing-intro">
        <div className="landing-intro-copy">
          <p className="eyebrow">DAMI · {t.brand}</p>
          <h1>{t.title}<br /><span>{t.subtitle}</span></h1>
          <p className="landing-description">{t.description}</p>
          <div className="landing-actions"><LinkButton to="/study">{t.try} →</LinkButton><a href="#/study">{t.explore}</a></div>
          <p className="landing-footnote">{t.note}</p>
        </div>
        <div className="landing-preview">
          <div className="landing-preview-heading"><span>HANGUL</span><span>Dami</span></div>
          <div className="landing-character"><span lang="ko">아</span></div>
          <div className="landing-character-caption"><p><strong lang="ko">아기</strong><span>{t.baby}</span></p></div>
          <div className="landing-letter-parts"><span lang="ko">ㅇ + ㅏ → 아</span></div>
        </div>
      </section>
      <section id="landing-features" tabIndex={-1} className="landing-features">
        <div className="landing-section-heading"><h2>{t.features}</h2></div>
        <div className="landing-feature-grid">{t.modules.map(([name, description], i) => <a key={moduleIds[i]} className="landing-feature" href={'#/learn/' + moduleIds[i]}>
          <span className="module-icon sage" aria-hidden="true">{marks[i]}</span><h3>{name}</h3><p>{description}</p><span className="landing-feature-link">{t.sample} ↗</span>
        </a>)}</div>
      </section>
      {t.sections.map(([label, title, description], i) => <section id={sections[i]} tabIndex={-1} className="landing-start" key={sections[i]}>
        <div><p className="eyebrow">{label}</p><h2>{title}</h2></div>
        <div><p>{description}</p><LinkButton to={i === 1 ? '/progress' : '/study'}>{i === 1 ? t.progress : i === 3 ? t.try : t.explore} →</LinkButton></div>
      </section>)}
    </main>
    <footer className="landing-footer"><a href="#/" className="landing-footer-brand">Dami</a><p>{t.footer}</p></footer>
  </div>
}
