import { useState } from 'react'
import { Panel } from '../../shared/ui/UI.jsx'
import { WritingSession } from '../hangul/index.jsx'
import { practiceLetters } from '../hangul/index.js'
import './game-box.css'

const games = [
  ['rain', '☁', 'Mưa chữ', 'Viết đúng để hứng chữ vào chum', 'mist'],
  ['pinyin', '▣', 'Ghép Pinyin', 'Lắp phụ âm, vần và thanh điệu', 'sand'],
  ['radical', '⊞', 'Ghép Bộ thủ', 'Tìm bộ thủ cấu tạo nên chữ Hán', 'sage'],
  ['catch', '◎', 'Bắt Chữ', 'Chạm bóng từ rơi và chọn nghĩa đúng', 'rose'],
]

export default function GameBoxPage() {
  const [selected, setSelected] = useState(null)
  const game = games.find(item => item[0] === selected)
  return <section className="game-box-page">
    <header className="game-box-heading"><div><p className="eyebrow">GAME BOX · LUYỆN NHỚ</p><h1>Game Box</h1><p className="lede">Các trò chơi mini giúp ghi nhớ chữ Hán tự nhiên.</p></div><span className="game-box-mark" aria-hidden="true">⊞</span></header>
    {!game ? <div className="game-box-grid">{games.map(([id, icon, title, description, tone]) => <button type="button" className="game-card" key={id} onClick={() => setSelected(id)}><span className={'game-card-icon ' + tone}>{icon}</span><strong>{title}</strong><p>{description}</p><span className="game-card-link">▷ Chơi ngay</span></button>)}</div> : <GameRound game={game} onBack={() => setSelected(null)} />}
  </section>
}

function GameRound({ game, onBack }) {
  const [restart, setRestart] = useState(0)
  return <div className="game-round"><button type="button" className="secondary game-back" onClick={onBack}>← Danh sách Game Box</button><Panel><div className="game-round-heading"><div><span className="badge">{game[1]} {game[2]}</span><h2>{game[2]}</h2><p>{game[3]}</p></div><button type="button" className="secondary game-reset" onClick={() => setRestart(value => value + 1)}>Chơi lại</button></div>{game[0] === 'rain' && <RainGame key={restart} />}{game[0] === 'pinyin' && <PinyinGame key={restart} />}{game[0] === 'radical' && <RadicalGame key={restart} />}{game[0] === 'catch' && <CatchGame key={restart} />}</Panel></div>
}

function RainGame() {
  const [started, setStarted] = useState(false); const [round, setRound] = useState(0); const [score, setScore] = useState(0); const [finished, setFinished] = useState(false); const [priority, setPriority] = useState('new'); const [difficulty, setDifficulty] = useState('medium'); const [impact, setImpact] = useState('')
  const baseItems = practiceLetters.filter(letter => letter.paths?.length).slice(0, 6)
  const items = priority === 'mistakes' ? [...baseItems].reverse() : priority === 'mixed' ? [...baseItems].sort(() => Math.random() - .5) : baseItems
  const letter = items[round]
  const settings = { grid: 'diagonal', ink: 'green', hints: true, reducedMotion: false }
  const template = { canvasWidth: 300, canvasHeight: 300, strokes: letter.paths.map((svgPath, index) => ({ strokeNo: index + 1, svgPath })) }
  const pulse = (type) => { setImpact(type); window.setTimeout(() => setImpact(''), 420); try { const AudioContext = window.AudioContext || window.webkitAudioContext; const context = new AudioContext(); const oscillator = context.createOscillator(); const gain = context.createGain(); oscillator.frequency.value = type === 'correct' ? 620 : 150; oscillator.type = type === 'correct' ? 'sine' : 'sawtooth'; gain.gain.value = .035; oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + .14) } catch { /* audio is optional */ } }
  if (!started) return <MiniGame><div className="rain-setup"><div className="rain-setup-icon">☁</div><h3>Chuẩn bị hứng mưa</h3><p>Viết đúng từng nét của chữ rơi xuống để mực nước trong chum tăng lên.</p><fieldset><legend>Ưu tiên từ</legend><button type="button" className={priority === 'new' ? 'selected' : ''} onClick={() => setPriority('new')}>Chữ mới</button><button type="button" className={priority === 'mistakes' ? 'selected' : ''} onClick={() => setPriority('mistakes')}>Chữ hay sai</button><button type="button" className={priority === 'mixed' ? 'selected' : ''} onClick={() => setPriority('mixed')}>Trộn đều</button></fieldset><fieldset><legend>Độ khó bắt đầu</legend><button type="button" className={difficulty === 'easy' ? 'selected' : ''} onClick={() => setDifficulty('easy')}>Mưa phùn (Dễ)</button><button type="button" className={difficulty === 'medium' ? 'selected' : ''} onClick={() => setDifficulty('medium')}>Mưa rào (Vừa)</button><button type="button" className={difficulty === 'hard' ? 'selected' : ''} onClick={() => setDifficulty('hard')}>Mưa giông (Khó)</button></fieldset><button type="button" onClick={() => setStarted(true)}>Bắt đầu hứng mưa</button></div></MiniGame>
  if (finished) return <MiniGame><Result score={score} total={items.length} /></MiniGame>
  return <MiniGame><div className="rain-game-bar"><span>Màn {round + 1}: {difficulty === 'easy' ? 'Mưa phùn' : difficulty === 'hard' ? 'Mưa giông' : 'Mưa rào'}</span><strong>💧 {score} chữ đã hứng</strong></div><div className="rain-meter"><span style={{ width: (score / items.length * 100) + '%' }} /></div><div className={'rain-stage rain-stage-live ' + impact}><span className="rain-cloud">☁ ☂ ☁</span>{items.slice(round, round + 3).map((item, index) => <button type="button" className={'rain-letter rain-letter-' + index + (item.text === letter.text ? ' active' : '')} key={item.text} onClick={() => item.text !== letter.text && pulse('wrong')}>{item.text}</button>)}<div className="rain-jar"><span>▱</span><small>CHUM</small><i aria-hidden="true" /></div></div><WritingSession key={letter.text} letter={letter} template={template} mode="guided" settings={settings} onPracticed={() => {}} onConfirm={() => {}} confirmed={false} onNext={() => {}} onStrokeResult={pulse} catalog={null} /><div className="rain-next-row"><span>{round + 1} / {items.length} chữ</span><button type="button" className="secondary" onClick={() => { pulse('correct'); if (round === items.length - 1) setFinished(true); else { setRound(round + 1); setScore(score + 1) } }}>Chữ tiếp theo →</button></div></MiniGame>
}

