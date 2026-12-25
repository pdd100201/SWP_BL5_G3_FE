import { useEffect, useMemo, useState } from 'react'
import './game-box.css'
import { readGameBoxConfig } from './gameConfig.js'
import { readGameBoxQuestions } from './gameBoxContent.js'

// Danh sach nay quy dinh ten va bieu tuong. Cau hoi duoc doc rieng theo ma tro choi.
const games = [
  { id: 'word_match', icon: '▦', title: 'Dọn Bàn Từ Vựng', description: 'Ghép từ tiếng Hàn với nghĩa tiếng Việt để dọn sạch bàn.', tone: 'sage' },
  { id: 'hangul_block', icon: '⊞', title: 'Lắp Khối Hangul', description: 'Chạm Jamo để lắp đúng các khối âm tiết tiếng Hàn.', tone: 'sand' },
  { id: 'audio_snap', icon: '◉', title: 'Bắt Đúng Âm Tiết', description: 'Nghe và chọn đúng hai âm tiết trong thời gian của bạn.', tone: 'blue' },
  { id: 'sentence_domino', icon: '☰', title: 'Xếp Gạch Câu Ngắn', description: 'Sắp xếp các thẻ từ thành câu tiếng Hàn đúng.', tone: 'rose' },
]
const wordPairs = [['p1', '학교', 'Trường học'], ['p2', '선생님', 'Giáo viên'], ['p3', '학생', 'Học sinh'], ['p4', '친구', 'Bạn bè'], ['p5', '사과', 'Quả táo'], ['p6', '물', 'Nước']]
const blockRounds = [
  { meaning: 'Trái tim / Tấm lòng', syllables: [{ char: '마', jamos: ['ㅁ', 'ㅏ'] }, { char: '음', jamos: ['ㅇ', 'ㅡ', 'ㅁ'] }] },
  { meaning: 'Trường học', syllables: [{ char: '학', jamos: ['ㅎ', 'ㅏ', 'ㄱ'] }, { char: '교', jamos: ['ㄱ', 'ㅛ'] }] },
  { meaning: 'Bạn bè', syllables: [{ char: '친', jamos: ['ㅊ', 'ㅣ', 'ㄴ'] }, { char: '구', jamos: ['ㄱ', 'ㅜ'] }] },
]
const audioRounds = [
  { word: '학교', meaning: 'Trường học', first: ['학', '악', '한'], second: ['교', '꾜', '고'], answer: ['학', '교'] },
  { word: '사과', meaning: 'Quả táo', first: ['사', '싸', '서'], second: ['과', '고', '궈'], answer: ['사', '과'] },
  { word: '친구', meaning: 'Bạn bè', first: ['친', '진', '천'], second: ['구', '쿠', '고'], answer: ['친', '구'] },
]
const defaultSentenceRounds = [
  { prompt: 'Tôi uống cà phê ở quán cà phê.', correct: ['저는', '카페에서', '커피를', '마셔요'], note: 'Chủ ngữ + địa điểm + tân ngữ + động từ.' },
  { prompt: 'Tôi học tiếng Hàn.', correct: ['저는', '한국어를', '공부해요'], note: 'Chủ ngữ + tân ngữ + động từ.' },
  { prompt: 'Bạn tôi đến trường.', correct: ['친구가', '학교에', '가요'], note: 'Chủ ngữ + nơi đến + động từ.' },
]
const horizontalVowels = new Set('ㅗㅛㅜㅠㅡ'.split(''))
// Dao thu tu cac lua chon de vi tri dap an khong co dinh.
function shuffle(values, seed = 1) { const result = [...values]; let state = seed; for (let index = result.length - 1; index > 0; index--) { state = (state * 9301 + 49297) % 233280; const swap = Math.floor(state / 233280 * (index + 1)); [result[index], result[swap]] = [result[swap], result[index]] } return result }

