import { useState } from 'react'
import StrokeCanvas from '../components/StrokeCanvas.jsx'
import '../../styles/hangul.css'

export default function HangulPracticePage({ settings, onPracticed, letters, complete, onComplete }) {
  const [index, setIndex] = useState(0)
  const [mode, setMode] = useState('guided')
  const [hint, setHint] = useState(false)
  const [notice, setNotice] = useState('')
  const item = letters[index]
  const template = {
    canvasWidth: 300, canvasHeight: 300,
    strokes: mode === 'guided' || hint ? item.paths.map((path, i) => ({
      strokeNo: i + 1,
      svgPath: path,
    })) : [],
  }

  function choose(next) {
    setIndex(next)
    setHint(false)
    setNotice('')
  }

  function listen() {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setNotice('Thiết bị chưa hỗ trợ đọc âm mẫu.')
      return
    }
    const voice = window.speechSynthesis.getVoices().find(voice => voice.lang.startsWith('ko'))
    if (!voice) { setNotice('Thiết bị chưa có giọng đọc tiếng Hàn.'); return }
    const utterance = new SpeechSynthesisUtterance(item.sound)
    utterance.voice = voice
    utterance.lang = 'ko-KR'
    utterance.onerror = () => setNotice('Không thể phát âm mẫu. Hãy thử lại.')
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
    setNotice('')
  }

  return <section className="hangul-practice">
    <p className="eyebrow">HANGUL · LUYỆN NÉT</p>
    <h1>Luyện viết tiếng Hàn</h1>
    <p className="hangul-intro">Làm quen với từng nét chữ, rồi thử viết lại theo trí nhớ.</p>
    <div className="hangul-toolbar">
      <div className="hangul-picker" role="group" aria-label="Chọn chữ Hangul">
        {letters.map((letter, i) => <button type="button" key={letter.id} aria-pressed={index === i} onClick={() => choose(i)} lang="ko">{letter.text}</button>)}
      </div>
      <div className="hangul-picker" role="group" aria-label="Chế độ luyện viết">
        <button type="button" aria-pressed={mode === 'guided'} onClick={() => { setMode('guided'); setHint(false) }}>Theo mẫu</button>
        <button type="button" aria-pressed={mode === 'memory'} onClick={() => { setMode('memory'); setHint(false) }}>Nhớ rồi viết</button>
      </div>
    </div>
    <div className="hangul-practice-grid">
      <aside className="panel hangul-reference">
        <p className="eyebrow">CHỮ ĐANG LUYỆN</p>
        <div className="hangul-large" lang="ko">{item.text}</div>
        <button type="button" className="secondary" onClick={listen}>Nghe âm mẫu ♪</button>
        {notice && <p role="status">{notice}</p>}
        <hr />
        <h2>Từ ví dụ</h2>
        <p className="hangul-word" lang="ko">{item.word}</p><p>{item.meaning}</p>
        {settings.hints && <><h2>Cách viết</h2><p>{item.note}</p></>}
      </aside>
      <div className="panel hangul-pad">
        <div className="hangul-pad-heading"><span>{index + 1}/{letters.length} chữ mẫu</span><span>{mode === 'guided' ? 'Theo mẫu' : 'Nhớ rồi viết'}</span></div>
        <StrokeCanvas key={index + mode + hint} template={template} settings={settings} onPracticed={() => onPracticed(item.text)} />
        {onComplete && <button type="button" disabled={complete} onClick={onComplete}>{complete ? 'Đã hoàn thành' : 'Xác nhận đã luyện'}</button>}
        {mode === 'memory' && <button type="button" className="secondary" onClick={() => setHint(!hint)}>{hint ? 'Ẩn gợi ý' : 'Xem gợi ý'}</button>}
        <div className="hangul-step-actions"><button type="button" className="secondary" disabled={index === 0} onClick={() => choose(index - 1)}>← Chữ trước</button><button type="button" onClick={() => choose((index + 1) % letters.length)}>{index === letters.length - 1 ? 'Luyện lại từ đầu' : 'Chữ tiếp theo →'}</button></div>
      </div>
      {settings.hints && <aside className="hangul-help">
        <div className="panel"><p className="eyebrow">THỨ TỰ NÉT</p><h2>{item.paths.length} nét viết</h2><ol>{item.paths.map((path, i) => <li key={path}><svg viewBox="0 0 300 300" aria-label={'Nét ' + (i + 1)}><path d={path} /></svg><span>Nét {i + 1}</span></li>)}</ol></div>
        <div className="panel"><h2>Mẹo nhỏ</h2><p>Viết từ trên xuống, từ trái sang phải. Giữ nét chậm và đều trước khi tăng tốc.</p><p>Đây là vùng tập viết trên trình duyệt. Chức năng chấm nét và lưu kết quả sẽ có khi API sẵn sàng.</p></div>
      </aside>}
    </div>
  </section>
}
