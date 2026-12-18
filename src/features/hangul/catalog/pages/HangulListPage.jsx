import { useEffect, useMemo, useState } from 'react'
import { getHangulPage } from '../api/hangulApi.js'
import { practiceLetters } from '../../writing/practiceLetters.js'
import '../../styles/hangul.css'

const groups = [
  { id: 'basic-vowels', label: 'Nguyên âm cơ bản', fallbackChars: 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ', chars: 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ' },
  { id: 'compound-vowels', label: 'Nguyên âm ghép', fallbackChars: 'ㅐㅒㅔㅖㅘㅙㅚㅝㅞㅟㅢ', chars: 'ㅐㅒㅔㅖㅘㅙㅚㅝㅞㅟㅢ' },
  { id: 'basic-consonants', label: 'Phụ âm cơ bản', fallbackChars: 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ', chars: 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ' },
  { id: 'double-consonants', label: 'Phụ âm kép', fallbackChars: 'ㄲㄸㅃㅆㅉ', chars: 'ㄲㄸㅃㅆㅉ' },
]
function groupOf(item) {
  const category = String(item.category || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[ _-]/g, '')
  const categoryMap = { BASICVOWEL: 'basic-vowels', COMPOUNDVOWEL: 'compound-vowels', BASICCONSONANT: 'basic-consonants', DOUBLECONSONANT: 'double-consonants' }
  return groups.find(group => group.id === categoryMap[category])
    ?? groups.find(group => group.fallbackChars.includes(item.text))
    ?? groups[2]
}
function speak(text, rate = 1) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text); utterance.lang = 'ko-KR'; utterance.rate = rate
  window.speechSynthesis.speak(utterance)
}

function DetailPanel({ item, learned, onLearn, onNext }) {
  if (!item) return <aside className="hangul-detail-panel"><p>Chọn một chữ để xem hướng dẫn.</p></aside>
  return <aside className="hangul-detail-panel" aria-live="polite">
    <div className="hangul-detail-heading"><span className="hangul-detail-eyebrow">CHI TIẾT CHỮ</span><strong lang="ko">{item.text}</strong><span className="hangul-learned-badge">{learned ? '✓ Đã học' : 'Chưa học'}</span></div>
    <div className="hangul-detail-preview" aria-label={`Hướng dẫn viết chữ ${item.text}`}><svg viewBox="0 0 300 300" role="img"><g>{item.paths.map((path, index) => <path key={path} d={path} pathLength="1" style={{ animationDelay: `${index * 120}ms` }} />)}</g></svg><span>{item.paths.length} nét</span></div>
    <p className="hangul-detail-note">{item.note || 'Chưa có hướng dẫn nét viết.'}</p>
    <dl className="hangul-detail-facts"><div><dt>Âm đọc</dt><dd lang="ko">{item.sound}</dd></div><div><dt>Ví dụ</dt><dd lang="ko">{item.word || '—'}</dd></div></dl>
    <div className="hangul-audio-actions"><button type="button" className="secondary" onClick={() => speak(item.sound, 1)}>▶ Nghe chuẩn 1.0x</button><button type="button" className="secondary" onClick={() => speak(item.sound, .7)}>▶ Nghe chậm 0.7x</button></div>
    <p className="hangul-example"><strong lang="ko">{item.word || '—'}</strong> · {item.meaning || 'Chưa có nghĩa'}</p>
    <div className="hangul-detail-actions"><button type="button" onClick={onLearn}>{learned ? '✓ Đã đánh dấu học' : 'Đánh dấu đã học'}</button><a className="button secondary" href={`#/hangul/${encodeURIComponent(item.text)}/writing`} onClick={event => { event.preventDefault(); window.location.hash = `/hangul/${encodeURIComponent(item.text)}/writing` }}>Tập viết chữ này</a><button type="button" className="secondary" onClick={onNext}>Chữ tiếp theo →</button></div>
  </aside>
}