// Game Box > Choi ngay: Man chon tro doc cau hinh va kho cau hoi tu trinh duyet.
export default function GameBoxPage() {
  const [selected, setSelected] = useState(null); const [config, setConfig] = useState(readGameBoxConfig); const [questionBanks, setQuestionBanks] = useState(() => Object.fromEntries(games.map(item => [item.id, readGameBoxQuestions(item.id)]))); const game = games.find(item => item.id === selected)
  useEffect(() => { const sync = () => setConfig(readGameBoxConfig()); window.addEventListener('dami-game-box-config-changed', sync); return () => window.removeEventListener('dami-game-box-config-changed', sync) }, [])
  useEffect(() => { const sync = event => { const gameId = event.detail?.gameId; if (gameId && Object.hasOwn(questionBanks, gameId)) setQuestionBanks(previous => ({ ...previous, [gameId]: readGameBoxQuestions(gameId) })) }; window.addEventListener('dami-game-box-questions-changed', sync); return () => window.removeEventListener('dami-game-box-questions-changed', sync) }, [questionBanks])
  // Chi hien tro da bat trong cau hinh. Khi chon tro, GameRound quan ly thoi gian va choi lai.
  const availableGames = games.filter(item => config[item.id]?.enabled)
  return <section className="game-box-page"><header className="game-box-heading"><div><p className="eyebrow">GAME BOX · LUYỆN NHỚ</p><h1>Game Box</h1><p className="lede">Bốn trò chơi thẻ giấy giúp ghi nhớ tiếng Hàn theo nhịp học thư giãn.</p></div><span className="game-box-mark" aria-hidden="true">⊞</span></header>{!game ? <div className="game-box-grid">{availableGames.map(item => <button type="button" className="game-card" key={item.id} onClick={() => setSelected(item.id)}><span className={'game-card-icon ' + item.tone}>{item.icon}</span><strong>{item.title}</strong><p>{item.description}</p><span className="game-card-link">▷ Chơi ngay</span></button>)}</div> : <GameRound game={game} questions={questionBanks[game.id]} onBack={() => setSelected(null)} />}</section>
}
// Ve Game Box / Choi lai: Moi lan choi lai khoi tao lai bo dem va trang thai het gio cua van.
function GameRound({ game, questions, onBack }) { const [restart, setRestart] = useState(0); const [timeLeft, setTimeLeft] = useState(readGameBoxConfig()[game.id]?.durationSeconds ?? 0); const [expired, setExpired] = useState(false); useEffect(() => { const seconds = readGameBoxConfig()[game.id]?.durationSeconds ?? 0; setTimeLeft(seconds); if (!seconds) return undefined; const timer = window.setInterval(() => setTimeLeft(value => { if (value <= 1) { window.clearInterval(timer); setExpired(true); return 0 } return value - 1 }), 1000); return () => window.clearInterval(timer) }, [game.id, restart]); return <div className="game-round"><button type="button" className="secondary game-back" onClick={onBack}>← Về Game Box</button><div className="game-paper"><div className="game-round-heading"><div><span className="badge">{game.icon} {game.title}</span><h2>{game.title}</h2><p>Chạm thẻ để chơi. {timeLeft ? `Còn ${timeLeft} giây.` : 'Không giới hạn thời gian.'}</p></div><button type="button" className="secondary game-reset" onClick={() => { setExpired(false); setRestart(value => value + 1) }}>↻ Chơi lại</button></div><GameBoard key={restart} gameId={game.id} questions={questions} expired={expired} /></div></div> }
// Chon ban choi theo gameId va chuyen sang tong ket khi van ket thuc.
function GameBoard({ gameId, questions, expired }) { const [complete, setComplete] = useState(expired ? { correct: 0, combo: 0, expired: true } : null); useEffect(() => { if (expired) setComplete({ correct: 0, combo: 0, expired: true }) }, [expired]); if (complete) return <Summary result={complete} onReplay={() => setComplete(null)} />; const finish = (correct, combo) => setComplete({ correct, combo }); if (gameId === 'word_match') return <WordMatch questions={questions} onFinish={finish} />; if (gameId === 'hangul_block') return <HangulBlock questions={questions} onFinish={finish} />; if (gameId === 'audio_snap') return <AudioSnap questions={questions} onFinish={finish} />; return <SentenceDomino questions={questions} onFinish={finish} /> }
// Da hoan thanh / Combo: Dung so cau da lam va tong so cau de tinh do dai thanh tien do.
function GameProgress({ current, total, combo }) { return <div className="game-progress-row"><span>Đã hoàn thành: {current}/{total}</span><div className="game-progress"><span style={{ width: `${total ? current / total * 100 : 0}%` }} /></div><strong>🔥 Combo x{Math.max(1, combo)}</strong><span className="no-timer">⏱ Không giờ</span></div> }

