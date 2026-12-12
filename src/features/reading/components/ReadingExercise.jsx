import { useState } from 'react'
import { LinkButton, Panel } from '../../../shared/ui/UI.jsx'
import { readingSamples } from '../readingDemo.js'

export default function Reading({ onComplete, sampleId }) {
  const [active, setActive] = useState(() => readingSamples.find(item => item.id === sampleId) ?? readingSamples[0])
  const [answer, setAnswer] = useState(null)
  const [checked, setChecked] = useState(false)
  return <>
    <div className="page-tools">{readingSamples.map(item => <button type="button" key={item.id} aria-pressed={active.id === item.id}
      className={active.id === item.id ? '' : 'secondary'} onClick={() => { setActive(item); setAnswer(null); setChecked(false) }}>{item.title}</button>)}</div>
    <div className="practice-grid">
    <Panel>
      <h2>Đọc đoạn văn</h2>
      <p className="korean-text" lang="ko">{active.korean}</p>
      <details><summary>Xem bản dịch</summary><p>{active.translation}</p></details>
      <h3>Mẫu câu <span lang="ko">{active.pattern}</span></h3>
      <p>{active.explanation}</p>
      <LinkButton secondary to="/grammar">Ôn ngữ pháp</LinkButton>
    </Panel>
    <Panel>
      <form onSubmit={event => {
        event.preventDefault()
        if (answer === null) return
        setChecked(true)
        if (answer === active.correct) onComplete()
      }}>
        <fieldset className="options">
          <legend>{active.question}</legend>
          {active.options.map((label, value) =>
            <label key={value}><input type="radio" name="reading-answer" checked={value === answer} onChange={() => { setAnswer(value); setChecked(false) }} />{label}</label>)}
        </fieldset>
        <button disabled={answer === null}>Kiểm tra đáp án</button>
        {checked && <p role="status">{answer === active.correct ? 'Đúng. Bạn đã hoàn thành bài.' : 'Chưa đúng. Hãy đọc lại đoạn văn và thử lại.'}</p>}
      </form>
    </Panel>
    </div>
  </>
}