export default function HangulListPage({ demoLetters }) {
  const [page, setPage] = useState(0), [result, setResult] = useState(null), [error, setError] = useState(false)
  const [activeGroup, setActiveGroup] = useState(groups[0].id), [selectedText, setSelectedText] = useState('ㅏ')
  const [learned, setLearned] = useState(() => new Set(JSON.parse(localStorage.getItem('dami-hangul-learned') || '[]')))
  useEffect(() => {
    if (demoLetters) return
    const controller = new AbortController()
    getHangulPage(page, controller.signal).then(data => { if (!controller.signal.aborted) setResult(data) }).catch(() => { if (!controller.signal.aborted) setError(true) })
    return () => controller.abort()
  }, [page, demoLetters])
  const available = useMemo(() => {
    if (demoLetters) return practiceLetters
    const apiByText = new Map((result?.items ?? []).map(item => [item.text, item]))
    return practiceLetters.map(letter => ({ ...letter, ...(apiByText.get(letter.text) ?? {}) }))
  }, [demoLetters, result])
  const itemMap = useMemo(() => new Map(available.map(item => [item.text, item])), [available])
  const groupItems = available.filter(item => groupOf(item).id === activeGroup), selected = itemMap.get(selectedText) ?? groupItems[0]
  const currentGroup = groups.find(group => group.id === activeGroup) ?? groups[0]
  function chooseGroup(id) { const first = available.find(item => groupOf(item).id === id); setActiveGroup(id); if (first) setSelectedText(first.text) }
  function toggleLearned() { if (!selected) return; setLearned(previous => { const next = new Set(previous); if (next.has(selected.text)) next.delete(selected.text); else next.add(selected.text); localStorage.setItem('dami-hangul-learned', JSON.stringify([...next])); return next }) }
  function nextLetter() { const index = groupItems.findIndex(item => item.text === selected?.text); const next = groupItems[(index + 1) % groupItems.length]; if (next) setSelectedText(next.text) }
  return <main className="hangul-page hangul-alphabet-page">
    <div className="hangul-alphabet-top"><a href="#/study">← Không gian học</a></div>
    <header className="hangul-alphabet-heading"><div><p className="hangul-kicker">HỌC PHÁT ÂM · HANGUL</p><h1>Bảng chữ cái Hangul <span className="hangul-count-badge">{available.length} chữ · {learned.size} đã học</span></h1><p>Học theo nhóm, nghe phát âm và luyện từng nét viết theo thứ tự.</p></div></header>
    {error && <p role="alert">Không tải được danh mục Hangul.</p>}{!error && !demoLetters && !result && <p role="status">Đang tải bảng chữ cái…</p>}
    {!!available.length && <><nav className="hangul-group-tabs" aria-label="Nhóm chữ Hangul">{groups.map(group => <button type="button" key={group.id} className={activeGroup === group.id ? 'is-active' : ''} onClick={() => chooseGroup(group.id)}><span>{group.label}</span><small>{group.chars.length} chữ</small></button>)}</nav><div className="hangul-alphabet-layout"><section className="hangul-letter-section"><div className="hangul-section-heading"><div><span className="hangul-kicker">NHÓM ĐANG HỌC</span><h2>{currentGroup.label}</h2></div><span>{groupItems.length} / {currentGroup.chars.length} chữ</span></div><div className="hangul-letter-grid">{groupItems.map(item => <button type="button" key={item.text} className={'hangul-letter-tile ' + (selected?.text === item.text ? 'is-active' : '')} onClick={() => setSelectedText(item.text)}><span className="hangul-letter-glyph" lang="ko">{item.text}</span><span lang="ko">{item.sound}</span>{learned.has(item.text) && <i aria-label="Đã học" />}</button>)}</div><div className="hangul-combine-bar"><strong>Ghép âm nhanh với {selected?.text}</strong><span lang="ko">{selected?.sound}</span><div>{['ㄱ', 'ㄴ', 'ㄷ', 'ㅁ'].map(consonant => <button type="button" key={consonant} onClick={() => speak(consonant + (selected?.sound || ''), .9)} lang="ko">{consonant}{selected?.sound}</button>)}</div></div></section><DetailPanel item={selected} learned={Boolean(selected && learned.has(selected.text))} onLearn={toggleLearned} onNext={nextLetter} /></div></>}
    {(page > 0 || result?.hasNext) && <nav aria-label="Phân trang Hangul" className="hangul-pagination"><button type="button" disabled={page === 0} onClick={() => { setError(false); setResult(null); setPage(page - 1) }}>Trang trước</button><span>Trang {page + 1}</span><button type="button" disabled={!result?.hasNext} onClick={() => { setError(false); setResult(null); setPage(page + 1) }}>Trang sau</button></nav>}
  </main>
}