// Don Ban Tu Vung: Ghep tu tieng Han voi nghia tieng Viet theo cap.
function WordMatch({ questions, onFinish }) {
  const pairs = useMemo(() => questions?.length ? questions.map(question => [question.id, question.korean, question.meaning]) : wordPairs, [questions])
  const cards = useMemo(() => shuffle(pairs.flatMap(([id, ko, vi]) => [{ id, value: ko, type: 'ko' }, { id, value: vi, type: 'vi' }]), 17), [pairs])
  const [selected, setSelected] = useState([]); const [cleared, setCleared] = useState(new Set()); const [wrong, setWrong] = useState(new Set()); const [combo, setCombo] = useState(0); const [mistakes, setMistakes] = useState(0)
  const choose = card => { if (cleared.has(card.id) || selected.some(item => item.type === card.type)) return; const next = [...selected, card]; setSelected(next); if (next.length < 2) return; if (next[0].id === next[1].id) { const nextCleared = new Set([...cleared, card.id]); setCleared(nextCleared); setSelected([]); setCombo(value => value + 1); if (nextCleared.size === pairs.length) window.setTimeout(() => onFinish(pairs.length, combo + 1), 220) } else { setWrong(new Set(next.map(item => item.value))); setMistakes(value => value + 1); setCombo(0); window.setTimeout(() => { setWrong(new Set()); setSelected([]) }, 320) } }
  return <div className="game-board"><GameProgress current={cleared.size} total={pairs.length} combo={combo} /><h3>DỌN BÀN TỪ VỰNG <small>Chạm 1 thẻ tiếng Hàn và 1 thẻ nghĩa tiếng Việt</small></h3><div className="match-grid">{cards.map(card => <button type="button" key={`${card.type}-${card.id}`} className={`dami-game-card ${selected.includes(card) ? 'is-selected' : ''} ${cleared.has(card.id) ? 'is-cleared' : ''} ${wrong.has(card.value) ? 'is-wrong' : ''}`} onClick={() => choose(card)}>{card.value}</button>)}</div><p className="game-hint">{mistakes ? `Ghép sai ${mistakes} lần · Hãy tìm cặp cùng màu.` : 'Ghép đúng sẽ tự động dọn cặp thẻ khỏi bàn.'}</p></div>
}

// Hien phan hoi cua luot vua choi truoc khi chuyen cau.
function RoundFeedback({ feedback }) {
  return feedback ? <p className={`game-feedback ${feedback.type}`} role="status">{feedback.type === 'success' ? '✓ ' : '✕ '}{feedback.text}</p> : null
}

// Xac dinh vi tri cac Jamo khi hien thi khoi am tiet.
function syllableLayout(syllable) {
  const vowel = syllable.jamos[1]
  if (syllable.jamos.length === 3 && !horizontalVowels.has(vowel)) return 'vertical-final'
  return horizontalVowels.has(vowel) ? 'horizontal' : 'vertical'
}