function PinyinGame() {
  const [parts, setParts] = useState({}); const [done, setDone] = useState(false)
  const pick = (type, value) => { const next = { ...parts, [type]: value }; setParts(next); if (next.initial && next.final && next.tone) setDone(next.initial === 'm' && next.final === 'a' && next.tone === 'ˇ') }
  const syllable = parts.initial && parts.final ? parts.initial + parts.final + (parts.tone || '') : '—'
  return <MiniGame><div className="builder-display"><span>{syllable}</span><small>{done ? 'Đã ghép đúng!' : 'Ghép phụ âm + vần + thanh điệu'}</small></div><div className="builder-groups"><ChoiceGroup title="Phụ âm" values={['m', 'sh', 'x']} selected={parts.initial} onPick={value => pick('initial', value)} /><ChoiceGroup title="Vần" values={['a', 'an', 'ue']} selected={parts.final} onPick={value => pick('final', value)} /><ChoiceGroup title="Thanh" values={['ˉ', 'ˊ', 'ˇ', 'ˋ']} selected={parts.tone} onPick={value => pick('tone', value)} /></div>{done && <div className="game-feedback success">✓ Chính xác! m + a + thanh hỏi = mǎ</div>} {!done && <p className="game-hint">Gợi ý: âm tiết mẫu là <strong>mǎ</strong></p>}</MiniGame>
}

function RadicalGame() {
  const rounds = [{ han: '明', meaning: 'sáng', correct: '日 + 月', choices: ['日 + 月', '木 + 子', '女 + 子'] }, { han: '休', meaning: 'nghỉ', correct: '亻 + 木', choices: ['口 + 玉', '亻 + 木', '日 + 月'] }]
  const [round, setRound] = useState(0); const [choice, setChoice] = useState(''); const item = rounds[round]
  return <MiniGame><div className="radical-target"><span lang="zh">{item.han}</span><p>Chữ này có nghĩa là “{item.meaning}”</p></div><div className="game-choices">{item.choices.map(value => <button type="button" key={value} className={choice && value === item.correct ? 'correct' : choice === value ? 'wrong' : ''} onClick={() => setChoice(value)}>{value}</button>)}</div>{choice && <div className="game-feedback">{choice === item.correct ? '✓ Đúng! Bộ thủ đã tạo nên chữ này.' : `Chưa đúng. Đáp án: ${item.correct}.`}</div>}{choice && <button type="button" className="secondary next-button" onClick={() => { setRound((round + 1) % rounds.length); setChoice('') }}>Ghép chữ tiếp theo →</button>}</MiniGame>
}

function CatchGame() {
  const questions = [{ han: '月', prompt: 'mặt trăng', choices: ['mặt trời', 'mặt trăng', 'ngọn núi'] }, { han: '水', prompt: 'nước', choices: ['nước', 'lửa', 'cây'] }]
  const [round, setRound] = useState(0); const [choice, setChoice] = useState(''); const item = questions[round]
  return <MiniGame><div className="catch-stage"><span className="catch-prompt">Bắt chữ: <strong lang="zh">{item.han}</strong></span>{item.choices.map((value, index) => <button type="button" className={'catch-bubble bubble-' + index + (choice === value ? ' chosen' : '')} key={value} onClick={() => setChoice(value)}>{value}</button>)}</div>{choice && <div className={'game-feedback ' + (choice === item.prompt ? 'success' : '')}>{choice === item.prompt ? '✓ Bắt đúng rồi!' : `Trượt mất rồi. Nghĩa đúng là “${item.prompt}”.`}</div>}{choice && <button type="button" className="secondary next-button" onClick={() => { setRound((round + 1) % questions.length); setChoice('') }}>Bắt chữ tiếp theo →</button>}</MiniGame>
}

function MiniGame({ children }) { return <div className="mini-game">{children}</div> }
function ChoiceGroup({ title, values, selected, onPick }) { return <div><h3>{title}</h3><div className="choice-pills">{values.map(value => <button type="button" className={selected === value ? 'selected' : ''} key={value} onClick={() => onPick(value)}>{value}</button>)}</div></div> }
function Progress({ current, total }) { return <p className="game-progress">Vòng {current}/{total}</p> }
function Result({ score, total }) { return <div className="game-result"><div className="game-result-icon">✦</div><h2>Hoàn thành lượt chơi!</h2><p>Bạn hứng đúng {score}/{total} chữ.</p></div> }
