import { useEffect, useState } from 'react'
import { Panel } from '../../../shared/ui/UI.jsx'
import { classroomQuestions } from '../classroomQuestions.js'

const colors = [
  ['Xanh lá', '#89bda8'], ['Xanh dương', '#93bcd1'], ['Hồng', '#dfa5a2'],
  ['Vàng', '#e6bd77'], ['Tím', '#b49cbb'],
]
const defaultTeams = [{ name: 'Đội Gấu Trúc', color: 0 }, { name: 'Đội Trà Sữa', color: 1 }]

function ChoiceGroup({ label, values, selected, onChange }) {
  return <fieldset className="classroom-choices">
    <legend>{label}</legend>
    {values.map(([id, name]) => <button type="button" key={id} className="secondary" aria-pressed={selected === id} onClick={() => onChange(id)}>{name}</button>)}
  </fieldset>
}

function Round({ question, seconds, team, last, onAdvance }) {
  const [deadline] = useState(() => seconds ? Date.now() + seconds * 1000 : null)
  const [remaining, setRemaining] = useState(seconds)
  const [answer, setAnswer] = useState(null)
  const [audioError, setAudioError] = useState(false)

  useEffect(() => {
    if (deadline === null || answer !== null || remaining === 0) return
    const timer = window.setInterval(() => setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))), 150)
    return () => window.clearInterval(timer)
  }, [answer, deadline, remaining])

  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  const expired = deadline !== null && remaining === 0 && answer === null
  const finished = expired || answer !== null
  const correct = answer === question.correct

  function play() {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { setAudioError(true); return }
    const utterance = new window.SpeechSynthesisUtterance(question.prompt)
    utterance.lang = 'ko-KR'
    utterance.onerror = event => {
      if (event.error !== 'canceled' && event.error !== 'interrupted') setAudioError(true)
    }
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
  }

  return <Panel className="classroom-round">
    <div className="classroom-round-meta"><strong>Lượt của {team.name}</strong>{deadline !== null && <span aria-label="Thời gian còn lại">{remaining} giây</span>}</div>
    <h2>{question.kind === 'listen' ? 'Nghe và chọn từ' : question.kind === 'sentence' ? 'Chọn câu theo thứ tự đã học' : 'Chọn nghĩa của từ'}</h2>
    {question.kind === 'listen'
      ? <button type="button" onClick={play}>♪ Nghe câu hỏi</button>
      : <p className="classroom-prompt" lang="ko">{question.prompt}</p>}
    {audioError && <p role="status">Thiết bị chưa đọc được âm mẫu. Bạn có thể bỏ qua câu này.</p>}
    <div className="classroom-answers">
      {question.choices.map(choice => <button type="button" key={choice.id} lang={question.kind === 'meaning' ? undefined : 'ko'}
        className="secondary" disabled={finished} aria-pressed={answer === choice.id} onClick={() => {
          if (deadline !== null && Date.now() >= deadline) { setRemaining(0); return }
          setAnswer(choice.id)
        }}>{choice.text}</button>)}
    </div>
    {finished ? <>
      <p role="status"><strong>{expired ? 'Hết giờ' : correct ? 'Đúng!' : 'Chưa đúng'}</strong> · <span>{question.explanation}</span></p>
      <button type="button" onClick={() => onAdvance(correct)}>{last ? 'Xem kết quả' : 'Câu tiếp theo →'}</button>
    </> : <button type="button" className="secondary" onClick={() => onAdvance(false)}>Bỏ qua</button>}
  </Panel>
}

export default function ClassroomMatch() {
  const [teams, setTeams] = useState(defaultTeams)
  const [source, setSource] = useState('syllables')
  const [mode, setMode] = useState('meaning')
  const [count, setCount] = useState(12)
  const [seconds, setSeconds] = useState(20)
  const [match, setMatch] = useState(null)

  function updateTeam(index, updates) {
    setTeams(teams.map((team, position) => position === index ? { ...team, ...updates } : team))
  }

  if (match) {
    const question = match.questions[match.index]
    const turn = match.index % teams.length
    const tied = match.scores[0] === match.scores[1]
    const winner = match.scores[0] > match.scores[1] ? teams[0] : teams[1]
    return <>
      <div className="classroom-scoreboard">{teams.map((team, index) => <Panel key={index}>
        <span className="classroom-team-dot" style={{ '--team-color': colors[team.color][1] }} aria-hidden="true" />
        <strong>{team.name}</strong><span>{match.scores[index]} điểm</span>
      </Panel>)}</div>
      {question ? <>
        <p className="classroom-counter">Câu {match.index + 1}/{match.questions.length}</p>
        <Round key={question.id} question={question} seconds={seconds} team={teams[turn]} last={match.index === match.questions.length - 1}
          onAdvance={correct => setMatch(current => current.index === match.index ? {
            ...current, index: current.index + 1,
            scores: current.scores.map((score, index) => score + Number(correct && index === turn)),
          } : current)} />
      </> : <Panel className="classroom-round">
        <h2>{tied ? 'Hai đội hòa nhau' : winner.name + ' chiến thắng!'}</h2>
        <button type="button" onClick={() => setMatch(null)}>Thiết lập trận mới</button>
      </Panel>}
    </>
  }

  return <form className="classroom-setup" onSubmit={event => {
    event.preventDefault()
    if (teams.some(team => !team.name.trim())) return
    setTeams(teams.map(team => ({ ...team, name: team.name.trim() })))
    setMatch({ questions: classroomQuestions(source, mode, count), index: 0, scores: [0, 0] })
  }}>
    <section>
      <h2>Người chơi</h2>
      {teams.map((team, index) => <div className="classroom-team" key={index}>
        <label><span>Đội {index + 1}</span><input required value={team.name} maxLength={32} onChange={event => updateTeam(index, { name: event.target.value })} /></label>
        <div className="classroom-colors" role="group" aria-label={'Màu đội ' + (index + 1)}>
          {colors.map(([label, color], id) => <button key={label} type="button" aria-label={label} title={label} aria-pressed={team.color === id}
            style={{ '--team-color': color }} onClick={() => updateTeam(index, { color: id })} />)}
        </div>
      </div>)}
    </section>
    <section>
      <h2>Thiết lập trận đấu</h2>
      <div className="classroom-options">
        <ChoiceGroup label="Nguồn câu hỏi" selected={source} onChange={setSource} values={[[ 'syllables', 'Một âm tiết'], ['words', 'Nhiều âm tiết'], ['sentences', 'Xếp câu']]} />
        {source !== 'sentences' && <ChoiceGroup label="Chế độ câu" selected={mode} onChange={setMode} values={[[ 'meaning', 'Nhìn chữ → nghĩa'], ['listen', 'Nghe → chữ'], ['mixed', 'Trộn']]} />}
        <ChoiceGroup label="Số câu" selected={count} onChange={setCount} values={[8, 12, 16].map(value => [value, value])} />
        <ChoiceGroup label="Giờ mỗi câu" selected={seconds} onChange={setSeconds} values={[0, 15, 20, 30, 40].map(value => [value, value ? value + ' giây' : 'Tắt'])} />
      </div>
    </section>
    <button className="classroom-start" type="submit" disabled={teams.some(team => !team.name.trim())}>Bắt đầu trận →</button>
  </form>
}