// Lap Khoi Hangul > Lap khoi am tiet: Nguoi choi chon tung Jamo de ghep thanh am tiet.
function HangulBlock({ questions, onFinish }) {
  const rounds = questions?.length ? questions : blockRounds
  const [round, setRound] = useState(0); const [picked, setPicked] = useState([]); const [combo, setCombo] = useState(0); const [feedback, setFeedback] = useState(null); const item = rounds[round]; const target = item.syllables.flatMap(syllable => syllable.jamos); const tray = useMemo(() => shuffle([...target, 'ㅂ', 'ㅗ'], round + 3), [target, round])
  // Khay manh Jamo: Bam lai cung o de bo chon. Chi doi chieu dap an khi da ghep du so Jamo.
  const choose = (jamo, index) => {
    if (feedback) return
    if (picked.some(item => item.index === index)) {
      setPicked(value => value.filter(item => item.index !== index))
      return
    }
    const next = [...picked, { jamo, index }]
    setPicked(next)
    if (next.length !== target.length) return
    const correct = next.map(item => item.jamo).join('') === target.join('')
    if (correct) {
      const nextCombo = combo + 1
      setCombo(nextCombo)
      setFeedback({ type: 'success', text: `Chính xác: ${item.syllables.map(syllable => syllable.char).join('')}` })
      window.setTimeout(() => { if (round === rounds.length - 1) onFinish(rounds.length, nextCombo); else { setRound(value => value + 1); setPicked([]); setFeedback(null) } }, 850)
    } else {
      setCombo(0)
      setFeedback({ type: 'error', text: `Chưa đúng. Thứ tự hiện tại: ${next.map(item => item.jamo).join('')}` })
      window.setTimeout(() => { setPicked([]); setFeedback(null) }, 1100)
    }
  }
  const slotOffsets = item.syllables.map((_, index) => item.syllables.slice(0, index).reduce((total, current) => total + current.jamos.length, 0))
  return <div className="game-board"><GameProgress current={round} total={rounds.length} combo={combo} /><h3>LẮP KHỐI ÂM TIẾT <small>Nghĩa: “{item.meaning}”</small></h3><div className="block-targets">{item.syllables.map((syllable, syllableIndex) => { const start = slotOffsets[syllableIndex]; return <div className={`syllable-box is-${syllableLayout(syllable)}`} key={syllable.char}><strong>{syllable.jamos.map((_, index) => <span key={index}>{picked[start + index]?.jamo || '□'}</span>)}</strong><small lang="ko">{syllable.char}</small></div> })}</div><RoundFeedback feedback={feedback} /><p className="tray-label">KHAY MẢNH JAMO · Chạm để lắp vào khối</p><div className="jamo-tray">{tray.map((jamo, index) => <button type="button" className={picked.some(item => item.index === index) ? 'selected' : ''} disabled={Boolean(feedback)} key={`${jamo}-${index}`} onClick={() => choose(jamo, index)} lang="ko" aria-label={picked.some(item => item.index === index) ? `${jamo}, bỏ chọn` : jamo}>{jamo}</button>)}</div><p className="game-hint">Chọn đủ các mảnh theo thứ tự. Chạm lại mảnh đã chọn để bỏ chọn.</p></div>
}

// Bat Dung Am Tiet > Nghe chuan / Nghe cham: Dung giong doc cua trinh duyet. Tham so rate dieu khien toc do nghe.
function speak(text, rate = 1) { if (!('speechSynthesis' in window)) return; window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = 'ko-KR'; utterance.rate = rate; window.speechSynthesis.speak(utterance) }
// Phan xa nghe am tiet: Sau khi nghe, nguoi choi chon lan luot hai am tiet cua tu.
function AudioSnap({ questions, onFinish }) {
  const rounds = questions?.length ? questions.map(question => ({ word: question.word, meaning: question.meaning, first: question.firstOptions, second: question.secondOptions, answer: question.answer })) : audioRounds
  const [round, setRound] = useState(0); const [chosen, setChosen] = useState([]); const [combo, setCombo] = useState(0); const item = rounds[round]
  // Chon am tiet 1 / Chon am tiet 2: Moi cot chi giu mot lua chon de ghep hai am tiet theo dung thu tu.
  const pick = (value, column) => { const next = [...chosen.filter(choice => choice.column !== column), { value, column }]; setChosen(next); if (next.length === 2) { const answer = [next.find(choice => choice.column === 0)?.value, next.find(choice => choice.column === 1)?.value]; if (answer.join('|') === item.answer.join('|')) { const nextCombo = combo + 1; setCombo(nextCombo); window.setTimeout(() => { if (round === rounds.length - 1) onFinish(rounds.length, nextCombo); else { setRound(value => value + 1); setChosen([]) } }, 600) } else { setCombo(0); window.setTimeout(() => setChosen([]), 300) } } }
  return <div className="game-board"><GameProgress current={round} total={rounds.length} combo={combo} /><h3>PHẢN XẠ NGHE ÂM TIẾT <small>Nghe rồi chọn đủ hai âm tiết</small></h3><div className="listen-actions"><button type="button" className="secondary" onClick={() => speak(item.word)}>🔊 Nghe chuẩn</button><button type="button" className="secondary" aria-label="Nghe chậm" onClick={() => speak(item.word, .7)}>🐢 Nghe chậm</button></div><p className="audio-result"><span>{chosen.find(choice => choice.column === 0)?.value || '?'}</span> + <span>{chosen.find(choice => choice.column === 1)?.value || '?'}</span></p><div className="audio-columns">{[item.first, item.second].map((options, column) => <div key={column}><strong>CHỌN ÂM TIẾT {column + 1}</strong>{options.map(option => <button type="button" className={chosen.some(choice => choice.column === column && choice.value === option) ? 'selected' : ''} key={option} onClick={() => pick(option, column)} lang="ko">{option}</button>)}</div>)}</div><p className="game-hint">{item.meaning}</p></div>
}

