import { useRef, useState } from 'react'
import { LinkButton } from '../../../../shared/ui/UI.jsx'
import WritingSession from '../components/WritingSession.jsx'
import '../../styles/hangul.css'

const modes = [
  ['guided', 'Theo nét'],
  ['memory', 'Nhớ rồi viết'],
  ['challenge', 'Thử thách'],
  ['pronunciation', 'Phát âm'],
  ['dictation', 'Nghe viết'],
]

export default function HangulPracticePage({ settings, onPracticed, letters, complete, onComplete, sourceLink }) {
  const nextButton = useRef(null)
  const [selected, setSelected] = useState(null)
  const [mode, setMode] = useState('guided')
  const index = Math.max(0, letters.findIndex(letter => letter.id === selected))
  const letter = letters[index]
  if (!letter) return <p>Chưa có chữ Hangul để luyện.</p>

  const template = {
    canvasWidth: 300,
    canvasHeight: 300,
    strokes: (letter.paths ?? []).filter(path => typeof path === 'string' && path.trim()).map((svgPath, i) => ({ strokeNo: i + 1, svgPath })),
  }

  function nextLetter() {
    setSelected(letters[(index + 1) % letters.length].id)
    nextButton.current?.focus()
  }

  return <section className="hangul-practice">
    <a className="hangul-catalog-link" href="/hangul">← Danh mục Hangul</a>
    <h1>Luyện viết Hangul</h1>
    {sourceLink && <LinkButton to={sourceLink.to} secondary>{sourceLink.label}</LinkButton>}
    <div className="hangul-toolbar">
      <div className="hangul-picker" role="group" aria-label="Chế độ luyện viết">
        {modes.map(([id, label]) => <button type="button" key={id} aria-pressed={mode === id} onClick={() => setMode(id)}>{label}</button>)}
      </div>
      {letters.length > 1 && <div className="hangul-letter-nav">
        <button type="button" className="secondary" disabled={index === 0} onClick={() => setSelected(letters[index - 1].id)}>← Chữ trước</button>
        {mode === 'guided' || mode === 'pronunciation' ?
          <select aria-label="Chọn chữ Hangul" value={letter.id} onChange={event => setSelected(event.target.value)}>
            {letters.map(item => <option key={item.id} value={item.id} lang="ko">{item.text}</option>)}
          </select> : <span>Bài {index + 1}/{letters.length}</span>}
        <button ref={nextButton} type="button" className="secondary" onClick={nextLetter}>
          {index === letters.length - 1 ? 'Về chữ đầu' : 'Chữ tiếp →'}
        </button>
      </div>}
    </div>
    <WritingSession key={JSON.stringify([letter.id, mode, letter.text, letter.paths])} letter={letter} template={template} mode={mode}
      settings={settings} onPracticed={onPracticed} onConfirm={onComplete} confirmed={complete}
      onNext={letters.length > 1 ? nextLetter : undefined} />
  </section>
}
