import { useState } from 'react'
import { LinkButton, Panel } from '../../../shared/components/UI.jsx'
import './recognition.css'

const modes = [
  { id: 'meaning', icon: '◉', title: 'Nhìn chữ → chọn nghĩa', description: 'Nhìn chữ Hangeul và chọn đáp án đúng.' },
  { id: 'sound', icon: '♪', title: 'Nghe → chọn chữ', description: 'Nghe phát âm và chọn chữ tương ứng.' },
]

const questionSizes = [5, 10, 20]

// Temporary UI data. Replace this source with recognitionApi when BE is ready.
const demoQuestions = [
  { character: '한', sound: '한', answers: ['Một', 'Nước', 'Học', 'Nhà'], correct: 'Một' },
  { character: '가', sound: '가', answers: ['Đi', 'Ăn', 'Ngủ', 'Uống'], correct: 'Đi' },
  { character: '나', sound: '나', answers: ['Tôi', 'Bạn', 'Sách', 'Trường'], correct: 'Tôi' },
  { character: '물', sound: '물', answers: ['Cơm', 'Nước', 'Lửa', 'Gió'], correct: 'Nước' },
  { character: '집', sound: '집', answers: ['Nhà', 'Cây', 'Hoa', 'Ngày'], correct: 'Nhà' },
]

export default function RecognitionPage() {
  const [mode, setMode] = useState('meaning')
  const [questionCount, setQuestionCount] = useState(10)
  const [started, setStarted] = useState(false)

  return <section className="recognition-page">
    <div className="recognition-heading">
      <div>
        <p className="eyebrow">HANGUL · LUYỆN NHẬN DIỆN</p>
        <h1>Nhận diện</h1>
        <p className="lede">Nhìn chữ chọn nghĩa hoặc nghe âm thanh rồi chọn chữ Hangeul phù hợp.</p>
      </div>
      <div className="recognition-summary" aria-label="Tóm tắt phiên ôn tập">
        <p className="eyebrow">PHIÊN ÔN SẮP TỚI</p>
        <strong>{questionCount} câu</strong>
        <span>Chế độ: {mode === 'meaning' ? 'Nhìn chữ' : 'Nghe chữ'}</span>
        <span>Dữ liệu sẽ được tải từ máy chủ</span>
      </div>
    </div>

    {!started ? <>
      <div className="recognition-mode-grid">
        {modes.map(item => <button key={item.id} type="button" className={'recognition-mode' + (mode === item.id ? ' selected' : '')} aria-pressed={mode === item.id} onClick={() => setMode(item.id)}>
          <span className="recognition-mode-icon" aria-hidden="true">{item.icon}</span>
          <strong>{item.title}</strong>
          <span>{item.description}</span>
        </button>)}
      </div>
      <div className="recognition-controls">
        <fieldset>
          <legend>Số câu</legend>
          {questionSizes.map(size => <button key={size} type="button" className={questionCount === size ? 'selected' : ''} aria-pressed={questionCount === size} onClick={() => setQuestionCount(size)}>{size}</button>)}
        </fieldset>
        <button type="button" onClick={() => setStarted(true)}>Bắt đầu <span aria-hidden="true">→</span></button>
      </div>
      <Panel className="recognition-empty"><h2>Dữ liệu mẫu đang được sử dụng</h2><p>Các câu hỏi hiện tại chỉ phục vụ dựng giao diện. Khi BE sẵn sàng, thay <code>demoQuestions</code> bằng dữ liệu từ API/database.</p><LinkButton to="/study" secondary>Về trang học</LinkButton></Panel>
    </> : <RecognitionSession mode={mode} questionCount={questionCount} onExit={() => setStarted(false)} />}
  </section>
}

function RecognitionSession({ mode, questionCount, onExit }) {
  const questions = demoQuestions.slice(0, Math.min(questionCount, demoQuestions.length))
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState('')
  const [score, setScore] = useState(0)
  const question = questions[index]
  const finished = index >= questions.length

  function chooseAnswer(answer) {
    if (selected) return
    setSelected(answer)
    if (answer === question.correct) setScore(value => value + 1)
  }

  function nextQuestion() {
    setSelected('')
    setIndex(value => value + 1)
  }

  return <Panel className="recognition-session">
    <div className="recognition-session-top"><span>{finished ? 'Hoàn thành' : `Câu ${index + 1}/${questions.length}`}</span><span>Đúng {score}</span></div>
    {finished ? <div className="recognition-session-placeholder">
      <span className="recognition-placeholder-icon" aria-hidden="true">✓</span>
      <h2>Hoàn thành phiên nhận diện</h2>
      <p>Bạn trả lời đúng {score}/{questions.length} câu.</p>
      <div className="actions"><button type="button" onClick={() => { setIndex(0); setScore(0); setSelected('') }}>Làm lại</button><button type="button" className="secondary" onClick={onExit}>Đổi thiết lập</button></div>
    </div> : <>
      <div className="recognition-question">
        <span className="recognition-question-label">{mode === 'meaning' ? 'Nhìn chữ → chọn nghĩa' : 'Nghe → chọn chữ'}</span>
        <strong lang="ko">{mode === 'meaning' ? question.character : question.sound}</strong>
        {mode === 'sound' && <button type="button" className="secondary" onClick={() => window.speechSynthesis?.speak(new SpeechSynthesisUtterance(question.sound))}>♪ Nghe lại</button>}
      </div>
      <div className="recognition-answers">{question.answers.map(answer => <button key={answer} type="button" className={selected ? (answer === question.correct ? 'correct' : answer === selected ? 'incorrect' : '') : ''} onClick={() => chooseAnswer(answer)}>{answer}</button>)}</div>
      {selected && <div className="recognition-feedback" role="status">{selected === question.correct ? 'Chính xác!' : `Đáp án đúng: ${question.correct}`}</div>}
      <div className="recognition-session-actions"><button type="button" className="secondary" onClick={onExit}>← Quay lại</button>{selected && <button type="button" onClick={nextQuestion}>{index === questions.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo →'}</button>}</div>
    </>}
  </Panel>
}
