import { useEffect, useState } from 'react'
import { accountRequest } from '../../shared/api/accountRequest.js'
import Listen from '../../shared/ui/Listen.jsx'
import { getAuthSession } from '../authentication/index.js'

const gameIds = {
  pinyin: 'syllable_builder', radical: 'block_puzzle', catch: 'word_catch',
  word_match: 'word_match', hangul_block: 'hangul_block', audio_snap: 'audio_snap', sentence_domino: 'sentence_domino',
}

// Phien choi qua API dung ma phien de khoi phuc va nop dap an.
export default function GameSession({ game, onBack, onReplay }) {
  const storageKey = `dami-game-box:${game}`
  const [difficulty, setDifficulty] = useState('easy')
  const [session, setSession] = useState(null)
  const [answers, setAnswers] = useState([])
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [auth, setAuth] = useState(null)
  useEffect(() => {
    let active = true
    getAuthSession().then(async value => {
      if (!active) return
      setAuth(value)
      if (!value.authenticated) return
      let saved
      try { saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null') }
      catch { sessionStorage.removeItem(storageKey); return }
      if (!saved?.id) return
      try {
        // Dung ma phien da luu de lay lai luot choi tu API.
        const resumed = await accountRequest(`/game-box/sessions/${saved.id}`, value)
        if (active) {
          const restored = Array.isArray(saved.answers) && saved.answers.length < resumed.items.length ? saved.answers : []
          setSession(resumed); setAnswers(restored); setResult(resumed.result || null)
        }
      } catch { sessionStorage.removeItem(storageKey) }
    }).catch(() => { if (active) setError('Không kết nối được máy chủ.') })
    return () => { active = false }
  }, [storageKey])
  // Game Box > Do kho / Bat dau: Gui ma tro choi va do kho de may chu tao phien moi.
  async function start() {
    setBusy(true); setError('')
    try {
      const next = await accountRequest('/game-box/sessions', auth, 'POST', { gameId: gameIds[game], difficulty })
      setSession(next); setAnswers([]); setResult(null)
      sessionStorage.setItem(storageKey, JSON.stringify({ id: next.id, answers: [] }))
    } catch (failure) { setError(failure.status === 503 && game === 'catch' ? 'Chưa đủ từ vựng đã công bố để chơi Bắt từ. Cần ít nhất 3 từ có nghĩa khác nhau.' : failure.message) }
    finally { setBusy(false) }
  }
  // Hoan thanh van choi!: Gui dap an theo ma phien de may chu cham diem.
  async function finish(nextAnswers) {
    setBusy(true); setError('')
    try { setResult(await accountRequest(`/game-box/sessions/${session.id}/complete`, auth, 'POST', { answers: nextAnswers })) }
    catch (failure) { setError(failure.message) }
    finally { setBusy(false) }
  }
  if (!auth) return <p role="status">{error || 'Đang tải phiên đăng nhập…'}</p>
  if (!auth.authenticated) return <p role="alert">Đăng nhập tài khoản học viên để chơi và nhận XP. <a href="#/login">Đăng nhập</a></p>
  if (!session) return <div className="game-session-setup"><button type="button" className="secondary game-back" onClick={onBack}>← Về Game Box</button><label>Độ khó <select value={difficulty} onChange={event => setDifficulty(event.target.value)}><option value="easy">Dễ</option><option value="medium">Vừa</option><option value="hard">Khó</option></select></label><button type="button" disabled={busy} onClick={start}>Bắt đầu</button>{error && <p role="alert">{error}</p>}</div>
  if (result) return <div className="game-result" role="status"><h2>Hoàn thành ván chơi!</h2><p>Đúng {result.correct}/{result.total} · Chính xác {result.accuracyPercent}%</p><strong>+{result.xpEarned} XP</strong>{result.xpEarned === 0 && <p>{result.accuracyPercent < 60 ? 'Cần đạt ít nhất 60% câu đúng để nhận XP.' : 'Đã đạt giới hạn 3 ván nhận XP hôm nay.'}</p>}<div className="game-result-actions"><button type="button" className="secondary" onClick={onBack}>← Về Game Box</button><button type="button" onClick={onReplay}>↻ Chơi lại</button></div></div>
  const current = session.items[answers.length]
  const last = answers.length === session.items.length - 1
  // Ghep lua chon moi vao danh sach truoc khi kiem tra da den cau cuoi hay chua.
  const choose = choice => {
    const next = [...answers, choice]
    sessionStorage.setItem(storageKey, JSON.stringify({ id: session.id, answers: last ? answers : next }))
    if (last) finish(next)
    else setAnswers(next)
  }
  return <div className={`game-session-play ${game === 'catch' ? 'game-session-catch' : 'game-session-builder'}`}>
    <div className="game-session-progress"><strong>Vòng {answers.length + 1}/{session.items.length}</strong><span>{session.difficulty === 'hard' ? 'Khó' : session.difficulty === 'medium' ? 'Vừa' : 'Dễ'}</span></div>
    <progress value={answers.length} max={session.items.length} aria-label="Tiến độ ván chơi" />
    <div className="game-session-prompt"><span className="eyebrow">{game === 'catch' ? 'BẮT NGHĨA ĐÚNG' : 'GAME BOX'}</span><h3 lang="ko">{current.prompt}</h3><Listen phrase={current.prompt} label="Nghe phát âm" /><p>{game === 'catch' ? 'Chọn nghĩa tiếng Việt của từ đang hiển thị.' : 'Chọn đáp án đúng để hoàn thành câu hỏi.'}</p></div>
    <div className="game-session-options">{current.choices.map((choice, index) => <button type="button" key={`${index}-${choice}`} disabled={busy} onClick={() => choose(choice)}>{choice}</button>)}</div>
    {error && <p role="alert">{error}</p>}
  </div>
}