// Xep Gach Cau Ngan > Trat tu cau S-O-V: Thu tu cac the tu quyet dinh cau tra loi cua nguoi choi.
function SentenceDomino({ questions, onFinish }) {
  const sentenceRounds = questions?.length ? questions : defaultSentenceRounds
  const rounds = sentenceRounds
  const [round, setRound] = useState(0); const [selected, setSelected] = useState([]); const [combo, setCombo] = useState(0); const [feedback, setFeedback] = useState(null); const item = rounds[round]; const tiles = useMemo(() => shuffle(item.correct, round + 23), [item.correct, round])
  // Khay the tu: chon the theo thu tu de ghep cau.
  const choose = tile => {
    if (feedback || selected.includes(tile)) return
    const next = [...selected, tile]
    setSelected(next)
    if (next.length !== item.correct.length) return
    if (next.join('|') === item.correct.join('|')) {
      const nextCombo = combo + 1
      setCombo(nextCombo)
      setFeedback({ type: 'success', text: 'Chính xác! Câu đã được sắp xếp đúng.' })
      window.setTimeout(() => { if (round === rounds.length - 1) onFinish(rounds.length, nextCombo); else { setRound(value => value + 1); setSelected([]); setFeedback(null) } }, 850)
    } else {
      setCombo(0)
      setFeedback({ type: 'error', text: 'Chưa đúng thứ tự. Hãy xem lại cấu trúc câu.' })
      window.setTimeout(() => { setSelected([]); setFeedback(null) }, 1100)
    }
  }
  return <div className="game-board"><GameProgress current={round} total={sentenceRounds.length} combo={combo} /><h3>TRẬT TỰ CÂU S-O-V <small>Câu mẫu: “{item.prompt}”</small></h3><div className="sentence-line">{selected.length ? selected.map(tile => <button type="button" key={tile} disabled={Boolean(feedback)} onClick={() => setSelected(value => value.filter(item => item !== tile))}>{tile}</button>) : <span>Chạm thẻ bên dưới để xếp câu</span>}</div><RoundFeedback feedback={feedback} /><p className="tray-label">KHAY THẺ TỪ · Chạm thẻ để xếp lên trên</p><div className="domino-tray">{tiles.map(tile => <button type="button" key={tile} disabled={Boolean(feedback) || selected.includes(tile)} className={selected.includes(tile) ? 'selected' : ''} onClick={() => choose(tile)}>{tile}</button>)}</div><p className="game-hint">💡 {item.note}</p></div>
}

// Tong ket van choi va cho phep bat dau lai.
function Summary({ result, onReplay }) { const xp = result.expired ? 0 : 50 + Math.min(20, Math.max(0, result.combo - 1) * 5); return <div className="game-result" role="status"><div className="game-result-icon">✦</div><h2>{result.expired ? 'Hết thời gian' : 'Hoàn thành lượt chơi!'}</h2><p>{result.expired ? 'Bạn có thể chơi lại với thời gian dài hơn.' : `Bạn hoàn thành đúng ${result.correct} mục với combo cao nhất x${result.combo}.`}</p><strong className="xp-award">+{xp} XP</strong><p className="game-hint">Kết quả đã được ghi nhận trong phiên kiểm thử.</p><button type="button" onClick={onReplay}>↻ Chơi lại</button></div> }
