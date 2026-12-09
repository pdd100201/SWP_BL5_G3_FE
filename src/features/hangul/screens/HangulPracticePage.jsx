import { useState } from 'react'
import StrokeCanvas from '../components/StrokeCanvas.jsx'
import './hangul.css'

const vowels = [
  { text: 'ㅏ', sound: '아', word: '아기', meaning: 'Em bé', note: 'Nét dọc từ trên xuống, rồi nét ngang ngắn sang phải.', paths: ['M130 55 L130 245', 'M130 150 L205 150'] },
  { text: 'ㅓ', sound: '어', word: '어머니', meaning: 'Mẹ', note: 'Nét ngang ngắn sang phải, rồi nét dọc từ trên xuống.', paths: ['M95 150 L170 150', 'M170 55 L170 245'] },
  { text: 'ㅗ', sound: '오', word: '오이', meaning: 'Dưa chuột', note: 'Nét dọc ngắn từ trên xuống, rồi nét ngang từ trái sang phải.', paths: ['M150 90 L150 180', 'M55 180 L245 180'] },
  { text: 'ㅜ', sound: '우', word: '우유', meaning: 'Sữa', note: 'Nét ngang từ trái sang phải, rồi nét dọc ngắn từ trên xuống.', paths: ['M55 120 L245 120', 'M150 120 L150 215'] },
]

export default function HangulPracticePage({ settings, onPracticed }) {
  const [index, setIndex] = useState(0)
  const [mode, setMode] = useState('guided')
  const [hint, setHint] = useState(false)
  const [notice, setNotice] = useState('')
  const item = vowels[index]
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
    <p className="eyebrow">HANGUL · NGUYÊN ÂM CƠ BẢN</p>
    <h1>Luyện viết tiếng Hàn</h1>
    <p className="hangul-intro">Làm quen với từng nét chữ, rồi thử viết lại theo trí nhớ.</p>
    <div className="hangul-toolbar">
      <div className="hangul-picker" role="group" aria-label="Chọn nguyên âm">
        {vowels.map((vowel, i) => <button type="button" key={vowel.text} aria-pressed={index === i} onClick={() => choose(i)} lang="ko">{vowel.text}</button>)}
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
        <div className="hangul-pad-heading"><span>{index + 1}/{vowels.length} chữ mẫu</span><span>{mode === 'guided' ? 'Theo mẫu' : 'Nhớ rồi viết'}</span></div>
        <StrokeCanvas key={index + mode + hint} template={template} settings={settings} onPracticed={() => onPracticed(item.text)} />
        {mode === 'memory' && <button type="button" className="secondary" onClick={() => setHint(!hint)}>{hint ? 'Ẩn gợi ý' : 'Xem gợi ý'}</button>}
        <div className="hangul-step-actions"><button type="button" className="secondary" disabled={index === 0} onClick={() => choose(index - 1)}>← Chữ trước</button><button type="button" onClick={() => choose((index + 1) % vowels.length)}>{index === vowels.length - 1 ? 'Luyện lại từ đầu' : 'Chữ tiếp theo →'}</button></div>
      </div>
      {settings.hints && <aside className="hangul-help">
        <div className="panel"><p className="eyebrow">THỨ TỰ NÉT</p><h2>{item.paths.length} nét viết</h2><ol>{item.paths.map((path, i) => <li key={path}><svg viewBox="0 0 300 300" aria-label={'Nét ' + (i + 1)}><path d={path} /></svg><span>Nét {i + 1}</span></li>)}</ol></div>
        <div className="panel"><h2>Mẹo nhỏ</h2><p>Viết từ trên xuống, từ trái sang phải. Giữ nét chậm và đều trước khi tăng tốc.</p><p>Đây là vùng tập viết trên trình duyệt. Chức năng chấm nét và lưu kết quả sẽ có khi API sẵn sàng.</p></div>
      </aside>}
    </div>
  </section>
}
