import { useRef, useState } from 'react'
import { useLandingLanguage, useText } from '../../../language-settings/index.js'
import WritingSession from '../components/WritingSession.jsx'
import { practiceLetters } from '../practiceLetters.js'
import '../../styles/hangul.css'

const modes = [
  ['guided', 'Theo nét'],
  ['memory', 'Nhớ rồi viết'],
  ['challenge', 'Thử thách'],
  ['pronunciation', 'Phát âm'],
  ['dictation', 'Nghe viết'],
]

/**
 * Nhận danh sách letters để chọn chữ/chế độ, tìm kiếm và tạo template truyền xuống WritingSession.
 * Hiện ưu tiên paths của practiceLetters nếu chữ có mẫu; đổi key của phiên khi chữ/chế độ/mẫu thay đổi.
 */
export default function HangulPracticePage({ settings, onPracticed, letters, complete, completedLetters = {}, onComplete }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  const nextButton = useRef(null)
  const [selected, setSelected] = useState(null)
  const [mode, setMode] = useState('guided')
  const [query, setQuery] = useState('')
  const index = Math.max(0, letters.findIndex(letter => letter.id === selected))
  const letter = letters[index]
  if (!letter) return <p>{t('Chưa có chữ Hangul để luyện.')}</p>
  const showCatalog = mode === 'guided' || mode === 'pronunciation'
  const matchingLetters = letters.filter(item => [item.text, item.sound, item.word, item.meaning]
    .some(value => value?.toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi'))))

  const canonical = practiceLetters.find(item => item.text === letter.text)
  const writingLetter = canonical ? { ...letter, paths: canonical.paths, note: canonical.note || letter.note } : letter
  const template = {
    canvasWidth: 300,
    canvasHeight: 300,
    strokes: (writingLetter.paths ?? []).filter(path => typeof path === 'string' && path.trim()).map((svgPath, i) => ({ strokeNo: i + 1, svgPath })),
  }

  /** Chọn chữ kế trong danh sách, ở cuối vòng về chữ đầu; đưa focus về nút điều hướng để tiếp tục bằng bàn phím. */
  function nextLetter() {
    setSelected(letters[(index + 1) % letters.length].id)
    nextButton.current?.focus()
  }

  return <section className="hangul-practice">
    <div className="hangul-page-heading">
      <div><a className="hangul-catalog-link" href="#/hangul">← {t('Danh mục Hangul')}</a><h1>{t('Luyện viết Hangul')}</h1><p>{t('Viết từng nét, theo dõi tiến độ và nghe âm mẫu.')}</p></div>
    </div>
    <div className="hangul-toolbar">
      <div className="hangul-current"><span>{t('Bài')} {index + 1} / {letters.length}</span><strong>{showCatalog ? letter.text : mode === 'dictation' ? t('Nghe và viết') : mode === 'challenge' ? t('Thử thách') : t('Viết theo trí nhớ')}</strong></div>
      <div className="hangul-picker" role="group" aria-label={t('Chế độ luyện viết')}>
        {modes.map(([id, label]) => <button type="button" key={id} aria-pressed={mode === id} onClick={() => setMode(id)}>{t(label)}</button>)}
      </div>
      {letters.length > 1 && <div className="hangul-letter-nav">
        <button type="button" className="secondary" disabled={index === 0} onClick={() => setSelected(letters[index - 1].id)}>← {t('Chữ trước')}</button>
        <button ref={nextButton} type="button" className="secondary" onClick={nextLetter}>
          {index === letters.length - 1 ? t('Về chữ đầu') : t('Chữ tiếp')} →
        </button>
      </div>}
    </div>
    <WritingSession key={JSON.stringify([writingLetter.id, mode, writingLetter.text, writingLetter.paths])} letter={writingLetter} template={template} mode={mode}
      settings={settings} onPracticed={onPracticed} onConfirm={onComplete} confirmed={Boolean(completedLetters[letter.text || letter.id] || complete)}
      onNext={letters.length > 1 ? nextLetter : undefined}
      catalog={showCatalog && letters.length > 1 ? <div className="hangul-catalog-picker">
        <label htmlFor="hangul-letter-search">{t('Chọn chữ khác')}</label>
        <input id="hangul-letter-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={t('Tìm chữ, âm hoặc nghĩa')} />
        <div className="hangul-catalog-results" role="group" aria-label="Danh sách chữ Hangul">
          {matchingLetters.map(item => <button key={item.id} type="button" className="hangul-catalog-item" aria-pressed={letter.id === item.id} onClick={() => setSelected(item.id)}>
            <span lang="ko">{item.text}</span><span><strong lang="ko">{item.sound || item.text}</strong><small>{item.meaning || item.word || ''}</small></span>
          </button>)}
          {!matchingLetters.length && <p>{t('Không tìm thấy chữ phù hợp.')}</p>}
        </div>
      </div> : null} />
  </section>
}
